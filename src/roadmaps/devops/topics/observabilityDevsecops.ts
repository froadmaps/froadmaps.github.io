import type { RoadmapTopic } from '../../../types/roadmap';

export const observabilityDevsecopsTopic: RoadmapTopic = {
    id: 'observability-devsecops',
    order: 12,
    phase: 'Phase 4 · Observability, Reliability & Platform Scale',
    title: 'Observability, Telemetry & SRE',
    shortTitle: 'Observability & SRE',
    tagline:
        'See inside distributed production systems with OpenTelemetry, Prometheus, Loki, Tempo, continuous eBPF profiling, SLO error budgets, and calm incident command.',
    estimatedWeeks: '4–5 weeks',
    overview:
        'Deploying resilient infrastructure is only the beginning—operating distributed services under unpredictable real-world traffic requires deep observability and disciplined Site Reliability Engineering. Progression in this chapter moves from foundational telemetry literacy (the Three Pillars, Golden Signals, RED/USE frameworks, Prometheus scraping, and structured JSON logging) through production-grade OpenTelemetry Collector pipelines, advanced PromQL, Alertmanager routing, and Google SRE multi-window SLO burn-rate alerting, culminating in high-cardinality engineering, exemplars, tail-based trace sampling, long-term TSDB federation (Mimir/Thanos/VictoriaMetrics), continuous eBPF profiling, telemetry cost governance, blameless postmortems, and chaos GameDays.',
    foundationalOutcome:
        'Distinguish metrics, structured logs, and traces; apply the Golden Signals, RED, and USE methods; instrument services with Prometheus counters, gauges, and histograms; write core PromQL and LogQL queries; inject correlation IDs into JSON logs; and assemble clean, templated Grafana dashboards.',
    intermediateOutcome:
        'Author production PromQL recording rules and Alertmanager routing/inhibition trees; architect two-tier OpenTelemetry Collector pipelines with W3C Trace Context propagation across HTTP, gRPC, and queues; define user-centric SLIs, SLOs, and error budgets; and deploy multi-window, multi-burn-rate alerting verified with promtool unit tests.',
    advancedOutcome:
        'Engineer high-cardinality telemetry safely using route normalization, Native Histograms, Exemplars, and load-balanced tail-based sampling; scale long-term metrics with Mimir, Thanos, or VictoriaMetrics; run continuous eBPF profiling (Pyroscope) and synthetic monitoring under strict telemetry cost governance; and lead incident command, blameless postmortems, toil elimination, and chaos GameDays.',
    prerequisites: [
        'Linux processes, cgroups, kernel metrics, and networking fundamentals',
        'Containerization with Docker and multi-stage builds',
        'Kubernetes workloads, Services, Ingress, DaemonSets, and Helm',
        'CI/CD pipelines, GitOps workflows, and distributed service architectures',
    ],
    coreTools: [
        'Prometheus',
        'Grafana',
        'OpenTelemetry Collector',
        'Grafana Loki',
        'Grafana Tempo',
        'Alertmanager',
        'Grafana Mimir / Thanos',
        'Grafana Pyroscope (eBPF)',
        'promtool / amtool / logcli',
        'Sloth / Pyrra',
    ],
    skills: [
        {
            id: 'obs-pillars-golden-signals-red-use',
            title: 'The Three Pillars of Observability & Golden Signals / RED / USE Methods',
            level: 'beginner',
            estimatedHours: 6,
            summary:
                'Build a clear mental model separating monitoring from observability, understanding how metrics, structured logs, and distributed traces complement one another and how Golden Signals, RED, and USE structure operational visibility.',
            keyPoints: [
                'Distinguish monitoring (checking known failure modes against fixed thresholds) from observability (asking arbitrary questions about unknown-unknown production states using high-context telemetry without shipping new code).',
                'Map the Three Pillars to incident triage questions: Metrics answer WHAT is degraded and how fast it is trending, Logs explain WHY a specific operation failed with rich payload context, and Traces show WHERE latency or errors originated across distributed service hops.',
                'Apply Google SRE Four Golden Signals (Latency, Traffic, Errors, Saturation) to customer-facing systems, the RED method (Rate, Errors, Duration) to request-driven microservices, and the USE method (Utilization, Saturation, Errors) to host, container, disk, and network resources.',
                'Recognize telemetry blind spots early: aggregate averages hide tail latency (p95/p99), missing saturation metrics hide impending cliff failures, and unstandardized field names break cross-signal correlation.',
            ],
            commandsOrTools: [
                'Four Golden Signals',
                'RED Method',
                'USE Method',
                'Grafana Explore',
                'Metrics / Logs / Traces',
            ],
        },
        {
            id: 'obs-prometheus-metrics-fundamentals',
            title: 'Prometheus Metrics Fundamentals: Types, Scraping & Core PromQL',
            level: 'beginner',
            estimatedHours: 10,
            summary:
                'Master pull-based time-series collection, choose the correct Prometheus metric type, configure Kubernetes ServiceMonitors, and write accurate core PromQL queries.',
            keyPoints: [
                'Select the right metric type: Counter (monotonically increasing totals that reset on restart), Gauge (point-in-time values like memory usage or queue depth), Histogram (cumulative bucket counts enabling fleet-wide p95/p99 aggregation), and Summary (client-side quantiles that cannot be aggregated across replicas).',
                'Understand Prometheus pull mechanics: HTTP `/metrics` exposition format, scrape intervals, timeouts, target health (`up`), staleness markers, and Kubernetes service discovery via `ServiceMonitor` and `PodMonitor` CRDs.',
                'Write reliable foundational PromQL using label matchers (`=`, `!=`, `=~`), `rate()` over at least 4x the scrape interval for counters, `increase()` for human-readable totals, `sum by (...)` aggregations, and `histogram_quantile(0.95, sum by (le, service) (rate(...[5m])))`.',
                'Validate Prometheus configurations and monitor Prometheus self-health metrics (`prometheus_tsdb_head_series`, `scrape_duration_seconds`, and `up == 0`) before trusting downstream alerts.',
            ],
            commandsOrTools: [
                'prometheus',
                'promtool check config',
                'curl /metrics',
                'ServiceMonitor',
                'kube-prometheus-stack',
            ],
        },
        {
            id: 'obs-structured-logging-grafana-dashboards',
            title: 'Centralized Structured Logging, Correlation IDs & Grafana Dashboards',
            level: 'beginner',
            estimatedHours: 8,
            summary:
                'Emit machine-parseable JSON logs with correlation IDs, aggregate them cleanly into Grafana Loki without label bloat, and design disciplined, drill-down Grafana dashboards.',
            keyPoints: [
                'Emit single-line structured JSON logs to stdout/stderr containing consistent fields (`timestamp`, `level`, `service`, `env`, `msg`, `http_status`, `duration_ms`, `request_id`, `trace_id`, `span_id`) instead of ad-hoc printf strings.',
                'Understand Grafana Loki label indexing: index only bounded infrastructure metadata (`cluster`, `namespace`, `app`, `env`), keeping high-cardinality values inside the JSON body to filter at query time with fast line filters (`|=`) before `| json`.',
                'Ship container logs using Grafana Alloy or Fluent Bit while dropping noisy `/healthz` probes, enforcing log-level hygiene (`INFO` vs `ERROR`), and redacting PII or bearer tokens before ingestion.',
                'Design clean Grafana dashboards using template variables (`$cluster`, `$namespace`, `$service`), consistent RED-top / USE-bottom layouts, explicit units and thresholds, and version-controlled Dashboard-as-Code JSON or Grafonnet definitions.',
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
            id: 'obs-advanced-promql-alertmanager',
            title: 'Advanced PromQL, Recording Rules & Alertmanager Routing/Inhibition',
            level: 'intermediate',
            estimatedHours: 12,
            summary:
                'Write complex PromQL joins and subqueries, pre-compute expensive queries with recording rules, test alert logic offline, and engineer noise-free Alertmanager pipelines.',
            keyPoints: [
                'Use PromQL vector matching (`on`, `ignoring`, `group_left`, `group_right`) to join kube-state-metrics metadata onto runtime metrics, handle missing series safely with `or vector(0)` or `clamp_min()`, and differentiate `rate()` vs `irate()` vs `avg_over_time()`.',
                'Follow the Prometheus recording rule naming convention (`level:metric:operations`, e.g., `service:http_requests:rate5m`) to pre-aggregate high-fanout dashboard and SLO queries and cut query latency from seconds to milliseconds.',
                'Unit-test recording and alerting rules deterministically in CI using `promtool test rules` with synthetic time-series fixtures before deploying `PrometheusRule` manifests.',
                'Architect Alertmanager routing trees with `group_by`, `group_wait`, `group_interval`, `repeat_interval`, inhibition rules (suppress pod alerts when a parent node or cluster alert fires), mute time intervals for planned maintenance, and actionable `runbook_url` annotations.',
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
            id: 'obs-opentelemetry-context-collector',
            title: 'OpenTelemetry Instrumentation, Context Propagation & Collector Pipelines',
            level: 'intermediate',
            estimatedHours: 14,
            summary:
                'Standardize telemetry generation with vendor-neutral OpenTelemetry SDKs, propagate distributed context across sync and async hops, and run resilient Collector gateway topologies.',
            keyPoints: [
                'Combine zero-code auto-instrumentation (OpenTelemetry Operator / language agents) with targeted manual spans, semantic conventions (`http.route`, `db.system`, `messaging.operation`), span events, and error status recording.',
                'Propagate W3C Trace Context (`traceparent`, `tracestate`) and `baggage` headers seamlessly across HTTP APIs, gRPC interceptors, Kafka/RabbitMQ message headers, and background job queues.',
                'Deploy the OpenTelemetry Collector in a two-tier topology: lightweight DaemonSet/sidecar agents enriching Kubernetes pod/node metadata (`k8sattributes`) feeding a horizontally scaled Gateway tier for filtering, PII redaction, batching, and fan-out.',
                'Protect Collector pipelines from cascading failure by placing `memory_limiter` first, tuning `batch` sizes, enabling persistent sending queues (`file_storage`), and monitoring internal Collector metrics (`otelcol_exporter_send_failed_spans`).',
            ],
            commandsOrTools: [
                'OpenTelemetry SDK',
                'OpenTelemetry Collector',
                'OTLP (gRPC / HTTP)',
                'W3C traceparent',
                'Grafana Tempo',
            ],
        },
        {
            id: 'obs-sre-slis-slos-burn-rate',
            title: 'SLIs, SLOs, Error Budgets & Multi-Window Burn-Rate Alerting',
            level: 'intermediate',
            estimatedHours: 12,
            summary:
                'Quantify customer-perceived reliability using measurable SLIs and SLOs, govern engineering velocity with Error Budgets, and replace static threshold paging with multi-window burn-rate alerts.',
            keyPoints: [
                'Define user-centric SLIs as ratios of `good_events / valid_events` measured at the ingress or load balancer across availability, latency (e.g., 99% of requests < 300ms), freshness, and correctness.',
                'Distinguish SLIs (measurements), SLOs (internal reliability targets such as 99.9% over 30 days = 43.2 minutes error budget), and SLAs (external contractual commitments with looser bounds and penalties).',
                'Implement Google SRE multi-window, multi-burn-rate alerts pairing long and short windows with logical `and` (e.g., 14.4x burn over 1h/5m for critical pages, 6x over 6h/30m for high-priority pages, 3x over 24h/2h for tickets) using Sloth or Pyrra to generate consistent PrometheusRules.',
                'Operationalize Error Budget Policies agreed between Product and Engineering: ship aggressively when budget is healthy, and pivot to reliability hardening, canary gating, and rollback improvements when budget is depleted.',
            ],
            commandsOrTools: [
                'SLI / SLO / SLA',
                'Error Budgets',
                'Multi-Window Burn Rate',
                'Sloth',
                'Pyrra',
            ],
        },
        {
            id: 'obs-high-cardinality-exemplars-longterm-tsdb',
            title: 'High-Cardinality Engineering, Exemplars, Tail Sampling & Long-Term Storage',
            level: 'advanced',
            estimatedHours: 14,
            summary:
                'Tame metric cardinality at scale, stitch signals together with Exemplars and Native Histograms, engineer distributed tail-based sampling, and scale Prometheus beyond a single node.',
            keyPoints: [
                'Prevent TSDB memory blowups with strict label budgets, route template normalization, `metric_relabel_configs` drop/keep guardrails, Prometheus `sample_limit` / `target_limit`, and Native Histograms (exponential buckets in a single series).',
                'Enable Prometheus Exemplars on latency histograms so every slow bucket sample carries a live `trace_id`, allowing one-click jumps in Grafana from a p99 spike directly into the exact Tempo trace and correlated Loki logs.',
                'Architect multi-replica tail-based sampling cleanly by placing an OpenTelemetry Collector routing layer with the `loadbalancing` exporter hashing on `traceID` ahead of stateful tail-sampling gateways so all spans of a trace reach the same decision node.',
                'Scale metrics retention, multi-tenancy, and global query federation beyond single-node Prometheus using Grafana Mimir, Thanos (Sidecar/Receive + Compactor + Store Gateway), or VictoriaMetrics with object-storage downsampling.',
            ],
            commandsOrTools: [
                'Prometheus Exemplars',
                'Native Histograms',
                'OTel loadbalancing exporter',
                'Grafana Mimir',
                'Thanos / VictoriaMetrics',
            ],
        },
        {
            id: 'obs-profiling-synthetics-cost-governance',
            title: 'Continuous Profiling (eBPF/Pyroscope), Synthetics & Telemetry Cost Governance',
            level: 'advanced',
            estimatedHours: 10,
            summary:
                'Add the fourth pillar of observability with low-overhead eBPF continuous profiling, catch external outages proactively with synthetic probes, and control observability spend at platform scale.',
            keyPoints: [
                'Deploy continuous profiling with Grafana Pyroscope (via eBPF `ebpf.profiler` or OpenTelemetry profiling / pprof SDKs) at <1% CPU overhead to capture fleet-wide CPU, memory allocation, mutex contention, and goroutine flamegraphs linked to distributed traces (Span Profiles).',
                'Run multi-region synthetic monitoring (Prometheus Blackbox Exporter, Grafana k6 Synthetics) to verify DNS, TLS expiry, BGP/CDN reachability, and critical checkout user journeys even when real user traffic drops to zero.',
                'Implement telemetry FinOps and cost governance: measure active series, log ingestion GB/day, and trace spans/sec per team; enforce per-tenant limits in Mimir/Loki; drop debug logs and unused metrics at the Collector edge; and route cold audit logs directly to cheap object storage.',
                'Treat telemetry pipelines as tier-0 production infrastructure with their own meta-monitoring, dead-man switch (`Watchdog`) alerts, and independent failure domains so an outage never blinds responders.',
            ],
            commandsOrTools: [
                'Grafana Pyroscope',
                'eBPF Profiling',
                'Blackbox Exporter',
                'Grafana k6',
                'Telemetry FinOps',
            ],
        },
        {
            id: 'obs-incident-command-postmortems-chaos',
            title: 'Incident Command, Blameless Postmortems, Toil Elimination & Chaos GameDays',
            level: 'advanced',
            estimatedHours: 12,
            summary:
                'Lead high-severity outages calmly under structured Incident Command, turn failures into systemic resilience through blameless postmortems, measure and automate away toil, and validate defenses with Chaos GameDays.',
            keyPoints: [
                'Operate structured Incident Command System (ICS) roles during SEV-1/SEV-2 outages: Incident Commander (IC) owns coordination and decisions, Operations Lead drives technical mitigation, Communications Lead updates internal stakeholders and public status pages on a fixed cadence, and Scribe logs the timeline.',
                'Facilitate blameless postmortems focused on systemic contributing factors (missing circuit breakers, unguarded migrations, unclear alerts) rather than human fault, tracking high-priority corrective actions with owners and due dates.',
                'Measure operational toil (manual, repetitive, automatable, reactive work lacking enduring value), cap it below 50% of engineering time, and build self-healing automation, golden runbooks, and alert-hygiene reviews.',
                'Validate observability, alerting, failover, and team muscle memory proactively using controlled Chaos Engineering experiments and GameDays (LitmusChaos, Chaos Mesh, AWS FIS) with strict blast-radius limits and automatic abort triggers.',
            ],
            commandsOrTools: [
                'Incident Command (ICS)',
                'Blameless Postmortems',
                'Chaos Mesh / LitmusChaos',
                'AWS FIS',
                'PagerDuty / Incident.io',
            ],
        },
    ],
    examples: [
        {
            id: 'ex-prometheus-servicemonitor-red',
            title: 'Kubernetes ServiceMonitor & Core RED/USE PromQL Queries',
            level: 'beginner',
            language: 'yaml',
            filename: 'observability/prometheus/servicemonitor-checkout.yaml',
            description:
                'A kube-prometheus-stack ServiceMonitor scraping an application /metrics endpoint with explicit scrape limits, paired with foundational RED (Rate, Errors, Duration) and USE (CPU saturation) PromQL expressions.',
            fileTree: {
                title: 'Prometheus Monitoring Layout',
                root: 'observability/prometheus',
                nodes: [
                    {
                        name: 'servicemonitor-checkout.yaml',
                        kind: 'file',
                        highlight: true,
                        comment: 'Declarative Kubernetes scrape target & sample limit',
                    },
                    {
                        name: 'red-queries.promql',
                        kind: 'file',
                        comment: 'Core RED/USE dashboard queries',
                    },
                    {
                        name: 'dashboards',
                        kind: 'folder',
                        children: [
                            {
                                name: 'checkout-red-overview.json',
                                kind: 'file',
                                comment: 'Version-controlled Grafana dashboard',
                            },
                        ],
                    },
                ],
            },
            code: `apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
    name: checkout-api
    namespace: monitoring
    labels:
        release: kube-prometheus-stack
spec:
    namespaceSelector:
        matchNames:
            - payments
    selector:
        matchLabels:
            app.kubernetes.io/name: checkout-api
    sampleLimit: 10000
    endpoints:
        - port: metrics
          path: /metrics
          interval: 15s
          scrapeTimeout: 10s
          honorLabels: false
---
# Core RED & USE PromQL queries to verify in Grafana Explore:
#
# 1. Rate (requests per second by HTTP route template)
#    sum by (route) (rate(http_server_request_duration_seconds_count{service="checkout-api"}[5m]))
#
# 2. Errors (percentage of 5xx responses)
#    100 * sum(rate(http_server_request_duration_seconds_count{service="checkout-api",http_response_status_code=~"5.."}[5m]))
#        / clamp_min(sum(rate(http_server_request_duration_seconds_count{service="checkout-api"}[5m])), 1)
#
# 3. Duration (fleet-wide p95 latency from classic histogram buckets)
#    histogram_quantile(0.95, sum by (le, route) (rate(http_server_request_duration_seconds_bucket{service="checkout-api"}[5m])))
#
# 4. USE Saturation (percentage of CFS CPU periods throttled per container)
#    100 * sum by (pod) (rate(container_cpu_cfs_throttled_periods_total{namespace="payments",container="checkout-api"}[5m]))
#        / clamp_min(sum by (pod) (rate(container_cpu_cfs_periods_total{namespace="payments",container="checkout-api"}[5m])), 1)`,
        },
        {
            id: 'ex-structured-json-logging-logql',
            title: 'Structured JSON Log Pipeline (Grafana Alloy) & Incident LogQL Queries',
            level: 'beginner',
            language: 'yaml',
            filename: 'observability/logging/alloy-loki-pipeline.river',
            description:
                'A Grafana Alloy log collection pipeline that keeps Loki stream labels strictly low-cardinality, drops noisy health checks, redacts bearer tokens, and pairs with production LogQL triage queries.',
            fileTree: {
                title: 'Centralized Logging Pipeline',
                root: 'observability/logging',
                nodes: [
                    {
                        name: 'alloy-loki-pipeline.river',
                        kind: 'file',
                        highlight: true,
                        comment: 'Drop noise, redact secrets, ship low-cardinality streams',
                    },
                    {
                        name: 'triage-queries.logql',
                        kind: 'file',
                        comment: 'Fast line-filter + JSON parse + metric extraction queries',
                    },
                ],
            },
            code: `# Sample application JSON log emitted to stdout:
# {"ts":"2026-04-12T10:14:22.418Z","level":"error","service":"checkout-api","route":"/v1/orders/:id","status":503,"duration_ms":1420,"trace_id":"4bf92f3577b34da6a3ce929d0e0e4736","span_id":"00f067aa0ba902b7","msg":"upstream payment gateway timeout"}

loki.process "payments_logs" {
    # 1. Drop noisy liveness/readiness probes before storage
    stage.drop {
        expression = ".*\\"route\\":\\"(/healthz|/readyz|/metrics)\\".*"
    }

    # 2. Redact accidental bearer tokens or credit card patterns
    stage.replace {
        expression = "(Bearer\\\\s+)[A-Za-z0-9\\\\-._~+/]+=*"
        replace    = "\${1}[REDACTED]"
    }

    # 3. Extract ONLY low-cardinality fields as Loki stream labels (never trace_id or user_id!)
    stage.json {
        expressions = {
            level   = "level",
            service = "service",
        }
    }

    stage.labels {
        values = {
            level   = "",
            service = "",
        }
    }

    forward_to = [loki.write.cluster_loki.receiver]
}

loki.write "cluster_loki" {
    endpoint {
        url = "http://loki-gateway.monitoring.svc.cluster.local/loki/api/v1/push"
    }
}

# Production LogQL triage queries:
# 1. Fast raw-text pre-filter BEFORE JSON parsing to locate 5xx trace IDs:
#    {namespace="payments", service="checkout-api", level="error"}
#      |= "timeout"
#      | json
#      | status >= 500
#      | line_format "{{.trace_id}} {{.route}} status={{.status}} latency={{.duration_ms}}ms {{.msg}}"
#
# 2. Turn structured JSON latency fields into a live p99 metric per route:
#    quantile_over_time(0.99,
#      {namespace="payments", service="checkout-api"}
#        |= "duration_ms"
#        | json
#        | unwrap duration_ms [5m]
#    ) by (route)`,
        },
        {
            id: 'ex-otel-collector-gateway-pipeline',
            title: 'Two-Tier OpenTelemetry Collector Gateway with Redaction & Tail Sampling',
            level: 'intermediate',
            language: 'yaml',
            filename: 'observability/otel/collector-gateway-config.yaml',
            description:
                'A production OpenTelemetry Collector gateway configuration that protects memory, drops health-check spans, redacts sensitive attributes, applies tail-based sampling to keep 100% of errors and slow traces, and exports OTLP telemetry to Tempo, Mimir/Prometheus, and Loki.',
            fileTree: {
                title: 'Two-Tier OpenTelemetry Collector Topology',
                root: 'observability/otel',
                nodes: [
                    {
                        name: 'collector-daemonset-agent.yaml',
                        kind: 'file',
                        comment: 'Node-local OTLP receiver + k8sattributes + loadbalancing exporter',
                    },
                    {
                        name: 'collector-gateway-config.yaml',
                        kind: 'file',
                        highlight: true,
                        comment: 'Central gateway: memory_limiter, redaction, tail_sampling, batch',
                    },
                ],
            },
            code: `receivers:
    otlp:
        protocols:
            grpc:
                endpoint: 0.0.0.0:4317
            http:
                endpoint: 0.0.0.0:4318

processors:
    # Always place memory_limiter first to prevent OOMKills during traffic bursts
    memory_limiter:
        check_interval: 1s
        limit_percentage: 80
        spike_limit_percentage: 25

    # Drop high-volume health check spans and redact sensitive headers/PII
    filter/drop_health:
        error_mode: ignore
        traces:
            span:
                - 'attributes["http.route"] == "/healthz"'
                - 'attributes["http.route"] == "/readyz"'

    attributes/redact:
        actions:
            - key: http.request.header.authorization
              action: delete
            - key: http.request.header.cookie
              action: delete
            - key: enduser.email
              action: hash

    # Retain 100% of error traces & slow (>500ms) traces; sample 5% of healthy traffic
    tail_sampling:
        decision_wait: 10s
        num_traces: 100000
        expected_new_traces_per_sec: 5000
        policies:
            - name: keep-errors
              type: status_code
              status_code:
                  status_codes: [ERROR]
            - name: keep-slow-traces
              type: latency
              latency:
                  threshold_ms: 500
            - name: sample-healthy-baseline
              type: probabilistic
              probabilistic:
                  sampling_percentage: 5

    batch:
        send_batch_size: 4096
        send_batch_max_size: 8192
        timeout: 5s

exporters:
    otlp/tempo:
        endpoint: tempo-distributor.monitoring.svc.cluster.local:4317
        sending_queue:
            enabled: true
            num_consumers: 10
            queue_size: 5000
        retry_on_failure:
            enabled: true
            initial_interval: 5s
            max_interval: 30s
        tls:
            insecure: false
            ca_file: /etc/otel/certs/ca.crt

    prometheusremotewrite:
        endpoint: http://mimir-gateway.monitoring.svc.cluster.local/api/v1/push
        resource_to_telemetry_conversion:
            enabled: true

    otlphttp/loki:
        endpoint: http://loki-gateway.monitoring.svc.cluster.local/otlp

extensions:
    health_check:
        endpoint: 0.0.0.0:13133
    zpages:
        endpoint: 0.0.0.0:55679

service:
    extensions: [health_check, zpages]
    telemetry:
        metrics:
            address: 0.0.0.0:8888
    pipelines:
        traces:
            receivers: [otlp]
            processors: [memory_limiter, filter/drop_health, attributes/redact, tail_sampling, batch]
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
            id: 'ex-prometheus-slo-burn-rate',
            title: 'Multi-Window, Multi-Burn-Rate SLO PrometheusRule & Recording Rules',
            level: 'intermediate',
            language: 'yaml',
            filename: 'observability/slo/checkout-slo-rules.yaml',
            description:
                'A production kube-prometheus-stack PrometheusRule defining RED recording rules and Google SRE multi-window burn-rate alerts (14.4x critical page, 6x high-priority page, and 3x slow-burn ticket) for a 30-day 99.9% availability SLO.',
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
              # Error ratios across paired windows for 30d 99.9% SLO (error budget = 0.001)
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
              - record: service:sli_error_ratio:rate2h
                expr: |
                    sum by (service) (rate(http_server_request_duration_seconds_count{service="checkout-api",http_response_status_code=~"5.."}[2h]))
                    /
                    clamp_min(sum by (service) (rate(http_server_request_duration_seconds_count{service="checkout-api"}[2h])), 1)
              - record: service:sli_error_ratio:rate6h
                expr: |
                    sum by (service) (rate(http_server_request_duration_seconds_count{service="checkout-api",http_response_status_code=~"5.."}[6h]))
                    /
                    clamp_min(sum by (service) (rate(http_server_request_duration_seconds_count{service="checkout-api"}[6h])), 1)
              - record: service:sli_error_ratio:rate24h
                expr: |
                    sum by (service) (rate(http_server_request_duration_seconds_count{service="checkout-api",http_response_status_code=~"5.."}[24h]))
                    /
                    clamp_min(sum by (service) (rate(http_server_request_duration_seconds_count{service="checkout-api"}[24h])), 1)

        - name: checkout-api.slo-alerts
          rules:
              # Page 1: 14.4x burn rate consumes 2% of 30d budget in 1h (exhausts in ~2.1 days)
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
                    description: "Error ratio exceeds 1.44% (14.4x burn) across both 1h and 5m windows."
                    runbook_url: "https://runbooks.internal/payments/checkout-slo-burn"

              # Page 2: 6x burn rate consumes 5% of 30d budget in 6h (exhausts in 5 days)
              - alert: CheckoutErrorBudgetModerateBurn
                expr: |
                    service:sli_error_ratio:rate6h{service="checkout-api"} > (6 * 0.001)
                    and
                    service:sli_error_ratio:rate30m{service="checkout-api"} > (6 * 0.001)
                for: 5m
                labels:
                    severity: critical
                    team: payments
                    slo: availability-99.9
                annotations:
                    summary: "Sustained moderate error budget burn on {{ $labels.service }}"
                    description: "Error ratio exceeds 0.6% (6x burn) across 6h and 30m windows."
                    runbook_url: "https://runbooks.internal/payments/checkout-slo-burn"

              # Ticket: 3x burn rate consumes 10% of 30d budget in 24h (exhausts in 10 days)
              - alert: CheckoutErrorBudgetSlowBurn
                expr: |
                    service:sli_error_ratio:rate24h{service="checkout-api"} > (3 * 0.001)
                    and
                    service:sli_error_ratio:rate2h{service="checkout-api"} > (3 * 0.001)
                for: 15m
                labels:
                    severity: warning
                    team: payments
                    slo: availability-99.9
                annotations:
                    summary: "Slow error budget leak on {{ $labels.service }}"
                    description: "Error ratio exceeds 0.3% (3x burn) over 24h and 2h windows; investigate during business hours."
                    runbook_url: "https://runbooks.internal/payments/checkout-slo-burn"`,
        },
        {
            id: 'ex-alertmanager-routing-inhibition',
            title: 'Alertmanager Routing Tree, Inhibition Rules & Watchdog Dead-Man Switch',
            level: 'advanced',
            language: 'yaml',
            filename: 'observability/alerting/alertmanager.yaml',
            description:
                'A production Alertmanager configuration with severity- and team-based routing, dead-man switch routing for pipeline health, business-hours mute intervals for tickets, and inhibition rules that silence cascading pod alerts during node or cluster outages.',
            fileTree: {
                title: 'Alerting & Incident Routing Layout',
                root: 'observability/alerting',
                nodes: [
                    {
                        name: 'alertmanager.yaml',
                        kind: 'file',
                        highlight: true,
                        comment: 'Routing tree, inhibition rules, mute time intervals',
                    },
                    {
                        name: 'slo-rules-test.yaml',
                        kind: 'file',
                        comment: 'Offline promtool unit tests for burn-rate alerts',
                    },
                ],
            },
            code: `global:
    resolve_timeout: 5m

route:
    receiver: default-slack-triage
    group_by: [cluster, namespace, alertname, service]
    group_wait: 30s
    group_interval: 5m
    repeat_interval: 4h
    routes:
        # Always-firing Watchdog alert routed to external dead-man switch
        - matchers:
              - alertname="Watchdog"
          receiver: deadmans-snitch
          group_wait: 10s
          group_interval: 1m
          repeat_interval: 1m

        # Critical pages route immediately to the owning team pager
        - matchers:
              - severity="critical"
              - team="payments"
          receiver: pagerduty-payments
          repeat_interval: 1h

        # Warning tickets mute outside business hours to protect on-call sleep
        - matchers:
              - severity="warning"
              - team="payments"
          receiver: slack-payments-tickets
          mute_time_intervals:
              - outside-business-hours

time_intervals:
    - name: outside-business-hours
      time_intervals:
          - weekdays: ['saturday', 'sunday']
          - weekdays: ['monday:friday']
            times:
                - start_time: '00:00'
                  end_time: '09:00'
                - start_time: '18:00'
                  end_time: '24:00'

inhibit_rules:
    # Suppress warning alerts when a critical alert for the same service is already paging
    - source_matchers:
          - severity="critical"
      target_matchers:
          - severity="warning"
      equal: [cluster, namespace, service]

    # Suppress pod-level alerts when the underlying Kubernetes node is down
    - source_matchers:
          - alertname="KubeNodeNotReady"
      target_matchers:
          - alertname=~"KubePod.*"
      equal: [cluster, node]

receivers:
    - name: default-slack-triage
      slack_configs:
          - channel: "#ops-triage"
            send_resolved: true
    - name: pagerduty-payments
      pagerduty_configs:
          - routing_key_file: /etc/alertmanager/secrets/pd-payments-key
            severity: critical
            details:
                runbook: "{{ .CommonAnnotations.runbook_url }}"
    - name: slack-payments-tickets
      slack_configs:
          - channel: "#payments-alerts"
            send_resolved: true
    - name: deadmans-snitch
      webhook_configs:
          - url_file: /etc/alertmanager/secrets/watchdog-url`,
        },
        {
            id: 'ex-telemetry-governance-mimir-pyroscope',
            title: 'Cardinality Relabeling, Native Histograms & eBPF Continuous Profiling Governance',
            level: 'advanced',
            language: 'yaml',
            filename: 'observability/platform/telemetry-governance.yaml',
            description:
                'Production platform-scale telemetry guardrails combining Prometheus scrape relabeling and Native Histograms with Grafana Mimir per-tenant ingestion limits and Grafana Alloy eBPF continuous profiling for Pyroscope.',
            fileTree: {
                title: 'Platform Telemetry Governance',
                root: 'observability/platform',
                nodes: [
                    {
                        name: 'telemetry-governance.yaml',
                        kind: 'file',
                        highlight: true,
                        comment: 'Cardinality drop rules, Mimir tenant caps, eBPF profiler',
                    },
                    {
                        name: 'mimir-overrides.yaml',
                        kind: 'file',
                        comment: 'Per-tenant active series and ingestion rate quotas',
                    },
                ],
            },
            code: `# 1. Prometheus scrape guardrails: enable Native Histograms + drop high-cardinality labels
apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
    name: platform-guarded-apis
    namespace: monitoring
spec:
    selector:
        matchLabels:
            observability.platform/tier: core
    sampleLimit: 15000
    endpoints:
        - port: metrics
          interval: 15s
          scrapeClassicHistograms: false
          metricRelabelings:
              # Drop accidental high-cardinality labels before they hit TSDB memory
              - action: labeldrop
                regex: "(user_id|session_id|client_ip|pod_template_hash)"
              # Normalize numeric path segments left over from legacy routes
              - sourceLabels: [http_route]
                regex: "(/api/v[0-9]+/[a-z]+/)[0-9a-f-]+"
                replacement: "\${1}:id"
                targetLabel: http_route
              # Drop noisy Go runtime GC buckets not used in SLOs or dashboards
              - sourceLabels: [__name__]
                regex: "go_gc_pauses_seconds_bucket"
                action: drop
---
# 2. Grafana Mimir per-tenant runtime overrides (Cost & Blast-Radius Governance)
overrides:
    payments-prod:
        max_global_series_per_user: 500000
        ingestion_rate: 50000
        ingestion_burst_size: 100000
        max_label_names_per_series: 30
        compactor_blocks_retention_period: 365d
    staging:
        max_global_series_per_user: 100000
        ingestion_rate: 10000
        compactor_blocks_retention_period: 14d
---
# 3. Grafana Alloy eBPF continuous profiling for Pyroscope (<1% CPU overhead, zero code changes)
# pyroscope.ebpf "k8s_pods" {
#     targets    = discovery.relabel.pod_targets.output
#     forward_to = [pyroscope.write.cluster_pyroscope.receiver]
#     collect_interval = "15s"
#     sample_rate      = 19
#     demangle         = "simplified"
# }`,
        },
    ],
    labs: [
        {
            title: 'Deploy Prometheus, Grafana & Loki and Build a Correlated RED/USE Dashboard',
            level: 'beginner',
            duration: '90 minutes',
            objective:
                'Stand up a local observability stack on Kubernetes, scrape a service exposing Prometheus RED metrics and structured JSON logs with request_id, and build a templated Grafana dashboard linking metrics to Loki logs.',
            fileTree: {
                title: 'Lab 1 Workspace Structure',
                root: 'lab-01-observability-basics',
                nodes: [
                    {
                        name: 'helm-values',
                        kind: 'folder',
                        children: [
                            { name: 'kube-prometheus-stack.yaml', kind: 'file' },
                            { name: 'loki-alloy.yaml', kind: 'file' },
                        ],
                    },
                    { name: 'servicemonitor-demo.yaml', kind: 'file', highlight: true },
                    { name: 'dashboard-red-use.json', kind: 'file' },
                ],
            },
            steps: [
                'Create a local cluster with `kind create cluster --name obs-lab` and install `kube-prometheus-stack` plus Grafana `loki` and `alloy` into the `monitoring` namespace via Helm.',
                'Deploy a sample HTTP service (`podinfo` or a small Go/Node API) that exposes `/metrics` with request count and duration histograms and writes single-line JSON logs to stdout including `request_id`, `status`, and `duration_ms`.',
                'Apply a `ServiceMonitor` targeting the demo service labels with `sampleLimit: 5000` and confirm the target reaches `UP` in Prometheus `/targets`.',
                'Generate mixed baseline and error traffic (200s, 404s, and injected 500s) using `hey` or `k6`, then build a Grafana dashboard with top-row RED panels (Request Rate, 5xx Error %, p95/p99 Latency) and bottom-row USE panels (Pod CPU Throttling %, Memory Working Set).',
                'Add a Loki Logs panel wired to the same `$service` template variable and filter failing requests using `{namespace="default", service="$service"} |= "error" | json | status >= 500`.',
            ],
            verification:
                'Confirm `prometheus_tsdb_head_series` is stable, `histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))` returns realistic latency values under load, and clicking into the Loki panel surfaces the exact JSON error payloads matching the 5xx spike timestamp.',
        },
        {
            title: 'End-to-End OpenTelemetry Tracing with Exemplars & Trace-to-Log Correlation',
            level: 'intermediate',
            duration: '2 hours',
            objective:
                'Deploy a two-service microservice chain instrumented with OpenTelemetry, route OTLP telemetry through an OpenTelemetry Collector into Tempo, Prometheus, and Loki, and verify one-click Grafana jumps from p99 metric exemplars to traces and logs.',
            fileTree: {
                title: 'Lab 2 OpenTelemetry Pipeline',
                root: 'lab-02-otel-correlation',
                nodes: [
                    { name: 'otel-collector-values.yaml', kind: 'file', highlight: true },
                    { name: 'tempo-values.yaml', kind: 'file' },
                    { name: 'grafana-datasources.yaml', kind: 'file', comment: 'Exemplar & Derived Field links' },
                ],
            },
            steps: [
                'Deploy Grafana Tempo and an OpenTelemetry Collector configured with `memory_limiter`, `attributes/redact`, `tail_sampling` (keep errors + >300ms latency), and `batch` processors.',
                'Run an instrumented gateway service calling a downstream checkout service (e.g., OpenTelemetry Demo subset) with W3C `traceparent` propagation enabled and `trace_id` / `span_id` emitted on every JSON log line.',
                'Enable Prometheus Exemplar storage (`--enable-feature=exemplar-storage`) and configure the Grafana Prometheus data source to link `trace_id` exemplars to Tempo, plus configure Tempo Trace-to-Logs to query Loki by `trace_id`.',
                'Send a synthetic request with `curl -H "traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01" ...` that triggers a 500ms artificial delay in the downstream service.',
                'Open Grafana Explore, view the latency histogram with Exemplars enabled, click the exemplar dot on the 500ms spike, inspect the multi-service waterfall in Tempo, and click "Logs for this span" to open the correlated Loki log lines.',
            ],
            verification:
                'Verify that a single 128-bit `trace_id` appears identically across the Prometheus exemplar, both parent/child spans in Tempo, and structured JSON logs in Loki, while healthy fast requests are reduced by the Collector probabilistic policy.',
        },
        {
            title: 'Unit-Test Multi-Window SLO Burn-Rate Alerts & Alertmanager Inhibition',
            level: 'intermediate',
            duration: '90 minutes',
            objective:
                'Author a 99.9% SLO recording and multi-window burn-rate alerting ruleset, prove its firing and auto-resolution behavior offline with promtool unit tests, and verify Alertmanager routing and inhibition locally with amtool.',
            steps: [
                'Create `checkout-slo-rules.yaml` with `5m`, `30m`, `1h`, and `6h` error-ratio recording rules and 14.4x critical + 6x warning multi-window alerts.',
                'Write a `slo-rules-test.yaml` suite feeding synthetic counter increments into `promtool test rules`: one scenario simulating a 2% 5xx outage (must fire `CheckoutErrorBudgetFastBurn`), a second simulating immediate recovery after rollback (must resolve within 5 minutes), and a third simulating a brief 1-minute blip (must NOT page).',
                'Write an `alertmanager.yaml` config containing separate `critical` and `warning` receivers, a `Watchdog` route, a weekend mute time interval, and an inhibition rule suppressing `warning` alerts when `critical` fires for the same service.',
                'Validate Alertmanager routing deterministically using `amtool config routes test --config.file=alertmanager.yaml severity=critical team=payments` and `amtool check-config alertmanager.yaml`.',
                'Inject a simulated outage against live Alertmanager using `amtool alert add` for both `critical` and `warning` alerts on `service=checkout-api` and confirm the warning alert enters `inhibited` state.',
            ],
            verification:
                'Confirm `promtool test rules slo-rules-test.yaml` exits 0 with all three alert scenarios passing, `amtool check-config alertmanager.yaml` succeeds cleanly, and `amtool alert --inhibited` confirms the warning alert is suppressed while the critical page is active.',
        },
        {
            title: 'High-Scale Telemetry Governance, eBPF Continuous Profiling & Chaos GameDay',
            level: 'advanced',
            duration: '2.5 hours',
            objective:
                'Defend Prometheus against a simulated cardinality bomb, diagnose a hidden CPU regression using zero-code eBPF continuous profiling in Pyroscope, and run a structured Chaos GameDay culminating in a blameless postmortem.',
            steps: [
                'Deploy Grafana Pyroscope and enable `pyroscope.ebpf` in Grafana Alloy to collect continuous CPU flamegraphs from Kubernetes pods without modifying application code.',
                'Trigger a synthetic cardinality explosion on a test service (emitting random UUIDs in a `path` metric label), detect it via `topk(10, count by (__name__)({__name__=~".+"}))` and `/api/v1/status/tsdb`, and remediate it immediately with a `metricRelabelings` route-normalization rule plus `sampleLimit`.',
                'Inject a CPU-bound regression (e.g., tight regex backtracking or heavy JSON serialization loop) into one replica, observe the p99 latency SLO burn-rate alert fire, and open Pyroscope comparison flamegraphs (before vs. during incident) to isolate the exact offending function.',
                'Run a 45-minute Chaos GameDay using Chaos Mesh (injecting 300ms network latency and 5% packet loss on the downstream database service) while practicing formal Incident Command roles (IC, Ops Lead, Comms Lead, Scribe).',
                'Document the GameDay findings in a structured blameless postmortem capturing timeline, detection latency (MTTD), mitigation latency (MTTR), SLO error budget consumed, and three concrete corrective engineering actions.',
            ],
            verification:
                'Verify that: (1) `prometheus_tsdb_head_series` drops back to baseline after applying the relabeling guardrail, (2) Pyroscope diff flamegraphs highlight the exact hot function responsible for the CPU spike, and (3) the chaos fault triggers the expected burn-rate alert and auto-resolves within 5 minutes of aborting the experiment.',
        },
    ],
    troubleshooting: [
        {
            id: 'ts-alert-fatigue-cpu-storms',
            title: 'On-Call Alert Fatigue Storm from Non-Actionable Static CPU & Pod Alerts',
            level: 'beginner',
            symptom:
                'On-call engineers receive 40+ pages per week overnight for `HighPodCPUUsage > 80%` and single `PodRestarted` alerts during routine nightly batch jobs and HPA scaling, even though customer error rates and p99 latency remain completely green.',
            rootCause:
                'Alerting rules page on low-level infrastructure causes using static thresholds instead of customer-impacting symptoms (SLO burn rate), Alertmanager lacks inhibition rules and severity-based routing separation, and alert definitions omit runbooks.',
            diagnosticSteps: [
                'Export the last 30 days of Alertmanager/PagerDuty incidents and tag each alert as actionable (required human fix), self-healing noise, or duplicate.',
                'Correlate `HighPodCPUUsage` timestamps against RED metrics (5xx ratio, p99 latency) and HorizontalPodAutoscaler scaling events to prove zero customer impact.',
                'Run `amtool config show` and `amtool config routes test` to check whether `severity=warning` and `severity=critical` both route to the pager receiver.',
                'Verify whether `group_by` and `inhibit_rules` are configured to collapse correlated cascading alerts into a single incident notification.',
            ],
            resolution:
                'Delete or downgrade static resource-utilization pages (CPU, memory headroom) to non-paging `severity: warning` tickets or dashboard diagnostics, and reserve pager notifications strictly for user-facing multi-window SLO burn-rate alerts and hard unrecoverable failures (e.g., all replicas unavailable). Configure Alertmanager routing with business-hours mute intervals for tickets, add inhibition rules, and enforce a policy that every paging alert requires a tested `runbook_url`.',
        },
        {
            id: 'ts-histogram-quantile-inaccuracy',
            title: 'Misleading p99 Latency Dashboards from Bad Histogram Buckets & Averaged Percentiles',
            level: 'intermediate',
            symptom:
                'Customers report multi-second checkout timeouts, yet the Grafana p99 latency panel flatlines at 1.0s or shows a smooth 180ms line that hides severe spikes on a single hot shard.',
            rootCause:
                'Two classic histogram mistakes occurred together: the service used default Prometheus client buckets capping at `1.0s` (causing `histogram_quantile()` to interpolate inaccurately against `+Inf` or cap near the highest finite bucket), and a secondary dashboard panel ran `avg(service:latency:p99)` across pods instead of summing raw `_bucket` series before calling `histogram_quantile()`.',
            diagnosticSteps: [
                'Inspect the raw bucket boundaries exposed on `/metrics` via `curl -s http://pod:8080/metrics | grep http_request_duration_seconds_bucket` and check the ratio of counts falling into `le="+Inf"` vs the highest finite bucket.',
                'Review the Grafana panel PromQL to check whether `histogram_quantile()` is wrapped in `avg()` or missing `le` inside `sum by (le, service)`.',
                'Compare Prometheus reported p99 against actual end-to-end durations recorded in Tempo traces or Loki JSON logs (`quantile_over_time(0.99, ... | unwrap duration_ms [5m])`).',
            ],
            resolution:
                'Never average pre-computed percentiles—always aggregate classic `_bucket` counters first with `sum by (le, service) (rate(...[5m]))` before calling `histogram_quantile()`, or migrate to Prometheus Native Histograms which maintain dynamic exponential buckets automatically without manual bucket tuning. For classic histograms, align bucket boundaries tightly around your SLO latency threshold (e.g., `0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10`).',
        },
        {
            id: 'ts-broken-trace-context-async',
            title: 'Broken Distributed Traces Split into Orphan Spans Across Proxies & Async Queues',
            level: 'intermediate',
            symptom:
                'End-to-end traces in Grafana Tempo stop abruptly at the API gateway or Kafka producer; downstream consumer services start brand-new root traces with different `trace_id` values, breaking latency attribution and log correlation.',
            rootCause:
                'An intermediate Envoy/NGINX proxy stripped or overwrote `traceparent` headers because it was configured only for legacy B3 (`x-b3-traceid`) propagation, while the Kafka producer serialized business payloads without injecting OpenTelemetry `TextMapPropagator` headers into Kafka record headers (and the consumer created a root span instead of extracting parent context or adding a Span Link).',
            diagnosticSteps: [
                'Send a canary trace request with `curl -i -H "traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01" ...` and search Tempo for `4bf92f3577b34da6a3ce929d0e0e4736` to pinpoint the exact hop where the trace breaks.',
                'Inspect proxy configuration and service `OTEL_PROPAGATORS` environment variables across all hops to verify consistent `tracecontext,baggage` configuration.',
                'Dump a sample Kafka message header (`kcat -C -t orders -f "Headers: %h\\n" -c 1`) to confirm whether `traceparent` is present on queued messages.',
                'Check downstream consumer code to confirm `propagator.Extract()` is called before starting the processing span (or attaching a `Link` for batch consumers).',
            ],
            resolution:
                'Standardize every proxy and service SDK on W3C Trace Context (`OTEL_PROPAGATORS=tracecontext,baggage`, adding `b3` temporarily only during legacy migration). Instrument Kafka/RabbitMQ producers and consumers with OpenTelemetry header injection/extraction middleware—using Span Links when a single consumer batch aggregates messages from multiple upstream traces—and add a CI integration test asserting single-trace continuity across the critical path.',
        },
        {
            id: 'ts-prometheus-cardinality-oom',
            title: 'Prometheus TSDB OOMKilled & 15-Minute WAL Replays from Label Cardinality Explosion',
            level: 'advanced',
            symptom:
                'The Prometheus StatefulSet repeatedly crashes with OOMKilled (Exit Code 137), scrapes time out, Grafana dashboards fail with query timeouts, and startup WAL replay takes over 15 minutes.',
            rootCause:
                'A recent release added an unbounded identifier (`user_id`, `correlation_id`, or unnormalized URL path like `/v1/orders/9482716`) as a Prometheus metric label, multiplying active series in the TSDB head block from 400k to 12 million in under an hour.',
            diagnosticSteps: [
                'Query the Prometheus TSDB status endpoint (`curl -s http://localhost:9090/api/v1/status/tsdb | jq ".data | {series: .seriesCountByMetricName[:10], labels: .labelValueCountByLabelName[:10]}"`) to pinpoint the exact offending metric and label.',
                'Run `topk(10, count by (__name__)({__name__=~".+"}))` and inspect `rate(prometheus_tsdb_head_series_created_total[5m])` to verify active churn.',
                'Check `kubectl describe pod prometheus-k8s-0 -n monitoring` for OOMKill events and inspect `prometheus_tsdb_head_series` memory correlation.',
                'Audit recent commits to HTTP/gRPC metrics middleware and `ServiceMonitor` definitions for missing `sampleLimit` caps.',
            ],
            resolution:
                'Apply an immediate emergency `metricRelabelings` `labeldrop` (or `action: drop` on the runaway metric) and enforce `sampleLimit` on the `ServiceMonitor` to stop TSDB bleeding within one reload cycle. Fix application instrumentation to emit bounded route templates (`/v1/orders/:id`) and keep high-cardinality IDs strictly inside structured JSON logs, OpenTelemetry span attributes, or Exemplars. Add an alert on abnormal `prometheus_tsdb_head_series` growth rate and configure per-tenant series caps in Mimir/Thanos.',
        },
        {
            id: 'ts-otel-collector-dropping-spans-tail-sampling',
            title: 'OpenTelemetry Collector Dropping Spans & Fragmenting Tail-Sampled Traces Under Load',
            level: 'advanced',
            symptom:
                'During flash-sale traffic bursts, Tempo displays incomplete traces with missing child spans, error traces intermittently vanish despite a `keep-errors` tail-sampling rule, and Collector pods log `refusing data due to memory_limiter` and queue-full errors.',
            rootCause:
                'A Kubernetes ClusterIP Service round-robined spans from the same trace across multiple stateless Gateway Collector replicas, so each replica saw only a fragment of the trace and dropped spans whose error status lived on a different replica; simultaneously, `tail_sampling.num_traces` and exporter `sending_queue` were undersized for peak burst volume.',
            diagnosticSteps: [
                'Inspect Collector internal telemetry on `:8888/metrics`: check `rate(otelcol_processor_refused_spans[5m])`, `rate(otelcol_exporter_enqueue_failed_spans[5m])`, and `otelcol_processor_tail_sampling_count_traces_sampled`.',
                'Check whether the tier ahead of the tail-sampling gateways uses a plain Kubernetes Service (random/round-robin per gRPC stream) instead of the OpenTelemetry `loadbalancing` exporter routing by `traceID`.',
                'Inspect `otelcol_process_memory_rss` against `memory_limiter` thresholds and compare incoming trace rate against `tail_sampling.num_traces` and `decision_wait`.',
            ],
            resolution:
                'Introduce a lightweight routing layer running the OpenTelemetry Collector `loadbalancing` exporter configured with `routing_key: traceID` and headless DNS discovery targeting the tail-sampling Gateway StatefulSet so 100% of spans sharing a `trace_id` land on the same gateway instance. Right-size `num_traces`, `decision_wait`, and pod memory limits (leaving headroom above `memory_limiter`), enable `retry_on_failure` and bounded persistent `sending_queue` storage, and alert on `otelcol_exporter_send_failed_spans > 0`.',
        },
    ],
    interviewQuestions: [
        {
            id: 'iq-obs-prometheus-types-rate',
            level: 'beginner',
            question:
                'What are the four Prometheus metric types, and why must you wrap Counters in rate() rather than graphing their raw values?',
            answer:
                'The four types are Counter (monotonically increasing cumulative total that resets to zero on process restart, e.g., `http_requests_total`), Gauge (point-in-time measurement that can increase or decrease, e.g., memory bytes or queue length), Histogram (counts observations into configurable buckets plus `_sum` and `_count`, allowing fleet-wide p95/p99 calculation via `histogram_quantile`), and Summary (computes client-side quantiles that cannot be mathematically aggregated across pods). A raw Counter only shows total events since the pod last started, which reveals nothing about current throughput and plunges abruptly on restarts. Wrapping it in `rate(metric[5m])` computes the per-second rate of increase across the range window while automatically detecting and compensating for counter resets.',
            followUp:
                'When should you choose `rate()` vs `increase()` vs `irate()`, and why is `irate()` dangerous inside alerting rules?',
        },
        {
            id: 'iq-obs-loki-vs-elasticsearch-cardinality',
            level: 'beginner',
            question:
                'How does Grafana Loki differ architecturally from Elasticsearch/OpenSearch, and why does putting `request_id` or `user_id` into Loki labels break performance?',
            answer:
                'Elasticsearch/OpenSearch builds a full-text inverted index over every token in every log message, making arbitrary ad-hoc text searches fast at the cost of heavy RAM, CPU, and storage overhead. Grafana Loki intentionally skips full-text indexing: it indexes only a small set of stream metadata labels (such as `cluster`, `namespace`, `app`, `env`) and stores raw log lines as compressed chunks in object storage (S3/GCS), scanning and parsing fields like `| json` on demand at query time. Putting unbounded values like `request_id` or `user_id` into Loki labels creates millions of tiny single-line streams, exploding the index size, fragmenting chunks, ruining compression ratios, and slowing both ingestion and queries dramatically.',
            followUp:
                'How do you still search quickly for a specific `trace_id` or `user_id` in Loki without indexing it as a label?',
        },
        {
            id: 'iq-obs-slo-burn-rate-design',
            level: 'intermediate',
            question:
                'How would you design SLIs, an SLO, and alerting for a 99.9% availability API, and why is multi-window burn-rate alerting superior to a static "error rate > 1% for 5m" rule?',
            answer:
                'Start by defining a user-centric availability SLI measured at the edge/ingress (`good_requests / valid_requests`, excluding synthetic probes and 4xx client mistakes unless relevant) paired with a 30-day 99.9% SLO, which grants a 0.1% error budget (43.2 minutes of full outage). A static "error rate > 1% for 5m" alert either wakes engineers for harmless transient blips or completely misses a steady 0.5% error leak that quietly burns 100% of the monthly budget in 6 days. Multi-window, multi-burn-rate alerting ties urgency directly to budget depletion speed across paired long and short windows joined by `and`—for example, paging critically at 14.4x burn (1.44% errors) over 1h AND 5m (2% budget gone in 1h), paging at 6x over 6h AND 30m, and creating a ticket at 3x over 24h AND 2h. Requiring the short window guarantees rapid auto-resolution right after a rollback instead of keeping an alert firing for another hour.',
            followUp:
                'What concrete actions should an Error Budget Policy trigger when a service exhausts 100% of its 30-day budget?',
        },
        {
            id: 'iq-obs-otel-correlation-tail-sampling',
            level: 'intermediate',
            question:
                'How do you correlate Metrics, Logs, and Traces across microservices with OpenTelemetry, and what distributed systems problem appears when scaling tail-based trace sampling horizontally?',
            answer:
                'Correlate all three signals around the W3C 128-bit `trace_id`: propagate `traceparent` across HTTP, gRPC, and async queues; inject `trace_id` and `span_id` into every structured JSON log line; and attach `trace_id` as an Exemplar on Prometheus latency histogram observations. That enables one-click navigation in Grafana from a p99 latency spike to the exact Tempo trace and its correlated Loki logs. When scaling tail-based sampling horizontally, the core challenge is trace affinity: a tail sampler must inspect every span belonging to a trace before deciding whether to keep or drop it (e.g., if a downstream database span errored). Putting a standard round-robin LoadBalancer in front of Gateway Collectors splits spans across replicas, causing incomplete traces and missed errors. The fix is a two-tier Collector pipeline where an edge routing layer uses the `loadbalancing` exporter hashing on `traceID` to route all spans of a trace to the same stateful tail-sampling gateway.',
            followUp:
                'How do you handle trace continuity when a single Kafka consumer processes a batch of 100 messages from 100 different upstream traces?',
        },
        {
            id: 'iq-obs-longterm-tsdb-native-histograms',
            level: 'advanced',
            question:
                'When a single Prometheus server hits memory and retention limits across multiple clusters, how do Mimir, Thanos, and VictoriaMetrics solve horizontal scale, and how do Native Histograms change metric cardinality economics?',
            answer:
                'Single-node Prometheus stores local TSDB blocks on attached disk without native multi-cluster global views or multi-year horizontal scale. Thanos extends Prometheus via Sidecars (uploading 2h blocks to S3/GCS) or Thanos Receive (remote_write), adding a stateless Querier for global deduplicated PromQL, Store Gateway for historical object-storage queries, and Compactor for 5m/1h downsampling. Grafana Mimir uses a microservices remote_write architecture (Distributors, Ingesters, Store-Gateways, Compactors, Query Frontend) with native multi-tenancy, per-tenant cardinality limits, and split-by-time query parallelization. VictoriaMetrics offers a highly compressed, lower-memory TSDB cluster alternative compatible with PromQL/MetricsQL. Meanwhile, classic Prometheus histograms multiply every series by 10–20 static `_bucket` time series; Prometheus Native Histograms pack dynamic high-resolution exponential buckets into a single time series, slashing cardinality and memory usage while eliminating manual bucket-boundary misconfiguration.',
            followUp:
                'What failure modes must you guard against when moving from local Prometheus alerting to centralized remote-write alerting in Mimir or Thanos Ruler?',
        },
        {
            id: 'iq-obs-ebpf-profiling-incident-command',
            level: 'advanced',
            question:
                'Where does continuous eBPF profiling fit when you already have metrics, logs, and distributed traces, and how do you structure Incident Command and blameless postmortems after a major SEV-1 outage?',
            answer:
                'Traces show WHICH microservice and span took 800ms, but inside a single 800ms CPU-bound span, traces cannot tell you which line of code, regex engine, garbage collector pause, or mutex lock burned the CPU—unless you manually add hundreds of micro-spans. Continuous profiling (e.g., Grafana Pyroscope via eBPF) samples kernel and user-space stack traces across the entire fleet at ~1% CPU overhead, producing diff flamegraphs that compare pre-incident vs. during-incident CPU and memory allocations right down to the exact function—and linking directly to spans via Span Profiles. During a SEV-1 outage, disciplined Incident Command separates coordination (Incident Commander), hands-on mitigation (Operations Lead), stakeholder/status-page updates (Communications Lead), and timeline capture (Scribe) so engineers mitigate without constant interruptions. Afterward, a blameless postmortem assumes engineers acted rationally with the context available, maps systemic contributing factors (observability gaps, missing circuit breakers, unsafe rollouts), and commits to prioritized, owned remediation tasks.',
            followUp:
                'How do you quantify operational toil across an SRE team and decide which recurring incidents justify full automation vs. runbook improvements?',
        },
    ],
    resources: [
        {
            title: 'Site Reliability Engineering: How Google Runs Production Systems',
            url: 'https://sre.google/sre-book/table-of-contents/',
            type: 'book',
            description:
                'The foundational free online SRE book introducing SLIs, SLOs, error budgets, eliminating toil, monitoring distributed systems, and emergency response.',
        },
        {
            title: 'The Site Reliability Workbook: Practical Ways to Implement SRE',
            url: 'https://sre.google/workbook/table-of-contents/',
            type: 'book',
            description:
                'Hands-on companion to the Google SRE Book featuring the canonical chapter on Alerting on SLOs with multi-window, multi-burn-rate PromQL math and postmortem culture.',
        },
        {
            title: 'Prometheus Official Documentation',
            url: 'https://prometheus.io/docs/introduction/overview/',
            type: 'docs',
            description:
                'Authoritative reference for Prometheus TSDB internals, metric types, Native Histograms, Exemplars, recording/alerting rules, and Alertmanager configuration.',
        },
        {
            title: 'PromQL Official Querying Guide & Best Practices',
            url: 'https://prometheus.io/docs/prometheus/latest/querying/basics/',
            type: 'docs',
            description:
                'Complete specification of PromQL selectors, range vectors, rate/irate semantics, vector matching, aggregations, and histogram_quantile usage.',
        },
        {
            title: 'OpenTelemetry Official Documentation',
            url: 'https://opentelemetry.io/docs/',
            type: 'docs',
            description:
                'Vendor-neutral guide covering semantic conventions, W3C Trace Context propagation, OTLP, Collector scaling topologies, and tail-based sampling.',
        },
        {
            title: 'Grafana LGTM Stack Documentation (Loki, Tempo, Mimir & Pyroscope)',
            url: 'https://grafana.com/docs/',
            type: 'docs',
            description:
                'Official documentation for LogQL, Loki label best practices, Tempo trace-to-log correlation, Mimir horizontal metric scaling, and eBPF continuous profiling with Pyroscope.',
        },
        {
            title: 'Observability Engineering (O’Reilly — Majors, Fong-Jones & Miranda)',
            url: 'https://www.oreilly.com/library/view/observability-engineering/9781492076438/',
            type: 'book',
            description:
                'Deep dive into high-cardinality structured events, observability-driven development, telemetry pipelines, SLOs, and building an observability culture at scale.',
        },
        {
            title: 'Sloth & Pyrra — Automated Prometheus SLO Generators',
            url: 'https://sloth.dev/',
            type: 'docs',
            description:
                'Open-source SLO specification tools that compile concise YAML SLO definitions into standardized multi-window, multi-burn-rate Prometheus recording and alerting rules.',
        },
        {
            title: 'PagerDuty Incident Response Guide',
            url: 'https://response.pagerduty.com/',
            type: 'docs',
            description:
                'Open-source operational playbook detailing Incident Command System roles, severity definitions, stakeholder communication cadences, and blameless postmortem facilitation.',
        },
    ],
};
