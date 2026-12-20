# Odoo 개발: Python, ORM, XML, Owl

[English version](05-odoo-development.md)

[목차](README.ko.md) · [SAP 개발](06-sap-abap-development.ko.md) · [통합](11-erp-integration-and-automation.ko.md)

## 개발 환경

Odoo는 Python 업무 로직, PostgreSQL, ORM, XML 뷰/데이터, QWeb 템플릿, JavaScript/Owl로 구성됩니다. 서버 모듈은 Odoo.sh 또는 자체 호스팅에서 개발하며 Odoo Online에는 설치할 수 없습니다. ORM을 통해 트랜잭션, 보안, 업무 의미를 유지하고 업무 데이터 직접 SQL 변경을 피합니다.

아래 Compose 및 실행 예제는 별도 실습 디렉터리에서 실행합니다. 이미지 태그의 실제 지원 여부와 호환 버전을 확인하고 운영 배포는 검증된 digest를 고정합니다. localhost:8069로 접속해 강력한 관리자 비밀번호를 가진 테스트 DB를 생성하고 개발자 모드를 활성화합니다. 자격증명은 Git에 저장하지 않습니다.

## 구매요청 승인 Add-on

실제 구매발주나 대금지급 기능이 아닌 학습용 커스텀 모듈입니다. 코드 예제의 파일 구조대로 작성합니다.

- `__manifest__.py`: base, mail 의존성, 권한/뷰 로딩 순서, 모듈 버전.
- `__init__.py`: `from . import models`; models/__init__.py: `from . import request`.
- `models/request.py`: 회사·통화·금액·요청자·상태. 양수 금액 제약과 생성 시 요청자/초기 상태 강제. 직접 상태 변경 차단. 요청자만 제출, 독립 승인자만 승인.
- `security/security.xml`: 회사 제한 글로벌 규칙 및 일반 사용자 본인 요청, 승인자 회사 범위 규칙.
- `security/ir.model.access.csv`: 일반 사용자 CRUD 권한 중 삭제 금지.
- `views/request_views.xml`: 리스트/폼·상태 표시·승인 버튼·메뉴. UI 제한만으로 보안이 성립하지 않으므로 Python 서버 검증이 필수입니다.
- `tests/__init__.py`: `from . import test_request`. 테스트 클래스는 직접 승인·제출 후 금액 변경 차단을 검증합니다.

설치: 앱 목록을 업데이트하고 ERP Purchase Request Lab을 설치하거나 아래 CLI를 사용합니다. 설치된 모듈은 -i 대신 -u로 갱신합니다. 같은 포트로 실행 중인 앱이 있는지 확인하고 별도 DB로 테스트합니다.

운영화 전 동시 승인 경쟁상태, 다른 법인 접근, 대리권, 결재 금액 정책, 승인 변경 시 재승인, 감사 및 실제 PO 연동을 추가 검증해야 합니다. 권한 문제를 해결하기 위해 무조건 sudo()를 사용하지 않습니다.

## 개발 품질

표준 소스를 수정하지 않고 _inherit 및 XML 뷰 상속으로 확장합니다. ORM 레코드셋과 배치/집계 쿼리를 사용하고 N+1 쿼리를 피합니다. 표준 화면이 불충분할 때 Owl을 사용합니다. CI에서 깨끗한 DB에 설치·업그레이드·회귀 테스트를 실행하고 DB와 filestore를 함께 복구하는 연습을 합니다.

## 코드 실습

아래는 영문판과 동일한 원본 코드입니다. 각 예제는 명시된 파일에 저장합니다. 실제 Odoo 런타임에서 실행 검증되지 않았으므로 격리 환경에서 설치 테스트가 필요합니다.


## 실습 코드 및 Mermaid 다이어그램

### 예제 1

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

### 예제 2

```bash
mkdir -p addons/erp_request/{models,security,views,tests}
export DB_PASSWORD="$(openssl rand -hex 24)"
docker compose up -d
docker compose logs -f odoo
```

### 예제 3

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

### 예제 4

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

### 예제 5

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

### 예제 6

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

### 예제 7

`security/ir.model.access.csv`:

```csv
id,name,model_id:id,group_id:id,perm_read,perm_write,perm_create,perm_unlink
access_request_user,request.user,model_erp_purchase_request,base.group_user,1,1,1,0
```

### 예제 8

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

### 예제 9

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

### 예제 10

```bash
docker compose run --rm odoo odoo -d erp_lab -i erp_request \
  --test-enable --stop-after-init --http-port=8079
```

## 공식 참고 자료

- [Odoo developer tutorials](https://www.odoo.com/documentation/19.0/developer/tutorials.html)
- [ORM reference](https://www.odoo.com/documentation/19.0/developer/reference/backend/orm.html)
- [Security](https://www.odoo.com/documentation/19.0/developer/reference/backend/security.html)
- [Web framework and Owl dashboard tutorial](https://www.odoo.com/documentation/19.0/developer/tutorials/discover_js_framework.html)
- [Official Docker image](https://hub.docker.com/_/odoo)


## 설치·개발·도입·운영 특이사항 및 장애 대응

**대표 실패 모드:** module upgrade 실패·access rule 누락

| 단계 | 점검·대응 |
|---|---|
| 설치/도입 전 | Odoo/Python/Postgres 지원 버전·addons 의존성·백업 확인 |
| 개발/통합·운영 진단 | sandbox upgrade 로그·ORM 오류·record rule 테스트 확인 |
| 장애 시 완화·복구 | 이전 addon과 호환 DB snapshot 복원 계획 적용 |
| 종료 및 검수 | 역할별 CRUD·기존 데이터·업무 workflow 회귀 테스트 |

상기 사례는 예상 위험 및 참조 진단 절차이며, 실제 제품 설치·운영 검증 증거가 아니다. 대상 버전·환경 및 권한을 확인하고, 격리 환경에서 재현한 뒤 승인된 변경을 적용한다. 데이터·업무 상태와 SLI를 검증하기 전 복구를 선언하지 않는다. [공통 장애 핸드북](../../troubleshooting/engineering-failure-handbook.ko.md) · [기업 도입 검수 기준](../../reference-architectures/02-enterprise-adoption-delivery.ko.md)
