# Engineering verification and test strategy

[한국어](README.ko.md) · [Lab](../hands-on-labs/README.md)

Start with a business invariant, not a coverage percentage. TDD means red (failing behavior test), green (minimal implementation), refactor (preserve behavior). Unit tests isolate domain logic; integration tests use the real database engine or a justified substitute; contract tests validate producers and consumers; end-to-end tests cover critical journeys. Load tests use representative arrival patterns, distinguish load generator saturation, record percentiles and errors; fault tests deliberately terminate a test worker or interrupt a test dependency in isolated environments.

## Performance testing

See the [performance testing index](performance/README.md) for the JMeter guide and its Korean edition.

## Example acceptance matrix
| Test | Input | Expected |
|---|---|---|
| Valid order | unique key, stock available | stock decreases once |
| Replay | same key and payload | original ID; no additional change |
| Conflict | same key, different quantity | 409; unchanged stock |
| Race | two distinct requests for last unit | exactly one success |
| Recovery | restart application with same DB | original order remains |

Run `python -m unittest discover -s hands-on-labs -p 'test_*.py' -v` from repository root. The standard-library lab is intentionally small; SQLite's single-writer behavior does not establish PostgreSQL performance or isolation equivalence.

At Staff level budget test duration and flakiness; gate irreversible changes on restore evidence. Use separate trusted runner for releases; untrusted PR tests never receive deploy secrets. At Principal level maintain a portfolio of risk-based gates, audit test evidence and assign remediation ownership. See [architecture review](../start-here/03-architecture-review.md).


## Installation, development, adoption and operational failure modes

**Representative failure mode:** flaky tests or mocks masking failures

| Stage | Checks and response |
|---|---|
| Pre-installation/adoption | define test data/time/boundaries and test mix |
| Development/integration and diagnosis | compare failure seed, trace, dependencies and repeated runs |
| Mitigation and recovery | fix isolation and add contract/integration tests |
| Exit and acceptance | verify repeats, negative tests and mutation or fault drill evidence |

This scenario is an anticipated risk and reference diagnostic, not evidence of actual product installation or production validation. Verify version, environment and permissions; reproduce in isolation before approved changes. Do not declare recovery until business/data state and SLIs are verified. [Common failure handbook](../troubleshooting/engineering-failure-handbook.md) · [Enterprise adoption acceptance](../reference-architectures/02-enterprise-adoption-delivery.md)
