import type { TopicExplanation } from '../../../types/explanation';

export const kubernetesExplanation: TopicExplanation = {
    topicId: 'kubernetes',
    title: 'Kubernetes & Container Orchestration Deep Dive',
    subtitle:
        'Master declarative reconciliation loops, production Pod lifecycles, Helm and Kustomize delivery, Gateway API networking, stateful storage, multi-layer autoscaling, and zero-trust cluster operations.',
    readingTimeMinutes: 30,
    mentalModel:
        'Think of Kubernetes as a distributed state-machine built from dozens of independent, level-triggered control loops rather than a top-down script runner. The Control Plane acts as the global decision engine where kube-apiserver validates every request and persists desired state into etcd, while the Data Plane consists of worker nodes running kubelet, a CRI container runtime, CNI networking, and CSI storage plugins. You never command Kubernetes to "start three containers on node A"; instead, you declare desired API objects and let specialized controllers continuously watch etcd, compare cluster reality against desired state, and converge them automatically even across node failures or controller restarts.',
    architectureFlow: {
        title: 'Kubernetes Control Plane & Worker Node Architecture',
        caption:
            'All clients, controllers, and worker agents communicate exclusively through kube-apiserver. etcd is the single source of truth; controllers and kubelets watch API objects and reconcile actual cluster state asynchronously.',
        ascii: `             kubectl / CI-CD / GitOps (Argo CD, Flux)
                                |
                                | HTTPS REST API (AuthN -> RBAC -> Admission)
                                v
+----------------------------------------------------------------------------+
|                              CONTROL PLANE                                 |
|                                                                            |
|   +--------------------+    watch/write    +---------------------------+   |
|   |   kube-apiserver   | <===============> |   etcd (Raft KV Store)    |   |
|   +--------------------+                   +---------------------------+   |
|       ^            ^                                                       |
|       | watch      | watch & reconcile                                     |
|       v            v                                                       |
|  +-------------+  +-----------------------------------------------------+  |
|  |  Scheduler  |  | Controller Manager & Custom Operators               |  |
|  | (Filter /   |  | (Deployment, ReplicaSet, StatefulSet, Node,          |  |
|  |  Score)     |  |  EndpointSlice, HPA, KEDA, Karpenter, Gateway)      |  |
|  +-------------+  +-----------------------------------------------------+  |
+------------------------------------|---------------------------------------+
                                     | HTTPS watch streams & status patches
               +---------------------+---------------------+
               v                                           v
+----------------------------------+   +----------------------------------+
|          WORKER NODE A           |   |          WORKER NODE B           |
|  +---------+  CRI  +----------+  |   |  +---------+  CRI  +----------+  |
|  | kubelet |------>|containerd|  |   |  | kubelet |------>|containerd|  |
|  +---------+       +----------+  |   |  +---------+       +----------+  |
|  +--------------+ +-----------+  |   |  +--------------+ +-----------+  |
|  | CNI / eBPF   | | CSI Driver|  |   |  | CNI / eBPF   | | CSI Driver|  |
|  | (Cilium/Net) | | (EBS/PD)  |  |   |  | (Cilium/Net) | | (EBS/PD)  |  |
|  +--------------+ +-----------+  |   |  +--------------+ +-----------+  |
|  [ Pod 1 ]  [ Pod 2 ]   (PVCs)   |   |  [ Pod 3 ]  [ Pod 4 ]   (PVCs)   |
+----------------------------------+   +----------------------------------+`,
    },
    sections: [
        {
            id: 'control-plane-reconciliation',
            title: 'Control Plane, Worker Nodes & The Reconciliation Loop',
            level: 'beginner',
            summary:
                'Understand how kube-apiserver, etcd, kube-scheduler, controllers, and worker node agents coordinate through watch-based reconciliation loops to keep workloads self-healing.',
            paragraphs: [
                'Kubernetes draws a strict architectural boundary between the Control Plane (which stores desired state and makes global scheduling and lifecycle decisions) and the Data Plane (the worker nodes executing containerized workloads). At the heart of the Control Plane sits kube-apiserver—the sole component permitted to read from and write to etcd, a Raft-replicated distributed key-value store that holds every cluster resource. Every kubectl apply, GitOps sync, and internal component update passes through kube-apiserver in a strict four-stage pipeline: Authentication verifies who is calling, RBAC Authorization checks whether that identity may perform the verb on the resource, Mutating and Validating Admission controllers (including Pod Security Admission and CEL ValidatingAdmissionPolicies) normalize or reject the payload, and only then is the object persisted to etcd.',
                'Once desired state lands in etcd, decoupled control loops react over HTTP/2 watch streams rather than expensive polling loops. When you submit a Deployment with replicas: 3, the Deployment controller notices the object and creates a ReplicaSet; the ReplicaSet controller observes zero matching Pods and creates three unbound Pod objects (spec.nodeName is empty); kube-scheduler detects those Pending Pods, filters out nodes that fail resource requests, taints, or affinity rules, scores the surviving nodes for bin-packing or zone spread, and writes the winning node name back to the API Server. None of these controllers invoke one another directly—they coordinate exclusively through API object state transitions.',
                'On each worker node, kubelet watches kube-apiserver for Pods bound to its hostname. When a Pod is assigned, kubelet calls the Container Runtime Interface (CRI)—typically containerd or CRI-O—to pull OCI images and configure Linux namespaces and cgroups, invokes the Container Network Interface (CNI) plugin to allocate a cluster-routable Pod IP, coordinates with Container Storage Interface (CSI) drivers to mount PersistentVolumes, and continuously executes container probes. In parallel, kube-proxy (using nftables or IPVS) or an eBPF dataplane such as Cilium watches Services and EndpointSlices so node-level packet forwarding stays aligned with live Pod IPs.',
                'This decoupled design explains both cluster resilience and day-to-day operational safety. If the Control Plane suffers a brief outage, already-running Pods on healthy worker nodes continue serving traffic uninterrupted, although no new scheduling, autoscaling, or EndpointSlice updates can occur until kube-apiserver recovers. When operating multiple clusters, always guard your terminal workflow by verifying active kubeconfig contexts and namespaces, inspecting live mutations with kubectl diff before applying manifests, and reading chronologically sorted namespace events to trace exactly where a reconciliation chain stalled.',
            ],
            keyTakeaways: [
                'kube-apiserver is the single front door to etcd; schedulers, controllers, and kubelets never read or write etcd directly.',
                'Reconciliation is level-triggered (driven by current vs. desired state) rather than edge-triggered, so any controller can crash and restart without losing track of unfinished work.',
                'Deployments manage ReplicaSets, ReplicaSets manage Pods, kube-scheduler binds Pods to nodes, and kubelet runs actual containers via CRI (containerd/CRI-O).',
                'Existing Pods keep running during a temporary Control Plane outage, but self-healing, rollouts, and Service endpoint updates pause until the API Server returns.',
                'Use kubectl config current-context, kubectl diff, and kubectl get events --sort-by=.lastTimestamp to inspect changes safely before and after mutations.',
            ],
            diagram: {
                title: 'API Request Admission Pipeline & Level-Triggered Reconciliation',
                caption:
                    'Every write passes through four security and validation gates before etcd persistence, after which watch streams trigger independent controllers asynchronously.',
                ascii: `kubectl apply / Argo CD
         |
         v
+------------------+   +------------------+   +-------------------------+
| 1. AuthN         |-->| 2. AuthZ (RBAC)  |-->| 3. Admission Controllers|
| (X.509 / OIDC /  |   | (Role /          |   | Mutating -> Validating  |
|  ServiceAccount) |   |  ClusterRole)    |   | (PSA, Webhooks, CEL)    |
+------------------+   +------------------+   +-------------------------+
                                                           |
                                                           v
                                               +-----------------------+
                                               | 4. Persist to etcd    |
                                               +-----------------------+
                                                           |
                      HTTP/2 Watch Streams (Informers)     |
         +---------------------------+---------------------+---------------------+
         v                           v                                           v
+--------------------+     +--------------------+                     +--------------------+
| Deployment -> RS   |     | kube-scheduler     |                     | Target kubelet     |
| creates Pod specs  |     | binds spec.nodeName|                     | CRI/CNI/CSI start  |
+--------------------+     +--------------------+                     +--------------------+`,
            },
            example: {
                title: 'Tracing a Declarative Deployment Through Five Reconciliation Hops',
                language: 'yaml',
                code: `# Preview exact cluster changes before writing to etcd:
#   kubectl diff -f deployment.yaml
#   kubectl apply -f deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
    name: orders-api
    namespace: commerce
    labels:
        app.kubernetes.io/name: orders-api
spec:
    replicas: 3
    selector:
        matchLabels:
            app.kubernetes.io/name: orders-api
    template:
        metadata:
            labels:
                app.kubernetes.io/name: orders-api
        spec:
            containers:
                - name: api
                  image: ghcr.io/acme/orders-api:2.4.1
                  ports:
                      - name: http
                        containerPort: 8080`,
                walkthrough:
                    'When kubectl apply submits this manifest: (1) kube-apiserver authenticates your kubeconfig identity, verifies RBAC create/update permissions in namespace commerce, runs admission checks, and writes the Deployment to etcd. (2) The Deployment controller receives the watch event and creates a ReplicaSet with replicas: 3. (3) The ReplicaSet controller creates three Pod objects with empty spec.nodeName. (4) kube-scheduler filters eligible nodes, scores them, and binds each Pod to a worker node. (5) Each target kubelet instructs containerd to pull ghcr.io/acme/orders-api:2.4.1, invokes the CNI plugin for a Pod IP, starts the container, and patches Pod status back to Running.',
            },
        },
        {
            id: 'workloads-probes-resources-lifecycle',
            title: 'Workloads, Probes, Requests/Limits & Pod Scheduling Lifecycle',
            level: 'beginner',
            summary:
                'Choose the right workload controller, externalize configuration safely, tune CPU/memory requests and QoS classes, and configure probes plus preStop draining for zero-downtime rollouts.',
            paragraphs: [
                'A Pod is the smallest deployable unit in Kubernetes—a logical host grouping one or more containers that share a single network namespace (same IP and localhost), IPC namespace, and optional volumes. Use initContainers for ordered startup prerequisites (such as schema checks or config fetching) and native sidecar containers (initContainers with restartPolicy: Always) for proxies or log shippers that must start before the main app and exit cleanly after it terminates. Never manage standalone Pods directly in production: wrap stateless services in Deployments (controlling rolling updates with maxSurge and maxUnavailable), node-local agents like Fluent Bit or node-exporter in DaemonSets, and finite or scheduled batch tasks in Jobs and CronJobs bounded by backoffLimit, activeDeadlineSeconds, ttlSecondsAfterFinished, and concurrencyPolicy.',
                'Decouple runtime configuration from container images using ConfigMaps and Secrets. Environment variables injected from ConfigMaps remain static for the lifetime of a container, whereas mounted ConfigMap volumes update atomically via symlinks unless you mount a single file with subPath (which disables updates). Marking ConfigMaps immutable: true prevents accidental in-place drift and reduces kube-apiserver watch memory. Crucially, Kubernetes Secrets are only base64-encoded in YAML—not encrypted—so always enable etcd KMS encryption at rest and sync production credentials at runtime through External Secrets Operator (ESO) or the Secrets Store CSI Driver rather than committing Secret manifests to Git.',
                'Resource requests and limits govern both scheduling placement and Linux cgroup enforcement. kube-scheduler evaluates only requests (never limits) when placing Pods, and Kubernetes assigns each Pod a Quality of Service (QoS) class—Guaranteed (all containers set CPU and memory requests equal to limits), Burstable (at least one request or limit differs), or BestEffort (none set)—which determines eviction order under node memory pressure (BestEffort first, Guaranteed last). Because memory is incompressible, exceeding a container memory limit causes an immediate Linux OOMKill (Exit Code 137); setting memory request equal to limit yields predictable capacity. CPU, by contrast, is compressible: tight CPU limits enforce hard Linux CFS quota throttling every 100ms even when the node has idle CPU cores, producing severe p99 tail-latency spikes. Production teams typically set accurate CPU requests (for fair scheduling and cgroup cpu.weight) and equal memory requests/limits while omitting tight CPU limits unless hard multi-tenant caps are required.',
                'Health probes and graceful termination complete a reliable Pod lifecycle. startupProbe pauses liveness and readiness checks while slow runtimes (such as JVM services) boot; readinessProbe controls Service EndpointSlice admission without restarting the container; and livenessProbe restarts deadlocked processes (never query external databases inside livenessProbe, or a brief DB blip triggers a cluster-wide restart storm). During rolling updates or scale-ins, EndpointSlice removal across nodes happens asynchronously in parallel with kubelet container shutdown. Adding a short lifecycle.preStop sleep (5–15 seconds) keeps the container serving requests until kube-proxy and load balancers drop its IP, after which your PID 1 process traps SIGTERM, drains active connections, and exits cleanly before terminationGracePeriodSeconds expires and SIGKILL fires.',
            ],
            keyTakeaways: [
                'Match the controller to the workload: Deployments for stateless replicas, DaemonSets for per-node agents, and Jobs/CronJobs with backoffLimit and ttlSecondsAfterFinished for batch tasks.',
                'Set memory requests equal to memory limits to avoid unpredictable OOMKills (Exit 137), and avoid overly tight CPU limits that trigger Linux CFS 100ms quota throttling.',
                'Separate startupProbe (boot protection), readinessProbe (Service traffic gating), and livenessProbe (local deadlock detection—never check external dependencies).',
                'Always pair a preStop sleep (5–15s) with SIGTERM handling and a terminationGracePeriodSeconds larger than preStop + max in-flight request time to eliminate rollout HTTP 502 errors.',
                'Treat Kubernetes Secrets as base64 transport objects, not secret storage—use KMS encryption at rest and sync credentials via External Secrets Operator or CSI Secrets Store.',
            ],
            diagram: {
                title: 'Zero-Downtime Pod Termination Sequence (Avoiding Rollout 502s)',
                caption:
                    'Because EndpointSlice removal and container shutdown begin simultaneously, preStop holds the container open while kube-proxy and Gateways stop sending new traffic.',
                ascii: `t=0s  Deployment triggers Pod termination (Status: Terminating)
        |
        +---------------------------------------------+
        | (Control Plane / Network Path)              | (Node / kubelet Path)
        v                                             v
  EndpointSlice Controller removes Pod IP      kubelet runs lifecycle.preStop
        |                                      (sleep 5-10s; app still serves
        v                                       in-flight + racing requests)
  kube-proxy / Cilium / Envoy Gateway                 |
  drop Pod IP from load-balancing tables              v (t=5-10s)
  (typically converges in 1-5 seconds)         kubelet sends SIGTERM to PID 1
                                                      |
                                                      v
                                               App stops accepting new sockets,
                                               drains active HTTP/gRPC requests,
                                               exits 0 before grace period ends
                                               (otherwise SIGKILL at t=45s)`,
            },
            example: {
                title: 'Hardened Production Deployment with Probes, Resources & Graceful Drain',
                language: 'yaml',
                code: `apiVersion: apps/v1
kind: Deployment
metadata:
    name: orders-api
    namespace: commerce
spec:
    replicas: 3
    strategy:
        type: RollingUpdate
        rollingUpdate:
            maxSurge: 1
            maxUnavailable: 0
    selector:
        matchLabels:
            app.kubernetes.io/name: orders-api
    template:
        metadata:
            labels:
                app.kubernetes.io/name: orders-api
        spec:
            terminationGracePeriodSeconds: 45
            securityContext:
                runAsNonRoot: true
                runAsUser: 10001
                seccompProfile:
                    type: RuntimeDefault
            containers:
                - name: api
                  image: ghcr.io/acme/orders-api:2.4.1
                  ports:
                      - name: http
                        containerPort: 8080
                  resources:
                      requests:
                          cpu: 250m
                          memory: 512Mi
                      limits:
                          memory: 512Mi
                  securityContext:
                      allowPrivilegeEscalation: false
                      readOnlyRootFilesystem: true
                      capabilities:
                          drop: ["ALL"]
                  startupProbe:
                      httpGet: { path: /healthz/startup, port: http }
                      periodSeconds: 5
                      failureThreshold: 24
                  readinessProbe:
                      httpGet: { path: /healthz/ready, port: http }
                      periodSeconds: 5
                      timeoutSeconds: 2
                      failureThreshold: 3
                  livenessProbe:
                      httpGet: { path: /healthz/live, port: http }
                      periodSeconds: 10
                      timeoutSeconds: 2
                      failureThreshold: 3
                  lifecycle:
                      preStop:
                          exec:
                              command: ["/bin/sh", "-c", "sleep 5"]
                  volumeMounts:
                      - name: tmp
                        mountPath: /tmp
            volumes:
                - name: tmp
                  emptyDir:
                      sizeLimit: 64Mi`,
                walkthrough:
                    'maxUnavailable: 0 launches one surge Pod and waits for both startupProbe (up to 120s boot window) and readinessProbe to pass before draining any existing replica. Memory request equals memory limit (512Mi) to prevent noisy-neighbor eviction surprises, while omitting a hard CPU limit prevents CFS latency throttling during bursty traffic. During shutdown, preStop holds the process open for 5 seconds so EndpointSlices converge before SIGTERM triggers connection draining within the remaining 40 seconds of terminationGracePeriodSeconds.',
            },
        },
        {
            id: 'packaging-gateway-cni-networking',
            title: 'Packaging with Helm/Kustomize, Gateway API Traffic Routing & CoreDNS/CNI Networking',
            level: 'intermediate',
            summary:
                'Deliver multi-environment releases cleanly with Helm and Kustomize, route north-south L4/L7 traffic using the modern Gateway API standard, and optimize east-west CNI and CoreDNS networking.',
            paragraphs: [
                'Managing raw YAML manifests breaks down rapidly once an application spans development, staging, and multiple production clusters. Two complementary tools dominate Kubernetes delivery. Helm packages versioned applications as Charts (Chart.yaml, values.yaml, values.schema.json, templates/, _helpers.tpl) distributed through OCI container registries, supporting release tracking, lifecycle hooks, and idempotent helm upgrade --install --atomic rollbacks. Kustomize takes a template-free, declarative approach built directly into kubectl: shared manifests live once in a base/ directory, and each environment overlay applies auditable strategic merge patches, JSON 6902 patches, and configMapGenerator/secretGenerator blocks that append content hashes to resource names—automatically triggering Deployment rollouts whenever configuration changes. Most mature teams use Helm for distributable third-party and platform stacks (Prometheus, cert-manager, Envoy Gateway) and Kustomize overlays (optionally inflating Helm charts) for first-party applications reconciled by Argo CD or Flux.',
                'Beneath application routing sits the Kubernetes flat networking model implemented by CNI plugins. Every Pod gets a unique cluster-routable IP without NAT between Pods across nodes, using either overlay encapsulation (VXLAN/Geneve in Flannel or Calico), native cloud subnet IP allocation (AWS VPC CNI, GKE Dataplane), or an eBPF dataplane like Cilium that replaces legacy kube-proxy iptables chains with O(1) kernel hash maps. Because Pod IPs vanish on restart, Services provide a stable virtual ClusterIP backed by EndpointSlice objects—chunked lists of up to 100 ready Pod IPs per slice that replaced monolithic Endpoints to eliminate massive API Server update fan-out in large clusters.',
                'Service discovery relies on CoreDNS running in kube-system, which serves A/AAAA records for every Service at <service>.<namespace>.svc.cluster.local (and individual Pod A records when clusterIP: None defines a headless Service). Inside Pods, kubelet populates /etc/resolv.conf with namespace search domains and ndots:5 so short names like orders-api resolve locally. However, any external domain with fewer than five dots—such as api.stripe.com—triggers up to four failed internal search-domain queries before hitting upstream DNS, multiplying UDP packets and conntrack table contention under high QPS. Mitigate this hidden latency tax by using trailing dots on hot external endpoints, lowering ndots via Pod dnsConfig, or deploying NodeLocal DNSCache on worker nodes.',
                'For north-south external traffic, Kubernetes SIG Network froze the legacy Ingress API and the community ingress-nginx controller reached end-of-life, making Gateway API the portable production standard. Gateway API replaces brittle, controller-specific Ingress annotations with strongly typed, role-oriented objects: infrastructure providers define GatewayClass, platform teams own Gateway resources (managing cloud load balancers, listeners, TLS certificates, and namespace allowlists), and application teams attach HTTPRoute or GRPCRoute objects in their own namespaces with native weighted canary splits, header matching, URL rewrites, traffic mirroring, and explicit cross-namespace ReferenceGrants.',
            ],
            keyTakeaways: [
                'Use Helm with values.schema.json and --atomic for versioned platform stacks, and Kustomize base/overlays with configMapGenerator hashes for clean, auditable first-party app promotion.',
                'EndpointSlices shard Service backends into slices of up to 100 endpoints; eBPF dataplanes like Cilium eliminate O(N) iptables overhead and enable L7 visibility.',
                'Default ndots:5 in /etc/resolv.conf amplifies external DNS lookups up to 5x—deploy NodeLocal DNSCache or tune Pod dnsConfig for high-QPS external callers.',
                'Gateway API supersedes frozen Ingress by cleanly separating platform-owned Gateways (TLS, load balancers) from app-owned HTTPRoutes/GRPCRoutes (canaries, headers, rewrites).',
                'Always inspect rendered output before applying releases using helm template / helm diff or kubectl diff -k overlays/prod.',
            ],
            diagram: {
                title: 'North-South Gateway API & East-West CNI/CoreDNS Request Path',
                caption:
                    'Platform teams own Gateway listeners and TLS termination; application teams attach HTTPRoutes that split traffic onto Services, EndpointSlices, and CNI-routed Pods.',
                ascii: `External Client (HTTPS api.example.com/v2/orders)
        |
        v
+----------------------------------------------------------------------+
| Gateway (Cloud LB + TLS Terminate)         [Platform Team Namespace] |
+----------------------------------------------------------------------+
        | matches Hostname + Path / Header rules (allowedRoutes)
        v
+----------------------------------------------------------------------+
| HTTPRoute (90% stable / 10% canary)        [App Team Namespace]      |
+----------------------------------------------------------------------+
        | selects backend Services & live EndpointSlices
        v
+----------------------------------------------------------------------+
| Cilium eBPF / kube-proxy (nftables/IPVS)  <-- CoreDNS / NodeLocalDNS |
+----------------------------------------------------------------------+
        |                                           |
        v (90% traffic)                             v (10% traffic)
[ orders-api-stable: 10.244.1.14:8080 ]   [ orders-api-canary: 10.244.2.29:8080 ]`,
            },
            fileTree: {
                title: 'Kustomize Base & Overlays Multi-Environment Layout',
                root: 'deploy/kustomize/',
                caption:
                    'Core workload manifests live once in base/; environment overlays apply targeted patches and hashed ConfigMaps without duplicating YAML across environments.',
                nodes: [
                    {
                        name: 'base',
                        kind: 'folder',
                        comment: 'Shared environment-agnostic manifests',
                        children: [
                            { name: 'kustomization.yaml', kind: 'file', comment: 'Declares base resources & common labels' },
                            { name: 'deployment.yaml', kind: 'file', comment: 'Hardened Deployment spec with probes' },
                            { name: 'service.yaml', kind: 'file', comment: 'ClusterIP Service exposing port 8080' },
                            { name: 'httproute.yaml', kind: 'file', comment: 'Default Gateway API HTTPRoute' },
                        ],
                    },
                    {
                        name: 'overlays',
                        kind: 'folder',
                        children: [
                            {
                                name: 'staging',
                                kind: 'folder',
                                comment: '2 replicas, staging hostname & debug logs',
                                children: [
                                    { name: 'kustomization.yaml', kind: 'file' },
                                    { name: 'app.properties', kind: 'file' },
                                ],
                            },
                            {
                                name: 'prod',
                                kind: 'folder',
                                highlight: true,
                                comment: 'Production tags, canary weights, HPA & PDB',
                                children: [
                                    { name: 'kustomization.yaml', kind: 'file', highlight: true },
                                    { name: 'app.properties', kind: 'file', comment: 'Hashed into immutable ConfigMap' },
                                    { name: 'patch-canary-route.yaml', kind: 'file', comment: '90/10 HTTPRoute traffic split' },
                                    { name: 'hpa-pdb.yaml', kind: 'file', comment: 'Production autoscaling & PDB' },
                                ],
                            },
                        ],
                    },
                ],
            },
            example: {
                title: 'Gateway API TLS Listener & Weighted Canary HTTPRoute',
                language: 'yaml',
                code: `apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
    name: commerce-gateway
    namespace: gateway-system
spec:
    gatewayClassName: envoy-gateway
    listeners:
        - name: https
          protocol: HTTPS
          port: 443
          hostname: "api.example.com"
          tls:
              mode: Terminate
              certificateRefs:
                  - kind: Secret
                    name: api-example-com-tls
          allowedRoutes:
              namespaces:
                  from: Selector
                  selector:
                      matchLabels:
                          gateway-access: "commerce"
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
    name: orders-api-route
    namespace: commerce
spec:
    parentRefs:
        - name: commerce-gateway
          namespace: gateway-system
          sectionName: https
    hostnames:
        - "api.example.com"
    rules:
        - matches:
              - path: { type: PathPrefix, value: /v2/orders }
                headers:
                    - name: X-Canary
                      value: "true"
          backendRefs:
              - name: orders-api-canary
                port: 8080
        - matches:
              - path: { type: PathPrefix, value: /v2/orders }
          backendRefs:
              - name: orders-api-stable
                port: 8080
                weight: 90
              - name: orders-api-canary
                port: 8080
                weight: 10`,
                walkthrough:
                    'The platform team owns commerce-gateway in gateway-system, holding the TLS Secret and restricting route attachment to namespaces labeled gateway-access: commerce. The commerce team independently ships orders-api-route without touching load balancer or TLS configuration: requests carrying X-Canary: true route 100% to orders-api-canary for validation, while standard production traffic splits 90/10 natively without vendor-specific Ingress annotations.',
            },
        },
        {
            id: 'stateful-workloads-multi-layer-autoscaling',
            title: 'Stateful Workloads (StatefulSets, CSI, PVCs) & Multi-Layer Autoscaling (HPA, VPA, KEDA, Karpenter)',
            level: 'intermediate',
            summary:
                'Operate durable storage with CSI StorageClasses and StatefulSets, and combine HPA, VPA, KEDA, Karpenter, topology spread, and PDBs for elastic, multi-AZ resilience.',
            paragraphs: [
                'Container filesystems are ephemeral—restarting a container erases everything written outside mounted volumes. Kubernetes abstracts durable storage across three objects backed by Container Storage Interface (CSI) drivers: a StorageClass defines a storage tier (such as encrypted AWS gp3 or GCP pd-ssd), a PersistentVolumeClaim (PVC) requests capacity and access mode (ReadWriteOnce for single-node block storage, ReadWriteMany for shared NFS/EFS/CephFS, or ReadWriteOncePod for strict single-Pod exclusivity), and the CSI provisioner dynamically creates the underlying PersistentVolume (PV). For cloud block volumes tied to a single Availability Zone, always configure volumeBindingMode: WaitForFirstConsumer so Kubernetes delays disk creation until kube-scheduler chooses the Pod node—preventing the classic zonal scheduling deadlock where a PVC binds in zone-a while free compute exists only in zone-b.',
                'When running stateful systems such as PostgreSQL, Kafka, or Redis, Deployments fall short because replicas share random names and cannot own dedicated disks cleanly. StatefulSets pair with a headless Service (clusterIP: None) to assign deterministic ordinal hostnames (redis-0.redis-headless, redis-1.redis-headless), ordered startup and graceful reverse-order termination, and per-replica volumeClaimTemplates that reattach the exact same PVC whenever a Pod reschedules. Day-2 stateful operations rely on reclaimPolicy: Retain (so accidental PVC deletion never wipes production disks), allowVolumeExpansion: true for online disk resizing, CSI VolumeSnapshots, and application-consistent backup/restore via Velero or database-native Operators such as CloudNativePG.',
                'Elastic production workloads require coordinated pod-level autoscaling across three complementary mechanisms. HorizontalPodAutoscaler (autoscaling/v2) adjusts replica counts from CPU, memory, or custom Prometheus metrics; always tune scaleUp and scaleDown stabilizationWindowSeconds so spiky traffic scales out rapidly while scaling back slowly without replica thrashing. VerticalPodAutoscaler (VPA) right-sizes container CPU/memory requests over time (never enable VPA CPU auto-updates alongside a CPU-driven HPA on the same Deployment—use VPA in Off recommendation mode or leverage In-Place Pod Vertical Scaling where supported). For asynchronous queues and bursty workers, KEDA extends HPA with event-driven ScaledObjects that scale Deployments or Jobs from zero to N based on Kafka consumer lag, SQS queue depth, PromQL expressions, or HTTP concurrency.',
                'Pod autoscaling stalls the moment cluster nodes fill up—that is where node-level autoscaling and disruption controls complete the stack. Karpenter watches unschedulable Pending Pods directly rather than relying on rigid cloud Auto Scaling Groups, provisions right-sized Spot or On-Demand instances across ARM64/AMD64 families in seconds, and continuously consolidates underutilized nodes to cut cloud spend. To survive both proactive Karpenter consolidation and unplanned AZ failures with zero downtime, pair workloads with topologySpreadConstraints across topology.kubernetes.io/zone and a PodDisruptionBudget (PDB) using unhealthyPodEvictionPolicy: IfHealthyBudget so voluntary node drains keep quorum healthy without deadlocking on a single stuck CrashLoopBackOff Pod.',
            ],
            keyTakeaways: [
                'Always set volumeBindingMode: WaitForFirstConsumer and reclaimPolicy: Retain on production zonal StorageClasses to prevent AZ binding deadlocks and accidental data loss.',
                'StatefulSets + headless Services provide stable ordinal DNS identities (db-0), ordered rollouts, and sticky per-replica PVCs via volumeClaimTemplates.',
                'Tune HPA v2 scaleUp/scaleDown stabilization windows, use KEDA for queue/event-driven scale-to-zero workers, and avoid conflicting VPA CPU mutations with CPU-based HPA.',
                'Karpenter provisions just-in-time right-sized compute for Pending Pods and consolidates empty or underutilized nodes automatically.',
                'Combine multi-AZ topologySpreadConstraints with PodDisruptionBudgets (minAvailable < minReplicas and unhealthyPodEvictionPolicy: IfHealthyBudget) so upgrades and consolidation never cause outages.',
            ],
            diagram: {
                title: 'Multi-Layer Autoscaling & Disruption-Safe Compute Loop',
                caption:
                    'Workload scalers (HPA/KEDA) react to load by adding Pods; Karpenter provisions right-sized nodes for Pending Pods and bin-packs idle capacity while honoring PDBs.',
                ascii: `Traffic Spike / Kafka Lag Burst
              |
              v
+-------------------------------------------------------------+
| Pod Layer: HPA v2 (CPU/Custom) & KEDA (Queue Lag / 0 -> N)  |
+-------------------------------------------------------------+
              | creates extra Pods (some enter Pending: Insufficient CPU)
              v
+-------------------------------------------------------------+
| Node Layer: Karpenter NodePool watches Pending Pods         |
|  - Selects optimal Spot / On-Demand instance & AZ           |
|  - Launches NodeClaim -> kubelet joins -> Pods scheduled    |
+-------------------------------------------------------------+
              | load subsides -> HPA/KEDA scales down slowly
              v
+-------------------------------------------------------------+
| Consolidation: Karpenter drains underutilized nodes         |
|  - Respects PodDisruptionBudgets (minAvailable / maxUnavail)|
|  - Preserves AZ balance via topologySpreadConstraints       |
+-------------------------------------------------------------+`,
            },
            example: {
                title: 'Zonal CSI StorageClass, HPA v2 Behavior Tuning & Deadlock-Safe PDB',
                language: 'yaml',
                code: `apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
    name: gp3-encrypted
provisioner: ebs.csi.aws.com
parameters:
    type: gp3
    encrypted: "true"
reclaimPolicy: Retain
allowVolumeExpansion: true
volumeBindingMode: WaitForFirstConsumer
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
    name: orders-api
    namespace: commerce
spec:
    scaleTargetRef:
        apiVersion: apps/v1
        kind: Deployment
        name: orders-api
    minReplicas: 3
    maxReplicas: 20
    metrics:
        - type: Resource
          resource:
              name: cpu
              target:
                  type: Utilization
                  averageUtilization: 65
    behavior:
        scaleUp:
            stabilizationWindowSeconds: 30
            policies:
                - type: Percent
                  value: 100
                  periodSeconds: 60
        scaleDown:
            stabilizationWindowSeconds: 300
            policies:
                - type: Percent
                  value: 20
                  periodSeconds: 60
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
    name: orders-api-pdb
    namespace: commerce
spec:
    minAvailable: 2
    unhealthyPodEvictionPolicy: IfHealthyBudget
    selector:
        matchLabels:
            app.kubernetes.io/name: orders-api`,
                walkthrough:
                    'The gp3-encrypted StorageClass delays EBS volume creation until kube-scheduler picks an AZ (WaitForFirstConsumer), protects volumes from accidental deletion (Retain), and permits online resizing. The HPA scales up quickly (up to 100% per minute after a 30s window) while cooling down cautiously (at most 20% per minute after a 5-minute stabilization window) to eliminate flapping. Finally, the PDB guarantees at least 2 of the minimum 3 replicas remain serving during Karpenter consolidation or cluster upgrades while allowing eviction of unhealthy Pods.',
            },
        },
        {
            id: 'zero-trust-security-operators-cluster-ops',
            title: 'Zero-Trust Cluster Hardening (RBAC, Workload Identity, PSS, NetworkPolicies), Operators/CRDs & etcd/Upgrade Operations',
            level: 'advanced',
            summary:
                'Enforce defense-in-depth across RBAC, workload identity, admission policies, and network micro-segmentation; extend clusters safely with Operators; and execute etcd disaster recovery and zero-downtime upgrades.',
            paragraphs: [
                'Out of the box, Kubernetes optimizes for developer convenience rather than zero-trust isolation: Pods can reach any other Pod across namespaces, default ServiceAccount tokens mount automatically, and containers can run as UID 0 unless blocked. Production hardening layers four independent controls. First, scope RBAC Roles and RoleBindings to exact namespaces, API groups, resources, and verbs—banning wildcard (*) rules and validating effective access with kubectl auth can-i --as. Second, assign every application a dedicated ServiceAccount with automountServiceAccountToken: false unless it truly calls kube-apiserver, and exchange short-lived OIDC projected tokens (EKS Pod Identity / IRSA or GKE Workload Identity) for cloud IAM access rather than static keys. Third, label application namespaces with Pod Security Admission (PSA) enforce: restricted to mandate non-root UIDs, dropped ALL Linux capabilities, RuntimeDefault seccomp, and no privilege escalation, complemented by native CEL ValidatingAdmissionPolicies or Kyverno image-signature enforcement.',
                'Fourth, enforce east-west network micro-segmentation using NetworkPolicies enforced by a policy-capable CNI (Cilium or Calico). Start every application namespace with a default-deny Ingress and Egress NetworkPolicy, then add explicit allowlists for CoreDNS (UDP/TCP port 53 to kube-system) and only the exact peer namespaces, Pod labels, and ports required by each service. Because hardened containers run minimal distroless or scratch images without /bin/sh, curl, or tcpdump, troubleshoot live incidents using kubectl debug to inject an ephemeral container (such as nicolaka/netshoot) sharing the target container process namespace—preserving immutable production images without sacrificing deep kernel and network diagnostics.',
                'Beyond built-in workloads, Kubernetes is designed as an extensible platform via Custom Resource Definitions (CRDs) and Operators. A CRD registers a domain-specific schema (such as a PostgresCluster, Certificate, or ScaledObject) with kube-apiserver, while an Operator controller runs the exact same watch-and-reconcile pattern as core controllers—leveraging SharedIndexInformers, separate status subresources to avoid spec conflicts, finalizers to guarantee clean external resource teardown before object deletion, exponential backoff on transient errors, and leader election for high availability. When operating admission webhooks or Operators, carefully configure namespaceSelectors (excluding kube-system) and failurePolicy so an unavailable webhook never deadlocks control-plane recovery.',
                'Operating Kubernetes in production ultimately means mastering state durability and zero-downtime cluster upgrades. Because etcd holds the entire cluster brain, schedule automated, encrypted etcdctl snapshot save backups to off-cluster object storage and regularly rehearse full etcdctl snapshot restore drills in an isolated environment. Before upgrading cluster minor versions, scan live manifests and Git repositories for deprecated or removed APIs using pluto or kubent, follow the Kubernetes version skew policy (upgrade the Control Plane one minor version at a time before worker kubelets), and drain worker nodes safely with kubectl cordon and drain—or surge blue-green node pools—while monitoring PDB disruption budgets and Pod readiness across every availability zone.',
            ],
            keyTakeaways: [
                'Layer zero-trust defenses: least-privilege namespace RBAC, dedicated ServiceAccounts with automountServiceAccountToken: false + OIDC workload identity, Restricted PSA, and CEL ValidatingAdmissionPolicies.',
                'Apply default-deny Ingress and Egress NetworkPolicies in every namespace, and always include an explicit CoreDNS (UDP/TCP 53) egress allowlist so service discovery does not silently break.',
                'Debug hardened distroless containers using kubectl debug ephemeral containers (nicolaka/netshoot) instead of shipping shells or root debug tools inside production images.',
                'Operators extend Kubernetes using CRDs, Informer caches, status subresources, finalizers, and leader election—always protect kube-system from misconfigured admission webhooks.',
                'Verify etcd backup/restore drills regularly, audit deprecated APIs with pluto/kubent prior to upgrades, and upgrade Control Plane first one minor version at a time while honoring PDBs.',
            ],
            diagram: {
                title: 'Zero-Trust Defense-in-Depth Security Boundaries',
                caption:
                    'Every workload must clear four independent enforcement layers—identity, admission policy, network micro-segmentation, and runtime isolation.',
                ascii: `+--------------------------------------------------------------------------+
| Layer 1: Identity & RBAC                                                 |
|  - Namespace-scoped Roles (no wildcards) + OIDC Workload Identity        |
|  - Dedicated ServiceAccount, automountServiceAccountToken: false         |
+--------------------------------------------------------------------------+
                                    |
                                    v
+--------------------------------------------------------------------------+
| Layer 2: Admission Control (kube-apiserver Gate)                         |
|  - Pod Security Admission: enforce=restricted                            |
|  - CEL ValidatingAdmissionPolicy / Kyverno (signed digests, no :latest)  |
+--------------------------------------------------------------------------+
                                    |
                                    v
+--------------------------------------------------------------------------+
| Layer 3: Network Micro-Segmentation (Cilium / Calico CNI)                |
|  - Default-deny Ingress & Egress per namespace                           |
|  - Explicit allowlists: CoreDNS (53) + Gateway -> API -> Postgres (5432) |
+--------------------------------------------------------------------------+
                                    |
                                    v
+--------------------------------------------------------------------------+
| Layer 4: Container Runtime Isolation                                     |
|  - Distroless non-root UID, drop ALL capabilities, readOnlyRootFS        |
|  - RuntimeDefault seccomp + live troubleshooting via kubectl debug       |
+--------------------------------------------------------------------------+`,
            },
            fileTree: {
                title: 'Platform Zero-Trust Security & Operations Repository Layout',
                root: 'platform/',
                caption:
                    'Separating cluster-wide admission guardrails, tenant namespace baselines, Operator CRDs, and upgrade/DR runbooks keeps platform governance auditable in Git.',
                nodes: [
                    {
                        name: 'admission-policies',
                        kind: 'folder',
                        highlight: true,
                        comment: 'Cluster-scoped CEL ValidatingAdmissionPolicies',
                        children: [
                            { name: 'disallow-latest-tag.yaml', kind: 'file', highlight: true },
                            { name: 'require-resource-requests.yaml', kind: 'file' },
                        ],
                    },
                    {
                        name: 'tenants',
                        kind: 'folder',
                        comment: 'Per-namespace zero-trust baselines',
                        children: [
                            {
                                name: 'commerce',
                                kind: 'folder',
                                children: [
                                    { name: 'namespace-psa-restricted.yaml', kind: 'file' },
                                    { name: 'rbac-roles.yaml', kind: 'file' },
                                    { name: 'netpol-default-deny.yaml', kind: 'file' },
                                    { name: 'netpol-allow-dns-and-peers.yaml', kind: 'file' },
                                ],
                            },
                        ],
                    },
                    {
                        name: 'operators',
                        kind: 'folder',
                        comment: 'CRD + Operator stacks (ESO, cert-manager, CNPG)',
                        children: [
                            { name: 'external-secrets.yaml', kind: 'file' },
                            { name: 'cloudnative-pg.yaml', kind: 'file' },
                        ],
                    },
                ],
            },
            example: {
                title: 'Zero-Trust Namespace Baseline: Restricted PSA, CEL Policy, RBAC & NetworkPolicy',
                language: 'yaml',
                code: `apiVersion: v1
kind: Namespace
metadata:
    name: commerce
    labels:
        pod-security.kubernetes.io/enforce: restricted
        pod-security.kubernetes.io/audit: restricted
        pod-security.kubernetes.io/warn: restricted
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
    name: disallow-latest-image-tag
spec:
    failurePolicy: Fail
    matchConstraints:
        resourceRules:
            - apiGroups: ["apps"]
              apiVersions: ["v1"]
              operations: ["CREATE", "UPDATE"]
              resources: ["deployments", "statefulsets"]
    validations:
        - expression: "object.spec.template.spec.containers.all(c, !c.image.endsWith(':latest'))"
          message: "Container images must be pinned to an immutable version tag or digest."
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
    name: default-deny-all
    namespace: commerce
spec:
    podSelector: {}
    policyTypes: ["Ingress", "Egress"]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
    name: allow-dns-egress
    namespace: commerce
spec:
    podSelector: {}
    policyTypes: ["Egress"]
    egress:
        - to:
              - namespaceSelector:
                    matchLabels:
                        kubernetes.io/metadata.name: kube-system
                podSelector:
                    matchLabels:
                        k8s-app: kube-dns
          ports:
              - protocol: UDP
                port: 53
              - protocol: TCP
                port: 53`,
                walkthrough:
                    'Namespace labels immediately activate Kubernetes built-in Restricted Pod Security Admission, rejecting root or privileged Pods at admission time. The CEL ValidatingAdmissionPolicy runs in-process inside kube-apiserver (avoiding external webhook latency and deadlocks) to block mutable :latest tags. Finally, default-deny-all locks down every Pod in commerce while allow-dns-egress explicitly re-enables CoreDNS resolution before per-service peer rules are layered on top.',
            },
        },
    ],
    commandCheatsheet: [
        {
            id: 'k8s-get-pods-wide',
            command: 'kubectl get pods -A -o wide',
            category: 'Inspection & Triage',
            level: 'beginner',
            description:
                'List all Pods across every namespace along with readiness ratios, restart counts, Pod IPs, and assigned worker nodes.',
            flags: [
                { flag: '-A / --all-namespaces', meaning: 'Query across every namespace rather than only the active context namespace.' },
                { flag: '-o wide', meaning: 'Include extra columns for Pod IP, Node name, and nominated node.' },
                { flag: '-l app.kubernetes.io/name=orders-api', meaning: 'Filter output to Pods matching a specific label selector.' },
            ],
            exampleOutput: `NAMESPACE   NAME                           READY   STATUS             RESTARTS      AGE   IP            NODE
commerce    orders-api-6f9c8b7d4-2k9lm     1/1     Running            0             4h    10.244.1.18   worker-az1-a
commerce    orders-api-6f9c8b7d4-9x4pq     1/1     Running            0             4h    10.244.2.41   worker-az2-b
commerce    payments-worker-5c8d7f-8m2vt   0/1     CrashLoopBackOff   4 (92s ago)   7m    10.244.1.22   worker-az1-a`,
            whenToUse:
                'Your first triage command during an incident to spot unhealthy states (Pending, CrashLoopBackOff, ImagePullBackOff), restart spikes, or node-localized failures.',
        },
        {
            id: 'k8s-describe-pod',
            command: 'kubectl describe pod payments-worker-5c8d7f-8m2vt -n commerce',
            category: 'Inspection & Triage',
            level: 'beginner',
            description:
                'Inspect full Pod status, QoS class, last container termination reason (such as OOMKilled), volume mounts, and recent kubelet/scheduler events.',
            flags: [
                { flag: '-n <namespace>', meaning: 'Target a specific namespace explicitly.' },
            ],
            exampleOutput: `Name:             payments-worker-5c8d7f-8m2vt
Namespace:        commerce
QoS Class:        Burstable
Containers:
  worker:
    State:          Waiting (Reason: CrashLoopBackOff)
    Last State:     Terminated (Reason: OOMKilled, Exit Code: 137)
Events:
  Type     Reason     Age                From     Message
  ----     ------     ----               ----     -------
  Warning  BackOff    42s (x6 over 5m)   kubelet  Back-off restarting failed container worker`,
            whenToUse:
                'Whenever a Pod is stuck Pending (reveals FailedScheduling reasons), failing probes, missing ConfigMaps/Secrets, or exiting with OOMKilled (137).',
        },
        {
            id: 'k8s-get-events',
            command: 'kubectl get events -n commerce --sort-by=.lastTimestamp',
            category: 'Inspection & Triage',
            level: 'beginner',
            description:
                'Print a chronological timeline of Normal and Warning events emitted across all objects in a namespace.',
            flags: [
                { flag: '--sort-by=.lastTimestamp', meaning: 'Order events oldest-to-newest so the latest failures appear at the bottom.' },
                { flag: '--field-selector type=Warning', meaning: 'Filter out Normal events to isolate errors, scheduling failures, and probe warnings.' },
            ],
            exampleOutput: `LAST SEEN   TYPE      REASON              OBJECT                          MESSAGE
4m12s       Normal    ScalingReplicaSet   deployment/orders-api           Scaled up replica set orders-api-6f9c8b7d4 to 4
2m05s       Warning   FailedScheduling    pod/ml-batch-job-7r4k2          0/6 nodes are available: 6 Insufficient memory.
48s         Warning   Unhealthy           pod/orders-api-6f9c8b7d4-2k9lm  Readiness probe failed: HTTP probe failed with statuscode: 503`,
            whenToUse:
                'When diagnosing multi-object failures like HPA scaling stalls, FailedScheduling, PVC binding timeouts, or rollout probe failures.',
        },
        {
            id: 'k8s-logs-previous',
            command: 'kubectl logs -n commerce payments-worker-5c8d7f-8m2vt -c worker --previous --tail=100',
            category: 'Debugging & Logs',
            level: 'beginner',
            description:
                'Fetch stdout/stderr logs from the previous crashed container instance before kubelet restarted it.',
            flags: [
                { flag: '-c <container>', meaning: 'Target a specific container when a Pod has init containers or sidecars.' },
                { flag: '--previous / -p', meaning: 'Read logs from the last terminated container instead of the newly restarted one.' },
                { flag: '--tail=100', meaning: 'Return only the final 100 log lines for fast inspection.' },
                { flag: '-f', meaning: 'Stream live logs (combine with -l app.kubernetes.io/name=orders-api to tail multiple Pods).' },
            ],
            exampleOutput: `2026-12-20T09:14:02Z INFO  Connecting to postgres://orders-db:5432/payments
2026-12-20T09:14:04Z ERROR Dial tcp 10.96.44.12:5432: i/o timeout
2026-12-20T09:14:04Z FATAL Failed to initialize database pool; exiting with code 1`,
            whenToUse:
                'Immediately when a container enters CrashLoopBackOff or Error state and current logs are empty because the process just restarted.',
        },
        {
            id: 'k8s-rollout-status',
            command: 'kubectl rollout status deployment/orders-api -n commerce --timeout=3m',
            category: 'Rollouts & Releases',
            level: 'intermediate',
            description:
                'Watch a Deployment rollout until all updated replicas pass readiness checks, exiting non-zero if the rollout stalls past the timeout.',
            flags: [
                { flag: '--timeout=3m', meaning: 'Fail fast with a non-zero exit code if convergence exceeds 3 minutes.' },
                { flag: '--watch=false', meaning: 'Check current rollout status once and return immediately.' },
            ],
            exampleOutput: `Waiting for deployment "orders-api" rollout to finish: 1 out of 3 new replicas have been updated...
Waiting for deployment "orders-api" rollout to finish: 2 of 3 updated replicas are available...
deployment "orders-api" successfully rolled out`,
            whenToUse:
                'In CI/CD pipelines or manual releases to verify zero-downtime convergence; pair with kubectl rollout undo deployment/orders-api -n commerce if a release regresses.',
        },
        {
            id: 'helm-upgrade-atomic',
            command: 'helm upgrade --install orders-api oci://ghcr.io/acme/charts/orders-api -n commerce -f values-prod.yaml --atomic --timeout 5m',
            category: 'Packaging & Delivery',
            level: 'intermediate',
            description:
                'Idempotently install or upgrade an OCI-hosted Helm release with automatic rollback if resources fail to become ready within the timeout.',
            flags: [
                { flag: '--install', meaning: 'Create the release if absent; otherwise perform an in-place upgrade.' },
                { flag: '--atomic', meaning: 'Wait for workloads to report Ready and automatically roll back to the last healthy revision on failure.' },
                { flag: '-f values-prod.yaml', meaning: 'Pass version-controlled environment values instead of ad-hoc --set overrides.' },
                { flag: '--timeout 5m', meaning: 'Bound the readiness wait before triggering automatic rollback.' },
            ],
            exampleOutput: `Release "orders-api" has been upgraded. Happy Helming!
NAME: orders-api
LAST DEPLOYED: Sun Dec 20 10:15:11 2026
NAMESPACE: commerce
STATUS: deployed
REVISION: 12`,
            whenToUse:
                'Standard production release command for Helm-packaged platform stacks and services; combine with helm history orders-api -n commerce to audit revisions.',
        },
        {
            id: 'k8s-kustomize-diff',
            command: 'kubectl diff -k deploy/kustomize/overlays/prod',
            category: 'Packaging & Delivery',
            level: 'intermediate',
            description:
                'Render a Kustomize overlay and perform a server-side dry-run diff against live cluster objects before applying any changes.',
            flags: [
                { flag: '-k <dir>', meaning: 'Build manifests from a directory containing kustomization.yaml.' },
            ],
            exampleOutput: `diff -u -N /tmp/LIVE-orders-api /tmp/MERGED-orders-api
--- /tmp/LIVE-orders-api
+++ /tmp/MERGED-orders-api
@@ -24,2 +24,2 @@
-          image: ghcr.io/acme/orders-api:2.4.0
+          image: ghcr.io/acme/orders-api:2.4.1`,
            whenToUse:
                'Before running kubectl apply -k or merging pull requests to verify exact field diffs, ConfigMap hash updates, and patch targets.',
        },
        {
            id: 'k8s-gateway-endpoints',
            command: 'kubectl get gateway,httproute,svc,endpointslices -n commerce',
            category: 'Networking & Storage',
            level: 'intermediate',
            description:
                'Inspect the full north-south and east-west routing chain from Gateway listeners and HTTPRoutes down to Services and ready EndpointSlice Pod IPs.',
            flags: [
                { flag: '-n <namespace>', meaning: 'Scope output to the application namespace.' },
                { flag: '-o wide', meaning: 'Show programmed addresses, selectors, and attached backend endpoints.' },
            ],
            exampleOutput: `NAME                                                    HOSTNAMES             AGE
httproute.gateway.networking.k8s.io/orders-api-route    ["api.example.com"]   12d

NAME                        TYPE        CLUSTER-IP     PORT(S)    AGE
service/orders-api-stable   ClusterIP   10.96.18.42    8080/TCP   12d

NAME                                            ADDRESSTYPE   PORTS   ENDPOINTS                  AGE
endpointslice.discovery.k8s.io/orders-api-8xk2  IPv4          8080    10.244.1.18,10.244.2.41    12d`,
            whenToUse:
                'When troubleshooting 404/503 routing errors to verify whether HTTPRoutes are Accepted, Services match Pod labels, and EndpointSlices contain healthy Pod IPs.',
        },
        {
            id: 'k8s-debug-ephemeral',
            command: 'kubectl debug -it pod/orders-api-6f9c8b7d4-2k9lm -n commerce --image=nicolaka/netshoot --target=api',
            category: 'Live Debugging',
            level: 'advanced',
            description:
                'Attach an ephemeral debugging container with networking and process diagnostics directly into a running distroless Pod without restarting it.',
            flags: [
                { flag: '--image=<img:tag>', meaning: 'Toolbox container image (such as nicolaka/netshoot) providing dig, curl, ss, tcpdump, and strace.' },
                { flag: '--target=<container>', meaning: 'Share the target container process namespace so ps and /proc inspection work.' },
                { flag: '--copy-to=<new-pod>', meaning: 'Clone a crashing Pod into a separate Pod with overridden entrypoint without affecting live traffic.' },
            ],
            exampleOutput: `Targeting container "api".
Defaulting debug container name to debugger-8s29x.
orders-api-6f9c8b7d4-2k9lm:~# dig +short orders-db.database.svc.cluster.local
10.96.44.12
orders-api-6f9c8b7d4-2k9lm:~# curl -sS -i http://127.0.0.1:8080/healthz/ready | head -n 1
HTTP/1.1 200 OK`,
            whenToUse:
                'When investigating DNS, NetworkPolicy, TLS, or socket issues inside hardened distroless or scratch production Pods where kubectl exec has no shell.',
        },
        {
            id: 'k8s-auth-can-i',
            command: 'kubectl auth can-i delete pods -n commerce --as=system:serviceaccount:commerce:rollout-verifier',
            category: 'Security & RBAC',
            level: 'advanced',
            description:
                'Evaluate effective RBAC permissions for your user or an impersonated ServiceAccount against a specific verb, resource, and namespace.',
            flags: [
                { flag: '--as=<subject>', meaning: 'Impersonate a user or ServiceAccount (system:serviceaccount:<ns>:<name>) to verify least privilege.' },
                { flag: '--list', meaning: 'Print the complete matrix of permitted API groups, resources, and verbs in the namespace.' },
            ],
            exampleOutput: `no`,
            whenToUse:
                'When auditing RoleBindings before production rollout or diagnosing 403 Forbidden errors in CI pipelines, GitOps syncs, and custom Operators.',
        },
        {
            id: 'k8s-drain-node',
            command: 'kubectl drain worker-az1-a --ignore-daemonsets --delete-emptydir-data --grace-period=45',
            category: 'Upgrades & Operations',
            level: 'advanced',
            description:
                'Mark a worker node unschedulable (cordon) and gracefully evict all eligible Pods while honoring PodDisruptionBudgets and graceful shutdown periods.',
            flags: [
                { flag: '--ignore-daemonsets', meaning: 'Skip DaemonSet-managed Pods (CNI, log shippers, node-exporter) that cannot be evicted.' },
                { flag: '--delete-emptydir-data', meaning: 'Permit eviction of Pods using ephemeral emptyDir scratch volumes.' },
                { flag: '--grace-period=45', meaning: 'Allow up to 45 seconds for Pod preStop hooks and SIGTERM draining.' },
            ],
            exampleOutput: `node/worker-az1-a cordoned
evicting pod commerce/orders-api-6f9c8b7d4-2k9lm
evicting pod commerce/payments-worker-5c8d7f-8m2vt
pod/orders-api-6f9c8b7d4-2k9lm evicted
node/worker-az1-a drained`,
            whenToUse:
                'During kernel patching, AMI/OS upgrades, or retiring degraded worker nodes—always followed by kubectl uncordon <node> if the node returns to service.',
        },
        {
            id: 'etcdctl-snapshot-save',
            command: 'ETCDCTL_API=3 etcdctl snapshot save /var/backups/etcd-2026-12-20.db --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key',
            category: 'Upgrades & Operations',
            level: 'advanced',
            description:
                'Capture a consistent point-in-time Raft snapshot of the Kubernetes etcd datastore for disaster recovery and pre-upgrade rollback safety.',
            flags: [
                { flag: '--endpoints=<url>', meaning: 'HTTPS endpoint of the local or leader etcd member.' },
                { flag: '--cacert / --cert / --key', meaning: 'Mutual TLS PKI credentials authenticating the snapshot client against etcd.' },
            ],
            exampleOutput: `{"level":"info","ts":"2026-12-20T04:00:02Z","caller":"snapshot/v3_snapshot.go:65","msg":"created temporary db file","path":"/var/backups/etcd-2026-12-20.db.part"}
Snapshot saved at /var/backups/etcd-2026-12-20.db`,
            whenToUse:
                'On an automated recurring backup schedule and immediately before every self-managed Kubernetes Control Plane upgrade; always validate snapshots with etcdutl snapshot status.',
        },
    ],
    comparisons: [
        {
            title: 'Deployment vs StatefulSet',
            columns: ['Dimension', 'Deployment', 'StatefulSet'],
            rows: [
                [
                    'Pod Naming & Identity',
                    'Ephemeral random suffixes (orders-api-6f9c8b7d4-2k9lm); replicas are interchangeable.',
                    'Deterministic ordinal identities (redis-0, redis-1, redis-2) preserved across restarts and reschedules.',
                ],
                [
                    'Scaling & Rollout Order',
                    'Parallel creation and termination governed by maxSurge and maxUnavailable.',
                    'Ordered startup (0 -> N-1) and reverse-order termination (N-1 -> 0) by default (Parallel optional).',
                ],
                [
                    'Persistent Storage (PVCs)',
                    'Typically stateless or shares a single ReadWriteMany volume across replicas.',
                    'Each replica gets its own dedicated PVC via volumeClaimTemplates that reattaches automatically on reschedule.',
                ],
                [
                    'Network Discovery & DNS',
                    'Standard ClusterIP Service load-balancing randomly across all ready Pods.',
                    'Requires a headless Service (clusterIP: None) giving each Pod a stable DNS record (db-0.db-headless).',
                ],
                [
                    'Failure Recovery Behavior',
                    'Immediately spawns a replacement Pod elsewhere if a node becomes NotReady.',
                    'Strictly preserves at-most-one identity semantics; never starts a duplicate ordinal until the old Pod is confirmed terminated.',
                ],
                [
                    'Best-Fit Workloads',
                    'Stateless HTTP/gRPC APIs, web frontends, and horizontally autoscaled queue consumers.',
                    'Distributed databases, consensus systems, and brokers (PostgreSQL, Kafka, Redis Cluster, ZooKeeper).',
                ],
            ],
        },
        {
            title: 'Ingress vs Gateway API',
            columns: ['Dimension', 'Ingress (Legacy / Frozen)', 'Gateway API (Current Standard)'],
            rows: [
                [
                    'API Lifecycle & Support',
                    'Frozen by Kubernetes SIG Network; community ingress-nginx reached end-of-life.',
                    'Active Kubernetes standard with broad conformance across Envoy Gateway, Cilium, Istio, and cloud load balancers.',
                ],
                [
                    'Role Separation',
                    'Single monolithic object forces platform and app teams to share TLS, LB settings, and path rules.',
                    'Decoupled roles: infrastructure owns GatewayClass, platform owns Gateway/TLS, app teams own HTTPRoute/GRPCRoute.',
                ],
                [
                    'Traffic Splitting & Canaries',
                    'Not natively supported; requires fragile, non-portable controller-specific annotations.',
                    'First-class typed fields for weighted canary splits, header/query matching, URL rewrites, and traffic mirroring.',
                ],
                [
                    'Protocol Support',
                    'Restricted to basic HTTP/HTTPS host and path matching.',
                    'Native support for HTTP, HTTPS, gRPC (GRPCRoute), TLS passthrough (TLSRoute), and L4 TCP/UDP routes.',
                ],
                [
                    'Cross-Namespace Governance',
                    'Weak isolation; sharing TLS certificates or backends across namespaces is error-prone.',
                    'Explicit listener allowedRoutes selectors and ReferenceGrant objects enforce auditable cross-namespace trust.',
                ],
            ],
        },
        {
            title: 'Helm vs Kustomize',
            columns: ['Dimension', 'Helm', 'Kustomize'],
            rows: [
                [
                    'Composition Model',
                    'Go text/template rendering driven by hierarchical values.yaml files.',
                    'Template-free declarative YAML overlays using strategic merge patches and JSON 6902 patches.',
                ],
                [
                    'Packaging & Distribution',
                    'First-class versioned Charts distributed via OCI registries with values.schema.json validation.',
                    'Consumes plain Git repositories or directories directly; no separate chart packaging artifact.',
                ],
                [
                    'Release Tracking & Rollback',
                    'Tracks versioned releases in-cluster with helm history, helm rollback, and --atomic upgrades.',
                    'Stateless manifest renderer; relies on Git history and GitOps controllers (Argo CD / Flux) for rollbacks.',
                ],
                [
                    'Config Change Rollouts',
                    'Requires manual checksum/config Pod annotations in templates to trigger Deployment rollouts.',
                    'Built-in configMapGenerator/secretGenerator appends content hashes automatically to force clean rollouts.',
                ],
                [
                    'Auditability & Maintenance',
                    'Complex nested templates and conditionals can obscure final YAML without running helm template.',
                    'Every base and overlay file is valid Kubernetes YAML, making PR diffs and kubectl diff -k trivial to audit.',
                ],
                [
                    'Best-Fit Production Role',
                    'Distributable third-party and platform stacks (Prometheus, cert-manager, Envoy Gateway, Karpenter).',
                    'First-party multi-environment application promotion (and post-rendering Helm charts in GitOps repos).',
                ],
            ],
        },
    ],
    commonPitfalls: [
        {
            mistake: 'Setting aggressive CPU limits on latency-sensitive workloads',
            whyItHappens:
                'Teams often mirror equal memory request/limit patterns onto CPU (for example, 250m request and 250m limit). Linux enforces CPU limits with hard CFS quotas every 100ms, throttling multi-threaded runtimes (Go, JVM, Node.js) mid-request even when the worker node has abundant idle CPU cores.',
            betterPractice:
                'Set accurate CPU requests (to guarantee scheduling share and HPA utilization baselines) and set memory requests equal to memory limits, while omitting CPU limits or sizing them generously unless strict multi-tenant hard caps are required.',
        },
        {
            mistake: 'Querying external databases or downstream APIs inside a livenessProbe',
            whyItHappens:
                'Engineers reuse a deep /health endpoint for both readiness and liveness checks. When a database suffers a brief 15-second failover, every Pod fails its livenessProbe simultaneously—triggering a cluster-wide restart storm that hammers the recovering database with cold connection pools.',
            betterPractice:
                'Keep livenessProbe strictly local to the container process (verifying only that the server or event loop is not deadlocked). Use readinessProbe cautiously for local readiness/warmup, and handle downstream outages with timeouts and circuit breakers.',
        },
        {
            mistake: 'Omitting a preStop drain delay during rolling updates',
            whyItHappens:
                'Teams assume Kubernetes removes a Pod from Service load balancing before sending SIGTERM. In reality, EndpointSlice propagation across kube-proxy and Gateways runs concurrently with kubelet container shutdown, so the app closes its listening socket while requests are still arriving—producing intermittent HTTP 502 errors on every deploy.',
            betterPractice:
                'Configure a lifecycle.preStop sleep (5–15 seconds) so the container stays open while EndpointSlices drain its IP, trap SIGTERM in your PID 1 process to finish in-flight requests, and size terminationGracePeriodSeconds above preStop plus max request duration.',
        },
        {
            mistake: 'Missing or deadlocking PodDisruptionBudgets (PDBs) during upgrades and consolidation',
            whyItHappens:
                'Omitting a PDB allows node drains, managed Kubernetes upgrades, or Karpenter consolidation to evict all replicas at once. Conversely, setting minAvailable equal to total replicas (such as minAvailable: 2 on a 2-replica Deployment) leaves zero allowed disruptions and permanently blocks node drains.',
            betterPractice:
                'Define a PDB on every multi-replica service with minAvailable strictly less than minReplicas (or maxUnavailable: 1), pair it with multi-AZ topologySpreadConstraints, and set unhealthyPodEvictionPolicy: IfHealthyBudget so broken Pods never stall node maintenance.',
        },
        {
            mistake: 'Applying default-deny egress NetworkPolicies without allowing CoreDNS or committing base64 Secrets to Git',
            whyItHappens:
                'Engineers either lock down namespace egress with a default-deny policy and forget UDP/TCP port 53 to kube-dns—instantly breaking all service discovery—or mistake base64-encoded Kubernetes Secrets for encrypted storage and check them straight into Git repositories.',
            betterPractice:
                'Pair every default-deny egress NetworkPolicy with an explicit CoreDNS allowlist targeting kube-system/kube-dns on UDP/TCP 53, enable etcd KMS encryption at rest, and synchronize runtime secrets via External Secrets Operator or the CSI Secrets Store Driver.',
        },
    ],
};
