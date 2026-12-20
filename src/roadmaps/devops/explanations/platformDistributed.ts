import type { TopicExplanation } from '../../../types/explanation';

export const platformDistributedExplanation: TopicExplanation = {
    topicId: 'platform-distributed',
    title: 'Platform Engineering, Service Mesh & Disaster Recovery',
    subtitle:
        'How organizations turn sprawling cloud infrastructure into self-service golden paths, zero-trust eBPF/Envoy networks, metric-gated progressive delivery, and verified multi-region resilience.',
    readingTimeMinutes: 26,
    mentalModel:
        'At scale, reliability and developer velocity stop being opposites only when you treat infrastructure as a layered set of declarative APIs and feedback loops rather than ad-hoc tickets. At the top sits the Internal Developer Platform (Backstage and Golden Paths), absorbing extraneous cognitive load by turning intent ("I need a tier-1 Go service with a PostgreSQL database") into versioned GitOps pull requests and Crossplane Claims. Beneath that layer sits the declarative control plane: ArgoCD reconciles application manifests, Crossplane continuously reconciles cloud resources, and Kubernetes Gateway API plus a Service Mesh (Envoy or Cilium eBPF) decouple routing, mTLS identity, timeouts, and observability from application code. At the bottom sits empirical verification: Argo Rollouts gates every release against live Prometheus SLOs, while multi-region failover runbooks and Chaos Mesh GameDays prove that RPO, RTO, and circuit breakers hold under real failure — before customers ever discover a flaw.',
    architectureFlow: {
        title: 'End-to-End Platform Engineering, Service Mesh & Multi-Region DR Architecture',
        caption:
            'Developer intent flows from a self-service Golden Path through GitOps and Crossplane control planes into multi-region clusters protected by Gateway API, mTLS service mesh, automated canary gates, and continuous chaos verification.',
        ascii: `+------------------------------------------------------------------------------+
| 1. INTERNAL DEVELOPER PLATFORM (Backstage Portal & Golden Paths)             |
|    Software Catalog | Scaffolder Templates | Scorecards | Self-Service Claim |
+--------------------------------------+---------------------------------------+
                                       | Git Pull Request (App + Claim YAML)
                                       v
+------------------------------------------------------------------------------+
| 2. DECLARATIVE CONTROL PLANE (GitOps + Crossplane)                           |
|   +-------------------------------+     +--------------------------------+   |
|   | ArgoCD Fleet Controller       |     | Crossplane (XRDs/Compositions) |   |
|   | Syncs Rollouts & Gateway API  |     | Reconciles RDS, IAM, Queues    |   |
|   +---------------+---------------+     +---------------+----------------+   |
+-------------------+-------------------------------------+--------------------+
                    |                                     |
                    v                                     v
+------------------------------------------------------------------------------+
| 3. GLOBAL EDGE & MULTI-REGION TRAFFIC (Anycast / Low-TTL DNS Health Checks)  |
+------------------+----------------------------------------+------------------+
                   | Primary (Active)                       | Standby / Active
                   v                                        v
+-------------------------------------+   +------------------------------------+
| REGION A (us-east-1)                |   | REGION B (us-west-2)               |
|  [Gateway API: HTTPRoute 90/10]     |   |  [Gateway API: HTTPRoute Ready]    |
|    |-> Argo Rollouts + Prometheus   |   |    |-> Warm / Active Replicas      |
|    |-> Service Mesh (mTLS + L7)     |   |    |-> Service Mesh (mTLS + L7)    |
|    |   Cilium eBPF / Envoy + Hubble |   |    |   Cilium eBPF / Envoy         |
|    +-> Primary DB (Fenced Writer) ======>  Async/Sync Replica (RPO Budget)   |
+------------------+------------------+   +------------------------------------+
                   |
                   v
+------------------------------------------------------------------------------+
| 4. CONTINUOUS VERIFICATION (Chaos Mesh GameDays & Automated DR Drills)       |
|    NetworkChaos | PodChaos | Steady-State Prometheus SLO Gates | Failback    |
+------------------------------------------------------------------------------+`,
    },
    sections: [
        {
            id: 'golden-paths-ha-foundations',
            title: 'Platform Engineering as a Product, Golden Paths & Reliability Targets',
            level: 'beginner',
            summary:
                'Why ticket queues break down as service counts grow, how paved-road Golden Paths lower cognitive load, and how RPO, RTO, and graceful degradation anchor architectural design.',
            paragraphs: [
                'When an organization runs five microservices, a small operations team can handle Jira tickets for new repos, databases, TLS certificates, and ingress rules. At fifty or five hundred services, ticket-driven operations collapses into multi-week queues, copy-pasted YAML drift, and alert fatigue. Platform Engineering replaces the ticket queue with an Internal Developer Platform (IDP) treated as an internal product: instead of gating every change behind manual approvals, the platform provides self-service Golden Paths (paved roads) that make the secure, observable, production-ready option the fastest path from commit to production.',
                'A Golden Path works only when it reduces extraneous cognitive load — the boilerplate of Dockerfiles, CI vulnerability scans, OpenTelemetry SDK wiring, PodDisruptionBudgets, and GitOps manifests — without trapping teams inside a rigid cage. Good platforms expose a thin, well-documented abstraction (for example, choosing availability `tier-1` vs `tier-2` in a Backstage template) while preserving escape hatches for specialized workloads. Platform teams measure success with adoption rate, onboarding time, and DORA metrics rather than mandating usage by policy alone.',
                'Every platform tier must map directly to explicit reliability math: Recovery Point Objective (RPO) defines the maximum acceptable data loss window measured backward from a failure, while Recovery Time Objective (RTO) defines the maximum acceptable downtime until service resumes. Eliminating single points of failure starts inside a single region — spreading pods across availability zones with `topologySpreadConstraints`, protecting voluntary drains with `PodDisruptionBudget`, bounding downstream latency with timeouts and retry budgets, and designing graceful degradation so a broken recommendation or analytics dependency never blocks core login or checkout.',
            ],
            keyTakeaways: [
                'Golden Paths embed security, observability, and GitOps defaults into self-service templates while keeping documented escape hatches.',
                'RPO governs replication and backup cadence (data loss tolerance); RTO governs failover automation and restore speed (downtime tolerance).',
                'High availability within one region requires multi-AZ pod spreading, PodDisruptionBudgets, and non-blocking graceful degradation.',
                'Bound every network hop with explicit timeouts and retry budgets so a minor downstream slowdown never triggers a cascading retry storm.',
            ],
            diagram: {
                title: 'RPO vs RTO Timeline During an Unplanned Outage',
                caption:
                    'RPO looks backward to the last durable replication point before failure; RTO looks forward from failure detection to verified traffic restoration.',
                ascii: `Time ------------------------------------------------------------------------>
          Last Durable       Outage         Failover        Verified
          WAL/Snapshot       Occurs         Triggered       Recovery
               |               |               |               |
               |<---- RPO ---->|               |               |
               |  (Data Loss)  |<------------ RTO ------------>|
               |               |  Detect + Fence + Promote +   |
               |               |  Shift Traffic + Smoke Test   |`,
            },
            example: {
                title: 'Multi-AZ Pod Resilience Defaults Baked Into Every Golden-Path Service',
                language: 'yaml',
                code: `# Rendered automatically by the Backstage Golden-Path template for tier-1/tier-2 services
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: checkout-api-pdb
  namespace: prod-checkout
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: checkout-api
---
# Snippet merged into the Rollout/Deployment PodSpec
topologySpreadConstraints:
  - maxSkew: 1
    topologyKey: topology.kubernetes.io/zone
    whenUnsatisfiable: DoNotSchedule
    labelSelector:
      matchLabels:
        app: checkout-api`,
                walkthrough:
                    'Encoding a PodDisruptionBudget (`minAvailable: 2`) and strict zone spreading (`maxSkew: 1`) directly into the platform template guarantees that cluster upgrades, node drains, or a single availability zone outage cannot simultaneously evict all replicas of a service — without every application team reinventing the same YAML.',
            },
        },
        {
            id: 'service-mesh-gateway-mtls',
            title: 'Gateway API, Service Mesh Data Planes & Zero-Trust mTLS',
            level: 'intermediate',
            summary:
                'How Kubernetes Gateway API standardizes L7 routing, how Envoy sidecar meshes compare to eBPF-native Cilium meshes, and how SPIFFE mTLS replaces fragile IP-based trust.',
            paragraphs: [
                'Traditional Kubernetes `Ingress` forced platform and application teams into vendor-specific annotations for basic production needs like weighted traffic splitting, header routing, retries, and timeouts. Kubernetes Gateway API fixes this with a role-oriented, portable resource model: infrastructure teams manage `GatewayClass` and `Gateway` (TLS listeners, cloud load balancers, allowed namespaces), while application teams own `HTTPRoute` or `GRPCRoute` manifests that attach cleanly to shared gateways and enforce cross-namespace boundaries with `ReferenceGrant`.',
                'Inside the cluster (east-west traffic), flat pod networks assume that anything inside the VPC is trustworthy — a dangerous assumption when a single compromised pod can pivot laterally. A Service Mesh solves this by assigning every workload a cryptographic SPIFFE identity (X.509 SVID rotated automatically every few hours) and terminating mutual TLS (mTLS) transparently between services. Authorization policies then verify cryptographic identity plus L7 HTTP method and path (for example, only `checkout-api` may call `POST /v1/charges` on `payments-api`) instead of relying on ephemeral pod IPs.',
                'Service mesh implementations split into two dominant data-plane architectures. Sidecar meshes (classic Istio/Envoy) inject a proxy container into every pod, giving rich per-pod L7 filters and strict per-workload isolation at the cost of extra RAM/CPU per pod and sidecar lifecycle coupling. Sidecarless eBPF meshes (Cilium with Hubble, and ambient proxy models) execute L3/L4 packet forwarding, load balancing, and identity enforcement inside the Linux kernel via eBPF — bypassing linear iptables rules completely — while routing only L7-policy flows through a shared per-node Envoy proxy and enforcing mutual authentication via SPIRE.',
            ],
            keyTakeaways: [
                'Gateway API separates infrastructure ownership (Gateway) from application routing (HTTPRoute) using portable, annotation-free specs.',
                'mTLS with short-lived SPIFFE identities prevents lateral movement and ties L7 authorization to verified workload identity rather than IP addresses.',
                'Cilium eBPF replaces legacy iptables chains in the kernel for lower tail latency and adds zero-instrumentation Hubble L3/L4/L7 flow visibility.',
                'Always transition namespaces from PERMISSIVE to STRICT mTLS gradually while verifying uninjected callers, CronJobs, and kubelet health probes.',
            ],
            diagram: {
                title: 'Sidecar Proxy Path vs eBPF Sidecarless Data Plane',
                caption:
                    'Sidecar meshes traverse TCP/IP stacks twice per pod via Envoy containers; eBPF meshes enforce L3/L4 identity directly in kernel space and invoke L7 proxies only when needed.',
                ascii: `SIDECAR MESH (Per-Pod Envoy)
  [App A] -> loopback -> [Envoy A] == mTLS ==> [Envoy B] -> loopback -> [App B]
  (2 extra user-space proxies + 2 extra socket hops on every request)

EBPF SIDECARLESS MESH (Cilium + Optional Per-Node Envoy for L7)
  [App A] -> Kernel Socket/eBPF (Identity + WireGuard/IPsec + SPIRE Auth)
                |-- L3/L4 Only -> Direct Kernel Forward -> [App B]
                +-- L7 Policy  -> Per-Node Envoy (HTTP/gRPC) -> [App B]
                                        |
                                        +-> Hubble Telemetry (Flows / Drops)`,
            },
            example: {
                title: 'Cross-Namespace Gateway Attachment with ReferenceGrant & Strict Timeout',
                language: 'yaml',
                code: `# Allows HTTPRoutes in prod-checkout to reference a shared backend Service in prod-payments
apiVersion: gateway.networking.k8s.io/v1beta1
kind: ReferenceGrant
metadata:
  name: allow-checkout-to-payments
  namespace: prod-payments
spec:
  from:
    - group: gateway.networking.k8s.io
      kind: HTTPRoute
      namespace: prod-checkout
  to:
    - group: ""
      kind: Service
      name: payments-api`,
                walkthrough:
                    'Gateway API refuses cross-namespace backend references by default to prevent one namespace from hijacking another team\'s internal Services. Placing a `ReferenceGrant` inside the target namespace (`prod-payments`) gives the owning team explicit, GitOps-audited control over which calling namespaces may route to its Services.',
            },
        },
        {
            id: 'progressive-delivery-canary',
            title: 'Automated Progressive Delivery: Canary Analysis & Self-Healing Rollbacks',
            level: 'intermediate',
            summary:
                'How Argo Rollouts coordinates Gateway API weights and Prometheus AnalysisTemplates to catch bad releases at 5% traffic and revert automatically without waking an engineer.',
            paragraphs: [
                'Standard Kubernetes `Deployment` rolling updates are blind to application health beyond simple readiness probes. If a new release starts returning HTTP 500s on 8% of checkout requests or doubles p99 latency under production payloads, readiness checks still pass and Kubernetes cheerfully replaces 100% of your pods. Progressive delivery breaks that failure mode by separating code deployment from full traffic exposure: new revisions receive a tiny canary slice (5–10%) while automated metric gates judge real customer impact.',
                'Argo Rollouts replaces `Deployment` with a `Rollout` controller that orchestrates two ReplicaSets (`stable` and `canary`) and dynamically adjusts traffic router weights on a Gateway API `HTTPRoute`, Istio `VirtualService`, or Cilium/NGINX backend. Between weight steps, the controller launches an `AnalysisRun` from a reusable `AnalysisTemplate` that polls Prometheus, Datadog, or OpenTelemetry backends every minute. If 5xx error rates rise or p99 latency exceeds the budget across consecutive checks, Argo Rollouts immediately aborts the progression and snaps traffic weight back to 100% stable.',
                'Production-grade canary analysis requires careful attention to statistical edge cases and schema evolution. PromQL queries must defend against division-by-zero (`NaN`) during low-traffic windows using `clamp_min` or minimum-volume guards, and `initialDelay` should span at least two Prometheus scrape cycles so cold metrics do not trigger false aborts. Finally, because `stable` (version N) and `canary` (version N+1) serve live users simultaneously, all database migrations must follow the expand-and-contract pattern so both versions remain backward-compatible throughout the rollout window.',
            ],
            keyTakeaways: [
                'Argo Rollouts decouples traffic percentage from replica counts by mutating Gateway API or service mesh weights dynamically.',
                'Reusable ClusterAnalysisTemplates let platform teams standardize golden SLO gates (5xx rate, p99 latency) across every microservice.',
                'Guard PromQL gates against zero-traffic NaN results and configure initialDelay to survive cold Prometheus scrape intervals.',
                'Canary and blue-green releases require backward-compatible APIs and expand-and-contract database migrations.',
            ],
            fileTree: {
                title: 'GitOps Progressive Delivery Repository Layout',
                root: 'services/checkout-api/deploy/',
                caption:
                    'Separating Rollout manifests from shared ClusterAnalysisTemplates lets platform teams evolve SLO gates centrally while services tune step schedules.',
                nodes: [
                    {
                        name: 'base',
                        children: [
                            { name: 'rollout.yaml', highlight: true, comment: 'Argo Rollout with canary steps & Gateway API plugin' },
                            { name: 'services.yaml', comment: 'Separate stable & canary ClusterIP Services' },
                            { name: 'httproute.yaml', comment: 'Gateway API HTTPRoute mutated by Rollouts controller' },
                            { name: 'pdb.yaml', comment: 'Multi-AZ disruption budget' },
                        ],
                    },
                    {
                        name: 'overlays',
                        children: [
                            {
                                name: 'staging',
                                children: [
                                    { name: 'kustomization.yaml', comment: 'Fast 1m canary steps for rapid verification' },
                                ],
                            },
                            {
                                name: 'prod',
                                children: [
                                    { name: 'kustomization.yaml', comment: '5% -> 20% -> 50% -> 100% with Prometheus gates' },
                                    { name: 'analysis-template.yaml', highlight: true, comment: 'PromQL 5xx + p99 latency thresholds' },
                                ],
                            },
                        ],
                    },
                ],
            },
            example: {
                title: 'Zero-Traffic-Safe PromQL Gate Inside a ClusterAnalysisTemplate',
                language: 'yaml',
                code: `apiVersion: argoproj.io/v1alpha1
kind: ClusterAnalysisTemplate
metadata:
  name: standard-http-slo-gate
spec:
  args:
    - name: canary-service
    - name: min-rps
      value: "0.5"
  metrics:
    - name: error-rate-below-1pct
      initialDelay: 90s
      interval: 1m
      count: 5
      failureLimit: 2
      inconclusiveLimit: 3
      successCondition: len(result) > 0 && result[0] <= 0.01
      provider:
        prometheus:
          address: http://prometheus-operated.monitoring.svc:9090
          query: |
            (
              sum(rate(http_requests_total{service="{{args.canary-service}}",status=~"5.."}[2m]))
              or vector(0)
            )
            /
            clamp_min(
              sum(rate(http_requests_total{service="{{args.canary-service}}"}[2m])),
              {{args.min-rps}}
            )`,
                walkthrough:
                    'Adding `or vector(0)` on the numerator ensures zero 5xx errors evaluates to `0` instead of an empty vector, while `clamp_min(..., min-rps)` prevents `0 / 0 = NaN` during quiet night-time deployments. Combined with `initialDelay: 90s`, this eliminates the #1 cause of spurious canary rollbacks.',
            },
        },
        {
            id: 'crossplane-platform-apis',
            title: 'Declarative Platform Control Planes: Crossplane XRDs & Compositions',
            level: 'advanced',
            summary:
                'How Crossplane turns Kubernetes into a continuously reconciling cloud control plane, how XRDs hide raw provider complexity behind clean platform APIs, and how to test and safeguard stateful resources.',
            paragraphs: [
                'Traditional CI-driven Infrastructure as Code (Terraform) runs only when a pipeline triggers, leaving drift undetected between runs and forcing application teams to learn hundreds of low-level AWS, GCP, or Azure parameters. Crossplane applies the Kubernetes operator pattern directly to cloud infrastructure: long-running controllers watch custom resources and continuously reconcile actual cloud state to match desired GitOps declarations every minute, healing accidental console drift automatically.',
                'Crossplane\'s real power for Platform Engineering lies in its three-layer abstraction model. Low-level Providers install Managed Resources (MRs) that mirror raw cloud APIs one-to-one (such as an AWS RDS `Instance` and `SubnetGroup`). Platform teams wrap those MRs inside a `CompositeResourceDefinition` (XRD) and `Composition` using Composition Functions (Patch & Transform, Go, or Python). Application teams never see raw cloud fields; they commit a ten-line namespaced Claim (`PostgreSQLInstance` asking for `size: medium` and `storageGB: 100`), and Crossplane provisions encrypted private-subnet infrastructure, writes connection credentials to a Kubernetes Secret, and keeps everything compliant continuously.',
                'Operating a continuously reconciling cloud control plane demands strict safety engineering. Always test Composition changes offline in CI using `crossplane beta render` before merging, pin Composition Revisions so production Claims opt into infrastructure upgrades gradually rather than all at once, and set `deletionPolicy: Orphan` on stateful databases and buckets so an accidental `kubectl delete` or GitOps prune detaches the Kubernetes object instead of destroying terabytes of customer data.',
            ],
            keyTakeaways: [
                'Crossplane separates platform API contracts (XRD) from cloud implementation details (Composition) and developer requests (Claims).',
                'Continuous reconciliation heals manual cloud console drift automatically and fits natively alongside ArgoCD and Kubernetes RBAC.',
                'Protect stateful Managed Resources with deletionPolicy: Orphan and test Composition pipelines offline with crossplane beta render.',
                'Pair Terraform for foundational landing zones (VPCs, accounts, bootstrap clusters) with Crossplane for high-churn developer self-service resources.',
            ],
            diagram: {
                title: 'Crossplane Claim -> Composite Resource -> Cloud Managed Resources',
                caption:
                    'Developers submit a minimal namespaced Claim; Crossplane\'s Composition pipeline expands it into hardened cloud Managed Resources and injects credentials back into the app namespace.',
                ascii: `Namespace: prod-orders                  Cluster-Scoped Control Plane
+-----------------------------+        +-----------------------------------+
| Claim: PostgreSQLInstance   |------->| XR: XPostgreSQLInstance           |
|   size: medium              |        |   Composition: aws-postgres-v2    |
|   storageGB: 100            |        |   Pipeline: [Fn-PT -> AutoReady]  |
|   multiAZ: true             |        +-----------------+-----------------+
+-----------------------------+                          |
        ^                                   +------------+------------+
        | Connection Secret                 v                         v
        | (host, user, pass)      +------------------+      +------------------+
        +-------------------------| MR: RDS Instance |      | MR: ParameterGrp |
                                  | deletion: Orphan |      | tls_force = 1    |
                                  +--------+---------+      +--------+---------+
                                           | Continuous Reconciliation
                                           v                         v
                                  [ AWS RDS Multi-AZ (Encrypted, Private) ]`,
            },
            example: {
                title: 'Minimal Developer Claim & Offline Composition Render Verification',
                language: 'yaml',
                code: `# 1. Developer Claim committed in services/orders-api/deploy/db-claim.yaml
apiVersion: platform.example.io/v1alpha1
kind: PostgreSQLInstance
metadata:
  name: orders-db
  namespace: prod-orders
spec:
  parameters:
    size: medium
    storageGB: 100
    multiAZ: true
  writeConnectionSecretToRef:
    name: orders-db-conn

# 2. CI dry-run verification before pushing Composition changes:
# crossplane beta render \
#   apis/postgres/examples/claim-prod.yaml \
#   apis/postgres/composition.yaml \
#   apis/postgres/functions.yaml`,
                walkthrough:
                    'The application team specifies only three domain parameters (`size`, `storageGB`, `multiAZ`) and a target Secret name. Encryption at rest, private subnet placement, backup retention, and `deletionPolicy: Orphan` remain locked inside the platform team\'s Composition and verified on every pull request with `crossplane beta render`.',
            },
        },
        {
            id: 'multi-region-dr-chaos',
            title: 'Multi-Region Disaster Recovery Topologies, Fencing & Chaos GameDays',
            level: 'advanced',
            summary:
                'How to match DR topologies to business budgets, prevent split-brain writes during regional failover, and prove resilience empirically with blast-radius-bounded Chaos Mesh GameDays.',
            paragraphs: [
                'Multi-region Disaster Recovery is an economics and data-consistency engineering problem, not a checkbox. Backup & Restore offers the lowest idle cost but hours of RTO. Pilot Light keeps core data replication warm in Region B while scaling compute up only during a disaster (tens of minutes RTO). Warm Standby (Active-Passive) runs a scaled-down live stack in Region B ready to absorb traffic in minutes. True Active-Active serves live reads and writes across multiple regions simultaneously for sub-minute failover, but requires globally distributed databases (such as CockroachDB or Spanner), conflict-free data modeling, and cross-region latency budgets.',
                'The deadliest failure during regional failover is not slow switching — it is split-brain corruption. If Region A experiences a partial network partition rather than total destruction, high DNS TTLs (or persistent HTTP/2 client connections) continue sending writes to Region A while operators promote Region B\'s replica to primary. A deterministic failover runbook always enforces fencing first: drain or block ingress to Region A, force the old primary into read-only mode (or revoke its writer credentials), record the final replication LSN/GTID, promote Region B, shift global edge/low-TTL DNS traffic, and verify end-to-end synthetic transactions.',
                'Because untested failover plans fail under pressure, resilient platform teams institutionalize quarterly DR GameDays and Chaos Engineering drills. Using Chaos Mesh CRDs (`NetworkChaos`, `PodChaos`, `DNSChaos`), teams state a measurable steady-state hypothesis (for example, checkout maintains >99.9% HTTP 2xx and p99 < 400ms under 180ms downstream latency), scope blast radius narrowly to a target namespace or traffic slice, inject the fault while observing Cilium Hubble flows and Prometheus SLOs, and keep a single-command pause/abort kill-switch ready at all times.',
            ],
            keyTakeaways: [
                'Choose DR topology (Pilot Light, Warm Standby, Active-Active) strictly from measured RPO/RTO budgets and data-consistency constraints.',
                'Always fence the old primary (stop writes and verify zero write IOPS) before promoting a secondary region to prevent split-brain corruption.',
                'Low DNS TTLs (30–60s) alone cannot bypass cached resolvers or long-lived HTTP/2 connections; pair with global anycast/accelerator endpoints and connection max-age.',
                'Every Chaos GameDay requires four guardrails: a measurable steady-state SLI, narrow blast radius, real-time Hubble/Prometheus observability, and an instant kill-switch.',
            ],
            diagram: {
                title: 'Safe Active-Passive Regional Failover Sequence (With Fencing)',
                caption:
                    'Strict ordering guarantees zero overlapping writers between Region A and Region B even during partial network partitions.',
                ascii: `Step 1: DETECT       Global health probes + SLO burn confirm Region A failure
                           |
Step 2: FENCE        Block Region A ingress + set Region A DB read-only
                     Verify: Region A write IOPS == 0
                           |
Step 3: PROMOTE      Check replication lag (RPO) -> Promote Region B DB primary
                     Scale Region B stateless workloads to 100% capacity
                           |
Step 4: SHIFT EDGE   Switch Global Accelerator / low-TTL DNS -> Region B
                           |
Step 5: VERIFY       Run synthetic checkout probes + audit p99 / 5xx SLOs`,
            },
            example: {
                title: 'Automated Steady-State Verification Script Paired With a Chaos GameDay',
                language: 'bash',
                code: `#!/usr/bin/env bash
set -euo pipefail

# 1. Verify baseline steady-state before injecting fault
echo "Checking baseline DNS TTLs and Gateway health..."
dig +noall +answer +ttlunits api.example.com
curl -fsS --max-time 3 https://api.example.com/healthz

# 2. Apply time-bounded Chaos Mesh workflow (hard deadline: 12m)
kubectl apply -f chaos/checkout-gameday-workflow.yaml

# 3. Monitor live Hubble drops & Rollout/Pod health during the drill
hubble observe --namespace staging-checkout --verdict DROPPED --last 20

# 4. Emergency one-command kill-switch if SLO burn exceeds threshold:
# kubectl annotate workflow checkout-resilience-gameday \
#   -n chaos-testing experiment.chaos-mesh.org/pause=true --overwrite
# kubectl delete -f chaos/checkout-gameday-workflow.yaml`,
                walkthrough:
                    'Never start a chaos or failover drill without capturing baseline telemetry first and having the exact abort command pre-staged in the runbook. Pairing Chaos Mesh deadlines (`deadline: 12m`) with live Hubble drop observation ensures faults expire automatically even if the operator loses connectivity.',
            },
        },
    ],
    commandCheatsheet: [
        {
            id: 'cmd-gateway-httproute',
            command: 'kubectl get gateway,httproute -A -o wide',
            category: 'Service Mesh & Cilium',
            level: 'beginner',
            description:
                'Lists all Kubernetes Gateway API Gateways and HTTPRoutes across namespaces along with their assigned addresses, hostnames, and attachment status.',
            flags: [
                { flag: '-A', meaning: 'Inspect Gateways and HTTPRoutes across all namespaces.' },
                { flag: '-o wide', meaning: 'Display listener addresses, class names, and age.' },
                { flag: 'describe httproute <name>', meaning: 'Inspect Accepted and ResolvedRefs status conditions and ReferenceGrant errors.' },
            ],
            exampleOutput: `NAMESPACE        NAME                                         CLASS           ADDRESS          PROGRAMMED   AGE
gateway-system   gateway.gateway.networking.k8s.io/prod-edge  envoy-gateway   203.0.113.42     True         14d

NAMESPACE       NAME                                               HOSTNAMES           AGE
prod-checkout   httproute.gateway.networking.k8s.io/checkout-api   ["api.example.com"] 6d`,
            whenToUse:
                'First check when configuring weighted canary routes or troubleshooting 404/503 responses at the edge Gateway.',
        },
        {
            id: 'cmd-rollouts-watch',
            command: 'kubectl argo rollouts get rollout checkout-api -n prod-checkout --watch',
            category: 'Progressive Delivery',
            level: 'beginner',
            description:
                'Streams a live tree view of an Argo Rollout showing stable vs canary ReplicaSets, current traffic weight, pause timers, and AnalysisRun metric statuses.',
            flags: [
                { flag: '-n <ns>', meaning: 'Target namespace containing the Rollout resource.' },
                { flag: '--watch / -w', meaning: 'Continuously refresh rollout progression and step transitions in real time.' },
                { flag: '--no-color', meaning: 'Disable ANSI colors when capturing logs in CI or incident tickets.' },
            ],
            exampleOutput: `Name:            checkout-api
Namespace:       prod-checkout
Status:          ॥ Paused
Strategy:        Canary
  Step:          3/7
  SetWeight:     30
  ActualWeight:  30
Images:          ghcr.io/acme/checkout-api:v2.13.4 (stable)
                 ghcr.io/acme/checkout-api:v2.14.0 (canary)
Replicas:
  Desired:       6
  Current:       8
  Updated:       2
  Ready:         8
NAME                                      KIND         STATUS        AGE
├── revision:14
│   ├── checkout-api-7f8d9c4b6            ReplicaSet   ✔ Healthy     4m
│   └── checkout-api-7f8d9c4b6-14-2       AnalysisRun  ✔ Successful  3m
└── revision:13
    └── checkout-api-5c6b7a2d1            ReplicaSet   ✔ Healthy     2d`,
            whenToUse:
                'Monitor live canary weight shifts, confirm AnalysisRun verdicts, and spot stalled or degraded releases immediately.',
        },
        {
            id: 'cmd-crossplane-xrd-list',
            command: 'kubectl get xrd,compositions',
            category: 'Crossplane & Platform',
            level: 'beginner',
            description:
                'Displays all platform-defined CompositeResourceDefinitions (XRDs) and their implementing Compositions along with establishment status.',
            flags: [
                { flag: 'xrd', meaning: 'Shortname for CompositeResourceDefinitions defining platform API schemas.' },
                { flag: 'compositions', meaning: 'Lists cloud implementation templates mapped to each XRD.' },
                { flag: 'managed', meaning: 'Substitute `kubectl get managed` to inspect every underlying cloud Managed Resource.' },
            ],
            exampleOutput: `NAME                                        ESTABLISHED   OFFERED   AGE
xpostgresqlinstances.platform.example.io    True          True      21d
xredisclusters.platform.example.io          True          True      14d

NAME                    XR-KIND                XR-APIVERSION                AGE
aws-postgres-standard   XPostgreSQLInstance    platform.example.io/v1alpha1 21d
aws-redis-ha            XRedisCluster          platform.example.io/v1alpha1 14d`,
            whenToUse:
                'Verify which self-service infrastructure APIs are installed and established in a platform control-plane cluster.',
        },
        {
            id: 'cmd-dig-ttl-check',
            command: 'dig +noall +answer +ttlunits @1.1.1.1 api.example.com',
            category: 'Chaos & DR Drills',
            level: 'beginner',
            description:
                'Queries a recursive or authoritative DNS resolver and prints exact remaining TTLs and target records for failover readiness checks.',
            flags: [
                { flag: '+noall +answer', meaning: 'Suppress verbose header/footer output and print only the answer records.' },
                { flag: '+ttlunits', meaning: 'Format TTL values in human-readable units (e.g., 45s, 15m) instead of raw seconds.' },
                { flag: '@<server>', meaning: 'Query a specific resolver (e.g., @1.1.1.1, @8.8.8.8, or the authoritative NS).' },
            ],
            exampleOutput: `api.example.com.        45s     IN      CNAME   edge-us-east-1.glb.example.com.
edge-us-east-1.glb.example.com. 30s IN  A       198.51.100.24`,
            whenToUse:
                'Audit failover DNS TTLs before and during multi-region DR drills to confirm records expire within your RTO window.',
        },
        {
            id: 'cmd-hubble-observe',
            command: 'hubble observe --namespace prod-payments --protocol http --verdict DROPPED -f',
            category: 'Service Mesh & Cilium',
            level: 'intermediate',
            description:
                'Streams real-time eBPF network flows captured by Cilium Hubble, filtering by namespace, L7 protocol, identity, or policy drop verdict.',
            flags: [
                { flag: '--namespace <ns>', meaning: 'Filter flows entering or leaving pods in a specific namespace.' },
                { flag: '--protocol <proto>', meaning: 'Filter by L4/L7 protocol (http, dns, tcp, grpc, tls).' },
                { flag: '--verdict <v>', meaning: 'Filter by FORWARDED, DROPPED, AUDIT, or ERROR.' },
                { flag: '-f / --last <n>', meaning: 'Follow live events (-f) or inspect the last N buffered flows.' },
            ],
            exampleOutput: `Dec 20 12:14:09.412: prod-checkout/checkout-api-6d8f -> prod-payments/payments-api-9b1c:8080 http-request DROPPED (HTTP/1.1 POST http://payments-api:8080/admin/reset -> 403 Forbidden)
Dec 20 12:14:11.884: default/debug-pod -> prod-payments/payments-api-9b1c:8080 to-endpoint DROPPED (Policy denied)`,
            whenToUse:
                'Diagnose zero-trust CiliumNetworkPolicy denials, mTLS auth failures, unexpected DNS NXDOMAINs, or L7 403/5xx drops in real time.',
        },
        {
            id: 'cmd-rollouts-promote',
            command: 'kubectl argo rollouts promote checkout-api -n prod-checkout',
            category: 'Progressive Delivery',
            level: 'intermediate',
            description:
                'Advances a paused canary or blue-green Rollout past its current manual pause gate to the next step (or straight to 100% with `--full`).',
            flags: [
                { flag: '--full', meaning: 'Skip all remaining canary steps and promote the canary revision directly to 100% (use cautiously).' },
                { flag: '-n <ns>', meaning: 'Target namespace of the Rollout.' },
                { flag: 'retry rollout <name>', meaning: 'Substitute `retry` to re-attempt an aborted/degraded rollout after fixing an AnalysisTemplate.' },
            ],
            exampleOutput: `rollout 'checkout-api' promoted`,
            whenToUse:
                'Resume a canary release paused at an explicit human verification checkpoint after confirming dashboards and logs.',
        },
        {
            id: 'cmd-crossplane-trace',
            command: 'crossplane beta trace postgresqlinstance.platform.example.io/orders-db -n prod-orders -o wide',
            category: 'Crossplane & Platform',
            level: 'intermediate',
            description:
                'Renders the full dependency tree from a developer Claim down through its Composite Resource (XR) to every underlying cloud Managed Resource and error condition.',
            flags: [
                { flag: '-n <ns>', meaning: 'Namespace where the developer Claim lives.' },
                { flag: '-o wide', meaning: 'Include full status messages, cloud external names, and reconciliation errors.' },
                { flag: '--show-package-runtime-configs', meaning: 'Display associated package metadata when debugging provider issues.' },
            ],
            exampleOutput: `NAME                                                        SYNCED   READY   STATUS
PostgreSQLInstance/orders-db (prod-orders)                  True     False   Waiting: composite resource claim is waiting for composite resource to become Ready
└─ XPostgreSQLInstance/orders-db-k9x2p                      True     False   Creating: waiting on composed resources
   └─ Instance/orders-db-k9x2p-rds-instance                 True     False   Creating: DB instance status is backing-up (external-name: orders-db-k9x2p)`,
            whenToUse:
                'Pinpoint exactly which cloud Managed Resource is still provisioning, failing IAM permissions, or blocking deletion inside a Crossplane Claim.',
        },
        {
            id: 'cmd-chaos-mesh-status',
            command: 'kubectl get workflow,networkchaos,podchaos -n chaos-testing',
            category: 'Chaos & DR Drills',
            level: 'intermediate',
            description:
                'Lists active Chaos Mesh workflows and fault-injection experiments along with their current execution phase and elapsed duration.',
            flags: [
                { flag: '-n chaos-testing', meaning: 'Dedicated namespace holding Chaos Mesh experiment CRDs.' },
                { flag: 'describe networkchaos <name>', meaning: 'Inspect target pod selectors, injected latency parameters, and event timeline.' },
                { flag: '-o custom-columns=...', meaning: 'Print targeted fields such as experiment status and selected target count.' },
            ],
            exampleOutput: `NAME                                                     AGE
workflow.chaos-mesh.org/checkout-resilience-gameday      5m12s

NAME                                                                  ACTION   DURATION
networkchaos.chaos-mesh.org/checkout-resilience-gameday-latency-8x2   delay    4m`,
            whenToUse:
                'Confirm which faults are actively running during a GameDay and verify that experiments clean up cleanly once their deadline expires.',
        },
        {
            id: 'cmd-cilium-connectivity',
            command: 'cilium status --verbose && cilium connectivity test --test-namespace cilium-test',
            category: 'Service Mesh & Cilium',
            level: 'advanced',
            description:
                'Audits Cilium eBPF datapath health, Hubble relay, SPIRE mutual auth status, and runs automated end-to-end L3/L4/L7 and encryption connectivity probes.',
            flags: [
                { flag: '--verbose', meaning: 'Print detailed cluster mesh, kube-proxy replacement, eBPF map, and encryption status.' },
                { flag: '--test-namespace <ns>', meaning: 'Run ephemeral probe pods in an isolated namespace.' },
                { flag: '--test <regex>', meaning: 'Run a targeted subset of checks (e.g., `--test ".*l7.*|.*auth.*"`) for faster verification.' },
            ],
            exampleOutput: `    /¯¯\\
 /¯¯\\__/¯¯\\    Cilium:             OK
 \\__/¯¯\\__/    Operator:           OK
 /¯¯\\__/¯¯\\    Envoy DaemonSet:    OK
 \\__/¯¯\\__/    Hubble Relay:       OK
    \\__/       ClusterMesh:        disabled
Encryption:        WireGuard [NodeEncryption: Disabled, cilium_wg0]
Mutual Auth:       SPIRE [Enabled, 14 identities synced]
✅ All 42 tests (298 actions) successful, 0 failed`,
            whenToUse:
                'Validate eBPF networking, Gateway API, L7 Envoy policies, and SPIRE mTLS after a cluster upgrade, CNI rollout, or kernel update.',
        },
        {
            id: 'cmd-rollouts-abort-undo',
            command: 'kubectl argo rollouts abort checkout-api -n prod-checkout && kubectl argo rollouts undo checkout-api -n prod-checkout',
            category: 'Progressive Delivery',
            level: 'advanced',
            description:
                'Immediately halts an active canary progression, shifts 100% of traffic back to the stable ReplicaSet, and reverts the Rollout template to the previous healthy revision.',
            flags: [
                { flag: 'abort', meaning: 'Stops active steps and AnalysisRuns and restores 100% weight to stable immediately.' },
                { flag: 'undo', meaning: 'Reverts the Rollout spec to the prior revision (use `--to-revision=<n>` for a specific revision).' },
                { flag: 'history rollout <name>', meaning: 'List revision history numbers before rolling back to an older version.' },
            ],
            exampleOutput: `rollout 'checkout-api' aborted
rollout 'checkout-api' rolled back to revision 13`,
            whenToUse:
                'Emergency manual intervention when a canary causes subtle business-logic regressions not yet captured by automated Prometheus gates.',
        },
        {
            id: 'cmd-crossplane-render',
            command: 'crossplane beta render examples/claim-prod.yaml composition.yaml functions.yaml',
            category: 'Crossplane & Platform',
            level: 'advanced',
            description:
                'Executes Crossplane Composition Functions locally in Docker without touching a live cluster or cloud account, printing the exact Rendered Managed Resources.',
            flags: [
                { flag: 'claim.yaml / xr.yaml', meaning: 'Sample Composite Resource input matching your XRD schema.' },
                { flag: 'composition.yaml', meaning: 'Pipeline Composition file under test.' },
                { flag: 'functions.yaml', meaning: 'Function definitions specifying container images for local pipeline execution.' },
                { flag: '--include-function-results', meaning: 'Also emit warning/normal Function results for automated CI assertions.' },
            ],
            exampleOutput: `---
apiVersion: platform.example.io/v1alpha1
kind: XPostgreSQLInstance
metadata:
  name: orders-db
---
apiVersion: rds.aws.upbound.io/v1beta2
kind: Instance
metadata:
  annotations:
    crossplane.io/composition-resource-name: rds-instance
spec:
  deletionPolicy: Orphan
  forProvider:
    allocatedStorage: 100
    instanceClass: db.r6g.large
    multiAz: true
    storageEncrypted: true`,
            whenToUse:
                'Run in CI on every Composition pull request to verify patches, security defaults, and `deletionPolicy: Orphan` before deploying to production control planes.',
        },
        {
            id: 'cmd-chaos-killswitch',
            command: 'kubectl annotate podchaos checkout-pod-kill -n chaos-testing experiment.chaos-mesh.org/pause=true --overwrite',
            category: 'Chaos & DR Drills',
            level: 'advanced',
            description:
                'Triggers Chaos Mesh\'s instant kill-switch annotation to pause an active fault injection immediately and restore normal network or pod behavior.',
            flags: [
                { flag: 'experiment.chaos-mesh.org/pause=true', meaning: 'Instructs the Chaos Controller Manager to recover injected faults immediately.' },
                { flag: '--overwrite', meaning: 'Ensures the annotation applies cleanly even if previously set to false.' },
                { flag: 'kubectl delete <kind> <name>', meaning: 'Alternative permanent teardown that removes the experiment and recovers all tc/netem rules.' },
            ],
            exampleOutput: `podchaos.chaos-mesh.org/checkout-pod-kill annotated`,
            whenToUse:
                'Immediate emergency stop during a Chaos GameDay whenever customer-facing SLIs breach abort thresholds.',
        },
    ],
    comparisons: [
        {
            title: 'Sidecar Service Mesh vs Sidecarless / eBPF Mesh',
            columns: ['Dimension', 'Sidecar Mesh (Istio / Envoy)', 'Sidecarless / eBPF Mesh (Cilium)'],
            rows: [
                [
                    'Data-plane placement',
                    'Dedicated Envoy proxy container injected inside every application pod.',
                    'eBPF programs execute L3/L4 directly in the Linux kernel; shared per-node Envoy handles L7 only when needed.',
                ],
                [
                    'Resource & latency overhead',
                    'Linear RAM/CPU cost per pod (tens of MiB each) plus extra localhost TCP socket hops.',
                    'Minimal per-pod overhead and lower tail latency by eliminating iptables chains and extra socket traversals.',
                ],
                [
                    'Tenant L7 isolation',
                    'Strong per-workload proxy isolation — a noisy L7 parser bug affects only one pod.',
                    'Shared per-node Envoy proxy for L7 policies requires careful node-level resource sizing and blast-radius awareness.',
                ],
                [
                    'Upgrade & pod lifecycle',
                    'Proxy upgrades require rolling restarts of application pods; sidecar startup/shutdown ordering must be managed.',
                    'CNI/eBPF datapath upgrades occur at node level without restarting application containers.',
                ],
                [
                    'Observability & mTLS',
                    'Rich per-pod Envoy telemetry and native SPIFFE mTLS out of the box.',
                    'Zero-instrumentation kernel L3/L4/L7 flows via Hubble plus WireGuard/IPsec encryption and SPIRE mutual authentication.',
                ],
            ],
        },
        {
            title: 'Disaster Recovery Topologies: Pilot Light vs Warm Standby vs Active-Active',
            columns: ['DR Topology', 'RPO / RTO & Cost Profile', 'Failover Mechanics & Tradeoffs'],
            rows: [
                [
                    'Backup & Restore',
                    'RPO: hours | RTO: hours | Lowest idle cost',
                    'Cross-region encrypted snapshots/backups only; requires provisioning full compute and restoring databases from scratch during an outage.',
                ],
                [
                    'Pilot Light',
                    'RPO: minutes | RTO: 15–45 min | Low–Moderate cost',
                    'Database replicates continuously into Region B, while stateless clusters stay scaled to zero or minimal control planes until failover scales them up.',
                ],
                [
                    'Warm Standby (Active-Passive)',
                    'RPO: seconds–minutes | RTO: 2–10 min | Moderate–High cost',
                    'A smaller live copy of the full stack runs continuously in Region B; failover fences Region A, promotes the DB, scales replicas, and shifts edge traffic.',
                ],
                [
                    'Multi-Region Active-Active',
                    'RPO: near-zero | RTO: seconds | Highest cost & complexity',
                    'Multiple regions serve live reads and writes concurrently; eliminates cold failover surprises but demands globally distributed databases or strict regional sharding.',
                ],
            ],
        },
        {
            title: 'CI-Driven Terraform vs Crossplane Control Plane',
            columns: ['Dimension', 'Terraform (CI/CD Pipeline)', 'Crossplane (Kubernetes Control Plane)'],
            rows: [
                [
                    'Execution & drift model',
                    'Event-driven CLI runs in CI; drift is discovered only on the next scheduled or PR `terraform plan`.',
                    'Continuous Kubernetes reconciliation loop automatically detects and self-heals cloud drift every cycle.',
                ],
                [
                    'Developer interface',
                    'Developers edit HCL module calls and review plan outputs in pull requests.',
                    'Developers submit minimal YAML Claims against versioned platform XRDs alongside app manifests.',
                ],
                [
                    'State & secret handling',
                    'Central remote state files (S3/GCS) with locking; outputs wired separately into Kubernetes Secrets.',
                    'State lives in Kubernetes etcd + live cloud APIs; connection Secrets are written straight into app namespaces.',
                ],
                [
                    'Blast radius & safeguards',
                    'Explicit human review of `terraform plan` before destructive replacements.',
                    'Requires `crossplane beta render` CI checks, Composition Revisions, and `deletionPolicy: Orphan` on stateful resources.',
                ],
                [
                    'Best architectural fit',
                    'Foundational cloud accounts, VPCs, KMS roots, IAM federation, and bootstrap Kubernetes clusters.',
                    'High-churn, self-service application infrastructure (databases, queues, buckets, topics) tied to GitOps delivery.',
                ],
            ],
        },
    ],
    commonPitfalls: [
        {
            mistake: 'Building an Internal Developer Platform as a rigid mandate with zero developer input ("Field of Dreams").',
            whyItHappens:
                'Platform teams sometimes spend months building overly abstract portals or locking down every escape hatch without interviewing application teams, producing workflows slower than raw Terraform or Helm.',
            betterPractice:
                'Start with a Thin Viable Platform solving the single highest-friction pain point (e.g., new service scaffolding + GitOps onboarding), co-design Golden Paths with two pilot product teams, and track voluntary adoption and lead-time reductions.',
        },
        {
            mistake: 'Stacking retries at the Gateway, Service Mesh, and application HTTP client simultaneously.',
            whyItHappens:
                'Each layer enables a "safe default" of 3 retries independently. When a downstream dependency slows down, retries multiply exponentially across hops (3 x 3 x 3 = 27x load), turning a brief hiccup into a full cascading outage.',
            betterPractice:
                'Assign retry ownership to a single layer, enforce a strict retry budget (e.g., cap retries at 20% of active requests), use exponential backoff with jitter, and nest timeouts so inner hops always time out before outer callers.',
        },
        {
            mistake: 'Enabling STRICT mTLS or default-deny L7 Cilium policies directly in production without an audit stage.',
            whyItHappens:
                'Hidden plaintext callers — CronJobs, Prometheus scrapers, kubelet probes, or legacy VMs — immediately fail handshakes or get dropped once strict mode activates.',
            betterPractice:
                'Roll out in three phases: first observe live flows with Hubble or PERMISSIVE mTLS telemetry, explicitly allowlist health probes/metrics/legacy callers, and flip to STRICT namespace by namespace during low-traffic windows.',
        },
        {
            mistake: 'Treating untested database backups or high-TTL DNS records as a complete Disaster Recovery plan.',
            whyItHappens:
                'Teams assume backups can be restored quickly and DNS will cut over cleanly, only to discover during a real outage that KMS keys are region-locked, restores take 6 hours, or cached 1-hour DNS TTLs trigger split-brain writes.',
            betterPractice:
                'Run scheduled quarterly DR GameDays that exercise full cross-region restore, primary fencing, low-TTL/anycast traffic evacuation, and failback — measuring real RPO and RTO against business targets.',
        },
        {
            mistake: 'Exposing raw cloud flags in Crossplane XRDs or running Chaos experiments without a kill-switch.',
            whyItHappens:
                'Mirroring 40 raw AWS RDS fields inside an XRD leaks cloud complexity back onto developers and makes upgrades impossible, while unscoped Chaos Mesh manifests can accidentally target production namespaces with no deadline.',
            betterPractice:
                'Keep Crossplane XRDs minimal and intent-driven (`size`, `storageGB`, `multiAZ`) with `deletionPolicy: Orphan` for stateful data; require every Chaos Mesh experiment to specify explicit namespace/label selectors, a hard `deadline`, and a verified abort command.',
        },
    ],
};
