import type { RoadmapTopic } from '../../../types/roadmap';

export const observabilityDevsecopsTopic: RoadmapTopic = {
    id: 'observability-devsecops',
    order: 9,
    phase: 'Phase 3 · Scale & Reliability',
    title: 'Observability, SRE & DevSecOps',
    shortTitle: 'Observability & Sec',
    tagline:
        'Operate production systems with confidence using OpenTelemetry, Prometheus, Loki, SLO error budgets, zero-trust secrets, and policy-as-code guardrails.',
    estimatedWeeks: '4–5 weeks',
    overview:
        'Deploying workloads to Kubernetes and the cloud is only half the battle—keeping them fast, reliable, and secure under real production traffic is what separates junior operators from trusted middle-level DevOps and SRE engineers. This topic unites the three pillars of observability (metrics, structured logs, and distributed traces via OpenTelemetry), Google SRE reliability engineering (SLIs, SLOs, error budgets, and blameless postmortems), and shift-left DevSecOps (Vault, External Secrets Operator, SOPS, Kyverno policy-as-code, and Trivy supply-chain scanning).',
    juniorExpectation:
        'Instrument services with basic Prometheus metrics and structured JSON logs, build readable Grafana dashboards, query Loki logs during incidents, run Trivy image scans in CI, and avoid committing plaintext secrets by using SOPS or External Secrets Operator.',
    middleExpectation:
        'Architect vendor-neutral OpenTelemetry Collector pipelines with trace-to-log correlation and tail sampling, write cardinality-safe PromQL and multi-window SLO burn-rate alerts, lead incident response and blameless postmortems, manage dynamic Vault secrets with automated rotation, and enforce cluster-wide security policies with Kyverno and signed SBOMs.',
    prerequisites: [
        'Linux processes, systemd, and networking fundamentals',
        'Containerization with Docker and multi-stage builds',
        'Kubernetes workloads, RBAC, Services, and Helm',
        'CI/CD pipelines and GitOps deployment workflows',
    ],
    coreTools: [
        'Prometheus',
        'Grafana',
        'Loki',
        'OpenTelemetry',
        'Alertmanager',
        'HashiCorp Vault',
        'External Secrets Operator',
        'SOPS',
        'Kyverno',
        'Trivy',
    ],
    skills: [
        {
            id: 'obs-metrics-prometheus-grafana',
            title: 'Metrics Fundamentals with Prometheus & Grafana',
            level: 'beginner',
            estimatedHours: 10,
            summary:
                'Understand pull-based time-series monitoring, Prometheus metric types, Kubernetes service discovery, and clean Grafana dashboard design.',
            keyPoints: [
                'Choose the right metric type: Counter (monotonically increasing totals), Gauge (point-in-time values like memory or queue depth), Histogram (bucketed latency distributions), and Summary.',
                'Configure Kubernetes scraping via kube-prometheus-stack ServiceMonitor and PodMonitor CRDs rather than static target lists.',
                'Design Grafana dashboards around template variables (cluster, namespace, service) and top-down drill-down hierarchy instead of cluttered wall-of-graphs panels.',
                'Monitor Prometheus self-health (scrape duration, target up/down status, TSDB head series count, and WAL replay time).',
            ],
            commandsOrTools: [
                'prometheus',
                'promtool check config',
                'ServiceMonitor',
                'Grafana',
                'kube-prometheus-stack',
            ],
        },
        {
            id: 'obs-structured-logging-loki',
            title: 'Centralized Structured Logging with Loki & LogQL',
            level: 'beginner',
            estimatedHours: 8,
            summary:
                'Aggregate container logs cleanly in JSON format, keep index cardinality low in Grafana Loki, and query production errors rapidly with LogQL.',
            keyPoints: [
                'Emit single-line structured JSON logs to stdout/stderr containing timestamp, severity, service, message, and correlation fields (trace_id, span_id, request_id).',
                'Understand Loki architecture: only low-cardinality stream metadata (namespace, app, env) is indexed; high-cardinality fields stay inside log lines and are parsed at query time with | json.',
                'Ship logs reliably with Grafana Alloy, Promtail, or Fluent Bit while dropping noisy health-check endpoints and redacting PII or bearer tokens before ingestion.',
                'Use LogQL metric queries (rate, count_over_time, sum by) to turn structured error logs into quick charts during incident triage.',
            ],
            commandsOrTools: [
                'Grafana Loki',
                'LogQL',
                'Grafana Alloy',
                'Fluent Bit',
                'logcli',
            ],
        },
        {
            id: 'obs-promql-red-use-alertmanager',
            title: 'PromQL Mastery, RED/USE Methods & Alertmanager Routing',
            level: 'intermediate',
            estimatedHours: 14,
            summary:
                'Write accurate PromQL queries for service and infrastructure health, pre-aggregate heavy queries with recording rules, and route actionable alerts.',
            keyPoints: [
                'Apply the RED method (Rate, Errors, Duration) to request-driven microservices and the USE method (Utilization, Saturation, Errors) to nodes, disks, CPUs, and connection pools.',
                'Use rate() over at least 4x the scrape interval for alerts, compute accurate p95/p99 latency with histogram_quantile(0.99, sum by (le, service) (rate(...[5m]))), and handle missing series cleanly.',
                'Prevent cardinality explosions by stripping dynamic path IDs, user IDs, and client IPs from metric labels via relabel_configs or instrumentation normalization.',
                'Configure Alertmanager routing trees, grouping, inhibition rules (suppress pod alerts when a whole node is down), silences, and runbook links to eliminate alert storms.',
            ],
            commandsOrTools: [
                'PromQL',
                'promtool test rules',
                'PrometheusRule',
                'Alertmanager',
                'amtool',
            ],
        },
        {
            id: 'obs-opentelemetry-tracing',
            title: 'Distributed Tracing & Unified Telemetry with OpenTelemetry',
            level: 'intermediate',
            estimatedHours: 12,
            summary:
                'Standardize telemetry collection with vendor-neutral OpenTelemetry SDKs, Collector pipelines, tail-based sampling, and full signal correlation.',
            keyPoints: [
                'Propagate W3C Trace Context headers (traceparent, tracestate) across HTTP, gRPC, and async message queues so every microservice hop joins a single distributed trace.',
                'Deploy the OpenTelemetry Collector in a two-tier topology: lightweight DaemonSet agents for local metadata enrichment and a central Gateway tier for batching, filtering, and tail sampling.',
                'Apply tail-based sampling at the Collector gateway to retain 100% of error traces and high-latency p99 traces while sampling healthy baseline traffic to control storage costs.',
                'Link Prometheus histograms to Grafana Tempo traces via Exemplars and pivot directly from traces to correlated Loki logs using trace_id.',
            ],
            commandsOrTools: [
                'OpenTelemetry Collector',
                'OTLP',
                'Grafana Tempo',
                'Jaeger',
                'W3C traceparent',
            ],
        },
        {
            id: 'obs-sre-slos-postmortems',
            title: 'SLIs, SLOs, Error Budgets & Blameless Postmortems',
            level: 'intermediate',
            estimatedHours: 10,
            summary:
                'Align engineering reliability work with user experience through measurable service-level objectives, burn-rate alerting, and structured incident response.',
            keyPoints: [
                'Define user-centric SLIs (good events / valid events) for availability and latency at the edge/load-balancer layer rather than internal CPU metrics.',
                'Calculate error budgets (e.g., 99.9% over 30 days allows 43.2 minutes of downtime or 0.1% failed requests) and enforce error-budget policies that pause risky launches when depleted.',
                'Replace static threshold alerts with Google SRE multi-window, multi-burn-rate alerts (e.g., 14.4x over 1h/5m for critical pages, 6x over 6h/30m for tickets).',
                'Run calm incidents with explicit roles (Incident Commander, Ops Lead, Comms Lead) and write blameless postmortems focused on systemic contributing factors and tracked action items.',
            ],
            commandsOrTools: [
                'SLI / SLO',
                'Error Budgets',
                'Burn-Rate Alerts',
                'PagerDuty / Opsgenie',
                'Runbooks',
            ],
        },
        {
            id: 'obs-secrets-vault-eso-sops',
            title: 'Secrets Management with Vault, External Secrets Operator & SOPS',
            level: 'beginner',
            estimatedHours: 10,
            summary:
                'Eliminate hardcoded credentials and plaintext Kubernetes Secrets in Git using encryption-at-rest, centralized secret stores, and automated rotation.',
            keyPoints: [
                'Encrypt GitOps bootstrap or low-churn secrets in Git with Mozilla SOPS backed by age keys or Cloud KMS (AWS KMS / GCP KMS), decrypting only inside the cluster controller.',
                'Centralize runtime secrets in HashiCorp Vault or AWS Secrets Manager and authenticate workloads using short-lived Kubernetes ServiceAccount JWTs instead of static API keys.',
                'Sync external secrets declaratively into Kubernetes using External Secrets Operator (ClusterSecretStore / SecretStore + ExternalSecret) with automatic refresh intervals.',
                'Leverage Vault dynamic secret engines (PostgreSQL, AWS STS) to issue per-pod, short-lived credentials that automatically revoke when a workload terminates.',
            ],
            commandsOrTools: [
                'HashiCorp Vault',
                'External Secrets Operator',
                'sops',
                'age',
                'AWS Secrets Manager',
            ],
        },
        {
            id: 'obs-devsecops-policy-supply-chain',
            title: 'Shift-Left DevSecOps, Supply Chain & Policy-as-Code',
            level: 'intermediate',
            estimatedHours: 12,
            summary:
                'Automate vulnerability scanning, SBOM attestation, and Kubernetes admission guardrails so insecure images and manifests are blocked before production.',
            keyPoints: [
                'Scan container images, IaC (Terraform/Helm), and filesystems with Trivy in CI pipelines, failing builds on fixable CRITICAL/HIGH CVEs and generating CycloneDX/SPDX SBOMs.',
                'Sign container images and attach SBOM/provenance attestations with Cosign (Sigstore) using keyless OIDC identities in GitHub Actions or GitLab CI.',
                'Enforce Kubernetes security baselines at admission time with Kyverno or OPA Gatekeeper (Pod Security Standards Restricted profile, disallowing :latest tags, verifying image signatures).',
                'Prevent credential leaks pre-commit and in CI with Gitleaks, and roll out new policies in Audit mode before switching to Enforce mode to avoid disrupting active deployments.',
            ],
            commandsOrTools: [
                'Kyverno',
                'OPA Gatekeeper',
                'Trivy',
                'Cosign',
                'Gitleaks',
            ],
        },
    ],
    examples: [
        {
            id: 'ex-prometheus-slo-burn-rate',
            title: 'Multi-Window SLO Burn-Rate & RED PrometheusRule',
            level: 'intermediate',
            language: 'yaml',
            filename: 'checkout-slo-rules.yaml',
            description:
                'A production kube-prometheus-stack PrometheusRule defining RED recording rules for a 99.9% availability checkout API alongside Google SRE multi-window, multi-burn-rate alerts (14.4x fast burn page and 6x slow burn ticket).',
            code: `apiVersion: monitoring.coreos.com/v1
kind: PrometheusRule
metadata:
    name: checkout-api-slo-rules
    namespace: monitoring
    labels:
        release: kube-prometheus-stack
spec:
    groups:
        - name: checkout-api.recording
          interval: 30s
          rules:
              # RED Method: Request rate & p99 latency recording rules
              - record: service:http_requests:rate5m
                expr: |
                    sum by (service, namespace) (
                      rate(http_server_request_duration_seconds_count{service="checkout-api"}[5m])
                    )
              - record: service:http_request_duration_seconds:p99_5m
                expr: |
                    histogram_quantile(0.99,
                      sum by (le, service, namespace) (
                        rate(http_server_request_duration_seconds_bucket{service="checkout-api"}[5m])
                      )
                    )
              # Error ratio windows for 30-day 99.9% availability SLO (error budget = 0.001)
              - record: service:sli_error_ratio:rate5m
                expr: |
                    sum by (service) (rate(http_server_request_duration_seconds_count{service="checkout-api",http_response_status_code=~"5.."}[5m]))
                    /
                    clamp_min(sum by (service) (rate(http_server_request_duration_seconds_count{service="checkout-api"}[5m])), 1)
              - record: service:sli_error_ratio:rate30m
                expr: |
                    sum by (service) (rate(http_server_request_duration_seconds_count{service="checkout-api",http_response_status_code=~"5.."}[30m]))
                    /
                    clamp_min(sum by (service) (rate(http_server_request_duration_seconds_count{service="checkout-api"}[30m])), 1)
              - record: service:sli_error_ratio:rate1h
                expr: |
                    sum by (service) (rate(http_server_request_duration_seconds_count{service="checkout-api",http_response_status_code=~"5.."}[1h]))
                    /
                    clamp_min(sum by (service) (rate(http_server_request_duration_seconds_count{service="checkout-api"}[1h])), 1)
              - record: service:sli_error_ratio:rate6h
                expr: |
                    sum by (service) (rate(http_server_request_duration_seconds_count{service="checkout-api",http_response_status_code=~"5.."}[6h]))
                    /
                    clamp_min(sum by (service) (rate(http_server_request_duration_seconds_count{service="checkout-api"}[6h])), 1)

        - name: checkout-api.slo-alerts
          rules:
              # Critical Page: 14.4x burn rate consumes 2% of 30d budget in 1h (exhausts budget in 2 days)
              - alert: CheckoutErrorBudgetFastBurn
                expr: |
                    service:sli_error_ratio:rate1h{service="checkout-api"} > (14.4 * 0.001)
                    and
                    service:sli_error_ratio:rate5m{service="checkout-api"} > (14.4 * 0.001)
                for: 2m
                labels:
                    severity: critical
                    team: payments
                    slo: availability-99.9
                annotations:
                    summary: "Fast error budget burn on {{ $labels.service }}"
                    description: "Error ratio exceeds 1.44% (14.4x burn) over both 1h and 5m windows."
                    runbook_url: "https://runbooks.internal/payments/checkout-slo-burn"

              # Warning Ticket: 6x burn rate consumes 5% of 30d budget in 6h (exhausts budget in 5 days)
              - alert: CheckoutErrorBudgetSlowBurn
                expr: |
                    service:sli_error_ratio:rate6h{service="checkout-api"} > (6 * 0.001)
                    and
                    service:sli_error_ratio:rate30m{service="checkout-api"} > (6 * 0.001)
                for: 5m
                labels:
                    severity: warning
                    team: payments
                    slo: availability-99.9
                annotations:
                    summary: "Sustained slow error budget burn on {{ $labels.service }}"
                    description: "Error ratio exceeds 0.6% (6x burn) over 6h and 30m windows; investigate during business hours."
                    runbook_url: "https://runbooks.internal/payments/checkout-slo-burn"`,
        },
        {
            id: 'ex-otel-collector-pipeline',
            title: 'OpenTelemetry Collector Gateway Pipeline Config',
            level: 'intermediate',
            language: 'yaml',
            filename: 'otel-collector-config.yaml',
            description:
                'A production OpenTelemetry Collector gateway configuration that ingests OTLP traces, metrics, and logs, protects memory, strips sensitive headers, tail-samples errors and slow traces, and exports to Tempo, Prometheus, and Loki.',
            code: `receivers:
    otlp:
        protocols:
            grpc:
                endpoint: 0.0.0.0:4317
            http:
                endpoint: 0.0.0.0:4318

processors:
    # Always place memory_limiter first to prevent OOMKills under traffic bursts
    memory_limiter:
        check_interval: 1s
        limit_percentage: 80
        spike_limit_percentage: 25

    # Strip noisy health checks and sensitive attributes before exporting
    attributes/redact:
        actions:
            - key: http.request.header.authorization
              action: delete
            - key: db.statement.password
              action: hash

    # Keep 100% of error traces & slow (>500ms) traces; sample 10% of healthy traffic
    tail_sampling:
        decision_wait: 10s
        num_traces: 50000
        policies:
            - name: always-keep-errors
              type: status_code
              status_code:
                  status_codes: [ERROR]
            - name: always-keep-slow-requests
              type: latency
              latency:
                  threshold_ms: 500
            - name: probabilistic-healthy-baseline
              type: probabilistic
              probabilistic:
                  sampling_percentage: 10

    batch:
        send_batch_size: 4096
        timeout: 5s

exporters:
    otlp/tempo:
        endpoint: tempo-distributor.monitoring.svc.cluster.local:4317
        tls:
            insecure: false
            ca_file: /etc/otel/certs/ca.crt

    prometheusremotewrite:
        endpoint: http://prometheus-operated.monitoring.svc.cluster.local:9090/api/v1/write
        resource_to_telemetry_conversion:
            enabled: true

    otlphttp/loki:
        endpoint: http://loki-gateway.monitoring.svc.cluster.local/otlp

extensions:
    health_check:
        endpoint: 0.0.0.0:13133

service:
    extensions: [health_check]
    pipelines:
        traces:
            receivers: [otlp]
            processors: [memory_limiter, attributes/redact, tail_sampling, batch]
            exporters: [otlp/tempo]
        metrics:
            receivers: [otlp]
            processors: [memory_limiter, batch]
            exporters: [prometheusremotewrite]
        logs:
            receivers: [otlp]
            processors: [memory_limiter, attributes/redact, batch]
            exporters: [otlphttp/loki]`,
        },
        {
            id: 'ex-eso-vault-secret',
            title: 'External Secrets Operator Sync from HashiCorp Vault',
            level: 'beginner',
            language: 'yaml',
            filename: 'external-secret-vault.yaml',
            description:
                'A SecretStore using Vault Kubernetes Auth (zero static tokens) paired with an ExternalSecret that synchronizes database credentials into a namespace-scoped Kubernetes Secret every 15 minutes.',
            code: `apiVersion: external-secrets.io/v1beta1
kind: SecretStore
metadata:
    name: vault-backend
    namespace: payments
spec:
    provider:
        vault:
            server: "https://vault.security.svc.cluster.local:8200"
            path: "secret"
            version: "v2"
            caProvider:
                type: ConfigMap
                name: vault-ca-bundle
                key: ca.crt
            auth:
                kubernetes:
                    mountPath: "kubernetes"
                    role: "payments-eso-role"
                    serviceAccountRef:
                        name: "payments-eso-sa"
---
apiVersion: external-secrets.io/v1beta1
kind: ExternalSecret
metadata:
    name: checkout-db-credentials
    namespace: payments
spec:
    refreshInterval: "15m"
    secretStoreRef:
        name: vault-backend
        kind: SecretStore
    target:
        name: checkout-db-secret
        creationPolicy: Owner
        deletionPolicy: Retain
        template:
            type: Opaque
            data:
                DATABASE_URL: "postgres://{{ .username }}:{{ .password }}@pg-primary.payments.svc:5432/checkout?sslmode=require"
    data:
        - secretKey: username
          remoteRef:
              key: payments/prod/checkout-db
              property: username
        - secretKey: password
          remoteRef:
              key: payments/prod/checkout-db
              property: password`,
        },
        {
            id: 'ex-kyverno-security-policy',
            title: 'Kyverno ClusterPolicy Enforcing Non-Root & Pinned Image Tags',
            level: 'beginner',
            language: 'yaml',
            filename: 'require-nonroot-no-latest.yaml',
            description:
                'A Kubernetes-native Kyverno ClusterPolicy that blocks deployments running as root, disallowing privilege escalation and prohibiting mutable :latest or untagged container images.',
            code: `apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
    name: baseline-workload-hardening
    annotations:
        policies.kyverno.io/title: Require Non-Root and Immutable Image Tags
        policies.kyverno.io/category: Pod Security Standards (Restricted)
        policies.kyverno.io/severity: high
spec:
    validationFailureAction: Enforce
    background: true
    rules:
        - name: disallow-latest-and-untagged-images
          match:
              any:
                  - resources:
                        kinds:
                            - Pod
                        namespaces:
                            - payments
                            - checkout
                            - orders
          validate:
              message: "Container images must specify an explicit immutable tag or sha256 digest; ':latest' and untagged images are forbidden."
              pattern:
                  spec:
                      containers:
                          - image: "*:* & !*:latest"

        - name: require-run-as-nonroot-and-readonly-fs
          match:
              any:
                  - resources:
                        kinds:
                            - Pod
                        namespaces:
                            - payments
                            - checkout
                            - orders
          validate:
              message: "Containers must set runAsNonRoot=true, allowPrivilegeEscalation=false, readOnlyRootFilesystem=true, and drop ALL Linux capabilities."
              pattern:
                  spec:
                      securityContext:
                          runAsNonRoot: true
                      containers:
                          - securityContext:
                                allowPrivilegeEscalation: false
                                readOnlyRootFilesystem: true
                                capabilities:
                                    drop:
                                        - ALL`,
        },
    ],
    labs: [
        {
            title: 'Deploy Prometheus, Grafana & Loki and Instrument a Service with RED Metrics',
            level: 'beginner',
            duration: '90 minutes',
            objective:
                'Stand up a local observability stack on a kind Kubernetes cluster, scrape a demo HTTP API exposing Prometheus metrics and JSON logs, and build a Grafana dashboard that correlates request error spikes with Loki error logs.',
            steps: [
                'Create a local cluster with kind (`kind create cluster --name obs-lab`) and install `kube-prometheus-stack` and `loki-stack` (or `loki` + `alloy`) via Helm into the `monitoring` namespace.',
                'Deploy a sample HTTP service (such as `podinfo` or a small Go/Node API) that exposes `/metrics` with request count/duration histograms and prints JSON logs to stdout including a `request_id`.',
                'Create a `ServiceMonitor` manifest targeting the service labels and apply it so Prometheus begins scraping the pods automatically.',
                'Generate mixed traffic (200s and simulated 500s) using `hey` or a curl loop, then write PromQL queries in Grafana Explore for Request Rate, 5xx Error Ratio, and p95 Latency.',
                'Switch to the Loki data source in Grafana Explore and write a LogQL query `{namespace="default", app="demo-api"} | json | status >= 500` to isolate failing requests and save both panels into a version-controlled JSON dashboard.',
            ],
            verification:
                'Confirm the ServiceMonitor target shows `UP` in Prometheus (`/targets`), `sum(rate(http_requests_total[5m]))` returns live RPS, and running `kubectl port-forward svc/kube-prometheus-stack-grafana 3000:80 -n monitoring` displays synchronized RED graphs and structured Loki logs side by side.',
        },
        {
            title: 'Build an End-to-End SRE & DevSecOps Guardrail Pipeline on Kubernetes',
            level: 'intermediate',
            duration: '2.5 hours',
            objective:
                'Combine OpenTelemetry tracing, SLO burn-rate alerting, Vault + External Secrets Operator, Trivy scanning, and Kyverno admission control in a realistic production-style namespace.',
            steps: [
                'Install the OpenTelemetry Collector (via Helm) configured to receive OTLP traces, apply tail sampling for errors, and forward spans to Grafana Tempo while injecting `trace_id` into application JSON logs.',
                'Deploy HashiCorp Vault in dev/raft mode and install External Secrets Operator; configure Vault Kubernetes Auth, create a `SecretStore` and `ExternalSecret`, and verify the resulting Kubernetes `Secret` updates automatically when you rotate the value in Vault.',
                'Apply the `checkout-slo-rules.yaml` PrometheusRule and validate all PromQL recording and alert expressions offline using `promtool test rules` with synthetic failure series before loading them into Prometheus.',
                'Install Kyverno via Helm and apply the `baseline-workload-hardening` ClusterPolicy first in `Audit` mode to inspect existing PolicyReports, then flip to `Enforce` mode.',
                'Run `trivy image --severity HIGH,CRITICAL --exit-code 1` and `trivy image --format cyclonedx --output sbom.json` on your workload image, then attempt to deploy an insecure `:latest` root pod to confirm Kyverno blocks it at the API server.',
            ],
            verification:
                'Verify: (1) `kubectl get externalsecret -n payments` reports `STATUS=SecretSynced`, (2) `promtool test rules slo_test.yaml` exits 0, (3) Grafana Tempo displays an error trace that links directly to Loki logs via `trace_id`, and (4) `kubectl run bad --image=nginx:latest -n payments` is rejected by Kyverno with the custom policy message.',
        },
    ],
    troubleshooting: [
        {
            id: 'ts-prometheus-cardinality-oom',
            title: 'Prometheus OOMKilled & Slow Queries Due to Label Cardinality Explosion',
            level: 'intermediate',
            symptom:
                'The Prometheus pod repeatedly restarts with OOMKilled (Exit Code 137), Grafana dashboards time out after 30 seconds, and WAL replay takes over 10 minutes on startup.',
            rootCause:
                'A recent application release added unbounded dynamic values (`user_id` or raw URL paths like `/api/v1/orders/948271` instead of parameterized routes `/api/v1/orders/:id`) as Prometheus metric labels, creating millions of unique time series in the TSDB head block.',
            diagnosticSteps: [
                'Inspect Prometheus TSDB status via the UI (`/tsdb-status`) or API (`curl -s http://localhost:9090/api/v1/status/tsdb | jq .data.seriesCountByMetricName[:10]`) to identify the offending metric and label names.',
                'Run `topk(10, count by (__name__)({__name__=~".+"}))` and `topk(10, count by (path)(http_requests_total))` if Prometheus is reachable.',
                'Check pod memory pressure and eviction events with `kubectl describe pod prometheus-k8s-0 -n monitoring` and inspect `prometheus_tsdb_head_series`.',
                'Review recent Git commits to instrumentation middleware or ServiceMonitor `metricRelabelings` changes.',
            ],
            resolution:
                'Apply an emergency `metricRelabelings` `labeldrop` (or `action: drop` on the offending metric) in the `ServiceMonitor` to stop ingesting new high-cardinality series immediately, then fix the application instrumentation to normalize HTTP route templates and move high-cardinality identifiers (`user_id`, `order_id`) exclusively to structured logs and OpenTelemetry span attributes. Add a Prometheus alert on `prometheus_tsdb_head_series` growth rate to catch future regressions early.',
        },
        {
            id: 'ts-alert-fatigue-cpu-spikes',
            title: '3 AM On-Call Alert Fatigue from Symptomless CPU Threshold Paging',
            level: 'beginner',
            symptom:
                'On-call engineers are paged 5–10 times per week at night for `HighPodCPUUsage > 85%` during nightly ETL batch runs and HPA scale-up intervals, even though customer-facing latency and error rates remain completely normal.',
            rootCause:
                'Alerting rules are configured to page on low-level cause metrics (CPU utilization) with static thresholds instead of user-impacting symptoms (SLO error budget burn or checkout latency degradation), and Alertmanager lacks severity routing separation.',
            diagnosticSteps: [
                'Audit the last 30 days of Alertmanager / PagerDuty pages and classify each alert as actionable (required human intervention), self-healing noise, or duplicate.',
                'Correlate timestamps of the `HighPodCPUUsage` pages against checkout RED metrics (5xx rate, p99 latency) and HorizontalPodAutoscaler scaling events.',
                'Inspect Alertmanager configuration (`amtool config show`) to verify whether `severity: warning` and `severity: critical` routes are both pointing to the pager receiver.',
            ],
            resolution:
                'Downgrade resource utilization alerts (CPU, memory headroom) to non-paging `severity: warning` Slack/ticket notifications or remove them when HPA handles scaling automatically. Page on-call engineers strictly on user-facing multi-window SLO burn-rate alerts (availability and p99 latency) and hard failure states (CrashLoopBackOff with degraded replica count), attaching a concrete runbook URL to every paging rule.',
        },
        {
            id: 'ts-vault-secret-sync-and-log-leak',
            title: 'Service CrashLoopBackOff on Expired Vault Auth & Accidental Secret Leakage in Logs',
            level: 'intermediate',
            symptom:
                'After a database credential rotation, pods fail to start with `authentication failed for user` while `ExternalSecret` shows `SecretSyncedError`; meanwhile, a developer enabled debug logging to troubleshoot and accidentally exposed the connection string in centralized Loki logs.',
            rootCause:
                'The Vault Kubernetes Auth role bound to External Secrets Operator was missing read permissions on the updated KV v2 path (`secret/data/payments/prod/*`) or used an outdated ServiceAccount token reviewer JWT after a cluster certificate rotation, and the application printed raw environment/config objects at `DEBUG` level without Collector redaction.',
            diagnosticSteps: [
                'Check the ExternalSecret status and events: `kubectl describe externalsecret checkout-db-credentials -n payments` and `kubectl describe secretstore vault-backend -n payments`.',
                'Inspect ESO controller logs (`kubectl logs -n external-secrets deploy/external-secrets`) for HTTP 403 `permission denied` or `invalid JWT` responses from Vault.',
                'Verify the Vault policy and Kubernetes auth role mapping (`vault read auth/kubernetes/role/payments-eso-role` and `vault policy read payments-eso-policy`).',
                'Search Loki for leaked credentials (`{namespace="payments"} |= "postgres://"`) to determine the exact exposure window and affected secret versions.',
            ],
            resolution:
                'Fix the Vault Kubernetes Auth config and KV v2 path policy so ESO resumes clean synchronization (`STATUS=SecretSynced`), and force a rolling restart (e.g., via Stakater Reloader or pod template annotation checksum) so workloads pick up fresh credentials. Immediately treat the logged database password as compromised: rotate it in Vault, purge/expire the affected Loki log stream if retention policy allows, disable raw config dumping in application logging, and add an OpenTelemetry Collector / Fluent Bit redaction processor to mask secrets before ingestion.',
        },
    ],
    interviewQuestions: [
        {
            id: 'iq-obs-prometheus-metric-types',
            level: 'beginner',
            question:
                'What are the four Prometheus metric types, and why should you wrap a Counter in rate() instead of querying its raw value?',
            answer:
                'The four types are Counter (only goes up or resets to zero on restart, e.g., total HTTP requests), Gauge (goes up and down, e.g., memory bytes or active connections), Histogram (counts observations into configurable buckets like latency thresholds, enabling cross-instance p95/p99 calculation with histogram_quantile), and Summary (computes client-side quantiles that cannot be aggregated across pods). A raw Counter only shows the cumulative total since the process last restarted, which tells you nothing about current throughput and drops abruptly on pod restarts. Wrapping it in rate(metric[5m]) computes the per-second average increase over the window while automatically compensating for counter resets.',
            followUp:
                'When would you use increase() or irate() instead of rate(), and what is the danger of using irate() in alerting rules?',
        },
        {
            id: 'iq-obs-gitops-secrets-comparison',
            level: 'beginner',
            question:
                'Why should you never commit Kubernetes Secret manifests directly to Git, and how do SOPS, HashiCorp Vault, and External Secrets Operator solve this differently?',
            answer:
                'Kubernetes Secrets are merely Base64-encoded, not encrypted—anyone with read access to the Git repository or its history can decode them instantly. SOPS solves GitOps storage by encrypting only the values inside YAML/JSON files using age or Cloud KMS keys so the encrypted file can safely live in Git and be decrypted by Argo CD/Flux during deployment. HashiCorp Vault is a centralized secrets engine providing audit logging, fine-grained RBAC, and short-lived dynamic credentials. External Secrets Operator (ESO) bridges GitOps and external vaults: you commit a safe ExternalSecret manifest (which contains only secret references, not values), and ESO authenticates to Vault or AWS Secrets Manager to materialize and auto-refresh native Kubernetes Secrets in-cluster.',
            followUp:
                'How does a running Deployment automatically reload when ESO updates the underlying Kubernetes Secret?',
        },
        {
            id: 'iq-obs-slo-burn-rate-design',
            level: 'intermediate',
            question:
                'How would you design an alerting strategy for a 99.9% availability API using SLIs, SLOs, and Error Budgets? Why is multi-window, multi-burn-rate alerting better than alerting whenever error rate exceeds 1%?',
            answer:
                'First, define a user-centric availability SLI—such as the ratio of non-5xx responses to valid requests measured at the ingress or API gateway—and pair it with a 30-day 99.9% SLO, yielding a 0.1% error budget (43.2 minutes of full outage). A static "error rate > 1%" alert either pages noisily on brief 30-second blips or completely misses a steady 0.5% error leak that silently wipes out the entire monthly budget in 6 days. Multi-window, multi-burn-rate alerting evaluates how quickly budget is being consumed across paired long and short windows—for example, paging critically at a 14.4x burn rate (1.44% errors) over both 1h and 5m windows, and filing a warning ticket at a 6x burn rate over 6h and 30m windows. Requiring the short window ensures alerts auto-resolve quickly once mitigation succeeds, drastically reducing alert fatigue.',
            followUp:
                'What happens in your engineering workflow when a service exhausts 100% of its 30-day error budget?',
        },
        {
            id: 'iq-obs-otel-correlation-cost',
            level: 'intermediate',
            question:
                'How do you correlate metrics, logs, and distributed traces across microservices with OpenTelemetry without causing runaway observability costs?',
            answer:
                'Start with unified W3C Trace Context propagation (`traceparent`) across all HTTP/gRPC/queue boundaries and inject `trace_id` and `span_id` into structured JSON logs plus Prometheus Histogram Exemplars. That lets engineers click a p99 latency spike on a Grafana metric graph, jump directly into the exact Tempo trace via an exemplar, and pivot to correlated Loki logs sharing that `trace_id`. To control costs, route all telemetry through an OpenTelemetry Collector gateway tier that drops health-check spans and debug logs, normalizes high-cardinality URL labels before Prometheus ingestion, keeps Loki index labels strictly low-cardinality (`env`, `namespace`, `service`), and uses tail-based sampling to keep 100% of error and high-latency traces while sampling only 5–10% of healthy traffic.',
            followUp:
                'What architectural challenge does tail-based sampling introduce when you scale the OpenTelemetry Collector gateway to multiple replicas?',
        },
    ],
    resources: [
        {
            title: 'Google SRE Books (Site Reliability Engineering & The SRE Workbook)',
            url: 'https://sre.google/books/',
            type: 'book',
            description:
                'Free canonical online editions from Google covering SLIs, SLOs, error budgets, multi-window burn-rate alerting, incident management, and blameless postmortems.',
        },
        {
            title: 'Prometheus Official Documentation',
            url: 'https://prometheus.io/docs/introduction/overview/',
            type: 'docs',
            description:
                'Authoritative reference for Prometheus architecture, metric types, PromQL functions, recording and alerting rules, and Alertmanager configuration.',
        },
        {
            title: 'OpenTelemetry Official Documentation',
            url: 'https://opentelemetry.io/docs/',
            type: 'docs',
            description:
                'Complete guide to vendor-neutral instrumentation, W3C context propagation, OTLP, and production OpenTelemetry Collector deployment patterns.',
        },
        {
            title: 'Grafana Loki Documentation',
            url: 'https://grafana.com/docs/loki/latest/',
            type: 'docs',
            description:
                'Official documentation covering Loki label best practices, LogQL query syntax, Grafana Alloy log shipping, and trace-to-log correlation.',
        },
        {
            title: 'Kyverno Kubernetes Policy Engine Documentation',
            url: 'https://kyverno.io/docs/',
            type: 'docs',
            description:
                'Official reference and policy library for Kubernetes-native admission validation, mutation, Pod Security Standards enforcement, and Cosign image verification.',
        },
    ],
};
