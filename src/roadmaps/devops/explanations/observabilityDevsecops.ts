import type { TopicExplanation } from '../../../types/explanation';

export const observabilityDevsecopsExplanation: TopicExplanation = {
    topicId: 'observability-devsecops',
    title: 'Observability, SRE & DevSecOps',
    subtitle:
        'Metrics, Logs, Traces, OpenTelemetry, SLO Burn-Rate Alerting, and Shift-Left Security Guardrails',
    readingTimeMinutes: 16,
    mentalModel:
        'Think of Observability, SRE, and DevSecOps as one closed feedback loop for running production safely. The Three Signals give you X-ray vision: Metrics tell you WHAT is hurting right now, Logs tell you WHY a specific request failed, and Traces show WHERE latency happened across network hops—all stitched together by OpenTelemetry trace IDs. SRE turns those signals into a shared contract via SLIs, SLOs, and Error Budgets so teams know when to ship features versus stabilize reliability. Finally, DevSecOps shifts security left by embedding automated guardrails—dynamic Vault secrets, SOPS encryption, Trivy SBOM scans, and Kyverno admission policies—directly into CI/CD and the cluster control plane so insecure workloads are blocked before they ever page on-call.',
    architectureFlow: {
        title: 'Unified Observability, SRE & DevSecOps Control Plane',
        caption:
            'Apps emit OTLP telemetry through an OpenTelemetry Collector to specialized backends while Vault, SOPS, Trivy, and Kyverno enforce security guardrails.',
        ascii: `+------------------+  OTLP (gRPC)  +----------------------+
|  App + OTel SDK  | ------------> |    OTel Collector    |
| (traceparent id) |               | Recv -> Proc -> Exp  |
+------------------+               +----------+-----------+
         ^                                    |
         | Guardrails         +---------------+---------------+
+--------+---------+          | Metrics       | Logs          | Traces
| Vault + SOPS     |          v               v               v
| Trivy + Kyverno  |   +------------+  +------------+  +------------+
| (Shift-Left Sec) |   | Prometheus |  |    Loki    |  |   Tempo    |
+------------------+   |   (TSDB)   |  | (Labels)   |  |  (Spans)   |
                       +-----+------+  +-----+------+  +-----+------+
                             |               |               |
                             +---------------+---------------+
                                             v
                               +---------------------------+
                               |  Grafana + Alertmanager   |
                               | (Dashboards & SLO Alerts) |
                               +---------------------------+`,
    },
    sections: [
        {
            id: 'three-pillars-red-use',
            title: 'Metrics, Logs & Traces: The Three Pillars + RED & USE Methods',
            level: 'beginner',
            summary:
                'Understand how Metrics, Logs, and Traces solve different halves of an outage, how RED and USE structure dashboards, and how OpenTelemetry unifies telemetry collection.',
            paragraphs: [
                'Monitoring tells you whether a known failure mode is happening; observability lets you ask arbitrary questions about unknown failure modes without deploying new code. Production observability relies on three correlated telemetry signals. Metrics are compact numeric time series ideal for alerting, SLO calculations, and long-term capacity trends—they tell you WHAT is degraded. Logs are timestamped, structured event records containing rich context like stack traces and validation errors—they tell you WHY a request failed. Distributed Traces represent a request as a causal tree of spans across microservices, queues, and databases—they show WHERE latency or errors originated along the critical path.',
                'To avoid staring at hundreds of unorganized graphs during an incident, experienced engineers organize dashboards around two complementary methodologies. Use the RED method (Rate, Errors, Duration) for every request-driven microservice: how many requests per second arrive, what percentage fail, and how long they take at p50/p95/p99. Use the USE method (Utilization, Saturation, Errors) for every underlying infrastructure resource (CPU, memory, disk I/O, network queues): how busy the resource is, how much work is queued waiting for it, and whether hardware or kernel errors occurred. RED reveals customer pain; USE pinpoints the host or container bottleneck causing it.',
                'OpenTelemetry (OTel) eliminates vendor lock-in by standardizing how all three signals are generated, correlated, and routed. Services propagate the W3C traceparent HTTP header (version-traceId-parentSpanId-flags) across downstream calls and inject that same trace_id into structured JSON logs and Prometheus exemplars. Instead of shipping telemetry directly to storage backends, workloads send OTLP traffic to an OpenTelemetry Collector pipeline (Receivers -> Processors -> Exporters), where batching, memory limits, PII redaction, and tail-based sampling happen centrally.',
            ],
            diagram: {
                title: 'W3C traceparent Context Propagation Across Microservices',
                caption:
                    'Every hop preserves the same 128-bit Trace ID while creating a new 64-bit Span ID referencing its caller.',
                ascii: `Client
  | HTTP POST /checkout
  v
+---------------------+  traceparent: 00-4bf92f...36-00f067...b7-01
|   API Gateway       |  Span A (root)          [182ms total]
+----------+----------+
           | gRPC CreateOrder
           v
+---------------------+  traceparent: 00-4bf92f...36-a1b2c3...99-01
|   Checkout Service  |  Span B (parent: A)     [165ms]
+----------+----------+
           | SQL INSERT orders
           v
+---------------------+  Log line includes: {"trace_id":"4bf92f...36"}
|   PostgreSQL DB     |  Span C (parent: B)     [140ms <- bottleneck!]
+---------------------+`,
            },
            example: {
                title: 'OpenTelemetry Collector Pipeline Configuration',
                language: 'yaml',
                code: `receivers:
    otlp:
        protocols:
            grpc:
                endpoint: 0.0.0.0:4317
            http:
                endpoint: 0.0.0.0:4318

processors:
    memory_limiter:
        check_interval: 1s
        limit_mib: 512
    batch:
        send_batch_size: 1024
        timeout: 5s

exporters:
    prometheusremotewrite:
        endpoint: http://prometheus:9090/api/v1/write
    otlphttp/loki:
        endpoint: http://loki:3100/otlp
    otlp/tempo:
        endpoint: tempo:4317
        tls:
            insecure: true

service:
    pipelines:
        metrics:
            receivers: [otlp]
            processors: [memory_limiter, batch]
            exporters: [prometheusremotewrite]
        logs:
            receivers: [otlp]
            processors: [memory_limiter, batch]
            exporters: [otlphttp/loki]
        traces:
            receivers: [otlp]
            processors: [memory_limiter, batch]
            exporters: [otlp/tempo]`,
                walkthrough:
                    'All applications emit a single protocol (OTLP on port 4317/4318). The memory_limiter processor always runs first to prevent OOM crashes during traffic spikes, followed by batch to reduce network overhead. Exporters then fan each signal out to Prometheus, Loki, and Tempo without changing a single line of application code.',
            },
            keyTakeaways: [
                'Use Metrics for fast alerting and trends, Traces to isolate slow service hops, and Logs to inspect exact error payloads.',
                'Apply RED (Rate, Errors, Duration) to microservices and USE (Utilization, Saturation, Errors) to compute, storage, and network resources.',
                'Propagate W3C traceparent headers and emit trace_id in JSON logs so engineers can jump from a failing metric spike straight to the exact trace and log lines.',
                'Run an OpenTelemetry Collector with memory_limiter and batch processors to decouple instrumentation from storage backends.',
            ],
        },
        {
            id: 'promql-logql-cardinality',
            title: 'PromQL & LogQL Internals: Counters, Histograms & Label Cardinality',
            level: 'beginner',
            summary:
                'Master Prometheus pull-based TSDB mechanics, rate() vs irate(), classic and native histograms, Loki label-only indexing, and how to prevent cardinality explosions.',
            paragraphs: [
                'Prometheus operates on a pull-based architecture: targets expose current metric state on an HTTP /metrics endpoint, and Prometheus scrapes them on a fixed interval (commonly 15s or 30s). Each unique combination of metric name plus label key-value pairs defines one active time series stored in the TSDB head block and Write-Ahead Log (WAL). Counters only increment (resetting to 0 on pod restarts), Gauges move freely up and down, and Classic Histograms record distributions across cumulative _bucket{le="..."} series alongside _sum and _count. Newer Prometheus Native Histograms pack dynamic exponential buckets into a single time series, cutting histogram cardinality by an order of magnitude while improving quantile accuracy.',
                'Writing accurate PromQL requires understanding how range vectors behave. Always wrap counters in rate() or increase(), which automatically detect and adjust for pod restarts. Use rate(metric[5m]) (or [$__rate_interval] in Grafana) for dashboards and alerting because it averages across every sample in the window and resists single-scrape jitter. Reserve irate()—which inspects only the last two data points—for ad-hoc high-resolution debugging of bursty traffic; never use irate() in alerts because a brief micro-spike or missed scrape causes flapping. For Classic Histograms, always aggregate buckets with sum by (le) before calling histogram_quantile(); with Native Histograms, you can pass rate(metric[5m]) directly into histogram_quantile().',
                'Grafana Loki takes a deliberately minimalist approach to log storage: unlike Elasticsearch, Loki does NOT full-text index every word in your logs. Instead, it indexes only a small set of stream labels (such as cluster, namespace, and app) and stores compressed raw log chunks in cheap object storage (S3/GCS). LogQL queries first narrow streams with label selectors, apply fast line filters (|=, !=), parse structured payloads on the fly (| json, | logfmt, | pattern), and optionally convert numeric fields into metrics using unwrap. Because both Prometheus TSDB memory and Loki chunk indexes scale with unique label combinations, putting unbounded values like user_id, trace_id, or raw UUID URLs into labels causes catastrophic cardinality blowups.',
            ],
            example: {
                title: 'Classic vs. Native Histograms in PromQL + LogQL Metric Extraction',
                language: 'promql',
                code: `# 1. Classic Histogram p99 latency per service (MUST keep "le" label!)
histogram_quantile(
    0.99,
    sum by (le, service) (
        rate(http_request_duration_seconds_bucket{env="prod"}[5m])
    )
)

# 2. Prometheus Native Histogram p99 latency (single time series, no "le")
histogram_quantile(
    0.99,
    sum by (service) (
        rate(http_request_duration_seconds{env="prod"}[5m])
    )
)

# 3. Loki LogQL: extract p95 DB query duration from JSON logs by endpoint
quantile_over_time(
    0.95,
    {namespace="prod", app="checkout"}
        |= "db_query"
        | json
        | unwrap duration_ms [5m]
) by (endpoint)`,
                walkthrough:
                    'Query 1 sums cumulative _bucket counters across all pods while preserving le so Prometheus can interpolate the true global p99. Query 2 shows how Native Histograms simplify the exact same calculation without bucket label explosion. Query 3 demonstrates Loki filtering by indexed labels first, pre-filtering lines containing db_query before JSON parsing, and unwrapping a numeric field into a time-series quantile.',
            },
            keyTakeaways: [
                'Use rate() for alerts and SLOs; reserve irate() strictly for short-window interactive troubleshooting of spiky counters.',
                'Classic Histograms require sum by (le) before histogram_quantile(); Native Histograms store exponential buckets in one series and drop the le grouping.',
                'Loki indexes only stream labels and scans compressed chunks on demand—place line filters (|=) before | json parsers for maximum query speed.',
                'Keep labels strictly bounded (env, service, status_class, route_template); never put user_id, IP addresses, or trace_id into Prometheus or Loki labels.',
            ],
        },
        {
            id: 'sre-slis-slos-burn-rate',
            title: 'SRE in Practice: SLIs, SLOs, Burn-Rate Alerts & Blameless Postmortems',
            level: 'intermediate',
            summary:
                'Translate user happiness into measurable SLIs, manage release velocity with Error Budgets, configure Google SRE multi-window burn-rate alerts, and run blameless postmortems.',
            paragraphs: [
                'Site Reliability Engineering replaces gut-feel operations with quantitative reliability targets. Start with an SLI (Service Level Indicator): a ratio of good events over valid events measured as close to the user as possible—for example, the percentage of non-synthetic HTTP requests returning status < 500 within 300ms. An SLO (Service Level Objective) sets the internal reliability target for that SLI over a rolling window (e.g., 99.9% over 30 days), while an SLA (Service Level Agreement) is the external legal contract with looser thresholds and customer remedies. The inverse of your SLO is your Error Budget: a 99.9% 30-day SLO grants a 0.1% error budget (43.2 minutes of complete downtime, or 1,000 failed requests per million). When budget remains, teams ship rapidly; when budget is exhausted, feature launches freeze in favor of reliability hardening.',
                'Naive static alerts ("error rate > 1% for 5 minutes") either page engineers for meaningless two-minute blips or miss slow, steady regressions that silently drain the entire monthly budget. The Google SRE Workbook solves this with Multi-Window, Multi-Burn-Rate alerting. Burn rate measures how fast error budget is disappearing relative to the SLO window: a 1x burn rate consumes 100% of the 30-day budget in 30 days, while a 14.4x burn rate burns 2% of the entire monthly budget in just 1 hour (exhausting it in ~2 days). Every alert pairs a long window (e.g., 1h or 6h) for high precision with a short window (1/12th as long, e.g., 5m or 30m) using logical AND so alerts fire quickly on real incidents and auto-resolve within minutes once a rollback succeeds.',
                'When an incident does occur, disciplined execution minimizes customer impact and maximizes organizational learning. Assign clear roles immediately: an Incident Commander coordinates decisions and keeps channels focused, a Communications Lead updates stakeholders and status pages, and Subject Matter Experts diagnose and mitigate. After service is restored, write a Blameless Postmortem for every significant SLO breach. Assume engineers acted rationally with the information they had; focus on systemic contributing factors—missing canary checks, ambiguous runbooks, unguarded database migrations—and commit to concrete, owned, time-bound remediation tasks.',
            ],
            diagram: {
                title: 'Multi-Window, Multi-Burn-Rate Alerting Tiers (30-Day 99.9% SLO)',
                caption:
                    'Combining long and short windows catches both catastrophic outages and slow error leaks without alert fatigue.',
                ascii: `Burn Rate | Budget Used | Long + Short Win | Action  | Exhausts In
----------+-------------+------------------+---------+------------
  14.4x   |  2% in 1h   |  1h AND 5m       | PAGE    | ~2.1 days
   6.0x   |  5% in 6h   |  6h AND 30m      | PAGE    | ~5.0 days
   3.0x   | 10% in 24h  | 24h AND 2h       | TICKET  | ~10 days
   1.0x   | 10% in 3d   |  3d AND 6h       | TICKET  |  30 days`,
            },
            example: {
                title: 'Prometheus Multi-Window SLO Burn-Rate Alert Rule',
                language: 'yaml',
                code: `groups:
    - name: checkout-slo-burn-rate
      rules:
          # Fast Burn: 14.4x rate on 99.9% SLO (error budget = 0.001)
          - alert: CheckoutFastErrorBudgetBurn
            expr: |
                (
                  sum(rate(http_requests_total{service="checkout",status=~"5.."}[1h]))
                  /
                  sum(rate(http_requests_total{service="checkout"}[1h]))
                ) > (14.4 * 0.001)
                and
                (
                  sum(rate(http_requests_total{service="checkout",status=~"5.."}[5m]))
                  /
                  sum(rate(http_requests_total{service="checkout"}[5m]))
                ) > (14.4 * 0.001)
            for: 2m
            labels:
                severity: page
                service: checkout
            annotations:
                summary: "Checkout burning 30d error budget at >14.4x"
                description: "2% of monthly budget consumed in 1h; check recent deploys and traces."`,
                walkthrough:
                    'For a 99.9% SLO, the allowed error fraction is 0.001. Multiplying by 14.4 sets the fast-burn threshold at 1.44% 5xx errors. Requiring BOTH the 1h and 5m ratios to exceed 1.44% guarantees the incident is genuinely ongoing—as soon as a rollback drops the 5m rate below 1.44%, the alert resolves automatically instead of staying noisy for another hour.',
            },
            keyTakeaways: [
                'Define SLIs as user-facing good/valid event ratios, set internal SLOs tighter than external SLAs, and govern release risk with Error Budgets.',
                'Aiming for 100% reliability is an anti-pattern: the last 0.01% costs exponentially more and slows product iteration.',
                'Use multi-window burn-rate alerts (long window AND short window) so critical pages trigger fast, ignore tiny blips, and auto-resolve right after mitigation.',
                'Run blameless postmortems focused on systemic guardrails and missing automation rather than punishing individual engineers.',
            ],
        },
        {
            id: 'devsecops-secrets-policy-sbom',
            title: 'DevSecOps Architecture: Secrets Management, Admission Policies & SBOMs',
            level: 'intermediate',
            summary:
                'Eliminate hardcoded credentials with Vault and SOPS, secure container supply chains with Trivy SBOMs and Cosign signatures, and enforce Kubernetes security with Kyverno.',
            paragraphs: [
                'DevSecOps shifts security left by embedding automated, version-controlled checks throughout the delivery pipeline rather than running manual security reviews right before production launch. Every commit, container build, Helm chart, and Kubernetes API request passes through deterministic policy gates. When a developer accidentally opens a PR with an exposed API token, a root container, or a critical unpatched OpenSSL CVE, fast CI feedback catches it in seconds—long before an attacker can exploit it in production.',
                'Secrets management is the highest-leverage DevSecOps control. Native Kubernetes Secrets are only Base64-encoded (trivially decoded by anyone with git or etcd access) and must never be committed in plaintext. Modern teams pair two patterns: HashiCorp Vault issues short-lived, dynamic credentials (such as per-pod PostgreSQL users with automatic TTL revocation) authenticated via Kubernetes ServiceAccount JWT/OIDC tokens and synced through External Secrets Operator or Vault Agent; meanwhile, Mozilla SOPS encrypts only the sensitive values inside GitOps YAML files using Cloud KMS, Vault Transit, or Age keys, keeping YAML structure diffable in pull requests while protecting secrets at rest.',
                'Securing the software supply chain requires verifying both what is inside your artifacts and what is allowed to run in your cluster. During CI, generate a CycloneDX or SPDX Software Bill of Materials (SBOM) and scan images and IaC manifests with Trivy, then cryptographically sign approved digests using Sigstore Cosign. Finally, deploy a Kubernetes Admission Controller like Kyverno (native YAML policies) or OPA Gatekeeper (Rego) inside the cluster. Every pod creation request hits the validating webhook before scheduling, automatically blocking privileged containers, root UIDs, mutable :latest image tags, and unsigned images.',
            ],
            example: {
                title: 'Kyverno ClusterPolicy Enforcing Non-Root Workloads & Disallowing :latest',
                language: 'yaml',
                code: `apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
    name: baseline-pod-security
spec:
    validationFailureAction: Enforce
    background: true
    rules:
        - name: require-non-root-and-no-privesc
          match:
              any:
                  - resources:
                        kinds: ["Pod"]
          validate:
              message: "Containers must set runAsNonRoot: true and allowPrivilegeEscalation: false."
              pattern:
                  spec:
                      containers:
                          - securityContext:
                                runAsNonRoot: true
                                allowPrivilegeEscalation: false
        - name: disallow-latest-tag
          match:
              any:
                  - resources:
                        kinds: ["Pod"]
          validate:
              message: "Mutable :latest image tags are forbidden; pin an immutable version or digest."
              pattern:
                  spec:
                      containers:
                          - image: "!*:latest"`,
                walkthrough:
                    'When validationFailureAction is set to Audit during initial rollout, Kyverno generates PolicyReports showing existing non-compliant workloads without breaking deployments. Once teams remediate violations, switching to Enforce rejects non-compliant Pods synchronously at the Kubernetes API server before kube-scheduler ever runs them.',
            },
            keyTakeaways: [
                'Base64 in Kubernetes Secrets is encoding, not encryption—use HashiCorp Vault for dynamic leased secrets and SOPS with KMS/Vault Transit for GitOps manifests.',
                'Generate CycloneDX or SPDX SBOMs during CI builds so you can answer "which production images contain CVE-XXXX?" in seconds without rebuilding.',
                'Scan containers and IaC in CI with Trivy, sign immutable image digests with Cosign, and verify them at admission time.',
                'Roll out Kyverno or OPA Gatekeeper policies in Audit mode first to surface drift, then flip to Enforce to guarantee runtime compliance.',
            ],
        },
    ],
    commandCheatsheet: [
        {
            id: 'promql-histogram-p99',
            command:
                'histogram_quantile(0.99, sum by (le, service) (rate(http_request_duration_seconds_bucket{env="prod"}[5m])))',
            category: 'PromQL & Metrics',
            level: 'beginner',
            description:
                'Computes the true fleet-wide 99th-percentile HTTP latency per service from classic Prometheus histogram buckets over a 5-minute rolling window.',
            flags: [
                {
                    flag: '0.99',
                    meaning: 'Target quantile (0.50 = median, 0.95 = p95, 0.99 = p99).',
                },
                {
                    flag: 'sum by (le, service)',
                    meaning:
                        'Aggregates bucket counters across all pods while preserving the mandatory le (less-than-or-equal) bucket boundary label.',
                },
                {
                    flag: 'rate(...[5m])',
                    meaning:
                        'Converts cumulative bucket counters into per-second rates while automatically compensating for pod restarts.',
                },
            ],
            exampleOutput: `{service="api-gateway"}   0.142
{service="checkout"}      0.487
{service="payments"}      0.219`,
            whenToUse:
                'Use on RED dashboards and latency SLO queries whenever tracking tail latency across replicated pods.',
        },
        {
            id: 'promql-error-rate-ratio',
            command:
                'sum by (service) (rate(http_requests_total{status=~"5.."}[5m])) / sum by (service) (rate(http_requests_total[5m])) * 100',
            category: 'PromQL & Metrics',
            level: 'beginner',
            description:
                'Calculates the 5xx server error percentage per microservice over the last 5 minutes as an availability SLI.',
            flags: [
                {
                    flag: 'status=~"5.."',
                    meaning: 'Regex label matcher selecting all 5xx HTTP status codes.',
                },
                {
                    flag: 'sum by (service)',
                    meaning:
                        'Aligns numerator and denominator label sets so PromQL vector division matches each service cleanly.',
                },
                {
                    flag: '* 100',
                    meaning: 'Converts the raw 0..1 error ratio into a human-readable percentage.',
                },
            ],
            exampleOutput: `{service="api-gateway"}   0.04
{service="checkout"}      1.82
{service="inventory"}     0.00`,
            whenToUse:
                'Use immediately during incident triage to spot which downstream service is spiking server errors after a deployment.',
        },
        {
            id: 'promql-cardinality-audit',
            command: 'topk(10, count by (__name__) ({__name__=~".+"}))',
            category: 'PromQL & Metrics',
            level: 'intermediate',
            description:
                'Identifies the top 10 highest-cardinality metric names in Prometheus TSDB to diagnose memory pressure and label explosions.',
            flags: [
                {
                    flag: 'topk(10, ...)',
                    meaning: 'Returns only the 10 largest series counts.',
                },
                {
                    flag: 'count by (__name__)',
                    meaning:
                        'Counts active time series grouped by the internal Prometheus metric name label.',
                },
                {
                    flag: '{__name__=~".+"}',
                    meaning: 'Selects all active series currently loaded in the TSDB.',
                },
            ],
            exampleOutput: `{__name__="http_request_duration_seconds_bucket"}   184320
{__name__="grpc_server_handled_total"}               42150
{__name__="container_network_receive_bytes_total"}   19840`,
            whenToUse:
                'Run when Prometheus RAM usage climbs unexpectedly, scrape durations slow down, or after onboarding a newly instrumented microservice.',
        },
        {
            id: 'loki-logcli-query',
            command:
                'logcli query \'{namespace="prod", app="checkout"} |= "ERROR" | json | status >= 500 | line_format "{{.trace_id}} {{.status}} {{.msg}}"\' --since=30m --limit=20',
            category: 'Loki & OTel',
            level: 'beginner',
            description:
                'Queries Grafana Loki from the CLI, filtering by indexed labels and raw text before parsing JSON fields and extracting trace IDs.',
            flags: [
                {
                    flag: '|= "ERROR"',
                    meaning:
                        'Fast raw-string line filter executed before JSON parsing to drastically reduce scan cost.',
                },
                {
                    flag: '| json | status >= 500',
                    meaning: 'Parses structured JSON log payloads and filters numerically on status.',
                },
                {
                    flag: '--since=30m --limit=20',
                    meaning: 'Restricts the search window to the last 30 minutes and returns at most 20 lines.',
                },
            ],
            exampleOutput: `2026-03-30T14:21:08Z {app="checkout",namespace="prod"} 4bf92f3577b34da6a3ce929d0e0e4736 503 upstream payments timeout
2026-03-30T14:21:11Z {app="checkout",namespace="prod"} 9c18a4d20f7e41b983c210e9a54d2b11 500 db connection pool exhausted`,
            whenToUse:
                'Use during incident response to pull correlated trace_ids directly from failing production logs and jump into Tempo.',
        },
        {
            id: 'otel-traceparent-curl',
            command:
                'curl -i -H "traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01" https://api.prod.internal/v1/checkout',
            category: 'Loki & OTel',
            level: 'intermediate',
            description:
                'Sends a synthetic HTTP request carrying a sampled W3C traceparent header to verify end-to-end OpenTelemetry context propagation.',
            flags: [
                {
                    flag: '-i',
                    meaning: 'Displays response headers alongside the body to verify echoed trace/request headers.',
                },
                {
                    flag: '00-...-01',
                    meaning:
                        'W3C Trace Context format: version (00), 32-hex Trace ID, 16-hex Parent Span ID, and sampled flag (01).',
                },
            ],
            exampleOutput: `HTTP/2 200
content-type: application/json
x-trace-id: 4bf92f3577b34da6a3ce929d0e0e4736

{"orderId":"ord_99182","status":"confirmed"}`,
            whenToUse:
                'Use when debugging broken distributed traces to prove whether an ingress proxy, service mesh, or SDK is stripping W3C traceparent headers.',
        },
        {
            id: 'vault-dynamic-db-creds',
            command: 'vault read database/creds/app-readonly',
            category: 'Secrets & Vault',
            level: 'intermediate',
            description:
                'Generates a unique, short-lived database username and password from HashiCorp Vault with automatic lease expiration.',
            flags: [
                {
                    flag: 'database/creds/app-readonly',
                    meaning:
                        'Vault dynamic database secrets engine path bound to a least-privilege SQL role.',
                },
            ],
            exampleOutput: `Key                Value
---                -----
lease_id           database/creds/app-readonly/f8a2b1c9-41de-7f9a
lease_duration     1h
lease_renewable    true
password           A1b-9xPq2Lm7VzR4kN8w
username           v-oidc-app-read-k9x2p1-1774880400`,
            whenToUse:
                'Use instead of shared static database accounts so every pod or engineer gets auditable credentials that self-revoke automatically.',
        },
        {
            id: 'sops-encrypt-vault-transit',
            command:
                'sops --encrypt --in-place --hc-vault-transit https://vault.internal:8200/v1/transit/keys/gitops-sops secrets.prod.yaml',
            category: 'Secrets & Vault',
            level: 'beginner',
            description:
                'Encrypts YAML secret values in place using Mozilla SOPS backed by HashiCorp Vault Transit KMS so the file is safe to commit to Git.',
            flags: [
                {
                    flag: '--encrypt --in-place',
                    meaning: 'Encrypts only secret values while preserving YAML keys and overwriting the file safely.',
                },
                {
                    flag: '--hc-vault-transit',
                    meaning: 'Uses a central Vault Transit encryption key rather than storing raw PGP keys on laptops.',
                },
            ],
            exampleOutput: `stringData:
  db_password: ENC[AES256_GCM,data:9kLmX7qP...,iv:a1b2c3...,tag:9z8y7x...,type:str]
sops:
  hc_vault:
    - vault_address: https://vault.internal:8200
      engine_path: transit
      key_name: gitops-sops`,
            whenToUse:
                'Use in GitOps repositories (Argo CD / Flux) whenever Kubernetes manifests must hold encrypted configuration alongside application code.',
        },
        {
            id: 'trivy-image-gate-sbom',
            command:
                'trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 registry.internal/checkout:v2.4.1',
            category: 'Security & Policy',
            level: 'beginner',
            description:
                'Scans a container image for OS and language package vulnerabilities and fails the CI pipeline if actionable High or Critical CVEs exist.',
            flags: [
                {
                    flag: '--severity HIGH,CRITICAL',
                    meaning: 'Limits reported findings to high-impact severities to avoid noisy low-risk build failures.',
                },
                {
                    flag: '--ignore-unfixed',
                    meaning: 'Skips CVEs that have no upstream vendor patch yet so builds fail only on actionable fixes.',
                },
                {
                    flag: '--exit-code 1',
                    meaning: 'Returns a non-zero exit code when matching vulnerabilities are detected, blocking CI promotion.',
                },
            ],
            exampleOutput: `registry.internal/checkout:v2.4.1 (debian 12.9)
Total: 2 (HIGH: 1, CRITICAL: 1)

+---------+---------------+----------+-------------------+---------------+
| LIBRARY | VULNERABILITY | SEVERITY | INSTALLED VERSION | FIXED VERSION |
+---------+---------------+----------+-------------------+---------------+
| openssl | CVE-2026-1102 | CRITICAL | 3.0.13-1          | 3.0.16-1      |
| stdlib  | CVE-2025-4991 | HIGH     | 1.23.4            | 1.23.7        |
+---------+---------------+----------+-------------------+---------------+`,
            whenToUse:
                'Run as a mandatory CI build gate right before pushing images to production registries (pair with --format cyclonedx --output sbom.json to archive SBOMs).',
        },
        {
            id: 'kyverno-cli-apply',
            command:
                'kyverno apply policies/baseline-pod-security.yaml --resource manifests/checkout-deploy.yaml',
            category: 'Security & Policy',
            level: 'intermediate',
            description:
                'Evaluates a Kubernetes Kyverno ClusterPolicy locally against deployment manifests in CI before anything is submitted to a live cluster.',
            flags: [
                {
                    flag: 'apply <policy>',
                    meaning: 'Dry-runs validation, mutation, or generation rules offline without needing cluster credentials.',
                },
                {
                    flag: '--resource <manifest>',
                    meaning: 'Path to the Kubernetes YAML file or directory of manifests to validate.',
                },
            ],
            exampleOutput: `Applying 2 policy rule(s) to 1 resource(s)...

policy baseline-pod-security -> resource prod/Deployment/checkout failed:
1. require-non-root-and-no-privesc: validation error: Containers must set runAsNonRoot: true and allowPrivilegeEscalation: false.

pass: 1, fail: 1, warn: 0, error: 0, skip: 0`,
            whenToUse:
                'Run in pull-request CI pipelines so developers fix Kubernetes security policy violations before Argo CD or kubectl hits the admission webhook.',
        },
    ],
    comparisons: [
        {
            title: 'Metrics vs. Logs vs. Traces',
            columns: ['Metrics (Prometheus)', 'Logs (Loki)', 'Traces (Tempo / OTel)'],
            rows: [
                [
                    'Answers WHAT is hurting (error spikes, saturation, p99 trends)',
                    'Answers WHY a specific event failed (stack traces, validation errors)',
                    'Answers WHERE time went across downstream service hops',
                ],
                [
                    'Compact numeric time series stored in TSDB blocks',
                    'Indexed metadata labels pointing to compressed raw log chunks',
                    'Directed tree of parent-child spans linked by a 128-bit Trace ID',
                ],
                [
                    'Cost driven by label cardinality (unique time series count)',
                    'Cost driven by raw log volume and label index churn',
                    'Cost driven by trace sampling rate and span count per request',
                ],
                [
                    'Best for SLOs, multi-window burn-rate alerts, and long-term capacity',
                    'Best for forensic debugging, audit trails, and exact error payloads',
                    'Best for hunting N+1 queries, retry storms, and cross-service latency',
                ],
                [
                    'Correlates via Prometheus Exemplars attached to histogram buckets',
                    'Correlates via trace_id field embedded in structured JSON logs',
                    'Correlates via W3C traceparent HTTP/gRPC propagation headers',
                ],
            ],
        },
        {
            title: 'Static Threshold Alerts vs. Multi-Window SLO Burn-Rate Alerts',
            columns: [
                'Dimension',
                'Static Threshold Alerts',
                'Multi-Window Burn-Rate Alerts',
            ],
            rows: [
                [
                    'Trigger condition',
                    'Fixed limit such as CPU > 80% or 5xx > 1% for 5m',
                    'Budget burn rate > 14.4x across BOTH long (1h) and short (5m) windows',
                ],
                [
                    'Customer-impact alignment',
                    'Low — frequently pages even when users experience zero errors',
                    'High — directly tracks user-facing availability and latency SLIs',
                ],
                [
                    'Alert noise & reset speed',
                    'Flaps on transient bursts or lingers long after recovery',
                    'Filters brief blips via long window; resolves rapidly via short window',
                ],
                [
                    'Severity routing',
                    'Subjective per-team guesswork on page vs. ticket thresholds',
                    'Quantitative: fast/moderate burn = Page; slow burn = Ticket',
                ],
                [
                    'Scaling with traffic growth',
                    'Breaks as traffic scales and requires constant manual tuning',
                    'Ratio-based math adapts automatically from 10 RPS to 100k RPS',
                ],
            ],
        },
    ],
    commonPitfalls: [
        {
            mistake:
                'Putting high-cardinality values like user_id, trace_id, IP addresses, or raw URL paths (/orders/94821) into Prometheus or Loki labels.',
            whyItHappens:
                'Engineers treat metric and log labels like SQL columns so they can slice dashboards by any customer or request ID.',
            betterPractice:
                'Normalize URLs into bounded route templates (/orders/:id), keep high-cardinality IDs inside structured JSON log bodies or OpenTelemetry span attributes, and audit Prometheus series growth regularly with topk(10, count by (__name__)).',
        },
        {
            mistake:
                'Paging on-call engineers for infrastructure causes like CPU > 80% or pod restarts instead of user-facing symptoms.',
            whyItHappens:
                'Infrastructure metrics are easy to collect out of the box, so teams wire alerts to node CPU and memory before defining service SLIs.',
            betterPractice:
                'Page humans only on imminent or active user pain using SLO burn-rate alerts; keep USE metrics (CPU, memory, disk saturation) on diagnostic dashboards so responders can find the cause once paged.',
        },
        {
            mistake:
                'Averaging pre-computed percentiles like avg(p99_latency) across pods, endpoints, or regions.',
            whyItHappens:
                'Taking the average of an already-exported p99 gauge looks intuitive and renders a smooth line in Grafana.',
            betterPractice:
                'Percentiles are mathematically non-additive—an average of p99s hides extreme outliers on hot shards. Always export raw Prometheus histograms, sum the _bucket counters across pods with sum by (le) (or use Native Histograms), and compute histogram_quantile() last.',
        },
        {
            mistake:
                'Committing Base64-encoded Kubernetes Secrets to Git or running Kyverno/OPA policies permanently in Audit mode.',
            whyItHappens:
                'Teams assume Base64 obscures secrets in private repos and leave admission controllers in Audit mode out of fear of breaking deployments.',
            betterPractice:
                'Encrypt GitOps secrets with SOPS + KMS/Vault Transit or inject dynamic Vault credentials via External Secrets Operator, and enforce a clear timeline to move Kyverno policies from Audit to Enforce after remediating existing violations.',
        },
    ],
};
