# Odoo Development: Python, ORM, XML and Owl

[한국어 버전](05-odoo-development.ko.md)

[Handbook index](README.md) · [SAP development](06-sap-abap-development.md) · [Integration](11-erp-integration-and-automation.md)

## 1. Platform and environment

Odoo modules use Python for business logic, PostgreSQL for persistence, XML for data/views, QWeb templates and JavaScript/Owl for interactive clients. Use the ORM to preserve model semantics, security and transactions. Avoid direct SQL for business mutations. Install custom server modules only in supported environments (Odoo.sh or self-managed, not Odoo Online).

For a local Community lab, create this Compose file in a separate scratch directory, with `addons/` next to it. Verify official image tags before running and pin tested digests for repeatable deployment.

```yaml
services:
  db:
    image: postgres:16
    environment:
      POSTGRES_DB: postgres
      POSTGRES_USER: odoo
      POSTGRES_PASSWORD: ${DB_PASSWORD:?set DB_PASSWORD}
    volumes:
      - db-data:/var/lib/postgresql/data
  odoo:
    image: odoo:19.0
    depends_on: [db]
    environment:
      HOST: db
      USER: odoo
      PASSWORD: ${DB_PASSWORD:?set DB_PASSWORD}
    ports:
      - "127.0.0.1:8069:8069"
    volumes:
      - odoo-data:/var/lib/odoo
      - ./addons:/mnt/extra-addons
volumes:
  db-data:
  odoo-data:
```

```bash
mkdir -p addons/erp_request/{models,security,views,tests}
export DB_PASSWORD="$(openssl rand -hex 24)"
docker compose up -d
docker compose logs -f odoo
```

Open localhost:8069, create a disposable database with strong admin credentials, enable developer mode and update the Apps list. Persist credentials outside Git. This is a local lab, not a production configuration.

## 2. Add-on: purchase request approval training

This original learning module demonstrates ORM models, controlled state transitions, groups and company-level record rules. It does **not** authorize real purchase orders or payments. A production implementation needs concurrency-safe workflows, immutable audit records, threshold policies, delegation and explicit linkage to purchasing.

```text
erp_request/
  __init__.py
  __manifest__.py
  models/__init__.py
  models/request.py
  security/security.xml
  security/ir.model.access.csv
  views/request_views.xml
  tests/__init__.py
  tests/test_request.py
```

`__manifest__.py`:

```python
{
    "name": "ERP Purchase Request Lab",
    "version": "19.0.1.0.0",
    "depends": ["base", "mail"],
    "data": [
        "security/security.xml",
        "security/ir.model.access.csv",
        "views/request_views.xml",
    ],
    "license": "LGPL-3",
    "application": True,
    "installable": True,
}
```

`__init__.py`: `from . import models`

`models/__init__.py`: `from . import request`

`models/request.py`:

```python
from odoo import api, fields, models
from odoo.exceptions import AccessError, ValidationError


class PurchaseRequest(models.Model):
    _name = "erp.purchase.request"
    _description = "Training Purchase Request"
    _inherit = ["mail.thread"]

    name = fields.Char(required=True)
    company_id = fields.Many2one(
        "res.company", required=True, default=lambda self: self.env.company
    )
    currency_id = fields.Many2one(
        related="company_id.currency_id", store=True
    )
    amount = fields.Monetary(required=True, tracking=True)
    requester_id = fields.Many2one(
        "res.users", required=True, default=lambda self: self.env.user,
        readonly=True
    )
    state = fields.Selection(
        [("draft", "Draft"), ("submitted", "Submitted"),
         ("approved", "Approved")],
        required=True, default="draft", readonly=True, tracking=True
    )

    @api.constrains("amount")
    def _check_amount(self):
        for record in self:
            if record.amount <= 0:
                raise ValidationError("Amount must be positive.")

    @api.model_create_multi
    def create(self, vals_list):
        sanitized = []
        for vals in vals_list:
            sanitized.append({
                **vals, "state": "draft", "requester_id": self.env.uid
            })
        return super().create(sanitized)

    def write(self, vals):
        if "state" in vals or "requester_id" in vals:
            raise AccessError("Use the workflow action.")
        if any(r.state != "draft" or r.requester_id != self.env.user for r in self):
            raise AccessError("Only the requester may edit a draft.")
        return super().write(vals)

    def action_submit(self):
        for record in self:
            if record.requester_id != self.env.user or record.state != "draft":
                raise AccessError("Only the requester may submit a draft.")
            super(PurchaseRequest, record).write({"state": "submitted"})

    def action_approve(self):
        if not self.env.user.has_group("erp_request.group_approver"):
            raise AccessError("Approver role required.")
        for record in self:
            if record.state != "submitted" or record.requester_id == self.env.user:
                raise AccessError("Independent approval required.")
            super(PurchaseRequest, record).write({"state": "approved"})
```

`security/security.xml`:

```xml
<odoo>
  <record id="group_approver" model="res.groups">
    <field name="name">ERP Request Approver</field>
  </record>
  <record id="rule_company" model="ir.rule">
    <field name="name">Request company restriction</field>
    <field name="model_id" ref="model_erp_purchase_request"/>
    <field name="domain_force">[('company_id', 'in', company_ids)]</field>
  </record>
  <record id="rule_own_requests" model="ir.rule">
    <field name="name">Own requests</field>
    <field name="model_id" ref="model_erp_purchase_request"/>
    <field name="groups" eval="[(4, ref('base.group_user'))]"/>
    <field name="domain_force">[('requester_id', '=', user.id)]</field>
  </record>
  <record id="rule_approver_requests" model="ir.rule">
    <field name="name">Approver company requests</field>
    <field name="model_id" ref="model_erp_purchase_request"/>
    <field name="groups" eval="[(4, ref('group_approver'))]"/>
    <field name="domain_force">[(1, '=', 1)]</field>
  </record>
</odoo>
```

`security/ir.model.access.csv`:

```csv
id,name,model_id:id,group_id:id,perm_read,perm_write,perm_create,perm_unlink
access_request_user,request.user,model_erp_purchase_request,base.group_user,1,1,1,0
```

`views/request_views.xml`:

```xml
<odoo>
  <record id="request_list" model="ir.ui.view">
    <field name="name">erp.purchase.request.list</field>
    <field name="model">erp.purchase.request</field>
    <field name="arch" type="xml">
      <list>
        <field name="name"/>
        <field name="amount"/>
        <field name="currency_id"/>
        <field name="state"/>
      </list>
    </field>
  </record>
  <record id="request_form" model="ir.ui.view">
    <field name="name">erp.purchase.request.form</field>
    <field name="model">erp.purchase.request</field>
    <field name="arch" type="xml">
      <form>
        <header>
          <button name="action_submit" type="object" string="Submit"
                  invisible="state != 'draft'"/>
          <button name="action_approve" type="object" string="Approve"
                  groups="erp_request.group_approver"
                  invisible="state != 'submitted'"/>
          <field name="state" widget="statusbar"/>
        </header>
        <sheet>
          <group>
            <field name="name" readonly="state != 'draft'"/>
            <field name="company_id" readonly="state != 'draft'"/>
            <field name="requester_id"/>
            <field name="amount" readonly="state != 'draft'"/>
            <field name="currency_id"/>
          </group>
        </sheet>
        <chatter/>
      </form>
    </field>
  </record>
  <record id="request_action" model="ir.actions.act_window">
    <field name="name">Purchase Requests</field>
    <field name="res_model">erp.purchase.request</field>
    <field name="view_mode">list,form</field>
  </record>
  <menuitem id="request_menu" name="ERP Request Lab"
            action="request_action" groups="base.group_user"/>
</odoo>
```

`tests/__init__.py`: `from . import test_request`

`tests/test_request.py`:

```python
from odoo.exceptions import AccessError
from odoo.tests.common import TransactionCase


class TestRequest(TransactionCase):
    def test_cannot_set_state_directly(self):
        request = self.env["erp.purchase.request"].create({
            "name": "Lab request", "amount": 100,
        })
        self.assertEqual(request.state, "draft")
        with self.assertRaises(AccessError):
            request.write({"state": "approved"})
        request.action_submit()
        self.assertEqual(request.state, "submitted")
        with self.assertRaises(AccessError):
            request.write({"amount": 200})
```

Install and test from a disposable DB (stop the lab app first if using the same port; confirm DB credentials in environment):

```bash
docker compose run --rm odoo odoo -d erp_lab -i erp_request \
  --test-enable --stop-after-init --http-port=8079
```

For an existing installed module, use `-u erp_request` instead of `-i`. Run tests with two ordinary users in different groups/companies and test simultaneous approval. Never use `sudo()` simply to resolve permission errors.

## 3. Engineering standards

- Extend models using `_inherit` and views using stable XML inheritance; avoid vendor source edits.
- Use ORM recordsets, batch operations and aggregated queries; avoid N+1 loops.
- Keep business constraints on the server, not only on visible buttons.
- Add Owl components only where standard views cannot solve the interaction; use supported assets and services.
- Build CI with pinned dependencies, isolated database, install/update tests and migration rehearsals.
- Keep configuration and secrets separate, take database/filestore backups together, and test restores.

## Official references

- [Odoo developer tutorials](https://www.odoo.com/documentation/19.0/developer/tutorials.html)
- [ORM reference](https://www.odoo.com/documentation/19.0/developer/reference/backend/orm.html)
- [Security](https://www.odoo.com/documentation/19.0/developer/reference/backend/security.html)
- [Web framework and Owl dashboard tutorial](https://www.odoo.com/documentation/19.0/developer/tutorials/discover_js_framework.html)
- [Official Docker image](https://hub.docker.com/_/odoo)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** module upgrade failure or missing record rule

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | verify supported versions, addon dependencies and backup |
| Development/integration and diagnosis | inspect sandbox upgrade logs, ORM and rule tests |
| Mitigation and recovery | restore previous addon and compatible DB snapshot under plan |
| Exit and acceptance | verify role-specific CRUD, existing data and workflow |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
