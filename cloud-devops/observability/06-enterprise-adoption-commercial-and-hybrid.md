# Enterprise monitoring adoption: commercial, open-source and hybrid

[한국어](06-enterprise-adoption-commercial-and-hybrid.ko.md) · [Index / 목차](README.md)

## Deployment patterns (illustrative)
| Enterprise context | Starting design | Selection gates |
|---|---|---|
| Small web team | Hosted monitoring or Prometheus/Grafana, notification channel | one on-call owner, basic SLO, budget |
| Mid-size hybrid | Zabbix/NMS for VM/network + OTel/Prometheus/Elastic or commercial APM | service inventory, data retention, SSO, shared dashboard |
| Large NOC / regulated | Existing event manager + CMDB/ITSM + segmented collectors + AIOps layer | HA, tenancy, access audit, offline retention, approved automation |
| Semiconductor/manufacturing | Separate OT/IT monitoring zones, VMware, network/storage, MES/ERP and business checks | safety system separation, OT approvals, read-only observers |

## Product installation and operating menus
| Product | Onboarding steps | Key menus/areas (verify release and subscription) |
|---|---|---|
| Zabbix | Select server version, supported DB (PostgreSQL/MySQL), frontend, agent/agent2; use official package generator for OS, initialize DB via matching version instructions, TLS, optional proxy per network zone. | Data collection > Hosts (add monitored host, link template); Templates (reusable items/triggers); Items (measurements); Triggers (conditions); Monitoring > Latest data (values); Problems (active incident); Dashboards (widgets); Alerts/Actions (routing); Administration (users/settings). |
| Dynatrace | Select supported SaaS/managed arrangement, create environment, obtain approved installer/agent token, install OneAgent on authorized host or supported K8s deployment, connect ActiveGate where needed; verify ingest/roles. | Ingest (sources); Observe (services, infrastructure); Operate (problems, workflows); Intelligence (cause analysis and AI features); Administer (settings, access). |
| Datadog/New Relic | Provision tenant and approved API key/agent integration, tags, APM SDK; confirm data location, cost, sampling. | Infrastructure, APM/Services, Logs, Dashboards, Monitors/Alerts, Integrations; names vary. |
| AWS CloudWatch | Enable service metrics, attach scoped IAM role, install/configure CloudWatch agent on EC2 where necessary. | Metrics, Alarms, Dashboards, Logs/Logs Insights, Application Signals; account/region first. |
| Azure Monitor | Enable diagnostic settings, create workspace, install Azure Monitor Agent where supported, associate data collection rule, managed identity. | Metrics, Logs, Alerts, Workbooks, Application Insights, Insights; select resource and subscription. |
| ServiceNow ITOM | License/enable modules, configure approved MID Server where needed, connect discovery/CMDB, ingest events, set mapping and rules, simulate before activation. | Event Management > All Events, Event Rules; Service Operations Workspace (enrich/ignore, alerts); Incident/Change; CMDB; Flow Designer/workflows (approval and remediation). |

Normalize inventory and service IDs across all products rather than installing duplicate full-stack agents blindly; validate host overhead and avoid double-ingest. For Zabbix, host = asset, item = data stream, trigger = condition, event = state change, action = routed notification/authorized operation. Use a Linux template, check Latest data, configure duration/threshold, then simulate test event and acknowledgement. For ServiceNow, validate source event-to-alert-to-incident correlation and assignment; action rules must call approved runbooks with authority checks.

```bash
# Zabbix: after installing approved distro/agent packages and configuring TLS
sudo systemctl status zabbix-agent2 --no-pager
sudo journalctl -u zabbix-agent2 -n 50 --no-pager
# From approved poller; replace example address and use configured TLS options
zabbix_get -s HOST_ADDRESS -k agent.ping
# AWS CLI: read-only in selected account/region
aws sts get-caller-identity
aws cloudwatch describe-alarms --state-value ALARM --region ap-northeast-2
aws logs describe-log-groups --region ap-northeast-2
# Azure CLI: authenticated approved subscription
az account show
az monitor metrics list --resource RESOURCE_ID --metric "Percentage CPU"
```

Cloud commands read account-specific metadata; AWS metrics may require region and Azure metric name depends on resource type. Zabbix agent.ping query requires compatible passive agent mode/access; use TLS options matching deployment and never disable verification. For commercial products, use vendor-generated, versioned install commands because token/region/package varies; do not paste secret-bearing commands in Git.

## Phased rollout and cost
Weeks 1–2: inventory, owners, availability commitments, current alert/incident baseline and data classification. Weeks 3–6: 2 representative services (VM and Kubernetes), onboard signals and route one tested alert. Weeks 7–12: normalize topology/CMDB, add SLO alerts, dashboards and on-call; shadow existing NOC with parallel validation. Months 4–6+: expand by service cohorts, introduce read-only AI first and controlled runbooks only after replay/approval. Retire old alerts only after coverage comparison and rollback path.

Annual TCO = licenses/ingest + storage/retention/egress + compute + collector/agent maintenance + on-call/platform labor + integration/DR/security. Estimate logs GB/day × retention × replicated storage multiplier (compression varies), metrics active series and sample intervals, spans/s × retention, cross-region network and search compute. Pilot compare matched service cohorts: actual alert volume, actionable percentage, time-to-detect, time-to-acknowledge, time-to-recover, missed SEV1, false positives, ticket effort, cost/service and operational overhead. Hypothetical: 1,000 alerts/month × 6 minutes triage = 100 h; reduce reviewed redundant alerts by 40% => 40 h capacity/month, not automatic cash savings. Require severity recall preservation, cost ceiling, owner coverage and rollback drill.

## Official references / 공식 출처
- [Zabbix triggers](https://www.zabbix.com/documentation/current/en/manual/config/triggers)
- [Zabbix monitoring hosts](https://www.zabbix.com/documentation/current/en/manual/web_interface/frontend_sections/monitoring/hosts)
- [Dynatrace docs](https://docs.dynatrace.com/latest/intelligence)
- [AWS CloudWatch](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html)
- [Azure Monitor](https://learn.microsoft.com/en-us/azure/azure-monitor/overview)
- [ServiceNow Event Management setup](https://www.servicenow.com/docs/r/it-operations-management/event-management/c_EMConfiguration.html)
- [ServiceNow event simulation](https://www.servicenow.com/docs/r/it-operations-management/event-management/simulate-event-processing.html)


## Installation, development, adoption and operational failure modes

**Representative failure mode:** SaaS observability cost or restricted egress

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | inspect contract, data boundaries, retention and routes |
| Development/integration and diagnosis | track bytes, cardinality, queues and monthly cost |
| Mitigation and recovery | adjust ingest, retain internal collection fallback and review contract |
| Exit and acceptance | verify continuity, budget and access control |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../../reference-architectures/02-enterprise-adoption-delivery.md)
