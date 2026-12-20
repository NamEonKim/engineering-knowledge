# Frontend & mobile: learning and implementation entry point

[한국어](frontend.ko.md) · [All paths](README.md)

## Introduction and prerequisites
HTML/CSS/JS, HTTP, TypeScript or Dart. Start with [foundations](../foundations/README.md) and [system lifecycle](../start-here/01-system-lifecycle.md).

## System connections
UI → browser/mobile runtime → BFF/API → data; choose a framework by product and team.

## Progression
- Foundation: establish tools, read-only checks and explain core terms.
- Professional: implement a small feature, build/test/run; use the guides below for setup and structure.
- Senior: Profile render/commit, long tasks, network waterfall, cache invalidation and offline retry; enforce accessibility and CSP/authorization.
- Staff/Principal: compare tradeoffs, blast radius, cost and team ownership in an ADR; retain recovery and compatibility test evidence.
- Enterprise Architect: connect business KPI/SLO, security approvals, transition strategy, owners and investment outcomes.

## Complete existing documents (baseline commit)
- [Angular Senior Frontend Engineer Interview Guide](../frontend/angular/senior-frontend-interview-guide.md)
- [Flutter Senior App Engineer Interview Guide](../frontend/flutter/senior-app-engineer-interview-guide.md)
- [React Senior Frontend Engineer Interview Guide](../frontend/react/senior-frontend-interview-guide.md)
- [Vue Senior Frontend Engineer Interview Guide](../frontend/vue/senior-frontend-interview-guide.md)

Next: [testing](../testing/README.md), [lab](../hands-on-labs/README.md), [templates](../templates/README.md).


## Installation, development, adoption and operational failure modes

**Representative failure mode:** browser-specific regression

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | define supported browsers/devices, build and API contract |
| Development/integration and diagnosis | compare network, console and performance traces |
| Mitigation and recovery | restore prior asset and verify cache invalidation |
| Exit and acceptance | verify browser matrix, accessibility and error UI |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../reference-architectures/02-enterprise-adoption-delivery.md)


## Professional languages and screen engineering

- [JavaScript](../backend/nodejs/01-javascript-language.md)
- [TypeScript](../backend/nodejs/02-typescript-language.md)
- [Dart](../frontend/flutter/01-dart-language.md)
- [jQuery](../frontend/jquery/jquery-frontend-professional.md)
- [AJAX / Axios](../frontend/01-ajax-http-client.md)
- [Grid, chart and UI libraries](../frontend/02-grid-chart-ui.md)
- [File, report, API and database integration](../frontend/03-document-report-api.md)
- [Vue and Vuetify](../frontend/vue/02-screen-implementation.md)
- [React](../frontend/react/02-screen-implementation.md)
- [Angular](../frontend/angular/02-screen-implementation.md)
- [Flutter](../frontend/flutter/02-screen-implementation.md)
- [Vue frontend professional](../frontend/vue/vue-frontend-professional.md)
- [React frontend professional](../frontend/react/react-frontend-professional.md)
- [Angular frontend professional](../frontend/angular/angular-frontend-professional.md)
- [Flutter frontend professional](../frontend/flutter/flutter-frontend-professional.md)
- [TypeScript Frontend Professional](../frontend/typescript-frontend-professional.md)
