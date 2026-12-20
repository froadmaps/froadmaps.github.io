import type { RoadmapTopic } from '../../../types/roadmap';

export const platformDistributedTopic: RoadmapTopic = {
    id: 'platform-distributed',
    order: 13,
    phase: 'Phase 4 · Observability, Reliability & Platform Scale',
    title: 'Platform Engineering, Service Mesh & Disaster Recovery',
    shortTitle: 'Platform & Scale',
    tagline:
        'Design golden-path Internal Developer Platforms, zero-trust service meshes, automated canary delivery, Crossplane control planes, and verified multi-region disaster recovery.',
    estimatedWeeks: '4–5 weeks',
    overview:
        'Operating one Kubernetes cluster is only the beginning; scaling reliable delivery across dozens of services, teams, and cloud regions requires platform thinking and resilient distributed architecture. This chapter progresses from foundational platform engineering concepts (Golden Paths, cognitive load, HA fundamentals, and RPO/RTO budgets) through intermediate production capabilities (Backstage developer portals, Kubernetes Gateway API, Envoy/Cilium mTLS service meshes, and metric-driven Argo Rollouts) to advanced distributed systems control (Crossplane self-service infrastructure APIs, multi-region failover with fencing, eBPF Hubble observability, and Chaos Mesh GameDays).',
    foundationalOutcome:
        'Articulate platform-as-a-product principles, scaffold standardized services with golden-path templates, configure weighted L7 traffic splits with Kubernetes Gateway API, and define realistic HA architectures with explicit RPO and RTO budgets.',
    intermediateOutcome:
        'Operate an Internal Developer Platform backed by Backstage catalogs, enforce zero-trust mTLS and L7 policies across Envoy or Cilium service meshes, automate Prometheus-gated canary rollouts with Argo Rollouts, and diagnose mesh handshake or rollout metric failures.',
    advancedOutcome:
        'Expose self-service cloud infrastructure through Crossplane XRDs and Compositions, architect active-passive and active-active multi-region failover with DNS and database fencing, inspect kernel-level flows via eBPF Hubble, and execute blast-radius-bounded Chaos Mesh GameDays.',
    prerequisites: [
        'Kubernetes workloads, Services, Ingress, RBAC, and NetworkPolicies',
        'GitOps workflows (ArgoCD or Flux) and declarative Infrastructure as Code (Terraform)',
        'Observability fundamentals: Prometheus PromQL queries, OpenTelemetry traces, and SLO error budgets',
        'TLS/PKI fundamentals, DNS record resolution/TTLs, and Linux networking basics',
    ],
    coreTools: [
        'Backstage',
        'Kubernetes Gateway API',
        'Argo Rollouts',
        'Cilium & Hubble (eBPF)',
        'Envoy / Istio',
        'Crossplane',
        'Chaos Mesh',
        'ExternalDNS / Route 53',
    ],
    skills: [
        {
            id: 'platform-golden-paths',
            title: 'Platform Engineering Principles: Golden Paths, Self-Service & Cognitive Load',
            level: 'beginner',
            estimatedHours: 6,
            summary:
                'Replace slow ticket-driven infrastructure queues with paved-road self-service workflows treated as internal products that reduce application team cognitive load.',
            keyPoints: [
                'Distinguish extraneous cognitive load (boilerplate YAML, CI glue, IAM wiring) from intrinsic domain complexity, and use platform abstractions to eliminate repetitive toil.',
                'Design Golden Paths (paved roads): opinionated, well-supported defaults with security, observability, and GitOps baked in, while keeping escape hatches available for edge cases.',
                'Treat the Internal Developer Platform (IDP) as a product: run user interviews, track adoption and DORA metrics (lead time, deployment frequency, change failure rate, MTTR), and version platform APIs cleanly.',
                'Enforce guardrails over gates by embedding policy checks, resource defaults, and telemetry instrumentation into templates rather than manual approval tickets.',
            ],
            commandsOrTools: ['Backstage Scaffolder', 'Golden Path Templates', 'DORA Metrics', 'OPA / Kyverno'],
        },
        {
            id: 'ha-rpo-rto-degradation',
            title: 'High Availability, Redundancy, RPO/RTO & Graceful Degradation',
            level: 'beginner',
            estimatedHours: 7,
            summary:
                'Quantify downtime and data-loss tolerances, eliminate single points of failure across availability zones, and keep critical user journeys alive when dependencies fail.',
            keyPoints: [
                'Translate business impact into Recovery Point Objective (RPO: maximum tolerable data loss window) and Recovery Time Objective (RTO: maximum tolerable restoration time), and align backup frequency and replication lag to both.',
                'Eliminate single-zone failures using PodDisruptionBudgets, topologySpreadConstraints, multi-AZ managed databases, and stateless horizontal autoscaling.',
                'Prevent cascading failures with bounded timeouts, exponential backoff with jitter, retry budgets, circuit breakers, and bulkhead isolation across dependency pools.',
                'Design graceful degradation modes (serving cached catalogs, disabling non-critical recommendations, queuing writes asynchronously) so partial dependency outages do not take down core checkout or login paths.',
            ],
            commandsOrTools: ['PodDisruptionBudget', 'topologySpreadConstraints', 'Timeouts & Retry Budgets', 'Circuit Breakers'],
        },
        {
            id: 'idp-backstage-catalogs',
            title: 'Internal Developer Platforms (IDPs), Software Catalogs & Backstage Templates',
            level: 'intermediate',
            estimatedHours: 10,
            summary:
                'Centralize service ownership, TechDocs, scorecards, and one-click service scaffolding through Backstage software templates wired directly into GitOps delivery.',
            keyPoints: [
                'Model systems, components, APIs, resources, and owning teams declaratively via `catalog-info.yaml` descriptors tracked alongside source code.',
                'Author Backstage Software Templates (`template.yaml`) that collect validated parameters, render skeleton repositories, create Git repos, open pull requests, and register ArgoCD Applications automatically.',
                'Surface operational context in one portal: CI pipeline runs, Kubernetes pod health, SLO burn rates, TechDocs, and production readiness scorecards.',
                'Establish template lifecycle governance so existing services can receive security, Dockerfile, and GitOps upgrades through automated pull requests rather than drifting after day-one creation.',
            ],
            commandsOrTools: ['Backstage', 'catalog-info.yaml', 'template.yaml', 'TechDocs', 'ArgoCD ApplicationSet'],
        },
        {
            id: 'service-mesh-mtls-l7',
            title: 'Service Mesh Architecture: mTLS, L7 Traffic Control & Envoy / Cilium',
            level: 'intermediate',
            estimatedHours: 12,
            summary:
                'Separate network security, identity, and L7 traffic management from application code using Kubernetes Gateway API, Envoy proxies, and eBPF-backed Cilium data planes.',
            keyPoints: [
                'Adopt Kubernetes Gateway API (`GatewayClass`, `Gateway`, `HTTPRoute`, `ReferenceGrant`) for role-oriented, portable L7 ingress and east-west traffic splitting, header matching, and timeouts.',
                'Enforce cryptographic workload identity (SPIFFE/SPIRE SVIDs) and automatic mutual TLS (mTLS) rotation so service-to-service authorization relies on verified identity rather than ephemeral pod IPs.',
                'Compare sidecar Envoy meshes (per-pod L7 proxy with rich filters, retries, and fault injection) against sidecarless/eBPF architectures (Cilium kernel datapath with shared per-node Envoy for L7 policies).',
                'Roll out strict mTLS and L7 authorization policies safely using permissive/audit phases, telemetry verification, and explicit health-probe exemptions.',
            ],
            commandsOrTools: ['Gateway API', 'HTTPRoute', 'Envoy', 'Istio', 'Cilium', 'SPIFFE / SPIRE'],
        },
        {
            id: 'progressive-delivery-rollouts',
            title: 'Progressive Delivery at Scale: Automated Canary Analysis & Argo Rollouts',
            level: 'intermediate',
            estimatedHours: 10,
            summary:
                'Replace all-at-once rolling updates with fine-grained canary and blue-green releases gated automatically by live Prometheus SLO metrics.',
            keyPoints: [
                'Migrate critical workloads from standard Kubernetes `Deployment` to Argo Rollouts `Rollout` resources supporting paused steps, weighted traffic shifting, and instant abort/rollback.',
                'Integrate Argo Rollouts with Gateway API `HTTPRoute` or service mesh traffic routers so traffic weights (5% -> 20% -> 50% -> 100%) are decoupled from replica counts.',
                'Author `AnalysisTemplate` and `ClusterAnalysisTemplate` specs that query Prometheus, Datadog, or Kayenta for 5xx error rates, p99 latency, and saturation during each canary step.',
                'Handle edge cases cleanly: minimum request-volume thresholds (avoiding false aborts on low traffic), `NaN` query results via `default` or `or vector(0)`, and database schema backward compatibility across N and N+1 versions.',
            ],
            commandsOrTools: ['Argo Rollouts', 'kubectl argo rollouts', 'AnalysisTemplate', 'PromQL', 'HTTPRoute'],
        },
        {
            id: 'crossplane-control-planes',
            title: 'Declarative Control Planes & Self-Service Infrastructure with Crossplane',
            level: 'advanced',
            estimatedHours: 12,
            summary:
                'Turn Kubernetes into a continuously reconciling cloud control plane that exposes opinionated, secure infrastructure APIs to developers without exposing raw cloud complexity.',
            keyPoints: [
                'Understand the Crossplane resource model: Providers install Managed Resources (MRs); platform teams author CompositeResourceDefinitions (XRDs) and Compositions (XRs) to expose clean Claims (`XPostgreSQLInstance` -> `PostgreSQLInstance`).',
                'Build composable infrastructure pipelines with Crossplane Composition Functions (Go, Python, or Patch & Transform) to validate inputs, derive encryption keys, and attach IAM/network guardrails dynamically.',
                'Contrast continuous reconciliation (self-healing drift correction every control-loop cycle) with CI-triggered Terraform runs, and decide where each tool fits best in a multi-layer platform.',
                'Manage lifecycle safety carefully using `deletionPolicy: Orphan` for stateful databases, finalizer hygiene, provider rate-limit tuning, and dry-run testing with `crossplane beta render`.',
            ],
            commandsOrTools: ['Crossplane', 'XRD', 'Composition', 'Composition Functions', 'crossplane beta render', 'crossplane beta trace'],
        },
        {
            id: 'multi-region-dr-gamedays',
            title: 'Multi-Region Active-Active / Active-Passive Architectures & DR GameDays',
            level: 'advanced',
            estimatedHours: 12,
            summary:
                'Design multi-region failover topologies that survive full regional cloud outages without data corruption, split-brain writes, or DNS caching surprises.',
            keyPoints: [
                'Evaluate DR tiers against cost and RPO/RTO: Backup & Restore (hours), Pilot Light (tens of minutes), Warm Standby Active-Passive (minutes), and Active-Active (seconds, highest data-consistency complexity).',
                'Engineer deterministic regional traffic evacuation using low-TTL DNS health checks, global anycast/accelerator endpoints (CloudFront, Global Accelerator, Cloudflare), and explicit load-shedding/pre-warming capacity.',
                'Prevent split-brain database corruption during failover through strict fencing (revoking old primary write access before promoting the standby), synchronous vs asynchronous replication awareness, and idempotent write protocols.',
                'Institutionalize quarterly DR GameDays with written runbooks, time-boxed failover and failback drills, real-time RTO/RPO measurement, and blameless post-drill action items.',
            ],
            commandsOrTools: ['Route 53 Health Checks', 'ExternalDNS', 'CockroachDB / Aurora Global', 'DR Runbooks', 'Failover Fencing'],
        },
        {
            id: 'chaos-engineering-ebpf',
            title: 'Chaos Engineering & eBPF Cloud-Native Networking (Chaos Mesh & Cilium Hubble)',
            level: 'advanced',
            estimatedHours: 12,
            summary:
                'Prove system resilience empirically by injecting controlled faults while observing kernel-level packet flows, DNS errors, and L7 drops in real time with eBPF.',
            keyPoints: [
                'Follow the scientific Chaos Engineering discipline: define measurable steady-state SLOs, formulate a failure hypothesis, minimize blast radius to a target namespace/label slice, inject faults, and maintain an instant abort kill-switch.',
                'Use Chaos Mesh CRDs (`PodChaos`, `NetworkChaos`, `DNSChaos`, `StressChaos`, `Workflow`) to simulate pod kills, asymmetric network latency, packet loss, DNS blackholes, and regional partitions declaratively.',
                'Leverage Cilium eBPF datapath programs (XDP, tc, socket-level load balancing) to bypass legacy iptables linear chains, reducing tail latency and enforcing identity-based L3/L4/L7 security at kernel speed.',
                'Trace live service dependencies, TLS/mTLS drops, DNS NXDOMAIN spikes, and HTTP 5xx latencies with Cilium Hubble CLI and UI during both chaos drills and live production incidents.',
            ],
            commandsOrTools: ['Chaos Mesh', 'NetworkChaos', 'PodChaos', 'Cilium', 'Hubble CLI', 'eBPF / XDP'],
        },
    ],
    examples: [
        {
            id: 'plat-ex-backstage-golden-path',
            title: 'Backstage Golden-Path Software Template with GitOps Scaffolding',
            level: 'beginner',
            language: 'yaml',
            filename: 'templates/go-microservice/template.yaml',
            description:
                'A production Backstage Scaffolder template that collects validated service metadata, renders a standardized microservice repository with CI and Helm/Kustomize manifests, publishes it to Git, opens an ArgoCD registration PR, and registers the component in the Software Catalog.',
            fileTree: {
                title: 'Golden-Path Template & Generated Repo Layout',
                root: 'platform-templates/',
                caption:
                    'Platform teams version the template and skeleton files; developers fill a single form to receive a compliant repo and GitOps deployment.',
                nodes: [
                    {
                        name: 'templates',
                        children: [
                            {
                                name: 'go-microservice',
                                children: [
                                    {
                                        name: 'template.yaml',
                                        highlight: true,
                                        comment: 'Backstage Scaffolder parameters & workflow steps',
                                    },
                                    {
                                        name: 'skeleton',
                                        children: [
                                            { name: 'catalog-info.yaml', comment: 'Service ownership, system & API metadata' },
                                            { name: 'Dockerfile', comment: 'Distroless multi-stage non-root image' },
                                            {
                                                name: '.github',
                                                children: [
                                                    {
                                                        name: 'workflows',
                                                        children: [
                                                            { name: 'ci.yaml', comment: 'Test, SBOM, Trivy scan & Cosign sign' },
                                                        ],
                                                    },
                                                ],
                                            },
                                            {
                                                name: 'deploy',
                                                children: [
                                                    { name: 'rollout.yaml', comment: 'Argo Rollout + PDB + OTel env vars' },
                                                    { name: 'httproute.yaml', comment: 'Gateway API route with timeouts' },
                                                ],
                                            },
                                        ],
                                    },
                                ],
                            },
                        ],
                    },
                ],
            },
            code: `apiVersion: scaffolder.backstage.io/v1beta3
kind: Template
metadata:
  name: go-production-microservice
  title: Go Production Microservice (Golden Path)
  description: Scaffolds a Go HTTP service with OpenTelemetry, CI/SBOM pipeline, Gateway API route, and ArgoCD registration.
  tags:
    - golden-path
    - go
    - kubernetes
spec:
  owner: group:platform-engineering
  type: service
  parameters:
    - title: Service Identity & Ownership
      required:
        - componentId
        - owner
        - tier
      properties:
        componentId:
          title: Service Name
          type: string
          pattern: '^[a-z][a-z0-9-]{2,32}$'
          description: Lowercase DNS-safe service identifier (e.g. checkout-api).
        owner:
          title: Owning Team
          type: string
          ui:field: OwnerPicker
          ui:options:
            catalogFilter:
              kind: Group
        tier:
          title: Availability Tier
          type: string
          default: tier-2
          enum: [tier-1, tier-2, tier-3]
          enumNames:
            - Tier 1 (Multi-Region, 99.95% SLO)
            - Tier 2 (Multi-AZ, 99.9% SLO)
            - Tier 3 (Internal / Best Effort)
    - title: Repository Destination
      required:
        - repoUrl
      properties:
        repoUrl:
          title: Target Git Repository
          type: string
          ui:field: RepoUrlPicker
          ui:options:
            allowedHosts:
              - github.com
  steps:
    - id: fetch-skeleton
      name: Render Golden-Path Skeleton
      action: fetch:template
      input:
        url: ./skeleton
        values:
          name: \${{ parameters.componentId }}
          owner: \${{ parameters.owner }}
          tier: \${{ parameters.tier }}
          enableMultiRegion: \${{ parameters.tier == 'tier-1' }}
    - id: publish-repo
      name: Create Service Repository
      action: publish:github
      input:
        repoUrl: \${{ parameters.repoUrl }}
        defaultBranch: main
        protectDefaultBranch: true
        requireCodeOwnerReviews: true
    - id: register-gitops
      name: Open GitOps ArgoCD Registration PR
      action: publish:github:pull-request
      input:
        repoUrl: github.com?owner=acme-platform&repo=gitops-fleet
        branchName: onboard-\${{ parameters.componentId }}
        title: "feat(gitops): onboard \${{ parameters.componentId }} (\${{ parameters.tier }})"
        targetPath: apps/\${{ parameters.componentId }}
        sourcePath: gitops-manifest
    - id: register-catalog
      name: Register in Backstage Catalog
      action: catalog:register
      input:
        repoContentsUrl: \${{ steps['publish-repo'].output.repoContentsUrl }}
        catalogInfoPath: /catalog-info.yaml
  output:
    links:
      - title: Service Repository
        url: \${{ steps['publish-repo'].output.remoteUrl }}
      - title: GitOps Onboarding PR
        url: \${{ steps['register-gitops'].output.remoteUrl }}
      - title: Open in Software Catalog
        entityRef: \${{ steps['register-catalog'].output.entityRef }}`,
        },
        {
            id: 'plat-ex-gateway-api-httproute',
            title: 'Kubernetes Gateway API HTTPRoute with Canary Weights, Header Routing & Timeouts',
            level: 'beginner',
            language: 'yaml',
            filename: 'deploy/checkout-httproute.yaml',
            description:
                'Portable Gateway API configuration splitting production traffic 90/10 between stable and canary Services, routing internal QA headers directly to canary, and enforcing bounded request and backend timeouts to prevent hanging connections.',
            code: `apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: checkout-api-route
  namespace: prod-checkout
spec:
  parentRefs:
    - group: gateway.networking.k8s.io
      kind: Gateway
      name: prod-edge-gateway
      namespace: gateway-system
      sectionName: https
  hostnames:
    - api.example.com
  rules:
    # Rule 1: Route explicit internal test header directly to canary revision
    - matches:
        - path:
            type: PathPrefix
            value: /v1/checkout
          headers:
            - type: Exact
              name: X-Canary-Cohort
              value: internal-qa
      timeouts:
        request: 5s
        backendRequest: 2s
      backendRefs:
        - name: checkout-api-canary
          port: 8080
          weight: 100

    # Rule 2: Weighted 90% stable / 10% canary split for live customer traffic
    - matches:
        - path:
            type: PathPrefix
            value: /v1/checkout
      filters:
        - type: ResponseHeaderModifier
          responseHeaderModifier:
            add:
              - name: X-Serving-Region
                value: us-east-1
      timeouts:
        request: 5s
        backendRequest: 2s
      backendRefs:
        - name: checkout-api-stable
          port: 8080
          weight: 90
        - name: checkout-api-canary
          port: 8080
          weight: 10`,
        },
        {
            id: 'plat-ex-argo-rollouts-canary',
            title: 'Argo Rollouts Canary with Prometheus AnalysisTemplate & Auto-Rollback',
            level: 'intermediate',
            language: 'yaml',
            filename: 'deploy/checkout-rollout.yaml',
            description:
                'Declarative progressive delivery pipeline shifting Gateway API weights across 10% -> 30% -> 60% -> 100% while continuously querying Prometheus for 5xx error rate and p99 latency, automatically aborting and reverting traffic on SLO breach.',
            code: `apiVersion: argoproj.io/v1alpha1
kind: AnalysisTemplate
metadata:
  name: checkout-slo-gate
  namespace: prod-checkout
spec:
  args:
    - name: service-name
    - name: prometheus-url
      value: http://prometheus-operated.monitoring.svc.cluster.local:9090
  metrics:
    - name: http-success-rate
      interval: 1m
      count: 5
      failureLimit: 2
      inconclusiveLimit: 2
      successCondition: len(result) > 0 && result[0] >= 0.995
      provider:
        prometheus:
          address: "{{args.prometheus-url}}"
          query: |
            (
              sum(rate(http_requests_total{service="{{args.service-name}}",status!~"5.."}[2m]))
              /
              clamp_min(sum(rate(http_requests_total{service="{{args.service-name}}"}[2m])), 1)
            )
    - name: http-p99-latency-seconds
      interval: 1m
      count: 5
      failureLimit: 2
      successCondition: len(result) > 0 && result[0] <= 0.35
      provider:
        prometheus:
          address: "{{args.prometheus-url}}"
          query: |
            histogram_quantile(
              0.99,
              sum by (le) (rate(http_request_duration_seconds_bucket{service="{{args.service-name}}"}[2m]))
            )
---
apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: checkout-api
  namespace: prod-checkout
spec:
  replicas: 6
  revisionHistoryLimit: 3
  selector:
    matchLabels:
      app: checkout-api
  template:
    metadata:
      labels:
        app: checkout-api
    spec:
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: topology.kubernetes.io/zone
          whenUnsatisfiable: ScheduleAnyway
          labelSelector:
            matchLabels:
              app: checkout-api
      containers:
        - name: checkout-api
          image: ghcr.io/acme/checkout-api:v2.14.0
          ports:
            - name: http
              containerPort: 8080
          readinessProbe:
            httpGet:
              path: /readyz
              port: http
            periodSeconds: 5
          resources:
            requests:
              cpu: 250m
              memory: 256Mi
            limits:
              memory: 512Mi
  strategy:
    canary:
      canaryService: checkout-api-canary
      stableService: checkout-api-stable
      trafficRouting:
        plugins:
          argoproj-labs/gatewayAPI:
            httpRoute: checkout-api-route
            namespace: prod-checkout
      steps:
        - setWeight: 10
        - pause: { duration: 3m }
        - analysis:
            templates:
              - templateName: checkout-slo-gate
            args:
              - name: service-name
                value: checkout-api-canary
        - setWeight: 30
        - pause: { duration: 5m }
        - analysis:
            templates:
              - templateName: checkout-slo-gate
            args:
              - name: service-name
                value: checkout-api-canary
        - setWeight: 60
        - pause: { duration: 5m }
        - setWeight: 100`,
        },
        {
            id: 'plat-ex-cilium-l7-mtls',
            title: 'Cilium L7 HTTP-Aware Zero-Trust Policy with SPIFFE mTLS Enforcement',
            level: 'intermediate',
            language: 'yaml',
            filename: 'security/cilium-checkout-policy.yaml',
            description:
                'Enforces strict zero-trust ingress and egress for the payments service using Cilium eBPF identity matching, requiring SPIRE-backed mTLS authentication and restricting callers to exact HTTP methods and paths.',
            code: `apiVersion: cilium.io/v2
kind: CiliumNetworkPolicy
metadata:
  name: payments-zero-trust-l7
  namespace: prod-payments
spec:
  endpointSelector:
    matchLabels:
      app: payments-api
  ingress:
    # Allow ONLY authenticated checkout-api pods in prod-checkout over mTLS on exact paths
    - fromEndpoints:
        - matchLabels:
            app: checkout-api
            io.kubernetes.pod.namespace: prod-checkout
      authentication:
        mode: required
      toPorts:
        - ports:
            - port: "8080"
              protocol: TCP
          rules:
            http:
              - method: POST
                path: "^/v1/charges$"
              - method: GET
                path: "^/v1/charges/[a-zA-Z0-9_-]+$"
    # Allow Prometheus scraping on the dedicated metrics port without breaking L7 rules
    - fromEndpoints:
        - matchLabels:
            app.kubernetes.io/name: prometheus
            io.kubernetes.pod.namespace: monitoring
      toPorts:
        - ports:
            - port: "9090"
              protocol: TCP
          rules:
            http:
              - method: GET
                path: "^/metrics$"
  egress:
    # Permit CoreDNS lookups with DNS visibility for Hubble & FQDN rules
    - toEndpoints:
        - matchLabels:
            io.kubernetes.pod.namespace: kube-system
            k8s-app: kube-dns
      toPorts:
        - ports:
            - port: "53"
              protocol: UDP
          rules:
            dns:
              - matchPattern: "*"
    # Allow PostgreSQL egress only to the managed payments database subnet/FQDN
    - toFQDNs:
        - matchName: payments-prod.cluster-abc123.us-east-1.rds.amazonaws.com
      toPorts:
        - ports:
            - port: "5432"
              protocol: TCP`,
        },
        {
            id: 'plat-ex-crossplane-xrd-composition',
            title: 'Crossplane XRD & Composition Exposing a Self-Service PostgreSQL Platform API',
            level: 'advanced',
            language: 'yaml',
            filename: 'platform/apis/postgres/composition.yaml',
            description:
                'Defines a minimal, secure PostgreSQL API (`PostgreSQLInstance`) that lets application teams request a database by size and backup tier while Crossplane reconciles encrypted multi-AZ cloud RDS resources, subnet groups, and connection Secrets automatically.',
            fileTree: {
                title: 'Crossplane Platform API Package Structure',
                root: 'platform-control-plane/',
                caption:
                    'Platform APIs are versioned separately from application claims so teams request intent (size, HA) rather than raw cloud flags.',
                nodes: [
                    {
                        name: 'apis',
                        children: [
                            {
                                name: 'postgres',
                                children: [
                                    { name: 'definition.yaml', comment: 'CompositeResourceDefinition (XRD schema)' },
                                    {
                                        name: 'composition.yaml',
                                        highlight: true,
                                        comment: 'AWS RDS implementation & security defaults',
                                    },
                                    { name: 'functions.yaml', comment: 'Composition Function declarations' },
                                    { name: 'examples/claim-prod.yaml', comment: 'Sample developer Claim for render tests' },
                                ],
                            },
                        ],
                    },
                    {
                        name: 'providers',
                        children: [
                            { name: 'provider-aws-rds.yaml', comment: 'Upbound AWS RDS provider package' },
                            { name: 'providerconfig-prod.yaml', comment: 'IRSA / Workload Identity auth config' },
                        ],
                    },
                ],
            },
            code: `apiVersion: apiextensions.crossplane.io/v1
kind: CompositeResourceDefinition
metadata:
  name: xpostgresqlinstances.platform.example.io
spec:
  group: platform.example.io
  names:
    kind: XPostgreSQLInstance
    plural: xpostgresqlinstances
  claimNames:
    kind: PostgreSQLInstance
    plural: postgresqlinstances
  versions:
    - name: v1alpha1
      served: true
      referenceable: true
      schema:
        openAPIV3Schema:
          type: object
          properties:
            spec:
              type: object
              required: [parameters]
              properties:
                parameters:
                  type: object
                  required: [storageGB, size]
                  properties:
                    size:
                      type: string
                      enum: [small, medium, large]
                    storageGB:
                      type: integer
                      minimum: 20
                      maximum: 2000
                    multiAZ:
                      type: boolean
                      default: true
---
apiVersion: apiextensions.crossplane.io/v1
kind: Composition
metadata:
  name: aws-postgres-standard
  labels:
    provider: aws
    engine: postgres
spec:
  compositeTypeRef:
    apiVersion: platform.example.io/v1alpha1
    kind: XPostgreSQLInstance
  mode: Pipeline
  pipeline:
    - step: patch-and-transform
      functionRef:
        name: function-patch-and-transform
      input:
        apiVersion: pt.fn.crossplane.io/v1beta1
        kind: Resources
        resources:
          - name: rds-instance
            base:
              apiVersion: rds.aws.upbound.io/v1beta2
              kind: Instance
              spec:
                deletionPolicy: Orphan
                forProvider:
                  region: us-east-1
                  engine: postgres
                  engineVersion: "16.4"
                  storageEncrypted: true
                  publiclyAccessible: false
                  backupRetentionPeriod: 14
                  autoMinorVersionUpgrade: true
                  dbSubnetGroupNameSelector:
                    matchLabels:
                      network.platform.example.io/tier: private-data
                writeConnectionSecretToRef:
                  namespace: crossplane-system
            patches:
              - type: FromCompositeFieldPath
                fromFieldPath: spec.parameters.storageGB
                toFieldPath: spec.forProvider.allocatedStorage
              - type: FromCompositeFieldPath
                fromFieldPath: spec.parameters.multiAZ
                toFieldPath: spec.forProvider.multiAz
              - type: FromCompositeFieldPath
                fromFieldPath: spec.parameters.size
                toFieldPath: spec.forProvider.instanceClass
                transforms:
                  - type: map
                    map:
                      small: db.t4g.medium
                      medium: db.r6g.large
                      large: db.r6g.2xlarge
              - type: FromCompositeFieldPath
                fromFieldPath: metadata.uid
                toFieldPath: spec.writeConnectionSecretToRef.name
                transforms:
                  - type: string
                    string:
                      type: Format
                      fmt: "pg-conn-%s"
            connectionDetails:
              - name: host
                fromConnectionSecretKey: endpoint
              - name: port
                fromConnectionSecretKey: port
              - name: username
                fromConnectionSecretKey: username
              - name: password
                fromConnectionSecretKey: password
    - step: ready-check
      functionRef:
        name: function-auto-ready`,
        },
        {
            id: 'plat-ex-chaos-mesh-gameday',
            title: 'Chaos Mesh GameDay Workflow: Latency Injection & Controlled Pod Failure',
            level: 'advanced',
            language: 'yaml',
            filename: 'chaos/checkout-gameday-workflow.yaml',
            description:
                'A time-bounded Chaos Mesh Workflow that validates checkout-api circuit breakers and multi-AZ resilience by first injecting 180ms jittered latency toward payments-api, then killing one replica per minute inside a strictly scoped namespace and label selector.',
            code: `apiVersion: chaos-mesh.org/v1alpha1
kind: Workflow
metadata:
  name: checkout-resilience-gameday
  namespace: chaos-testing
spec:
  entry: gameday-sequence
  templates:
    - name: gameday-sequence
      templateType: Serial
      deadline: 12m
      children:
        - inject-payments-latency
        - cooldown-window
        - kill-single-checkout-pod

    # Phase 1: Add 180ms +/- 40ms latency on egress from checkout -> payments for 4 minutes
    - name: inject-payments-latency
      templateType: NetworkChaos
      deadline: 4m
      networkChaos:
        action: delay
        mode: fixed-percent
        value: "50"
        selector:
          namespaces:
            - staging-checkout
          labelSelectors:
            app: checkout-api
        direction: to
        target:
          mode: all
          selector:
            namespaces:
              - staging-payments
            labelSelectors:
              app: payments-api
        delay:
          latency: 180ms
          jitter: 40ms
          correlation: "25"

    # Phase 2: Observe recovery and verify p99 latency & retry budgets normalize
    - name: cooldown-window
      templateType: Suspend
      deadline: 2m

    # Phase 3: Terminate exactly one checkout-api pod to validate PDB & zero 5xx failover
    - name: kill-single-checkout-pod
      templateType: PodChaos
      deadline: 3m
      podChaos:
        action: pod-kill
        mode: one
        selector:
          namespaces:
            - staging-checkout
          labelSelectors:
            app: checkout-api`,
        },
    ],
    labs: [
        {
            title: 'Build a Golden-Path Service Scaffold & Weighted Gateway API Traffic Split',
            level: 'beginner',
            duration: '60–75 min',
            objective:
                'Deploy two revisions (`v1` stable and `v2` canary) of a sample HTTP service with a PodDisruptionBudget and topology spread constraints, then configure a Kubernetes Gateway API `HTTPRoute` performing both 90/10 weighted traffic splitting and header-based QA routing.',
            steps: [
                'Create a local cluster (`kind create cluster --name platform-lab`) and install the Gateway API CRDs (`kubectl apply -f https://github.com/kubernetes-sigs/gateway-api/releases/download/v1.2.1/standard-install.yaml`) along with a Gateway controller such as Envoy Gateway (`helm install eg oci://docker.io/envoyproxy/gateway-helm --version v1.3.0 -n envoy-gateway-system --create-namespace`).',
                'Create namespace `demo-shop` and deploy two `Deployment` + `Service` pairs (`catalog-v1` and `catalog-v2`) using a lightweight echo image (e.g., `hashicorp/http-echo`) returning distinct version strings, plus a `PodDisruptionBudget` enforcing `minAvailable: 1`.',
                'Apply a `GatewayClass`, `Gateway` listening on port 80, and an `HTTPRoute` splitting 90% weight to `catalog-v1` and 10% weight to `catalog-v2`, with a higher-priority rule matching header `X-Canary: true` to 100% `catalog-v2` and a `backendRequest: 2s` timeout.',
                'Port-forward the Envoy Gateway service (`kubectl -n envoy-gateway-system port-forward svc/<gateway-svc> 8888:80`) and send 100 requests in a loop (`for i in $(seq 1 100); do curl -s http://localhost:8888/catalog; done | sort | uniq -c`), then repeat with `-H "X-Canary: true"`.',
            ],
            verification:
                '`kubectl get httproute -n demo-shop` reports `Accepted=True` and `ResolvedRefs=True`; the 100-request loop shows roughly 90 responses from `catalog-v1` and 10 from `catalog-v2`; requests with `X-Canary: true` return 100% `catalog-v2`; and `kubectl get pdb -n demo-shop` confirms `ALLOWED DISRUPTIONS >= 1`.',
        },
        {
            title: 'Automate Canary Rollouts & Metric-Driven Rollback with Argo Rollouts and Prometheus',
            level: 'intermediate',
            duration: '75–90 min',
            objective:
                'Install Argo Rollouts and Prometheus, wire an `AnalysisTemplate` that checks HTTP 5xx error rate, execute a healthy progressive promotion, and then deploy a deliberately buggy revision to observe automatic abort and rollback.',
            steps: [
                'Install Argo Rollouts (`kubectl create namespace argo-rollouts && kubectl apply -n argo-rollouts -f https://github.com/argoproj/argo-rollouts/releases/latest/download/install.yaml`) and the `kubectl-argo-rollouts` CLI plugin, plus `kube-prometheus-stack` in namespace `monitoring`.',
                'Deploy a Prometheus-instrumented demo app (such as `argoproj/rollouts-demo` or a custom Go/Python app exposing `/metrics` and configurable 500 error injection) as an Argo `Rollout` with canary steps (`setWeight: 20`, `pause: 1m`, `analysis`, `setWeight: 50`, `pause: 1m`).',
                'Create an `AnalysisTemplate` querying Prometheus for `sum(rate(http_requests_total{status!~"5.."}[1m])) / clamp_min(sum(rate(http_requests_total[1m])), 1) >= 0.98` and generate steady synthetic traffic with `hey` or a background `curl` loop.',
                'Update the Rollout image to a healthy tag (`kubectl argo rollouts set image ...`) and watch `kubectl argo rollouts get rollout <name> --watch` progress to `Healthy`.',
                'Trigger a faulted release (e.g., returning 15% HTTP 500s on the canary revision) and watch the `AnalysisRun` transition to `Failed`, causing Argo Rollouts to mark the rollout `Degraded` and automatically shift 100% traffic back to the stable ReplicaSet.',
            ],
            verification:
                '`kubectl get analysisrun` shows one `Successful` run for the healthy release and one `Failed` run for the buggy release; `kubectl argo rollouts status` confirms the stable ReplicaSet serves 100% of traffic automatically after the failed canary without manual intervention.',
        },
        {
            title: 'Enforce Zero-Trust L7 Policies & Inspect Live Service Mesh Flows with Cilium Hubble',
            level: 'intermediate',
            duration: '60–90 min',
            objective:
                'Install Cilium with Hubble observability enabled, inspect east-west HTTP/DNS traffic at kernel speed, and enforce a `CiliumNetworkPolicy` that permits only authorized HTTP methods and paths while dropping unauthorized requests.',
            steps: [
                'Create a `kind` cluster with `disableDefaultCNI: true` and install Cilium with Hubble enabled (`cilium install --set hubble.enabled=true --set hubble.relay.enabled=true --set hubble.ui.enabled=true`), then wait for `cilium status --wait`.',
                'Deploy a frontend pod (`client-allowed`), an unauthorized pod (`client-rogue`), and a backend HTTP service (`orders-api` with `/v1/orders` and `/admin/reset` endpoints).',
                'Verify baseline connectivity (both clients can reach both paths) while streaming live L3/L4/L7 telemetry using `cilium hubble port-forward &` and `hubble observe --namespace default -f`.',
                'Apply a `CiliumNetworkPolicy` selecting `app: orders-api` that allows only `app: client-allowed` to send `GET /v1/orders` and drops everything else (including `POST /admin/reset` and all traffic from `client-rogue`).',
                'Re-run requests from both pods and capture exact `FORWARDED` and `DROPPED` verdicts with HTTP status codes (`403 Forbidden`) in `hubble observe --verdict DROPPED`.',
            ],
            verification:
                '`client-allowed` receives HTTP 200 on `GET /v1/orders` and HTTP 403 on `POST /admin/reset`; `client-rogue` times out or is dropped at L3/L4; and `hubble observe --namespace default --verdict DROPPED` displays explicit policy-denied flow records with source/destination security identities.',
        },
        {
            title: 'Provision a Self-Service Crossplane Platform API & Validate Resilience with Chaos Mesh',
            level: 'advanced',
            duration: '90–120 min',
            objective:
                'Author and offline-test a Crossplane XRD + Composition using `crossplane beta render`, reconcile a Claim in-cluster, and then run a time-boxed Chaos Mesh latency and pod-kill GameDay while proving SLO error budgets hold.',
            steps: [
                'Install Crossplane via Helm (`helm install crossplane crossplane-stable/crossplane -n crossplane-system --create-namespace`) and install `function-patch-and-transform` and `function-auto-ready` Composition Functions.',
                'Write an XRD (`XAppDatabase` / Claim `AppDatabase`) and a Composition (using a lightweight Kubernetes provider or cloud sandbox provider) that renders a secret and StatefulSet/managed DB resource from just `size` and `storageGB` fields.',
                'Validate the Composition offline before applying using `crossplane beta render examples/claim.yaml composition.yaml functions.yaml` and confirm every patched field and security default renders accurately.',
                'Apply the XRD, Composition, and developer Claim, then verify readiness and lineage via `crossplane beta trace appdatabase/<name> -n app-team`.',
                'Install Chaos Mesh (`helm install chaos-mesh chaos-mesh/chaos-mesh -n chaos-testing --create-namespace`), start a synthetic load generator measuring HTTP 2xx ratio and p99 latency against a 3-replica service, and run a 3-minute `PodChaos` (`mode: one`) + `NetworkChaos` (`150ms` delay) experiment.',
            ],
            verification:
                '`crossplane beta render` exits 0 with expected resources, `crossplane beta trace` shows `SYNCED=True` and `READY=True` across the Claim -> XR -> composed resources, and the Chaos Mesh GameDay completes within its deadline while the load test maintains >99% success rate with zero manual pod recovery.',
        },
    ],
    troubleshooting: [
        {
            id: 'plat-ts-retry-storm',
            title: 'Retry Storm & Cascading Timeout Amplifying a Minor Dependency Slowdown',
            level: 'beginner',
            symptom:
                'A minor 200ms latency blip in a downstream database causes upstream API latency to jump 10x, CPU to saturate at 100%, and error rates to cascade across five services that were previously healthy.',
            rootCause:
                'Multiple layers (HTTP client library, service mesh Envoy proxy, and API Gateway) each configured 3 synchronous retries with no jitter, no retry budget, and generous timeouts. A single slow request multiplied into 3 x 3 x 3 = 27 concurrent requests, exhausting thread pools and connection limits even after the database recovered.',
            diagnosticSteps: [
                'Compare ingress request rate (`gateway_requests_total`) against downstream service request rate (`downstream_requests_total`); a 3x–10x amplification ratio confirms a retry storm.',
                'Inspect service mesh or Gateway API retry metrics (`envoy_cluster_upstream_rq_retry`, `upstream_rq_retry_overflow`, `upstream_rq_timeout`).',
                'Audit timeout budgets hop-by-hop: confirm whether inner service timeouts exceed outer gateway timeouts (causing wasted work for already-cancelled callers).',
                'Check connection pool saturation and circuit-breaker trip counters (`upstream_cx_overflow`, `upstream_rq_pending_overflow`).',
            ],
            resolution:
                'Eliminate stacked retries so only one layer owns retries (typically the immediate caller or mesh proxy, never both), cap total retry traffic with a retry budget (e.g., max 20% of active requests), add exponential backoff with full jitter, enforce strict nested timeout deadlines (gateway > service A > service B > DB), and enable circuit breaking/outlier detection so unhealthy endpoints fail fast.',
        },
        {
            id: 'plat-ts-mtls-handshake-failure',
            title: 'Service Mesh mTLS Handshake Failures After Strict Cutover or Certificate Rotation',
            level: 'intermediate',
            symptom:
                'Immediately after switching a namespace to `STRICT` mTLS or during a CA rotation window, cross-namespace RPCs fail with `503 UC` / `upstream reset before response started` or `tls: bad certificate` / `x509: certificate signed by unknown authority`.',
            rootCause:
                'Either (1) a caller pod lacks a sidecar/mesh identity (for example, a CronJob, legacy VM, or uninjected namespace) and sends plaintext to a `STRICT` mTLS listener, (2) a kubelet health probe hits a mesh-intercepted port without probe rewriting, or (3) a root CA rotation replaced the trust bundle before all workloads reloaded leaf certificates.',
            diagnosticSteps: [
                'Inspect Envoy or Cilium/Hubble drop logs for exact failure codes (`hubble observe --verdict DROPPED` or Envoy logs looking for `503 UF/UC` and `TLS error: 268435581:SSL routines:OPENSSL_internal:CERTIFICATE_VERIFY_FAILED`).',
                'Verify whether both source and destination pods carry valid SPIFFE workload identities and check certificate `NotBefore`/`NotAfter` and Issuer chains (`istioctl proxy-config secret <pod>` or `cilium status --verbose`).',
                'Confirm namespace injection labels and `PeerAuthentication` / `CiliumNetworkPolicy` `authentication.mode` scopes for any plaintext callers or cron workloads.',
                'Inspect the active CA trust bundle across clusters/namespaces to ensure both old and new root certificates are trusted concurrently during rotation.',
            ],
            resolution:
                'Temporarily revert the affected workload or port to `PERMISSIVE` mode (or carve out the specific legacy caller) to restore traffic immediately. Enroll missing workloads into the mesh, ensure kubelet probes are exempted or rewritten, and perform CA rotations in three phases: (1) distribute combined old+new trust bundle, (2) rotate all workload leaf certs to the new CA, and (3) remove the old CA only after 100% of active SVIDs chain to the new root.',
        },
        {
            id: 'plat-ts-argo-rollouts-degraded',
            title: 'Argo Rollouts Stuck in Degraded State Due to Misconfigured Prometheus Metric Query',
            level: 'intermediate',
            symptom:
                'Every canary rollout automatically aborts at Step 1 and enters `Degraded` status even though the canary pods are healthy, logs show zero errors, and synthetic curl tests return HTTP 200.',
            rootCause:
                'The `AnalysisTemplate` PromQL query returns an empty vector or `NaN` during low traffic (division by zero when `rate(...)[2m]` is 0, or a mismatched label such as `service` vs `exported_service` / `pod`), causing `successCondition: result[0] >= 0.995` to evaluate to `false` or `Inconclusive` until `failureLimit`/`inconclusiveLimit` trips.',
            diagnosticSteps: [
                'Inspect the failing `AnalysisRun` details: `kubectl argo rollouts get rollout <name> -n <ns>` and `kubectl describe analysisrun <run-name> -n <ns>` to read the exact evaluated measurement values and error message.',
                'Copy the exact rendered PromQL query from the `AnalysisRun` status and execute it directly against the Prometheus UI/API over the same time window.',
                'Verify label cardinality and exact metric names (`up`, `http_requests_total`) for canary pods — check whether Prometheus scrapes the canary `ServiceMonitor` before the first analysis interval starts.',
                'Check `failureLimit`, `inconclusiveLimit`, and `initialDelay` in the `AnalysisTemplate` to see if measurements fire before metrics have populated two scrape intervals.',
            ],
            resolution:
                'Fix the PromQL label selector and guard against zero-traffic division using `clamp_min(..., 1)` or an explicit `or vector(1)` fallback when request volume is below a meaningful statistical threshold. Add `initialDelay: 1m` to allow at least two Prometheus scrape cycles before the first measurement, verify the metric manually, and run `kubectl argo rollouts retry rollout <name> -n <ns>`.',
        },
        {
            id: 'plat-ts-crossplane-stuck-deletion',
            title: 'Crossplane Composition Reconciliation Loop Stuck Deleting Managed Cloud Resources',
            level: 'advanced',
            symptom:
                'A deleted developer Claim and its Composite Resource (XR) remain stuck in `Terminating` for hours, and the underlying cloud RDS instance or VPC subnet group fails to delete while controller logs spam API dependency errors.',
            rootCause:
                'Crossplane attaches a `finalizer.managedresource.crossplane.io` to every Managed Resource to guarantee clean cloud teardown before removing the Kubernetes object. Deletion deadlocks when (1) a child cloud resource has an external dependency (e.g., an ENI or manual security group attached to a subnet), (2) the `ProviderConfig` IAM role was deleted or revoked before the resources were cleaned up, or (3) cloud deletion protection is enabled on the RDS instance.',
            diagnosticSteps: [
                'Trace the full ownership tree from Claim to Managed Resources: `crossplane beta trace <claim-kind>/<name> -n <ns> -o wide`.',
                'Describe every Managed Resource still in `Terminating` (`kubectl describe <mr-kind> <mr-name>`) and read the `Warning CannotDeleteExternalResource` event.',
                'Inspect the relevant provider pod logs (`kubectl logs -n crossplane-system -l pkg.crossplane.io/provider=provider-aws-rds --tail=100`) for AWS/GCP/Azure `DependencyViolation`, `AccessDenied`, or `DeletionProtection` errors.',
                'Check `spec.deletionPolicy` (`Delete` vs `Orphan`) and confirm whether the `ProviderConfig` credentials still exist and hold delete permissions.',
            ],
            resolution:
                'Resolve the real cloud blocker first (disable RDS deletion protection, detach external ENIs, or restore `ProviderConfig` IAM permissions) so Crossplane deletes the resource cleanly and removes its finalizer automatically. Only if the cloud resource was already manually destroyed out-of-band or must be retained, patch `spec.deletionPolicy: Orphan` on the Managed Resource so Crossplane safely detaches it without stranding orphaned cloud infrastructure unexpectedly.',
        },
        {
            id: 'plat-ts-multi-region-dns-split-brain',
            title: 'Multi-Region Failover Lag & Split-Brain Writes Caused by High DNS TTLs and Missing Fencing',
            level: 'advanced',
            symptom:
                'During a regional outage drill, operators promote Region B to primary and flip DNS, yet 30% of clients continue sending writes to Region A for 15 minutes — and when Region A reconnects, conflicting orders exist in both regional databases.',
            rootCause:
                'Two compounding failures occurred: (1) DNS A/CNAME records carried a 900s–3600s TTL (and long-lived HTTP/2 keep-alive connections ignored DNS updates entirely), and (2) Region A was not fenced off (switched to read-only or drained at the load balancer/database layer) before Region B began accepting writes, creating a classic split-brain.',
            diagnosticSteps: [
                'Inspect authoritative vs recursive resolver TTLs (`dig +noall +answer +ttlunits api.example.com` against `@8.8.8.8`, `@1.1.1.1`, and authoritative nameservers).',
                'Check active connection age and write traffic graphs on Region A ingress gateways and database primary (`pg_is_in_recovery()` or write IOPS) after the failover timestamp.',
                'Audit the failover runbook and automation scripts for an explicit fencing step verifying zero active writers in Region A prior to promoting Region B.',
                'Inspect database replication lag and transaction logs (WAL / GTID divergence) between Region A and Region B to quantify conflicting writes.',
            ],
            resolution:
                'Never promote a secondary region without fencing the old primary first (mark Region A read-only at the DB/proxy layer, revoke write credentials or drain its ingress, and verify zero write IOPS). Reduce failover DNS record TTLs to 30–60 seconds or front traffic with a global anycast/accelerator endpoint (Global Accelerator, CloudFront, Cloudflare) that reroutes in seconds regardless of client DNS caching, and configure bounded HTTP/2 connection max-age so clients reconnect to the healthy region promptly.',
        },
    ],
    interviewQuestions: [
        {
            id: 'iq-plat-golden-paths-vs-mandates',
            level: 'beginner',
            question:
                'How does a Golden Path in Platform Engineering differ from a traditional top-down compliance mandate, and how do you measure whether an Internal Developer Platform is succeeding?',
            answer:
                'A traditional compliance mandate blocks teams behind manual tickets and rigid checklists, which drives shadow IT and slow delivery. A Golden Path is an opinionated, self-service paved road — e.g., a Backstage template with CI, security scanning, OpenTelemetry, and GitOps already wired — designed to be the fastest, easiest way to ship to production while leaving documented escape hatches for legitimate edge cases. Platform success is measured like a product: voluntary adoption rate, time to first production deployment for a new service, DORA metrics (deployment frequency, lead time for changes, change failure rate, MTTR), developer satisfaction (DevEx/CSAT), and reduction in support tickets per service.',
            followUp:
                'How do you prevent services scaffolded from a Golden Path template from drifting out of compliance six months later?',
        },
        {
            id: 'iq-plat-rpo-rto-backups',
            level: 'beginner',
            question:
                'Explain the difference between RPO and RTO, and why taking daily automated database snapshots does not constitute a complete Disaster Recovery plan.',
            answer:
                'RPO (Recovery Point Objective) is the maximum amount of data loss the business can tolerate measured backward in time from an outage (e.g., 5 minutes requires continuous WAL/binlog shipping, whereas 24 hours allows daily snapshots). RTO (Recovery Time Objective) is the maximum elapsed time allowed to detect an outage, restore infrastructure and data, verify integrity, and resume serving users. Daily snapshots alone fail as a DR plan because they ignore cross-region replication (a regional outage destroys snapshots stored in the same region), restore speed (rehydrating a 4 TB database may take hours, blowing RTO), missing application/secret/DNS dependencies, and the fact that untested backups frequently fail silently due to corrupted dumps or missing KMS decryption keys.',
            followUp:
                'How would you size a DR strategy for a tier-1 payment ledger requiring RPO < 1 minute and RTO < 10 minutes versus an internal analytics warehouse tolerating RPO 6 hours and RTO 4 hours?',
        },
        {
            id: 'iq-plat-sidecar-vs-ebpf',
            level: 'intermediate',
            question:
                'Compare a traditional Envoy sidecar service mesh (like Istio sidecar mode) against a sidecarless / eBPF service mesh (like Cilium). When would you choose one over the other?',
            answer:
                'In a sidecar mesh, an Envoy container runs inside every application pod and intercepts traffic via iptables or eBPF socket redirection; this gives rich per-workload L7 features (retries, fault injection, header routing, per-pod telemetry) and strong blast-radius isolation between tenants, at the cost of memory/CPU overhead per pod, pod startup/shutdown race conditions, and complex sidecar upgrade rollouts. An eBPF sidecarless mesh like Cilium handles L3/L4 routing, identity-based security, and load balancing directly inside the Linux kernel (eliminating iptables chains and per-pod proxies) while delegating optional L7 HTTP/gRPC parsing and mTLS orchestration to shared per-node Envoy/SPIRE components. Choose Cilium/eBPF for high-density clusters, strict tail-latency/cost budgets, and unified CNI+observability (Hubble); choose sidecar or ambient/waypoint L7 meshes when multi-tenant L7 isolation or deep per-service Envoy filter customization is paramount.',
            followUp:
                'How does Kubernetes Gateway API reduce vendor lock-in regardless of whether you run Envoy Gateway, Istio, or Cilium underneath?',
        },
        {
            id: 'iq-plat-canary-vs-rolling',
            level: 'intermediate',
            question:
                'Why is a standard Kubernetes `RollingUpdate` insufficient for high-traffic production services, and how do Argo Rollouts and `AnalysisTemplate` solve its limitations?',
            answer:
                'A standard `Deployment` `RollingUpdate` ties traffic percentage rigidly to replica ratios (with 4 pods, the smallest canary slice is 25%), only checks pod readiness probes (never business/SLO metrics like 5xx rate or p99 latency), and rolls forward blindly unless pods crash-loop. Argo Rollouts decouples traffic weight from replica count by manipulating Gateway API `HTTPRoute` or service mesh weights (e.g., routing 2% of traffic to 1 canary pod), pauses between steps, and executes `AnalysisTemplate` queries against Prometheus/Datadog/OpenTelemetry metrics. If error rate or tail latency breaches the SLO threshold, Argo Rollouts automatically aborts the release, shifts 100% of traffic back to the stable ReplicaSet in seconds, and records the failed `AnalysisRun` for post-mortem analysis.',
            followUp:
                'What happens if a canary receives almost zero requests during an off-peak deployment window and your PromQL error-rate query returns `NaN`?',
        },
        {
            id: 'iq-plat-crossplane-vs-terraform',
            level: 'advanced',
            question:
                'When should a platform team choose Crossplane over CI-driven Terraform, and what operational risks must you mitigate when running a continuously reconciling infrastructure control plane?',
            answer:
                'CI-driven Terraform excels at foundational, infrequently changing layers (cloud accounts, VPCs, KMS roots, bootstrap EKS/GKE clusters) where explicit `terraform plan` human review gates are desirable. Crossplane excels at developer-facing, self-service application infrastructure (databases, queues, buckets, IAM roles) because it exposes a clean Kubernetes API (XRDs/Claims), integrates natively with GitOps and RBAC, and continuously reconciles drift without waiting for a CI pipeline run. Key operational risks to mitigate include accidental cascade deletions (guard stateful resources with `deletionPolicy: Orphan`), cloud API rate-limit exhaustion across hundreds of managed resources, blast radius of a buggy Composition upgrade across all Claims (mitigate with Composition revisions and `crossplane beta render` CI tests), and over-privileged provider IAM roles.',
            followUp:
                'How do Crossplane Composition Revisions allow you to canary-test a platform infrastructure change on one non-production Claim before upgrading production Claims?',
        },
        {
            id: 'iq-plat-chaos-gameday-design',
            level: 'advanced',
            question:
                'How do you design and execute a production Chaos Engineering GameDay safely so that you uncover real resilience bugs without causing an unplanned customer outage?',
            answer:
                'Start with a formal GameDay charter defining (1) the steady-state hypothesis in measurable SLI terms (e.g., checkout success rate >= 99.9% and p99 < 400ms), (2) the exact fault and expected resilience mechanism being validated (e.g., 200ms latency on payments triggers circuit breaking and graceful fallback), (3) strict blast-radius scoping (target a single AZ, canary slice, or staging mirror first before graduating to a small production slice), and (4) automated abort conditions and a single-command kill-switch (such as pausing/deleting the Chaos Mesh experiment or firing a Prometheus alert webhook). Run the drill during business hours with on-call engineers present, verify observability dashboards beforehand, record actual detection/recovery timings against RTO/RPO, and turn every unexpected weakness into prioritized engineering work rather than blame.',
            followUp:
                'Why is injecting asymmetric network latency or packet loss often more revealing than simply killing pods?',
        },
    ],
    resources: [
        {
            title: 'CNCF Platforms White Paper',
            url: 'https://tag-app-delivery.cncf.io/whitepapers/platforms/',
            type: 'spec',
            description:
                'Authoritative CNCF TAG App Delivery paper defining platform engineering capabilities, thin viable platforms, cognitive load, and platform-as-a-product practices.',
        },
        {
            title: 'Backstage Official Documentation',
            url: 'https://backstage.io/docs/overview/what-is-backstage',
            type: 'docs',
            description:
                'Official documentation for building Internal Developer Platforms with the Software Catalog, Scaffolder golden-path templates, and TechDocs.',
        },
        {
            title: 'Crossplane Official Documentation',
            url: 'https://docs.crossplane.io/latest/',
            type: 'docs',
            description:
                'Complete guide to CompositeResourceDefinitions (XRDs), Compositions, Composition Functions, Providers, and declarative cloud control planes.',
        },
        {
            title: 'Cilium & Hubble Documentation',
            url: 'https://docs.cilium.io/en/stable/',
            type: 'docs',
            description:
                'Deep reference for eBPF-based Kubernetes networking, sidecarless service mesh, SPIRE mutual authentication, L7 CiliumNetworkPolicies, and Hubble flow observability.',
        },
        {
            title: 'Istio Service Mesh Documentation',
            url: 'https://istio.io/latest/docs/',
            type: 'docs',
            description:
                'Production guides covering Envoy sidecar and ambient mesh architectures, strict mTLS migration, traffic management, outlier detection, and multi-cluster meshes.',
        },
        {
            title: 'Argo Rollouts Documentation',
            url: 'https://argo-rollouts.readthedocs.io/en/stable/',
            type: 'docs',
            description:
                'Reference for progressive delivery with Rollouts, Gateway API traffic routing plugins, Prometheus AnalysisTemplates, and automated rollback gates.',
        },
        {
            title: 'Kubernetes Gateway API Documentation',
            url: 'https://gateway-api.sigs.k8s.io/',
            type: 'spec',
            description:
                'Official Kubernetes SIG-Network specification for GatewayClass, Gateway, HTTPRoute, traffic splitting, timeouts, and cross-namespace ReferenceGrants.',
        },
        {
            title: 'Chaos Mesh Documentation',
            url: 'https://chaos-mesh.org/docs/',
            type: 'docs',
            description:
                'Cloud-native chaos engineering platform docs detailing PodChaos, NetworkChaos, DNSChaos, Chaos Workflows, and safe blast-radius controls.',
        },
        {
            title: 'Principles of Chaos Engineering',
            url: 'https://principlesofchaos.org/',
            type: 'article',
            description:
                'Foundational manifesto outlining steady-state hypotheses, real-world failure modeling, production experimentation, automation, and blast-radius minimization.',
        },
    ],
};
