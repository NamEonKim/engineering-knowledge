# JMeter Performance Testing Guide

[한국어](jmeter-performance-testing-guide.ko.md) · [Testing strategy](../README.md)

Use Apache JMeter to model repeatable protocol-level load against an explicitly authorized application. This guide focuses on practical execution and repository placement; for test selection and the wider test portfolio, see the [engineering test strategy](../README.md). AWS identity and application-specific safety considerations are in the [AWS operations guide](../../cloud-devops/aws/iam-identity-center-and-aws-application-testing.md).

## Install and prepare

Install a JDK version supported by the JMeter release you choose, then obtain JMeter from the [Apache JMeter project](https://jmeter.apache.org/). Keep the JMeter version and plugins consistent across developer machines and CI runners. Start `bin/jmeter` (Linux/macOS) or `bin\jmeter.bat` (Windows) for authoring and small-scale debugging.

Use the GUI to create and inspect a test plan, not to generate representative high load. First run a smoke scenario with one or two virtual users, verify assertions and data handling, save the `.jmx`, then execute the measured run in non-GUI mode on a dedicated load generator.

## Model a scenario

A JMeter test plan is a tree. Keep each element at the narrowest scope that matches its purpose.

| Element | Practical role |
|---|---|
| Test Plan | Shared properties and top-level behavior |
| Thread Group | Virtual users, ramp-up, loop count or duration |
| Sampler | An HTTP, JDBC, JMS, or other protocol operation |
| Config elements | Defaults and request context, such as headers, cookies, CSV data, and HTTP defaults |
| Pre-/Post-Processors | Prepare data or extract dynamic values such as a correlation ID |
| Assertions | Check response status, content, and business outcome; transport success alone is not functional success |
| Timers | Model pacing and think time so loops do not issue unrealistic bursts |
| Listeners | Inspect a small debug run; avoid heavy live listeners during measured load |

Build scenarios around representative user journeys and data. Parameterize inputs with CSV Data Set Config where appropriate; use unique records for writes and define whether data is shared or assigned per thread. Capture dynamic IDs and session state from responses instead of hard-coding values. Assertions should detect unexpected redirects, authorization failures, error payloads, and incorrect business state.

An illustrative, product-neutral plan:

```text
Test Plan (baseUrl, run label)
└── Thread Group (users, ramp-up, duration)
    ├── HTTP Cookie Manager
    ├── CSV Data Set Config (synthetic test records)
    ├── HTTP Header Manager (non-secret defaults)
    ├── HTTP Request: authenticate through the approved test flow
    │   ├── JSON Extractor: session value, if the application returns one
    │   └── Response Assertion: expected status and safe response property
    ├── Timer: representative pacing
    ├── HTTP Request: read or mutate an isolated test resource
    │   └── Response Assertion: expected business result
    └── Listener: disabled for the measured run
```

Keep authentication realistic but safe. Prefer test-only identities and approved token injection or a dedicated login journey. Never put passwords, bearer tokens, private keys, or production cookies in a `.jmx`, CSV, command history, JTL, or CI log. Redact response bodies and headers when they may contain identity data.

## Run from the command line

Use a unique output directory that does not already exist. The following Bash example passes runtime settings as JMeter properties; the test plan can read them with JMeter's `__P` function.

```bash
mkdir -p results
jmeter -n \
  -t jmeter/scenarios/service-load.jmx \
  -l results/run.jtl \
  -j results/jmeter.log \
  -JbaseUrl="${BASE_URL}" \
  -Jthreads=20 \
  -Jrampup=60 \
  -Jduration=300

jmeter -g results/run.jtl -o results/html
```

Set `BASE_URL` from an approved environment-specific configuration; do not commit a real endpoint or embed it as a default. The HTML report output directory must be new or empty. Use the same JMeter version for execution and report generation. JMeter options and property expansion can vary by version; check the [official component reference](https://jmeter.apache.org/usermanual/component_reference.html) and command-line help for the installed release.

For CI, start with a short smoke test and explicit success thresholds. Keep the larger performance run in a protected, approved workflow with a dedicated runner and target allowlist. Do not expose deployment or test credentials to untrusted pull-request code. Retain JTL/HTML artifacts only as long as needed, with access controls and redaction appropriate to their data.

## Protect data and control the load

- Use synthetic accounts and records in an isolated non-production environment. Obtain written authorization, a target, a time window, an owner, an expected load envelope, and stop conditions before each run.
- Ramp gradually and stop on the agreed error, latency, resource, or dependency thresholds. Respect API quotas and third-party rate limits. Do not generate load against a managed identity provider or AWS service unless the specific test is explicitly approved and stays within the applicable service limits.
- Keep secrets in an approved secret manager or protected CI variables. Add local data, generated results, logs, and reports to ignore rules; commit only non-sensitive scenario files and clearly synthetic sample data.
- Separate load generation from the application under test. A saturated generator can create misleading latency, throughput, and error results.
- Use a unique non-sensitive run label or trace attribute to distinguish test traffic in application telemetry. Avoid user names, tokens, document contents, and other personal data in labels.

Watch the generator's CPU, memory/GC, network bandwidth, open connections, and error rate alongside application metrics. If generator resources saturate before the target, reduce the scenario cost or use additional authorized workers; do not interpret generator-limited throughput as application capacity. Distributed mode adds coordination and data-distribution complexity, so use it only after validating a single generator and assigning non-overlapping test data.

## Observe and interpret results

Compare throughput, error rate, response-time percentiles (especially p95/p99), and business-level outcomes against a baseline and agreed service objectives. Correlate timestamps and the run label with application logs, traces, load balancer metrics, database connection/lock behavior, and downstream queue or dependency metrics. A passing HTTP status is not proof that a write took effect exactly once.

Interpret errors by layer: connection failures and timeouts may indicate network or capacity problems; `429` or throttling responses require a quota and retry-policy review; `5xx` responses need application and dependency correlation. Check the load generator before attributing a slowdown to the service. Record the scenario revision, JMeter/JDK versions, environment, test data shape, workload profile, thresholds, and known limitations with each result.

## Place tests in a repository

Do not put load-test tools or scenarios under an application's `src/` directory, and do not install the generator on a production application host. For cross-service end-to-end journeys owned by several teams, use a dedicated performance-test repository. For a service-owned API test, a clearly named repository-root directory such as `perf/jmeter/` keeps scenarios outside application source while preserving ownership.

Version `.jmx`, scripts, safe sample data, and concise run instructions. Keep real credentials, environment-specific configuration, raw results, and large reports out of Git. In an MSA setup, document service ownership, test-data lifecycle, dependency boundaries, and which environment is authorized. Integrate repeatable smoke checks into [CI/CD](../../cloud-devops/ci-cd/README.md); schedule heavier tests only in a controlled environment and workflow.

For related guidance, see the [AWS IAM Identity Center and application testing guide](../../cloud-devops/aws/iam-identity-center-and-aws-application-testing.md) and the [engineering test strategy](../README.md).
