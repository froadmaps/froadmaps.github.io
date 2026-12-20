import type { TopicExplanation } from '../../../types/explanation';

export const kubernetesExplanation: TopicExplanation = {
    topicId: 'kubernetes',
    title: 'Kubernetes & Container Orchestration',
    subtitle:
        'Master declarative reconciliation loops, zero-downtime Pod lifecycles, Service & Gateway API networking, and production scheduling and security boundaries.',
    readingTimeMinutes: 18,
    mentalModel:
        'Think of Kubernetes as a distributed state-machine built from dozens of small, independent control loops rather than a top-down script runner. You never tell Kubernetes "start three containers now"; you declare your desired state in etcd through the API Server, and specialized controllers continuously watch etcd, compare actual cluster reality against desired state, and take corrective action until both converge.',
    architectureFlow: {
        title: 'Kubernetes Control Plane & Worker Node Architecture',
        caption:
            'Every component communicates exclusively through kube-apiserver. etcd is the single source of truth; controllers and worker kubelets watch API objects and reconcile reality asynchronously.',
        ascii: `  kubectl / GitOps (Argo CD, Flux)
                 |  HTTPS (REST API + AuthN / AuthZ / Admission)
                 v
+----------------------------------------------------------------------+
|                         CONTROL PLANE                                |
|                                                                      |
|   +-----------------+   watch/write    +-------------------------+   |
|   |  kube-apiserver | <==============> | etcd (Raft KV Store)    |   |
|   +-----------------+                  +-------------------------+   |
|      ^           ^                                                   |
|      | watch     | watch & reconcile                                 |
|      v           v                                                   |
|  +-----------+  +-------------------------------------------------+  |
|  | Scheduler |  | Controller Manager (Deploy, RS, Node, Endpoint) |  |
|  +-----------+  +-------------------------------------------------+  |
+-----------------------------|----------------------------------------+
                              | HTTPS watch & status updates
        +---------------------+---------------------+
        v                                           v
+------------------------------+   +------------------------------+
|        WORKER NODE A         |   |        WORKER NODE B         |
|  +---------+   +----------+  |   |  +---------+   +----------+  |
|  | kubelet |-->|containerd|  |   |  | kubelet |-->|containerd|  |
|  +---------+   +----------+  |   |  +---------+   +----------+  |
|  +------------------------+  |   |  +------------------------+  |
|  | kube-proxy / CNI (eBPF)|  |   |  | kube-proxy / CNI (eBPF)|  |
|  +------------------------+  |   |  +------------------------+  |
|  [ Pod 1 ]      [ Pod 2 ]    |   |  [ Pod 3 ]      [ Pod 4 ]    |
+------------------------------+   +------------------------------+`,
    },
    sections: [
        {
            id: 'control-plane-reconciliation',
            title: 'Control Plane vs Data Plane & The Reconciliation Loop',
            level: 'beginner',
            summary:
                'Understand how kube-apiserver, etcd, the scheduler, controllers, and worker node agents collaborate through watch-based reconciliation loops to keep workloads self-healing.',
            paragraphs: [
                'Kubernetes splits responsibilities cleanly between the Control Plane (the brain making global decisions) and the Data Plane (the worker nodes executing application containers). At the center of the Control Plane sits kube-apiserver—the sole component permitted to read from and write to etcd, a Raft-replicated key-value store holding all cluster state. Every kubectl command, GitOps sync, and internal component request flows through the API Server, passing authentication, RBAC authorization, and mutating/validating admission webhooks before a single byte is persisted to etcd.',
                'Once desired state lands in etcd, independent control loops wake up via HTTP/2 watch streams rather than polling. When you create a Deployment with 3 replicas, the Deployment controller notices the new object and creates a ReplicaSet; the ReplicaSet controller sees 0 matching Pods and creates 3 unscheduled Pod specs (spec.nodeName is empty); kube-scheduler spots those unbound Pods, filters eligible nodes, scores them for bin-packing or spreading, and binds each Pod to a node. None of these controllers call each other directly—they coordinate purely through API Server object transitions.',
                'On each worker node, kubelet watches the API Server for Pods bound to its hostname. When a new Pod appears, kubelet invokes the Container Runtime Interface (CRI)—typically containerd or CRI-O—to pull images and start containers, calls the CNI plugin to allocate a routable Pod IP, mounts volumes, and runs health probes. Meanwhile, kube-proxy (using nftables, IPVS, or iptables) or an eBPF dataplane like Cilium watches Services and EndpointSlices so node-level packet routing stays synchronized with live Pod IPs.',
            ],
            keyTakeaways: [
                'kube-apiserver is the single front door to etcd; no scheduler, controller, or kubelet ever talks to etcd directly.',
                'Reconciliation is level-triggered (based on current vs desired state), not edge-triggered—if a controller restarts, it simply reads current state and converges.',
                'A Deployment manages ReplicaSets, ReplicaSets manage Pods, and kubelet manages actual Linux containers via CRI (containerd/CRI-O).',
                'If the Control Plane goes temporarily offline, existing Pods on healthy worker nodes keep running, though no rescheduling, scaling, or EndpointSlice updates can happen until it recovers.',
            ],
            example: {
                title: 'Tracing a Single Deployment Scale-Up Through the Control Loop',
                language: 'yaml',
                code: `# 1. User declares desired state (3 replicas) via API Server -> etcd
apiVersion: apps/v1
kind: Deployment
metadata:
    name: orders-api
    namespace: production
spec:
    replicas: 3
    selector:
        matchLabels:
            app: orders-api
    template:
        metadata:
            labels:
                app: orders-api
        spec:
            containers:
                - name: api
                  image: ghcr.io/acme/orders-api:2.4.1
                  ports:
                      - containerPort: 8080`,
                walkthrough:
                    'When you run kubectl apply on this manifest: (1) kube-apiserver validates the schema and stores the Deployment in etcd. (2) Deployment Controller creates a ReplicaSet with replicas: 3. (3) ReplicaSet Controller creates 3 Pod objects with empty spec.nodeName. (4) kube-scheduler binds each Pod to a worker node with sufficient CPU/memory. (5) Each target kubelet instructs containerd to pull ghcr.io/acme/orders-api:2.4.1, configures the CNI network namespace, starts the container, and patches Pod status back to Running.',
            },
        },
        {
            id: 'pods-probes-graceful-shutdown',
            title: 'Pods, Deployments, Probes & Graceful Zero-Downtime Shutdown',
            level: 'beginner',
            summary:
                'Master Pod lifecycles, rolling update strategies, Startup/Readiness/Liveness probes, and the exact termination sequence required to eliminate 502 errors during deployments.',
            paragraphs: [
                'A Pod is the smallest deployable unit in Kubernetes—a thin logical host wrapping one or more tightly coupled containers that share a single network namespace (same IP and localhost), IPC namespace, and optional shared volumes. Pods are intentionally ephemeral: if a node dies or a container image changes, Kubernetes replaces Pods rather than patching them in place. Deployments orchestrate safe replacements using RollingUpdate parameters (maxSurge and maxUnavailable) to bring up new ReplicaSet Pods and verify readiness before terminating old ones.',
                'Kubernetes relies on three distinct container probes to judge application health. Startup probes protect slow-booting apps (such as JVM services) by pausing liveness and readiness checks until initialization completes. Readiness probes control traffic admission: when a readiness probe fails, the Pod is NOT restarted—its IP is simply removed from Service EndpointSlices so no new traffic arrives while it recovers or warms caches. Liveness probes detect deadlocked processes: when a liveness probe fails repeatedly, kubelet kills and restarts the container.',
                'Zero-downtime rollouts fail most often during Pod termination due to an asynchronous race condition. When a Pod is marked Terminating, two things begin in parallel: the EndpointSlice controller removes the Pod IP and notifies kube-proxy/Ingress/Gateway controllers across every node, while kubelet immediately triggers container shutdown. Because network rule propagation across nodes takes 1 to 5 seconds, sending SIGTERM immediately causes the app to close its listening socket while in-flight requests are still arriving—producing HTTP 502 Bad Gateway errors. Adding a short preStop sleep hook keeps the container serving requests until all load balancers drop its IP, after which your app traps SIGTERM, drains active connections, and exits cleanly before terminationGracePeriodSeconds expires and SIGKILL fires.',
            ],
            keyTakeaways: [
                'Readiness probes gate network traffic (EndpointSlice membership); Liveness probes trigger container restarts; Startup probes shield slow boots from premature liveness kills.',
                'EndpointSlice removal and container shutdown execute concurrently—always add a preStop sleep (typically 5-15s) on HTTP/gRPC servers to absorb network propagation lag.',
                'terminationGracePeriodSeconds (default 30s) covers BOTH the preStop hook and SIGTERM graceful drain combined; size it larger than preStop + max in-flight request duration.',
                'Ensure your application runs as PID 1 (use exec-form CMD/ENTRYPOINT) so Linux delivers SIGTERM directly to the app instead of an intermediate /bin/sh wrapper.',
            ],
            example: {
                title: 'Production Deployment with Probes & Zero-Downtime Shutdown',
                language: 'yaml',
                code: `apiVersion: apps/v1
kind: Deployment
metadata:
    name: checkout-api
    namespace: production
spec:
    replicas: 4
    strategy:
        type: RollingUpdate
        rollingUpdate:
            maxSurge: 1
            maxUnavailable: 0
    selector:
        matchLabels:
            app: checkout-api
    template:
        metadata:
            labels:
                app: checkout-api
        spec:
            terminationGracePeriodSeconds: 45
            containers:
                - name: app
                  image: ghcr.io/acme/checkout-api:3.1.0
                  ports:
                      - name: http
                        containerPort: 8080
                  startupProbe:
                      httpGet: { path: /healthz/live, port: http }
                      failureThreshold: 30
                      periodSeconds: 2
                  readinessProbe:
                      httpGet: { path: /healthz/ready, port: http }
                      periodSeconds: 5
                      failureThreshold: 2
                  livenessProbe:
                      httpGet: { path: /healthz/live, port: http }
                      periodSeconds: 10
                      failureThreshold: 3
                  lifecycle:
                      preStop:
                          exec:
                              command: ["/bin/sh", "-c", "sleep 10"]`,
                walkthrough:
                    'maxUnavailable: 0 guarantees full capacity during rollouts by launching 1 surge Pod and waiting until both startupProbe (up to 60s boot window) and readinessProbe pass before terminating an old Pod. When an old Pod terminates, EndpointSlice removal starts immediately while preStop sleeps 10 seconds so all load balancers and kube-proxy rules stop routing to it. After 10s, kubelet sends SIGTERM, giving the process up to 35 remaining seconds to drain in-flight HTTP requests cleanly.',
            },
        },
        {
            id: 'networking-services-gateway-api',
            title: 'Kubernetes Networking: Services, EndpointSlices, CoreDNS & Gateway API',
            level: 'intermediate',
            summary:
                'Trace packet flow from external TLS termination through Gateway API, CoreDNS, Services, EndpointSlices, and CNI overlays all the way to a destination Pod IP.',
            paragraphs: [
                'Kubernetes enforces a flat network model via CNI plugins (Cilium, Calico, Flannel, AWS VPC CNI): every Pod receives its own cluster-routable IP without NAT between Pods across nodes. Because Pod IPs vanish whenever Pods reschedule, Services provide a stable virtual IP (ClusterIP) and DNS name. Under the hood, Kubernetes maintains EndpointSlice objects—chunked lists of up to 100 ready Pod IPs per slice that replaced legacy monolithic Endpoints objects to eliminate control-plane CPU and network churn in large clusters. On every node, kube-proxy or Cilium eBPF watches EndpointSlices and programs kernel forwarding rules to load-balance traffic to healthy Pod IPs.',
                'Service discovery works through CoreDNS running inside kube-system. Every Service automatically gets an A/AAAA record at <service>.<namespace>.svc.cluster.local. Inside Pods, /etc/resolv.conf sets ndots:5 with namespace search domains, meaning short names like "orders-api" resolve seamlessly within the same namespace. However, calling external domains like "api.stripe.com" without a trailing dot can trigger up to four wasted internal DNS lookups before falling back to upstream DNS—a classic hidden latency tax in high-QPS services unless you configure dnsConfig or use trailing dots.',
                'For north-south external traffic, the legacy Ingress API is officially frozen by Kubernetes SIG Network and the widely deployed community ingress-nginx controller reached end-of-life. The modern standard is the Gateway API, which replaces brittle, vendor-specific Ingress annotations with a role-oriented model: platform engineers own GatewayClass and Gateway resources (provisioning cloud load balancers, TLS certificates, and listeners), while application teams independently manage HTTPRoute, GRPCRoute, or TCPRoute objects in their own namespaces with native support for canary traffic splitting, header routing, URL rewrites, and cross-namespace ReferenceGrants.',
            ],
            keyTakeaways: [
                'EndpointSlices partition Service backends into slices of up to 100 endpoints so scaling a 2,000-Pod service only syncs a tiny delta instead of a massive monolithic object.',
                'Headless Services (clusterIP: None) skip virtual IP load balancing and make CoreDNS return individual Pod A records—essential for StatefulSets like Kafka, PostgreSQL, and Cassandra.',
                'Gateway API decouples infrastructure (GatewayClass/Gateway) from app routing (HTTPRoute/GRPCRoute) and provides portable, annotation-free canary weights and traffic mirroring.',
                'Watch for the default ndots:5 CoreDNS search path behavior when making high-frequency external API calls; tune pod dnsConfig or use NodeLocal DNSCache to avoid conntrack and DNS bottlenecks.',
            ],
            diagram: {
                title: 'North-South Request Path via Gateway API & EndpointSlices',
                caption:
                    'Platform teams control listeners and TLS on the Gateway; app teams attach HTTPRoutes to split traffic cleanly across backend Services and live EndpointSlice Pod IPs.',
                ascii: `External Client
      |  HTTPS api.example.com/v2/orders
      v
+-------------------------------------------------------------------+
|  Gateway (LB IP + TLS Listener)  [owned by Platform Team]         |
+-------------------------------------------------------------------+
      |  matches Hostname + Path / Header rules
      v
+-------------------------------------------------------------------+
|  HTTPRoute (90% v1 / 10% v2)     [owned by App Team]              |
+-------------------------------------------------------------------+
      |  routes to Service ClusterIP / EndpointSlice backends
      v
+-------------------------------------------------------------------+
|  Service + EndpointSlices (ready Pod IPs synced to kube-proxy/CNI)|
+-------------------------------------------------------------------+
      |                             |
      v (90% traffic)               v (10% traffic)
[ Pod v1: 10.244.1.14:8080 ]   [ Pod v2: 10.244.2.29:8080 ]`,
            },
            example: {
                title: 'Gateway API HTTPRoute with Native Canary Splitting & Header Override',
                language: 'yaml',
                code: `apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
    name: orders-route
    namespace: production
spec:
    parentRefs:
        - name: prod-gateway
          namespace: gateway-system
    hostnames:
        - "api.example.com"
    rules:
        - matches:
              - path: { type: PathPrefix, value: /v2/orders }
                headers:
                    - name: X-Canary
                      value: "always"
          backendRefs:
              - name: orders-api-v2
                port: 80
        - matches:
              - path: { type: PathPrefix, value: /v2/orders }
          backendRefs:
              - name: orders-api-v1
                port: 80
                weight: 90
              - name: orders-api-v2
                port: 80
                weight: 10`,
                walkthrough:
                    'Unlike legacy Ingress, no vendor-specific annotations are needed. Requests carrying header X-Canary: always go 100% to orders-api-v2 for internal QA testing, while normal production traffic splits 90/10 between orders-api-v1 and orders-api-v2 across the shared Gateway managed by the platform team.',
            },
        },
        {
            id: 'scheduling-qos-hpa-security',
            title: 'Scheduling, QoS Classes, HPA/PDB & Cluster Security Boundaries',
            level: 'intermediate',
            summary:
                'Control pod placement, resource QoS eviction priority, safe autoscaling and voluntary disruption budgets, and defense-in-depth RBAC, Pod Security, and NetworkPolicy isolation.',
            paragraphs: [
                'kube-scheduler places Pods based solely on resource requests (never limits) combined with placement constraints: nodeAffinity attracts Pods to hardware profiles (e.g., ARM64 or GPU nodes), taints and tolerations repel general workloads from dedicated nodes, and topologySpreadConstraints distribute replicas evenly across Availability Zones so a single AZ outage never takes down a service. Once scheduled, Kubernetes assigns every Pod a Quality of Service (QoS) class: Guaranteed (every container has CPU and memory requests equal to limits), Burstable (at least one request or limit is set, but not equal), or BestEffort (no requests or limits at all). Under node memory pressure, kubelet evicts BestEffort first, then Burstable pods exceeding requests, and protects Guaranteed pods last.',
                'Understanding Linux cgroups explains why CPU and memory limits behave asymmetrically. Memory is incompressible: exceeding a container memory limit triggers an immediate Linux OOMKill (exit code 137), so setting memory request == limit provides predictable capacity and avoids noisy-neighbor node crashes. CPU is compressible: setting tight CPU limits enforces hard Linux CFS quota throttling every 100ms period even when the node has idle CPU cores, causing severe p99 latency spikes. Many production teams set accurate CPU requests (to guarantee fair scheduling and cgroup cpu.weight) while omitting CPU limits or sizing them generously, pairing workloads with a HorizontalPodAutoscaler (HPA) to scale replicas and a PodDisruptionBudget (PDB) to prevent node drains and cluster upgrades from evicting too many replicas at once.',
                'Multi-tenant cluster security requires layered boundaries because Kubernetes defaults to an open flat network and broad pod capabilities. Enforce least-privilege RBAC by scoping Roles and RoleBindings to specific namespaces, verbs, and resource names rather than granting cluster-admin. Enable Kubernetes Pod Security Admission (PSA) with the "restricted" profile on application namespaces to block privileged containers, hostPath mounts, and root UIDs at admission time. Finally, apply default-deny NetworkPolicies in every namespace and explicitly allowlist only required Pod-to-Pod and DNS egress paths so a compromised container cannot pivot laterally across the cluster.',
            ],
            keyTakeaways: [
                'The scheduler evaluates resource requests (not limits); QoS classes determine OOMKill and node-pressure eviction order (BestEffort -> Burstable -> Guaranteed).',
                'Set memory requests equal to limits for predictable memory safety, but avoid tight CPU limits that cause unnecessary Linux CFS throttling on bursty workloads.',
                'Always attach a PodDisruptionBudget (minAvailable or maxUnavailable) alongside topologySpreadConstraints so rolling node upgrades never cause downtime.',
                'Combine namespace-scoped RBAC, Pod Security Admission (restricted profile + readOnlyRootFilesystem), and default-deny NetworkPolicies for defense in depth.',
            ],
            example: {
                title: 'Resilient & Hardened Workload Controls (PDB, HPA & SecurityContext)',
                language: 'yaml',
                code: `apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
    name: checkout-api-pdb
    namespace: production
spec:
    minAvailable: 2
    selector:
        matchLabels:
            app: checkout-api
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
    name: checkout-api-hpa
    namespace: production
spec:
    scaleTargetRef:
        apiVersion: apps/v1
        kind: Deployment
        name: checkout-api
    minReplicas: 3
    maxReplicas: 12
    metrics:
        - type: Resource
          resource:
              name: cpu
              target:
                  type: Utilization
                  averageUtilization: 70
# Container securityContext inside the Deployment PodSpec:
# securityContext:
#   runAsNonRoot: true
#   runAsUser: 10001
#   allowPrivilegeEscalation: false
#   readOnlyRootFilesystem: true
#   capabilities:
#     drop: ["ALL"]`,
                walkthrough:
                    'The PDB ensures kubectl drain or managed node-group upgrades always keep at least 2 Pods serving traffic (and because HPA minReplicas is 3, drains always have room to evict 1 Pod without deadlocking upgrades). The commented securityContext snippet satisfies the Kubernetes Pod Security Admission "restricted" standard by running unprivileged, immutable, and capability-free.',
            },
        },
    ],
    commandCheatsheet: [
        {
            id: 'k8s-get-pods-wide',
            command: 'kubectl get pods -A -o wide',
            category: 'Inspection & Events',
            level: 'beginner',
            description:
                'List all Pods across every namespace along with their readiness counts, restart counts, Pod IPs, and assigned worker nodes.',
            flags: [
                { flag: '-A / --all-namespaces', meaning: 'Query across every namespace instead of only the current context namespace.' },
                { flag: '-o wide', meaning: 'Include extra columns for Pod IP, Node name, and nominated node.' },
                { flag: '-l app=checkout-api', meaning: 'Filter output to Pods matching a specific label selector.' },
            ],
            exampleOutput: `NAMESPACE    NAME                            READY   STATUS             RESTARTS      AGE   IP            NODE
production   checkout-api-6f9c8b7d4-2k9lm    1/1     Running            0             4h    10.244.1.18   worker-az1-a
production   checkout-api-6f9c8b7d4-9x4pq    1/1     Running            0             4h    10.244.2.41   worker-az2-b
production   payments-worker-5c8d7f-8m2vt    0/1     CrashLoopBackOff   4 (92s ago)   7m    10.244.1.22   worker-az1-a`,
            whenToUse:
                'Your very first triage command during an incident to spot unhealthy statuses (Pending, CrashLoopBackOff, ImagePullBackOff), high restarts, or node-localized failures.',
        },
        {
            id: 'k8s-describe-pod',
            command: 'kubectl describe pod payments-worker-5c8d7f-8m2vt -n production',
            category: 'Inspection & Events',
            level: 'beginner',
            description:
                'Inspect detailed Pod configuration, QoS class, last termination reason (e.g., OOMKilled), volume mounts, and recent kubelet/scheduler events.',
            flags: [
                { flag: '-n <namespace>', meaning: 'Target a specific namespace.' },
            ],
            exampleOutput: `Name:             payments-worker-5c8d7f-8m2vt
Namespace:        production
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
                'Whenever a Pod is stuck Pending (shows FailedScheduling reasons), failing probes, missing ConfigMaps/Secrets, or exiting with OOMKilled (137).',
        },
        {
            id: 'k8s-get-events',
            command: 'kubectl get events -n production --sort-by=.lastTimestamp',
            category: 'Inspection & Events',
            level: 'beginner',
            description:
                'Display a chronological timeline of Kubernetes Warning and Normal events across all resources in a namespace.',
            flags: [
                { flag: '--sort-by=.lastTimestamp', meaning: 'Order events oldest-to-newest so the most recent failures appear at the bottom.' },
                { flag: '--field-selector type=Warning', meaning: 'Filter out noisy Normal events to isolate errors and warnings.' },
            ],
            exampleOutput: `LAST SEEN   TYPE      REASON              OBJECT                              MESSAGE
4m12s       Normal    ScalingReplicaSet   deployment/checkout-api             Scaled up replica set checkout-api-6f9c8b7d4 to 4
2m05s       Warning   FailedScheduling    pod/ml-batch-job-7r4k2              0/6 nodes are available: 6 Insufficient memory.
48s         Warning   Unhealthy           pod/checkout-api-6f9c8b7d4-2k9lm    Readiness probe failed: HTTP probe failed with statuscode: 503`,
            whenToUse:
                'When diagnosing cluster-wide or multi-object issues like HPA scaling delays, FailedScheduling, failed PVC binds, or rolling update probe failures.',
        },
        {
            id: 'k8s-logs-previous',
            command: 'kubectl logs -n production payments-worker-5c8d7f-8m2vt -c worker --previous --tail=100',
            category: 'Debugging & Exec',
            level: 'beginner',
            description:
                'Fetch stdout/stderr logs from the previous crashed container instance before kubelet restarted it.',
            flags: [
                { flag: '-c <container>', meaning: 'Select a specific container when a Pod has sidecars or init containers.' },
                { flag: '--previous / -p', meaning: 'Read logs from the last terminated instance instead of the freshly restarted one.' },
                { flag: '--tail=100', meaning: 'Limit output to the last 100 lines to keep terminal output fast.' },
                { flag: '-f', meaning: 'Stream live logs in real time (combine with -l app=checkout-api to tail multiple Pods).' },
            ],
            exampleOutput: `2026-12-20T09:14:02Z INFO  Connecting to postgres://orders-db:5432/payments
2026-12-20T09:14:04Z ERROR Dial tcp 10.96.44.12:5432: i/o timeout
2026-12-20T09:14:04Z FATAL Failed to initialize database pool; exiting with code 1`,
            whenToUse:
                'First step when a container is in CrashLoopBackOff or Error state and current logs are empty because the process just restarted.',
        },
        {
            id: 'k8s-debug-ephemeral',
            command: 'kubectl debug -it pod/checkout-api-6f9c8b7d4-2k9lm -n production --image=nicolaka/netshoot --target=app',
            category: 'Debugging & Exec',
            level: 'intermediate',
            description:
                'Attach an ephemeral debugging container with networking and process tools directly into a running distroless or minimal Pod without restarting it.',
            flags: [
                { flag: '--image=<img:tag>', meaning: 'Toolbox image (e.g., busybox or nicolaka/netshoot) containing curl, dig, tcpdump, ss, and strace.' },
                { flag: '--target=<container>', meaning: 'Share the target container process namespace so ps and /proc inspection work.' },
                { flag: '--copy-to=<new-pod>', meaning: 'Clone a crashing Pod into an isolated debug copy without affecting live Service traffic.' },
            ],
            exampleOutput: `Targeting container "app". If you don't see processes from this container it may be because the container runtime doesn't support this feature.
Defaulting debug container name to debugger-8s29x.
checkout-api-6f9c8b7d4-2k9lm:~# dig +short orders-db.production.svc.cluster.local
10.96.44.12
checkout-api-6f9c8b7d4-2k9lm:~# curl -sS -i http://127.0.0.1:8080/healthz/ready | head -n 1
HTTP/1.1 200 OK`,
            whenToUse:
                'When debugging production Pods built on distroless or scratch images where kubectl exec fails because /bin/sh, curl, and dig are intentionally absent.',
        },
        {
            id: 'k8s-top-pods',
            command: 'kubectl top pods -n production --sort-by=memory',
            category: 'Debugging & Exec',
            level: 'beginner',
            description:
                'Display live CPU (millicores) and Memory (MiB) consumption per Pod from the cluster Metrics Server.',
            flags: [
                { flag: '--sort-by=memory', meaning: 'Rank highest memory consumers first (also supports --sort-by=cpu).' },
                { flag: '--containers', meaning: 'Break down resource usage per individual container inside each Pod.' },
            ],
            exampleOutput: `NAME                             CPU(cores)   MEMORY(bytes)
payments-worker-5c8d7f-8m2vt     142m         498Mi
checkout-api-6f9c8b7d4-2k9lm     88m          214Mi
checkout-api-6f9c8b7d4-9x4pq     79m          209Mi`,
            whenToUse:
                'When investigating memory leaks approaching OOMKill thresholds, right-sizing requests/limits, or checking why an HPA has or has not scaled.',
        },
        {
            id: 'k8s-rollout-status',
            command: 'kubectl rollout status deployment/checkout-api -n production --timeout=3m',
            category: 'Rollouts & Scaling',
            level: 'beginner',
            description:
                'Block and watch a Deployment rollout until all updated replicas pass readiness checks or the timeout fails.',
            flags: [
                { flag: '--timeout=3m', meaning: 'Return a non-zero exit code if the rollout stalls past 3 minutes (critical for CI/CD pipelines).' },
                { flag: '--watch=false', meaning: 'Print current rollout state once and exit immediately.' },
            ],
            exampleOutput: `Waiting for deployment "checkout-api" rollout to finish: 1 out of 4 new replicas have been updated...
Waiting for deployment "checkout-api" rollout to finish: 2 of 4 updated replicas are available...
Waiting for deployment "checkout-api" rollout to finish: 3 of 4 updated replicas are available...
deployment "checkout-api" successfully rolled out`,
            whenToUse:
                'Immediately after applying a new image or manifest in CI/CD or manual deployments to confirm zero-downtime convergence.',
        },
        {
            id: 'k8s-rollout-undo',
            command: 'kubectl rollout undo deployment/checkout-api -n production --to-revision=4',
            category: 'Rollouts & Scaling',
            level: 'intermediate',
            description:
                'Revert a Deployment back to the previous ReplicaSet or a specific known-good revision recorded in rollout history.',
            flags: [
                { flag: '--to-revision=<n>', meaning: 'Roll back to a specific revision number seen via kubectl rollout history.' },
                { flag: '--dry-run=client', meaning: 'Preview the rollback action before mutating cluster state.' },
            ],
            exampleOutput: `deployment.apps/checkout-api rolled back`,
            whenToUse:
                'During an incident when a newly deployed release spikes 5xx errors or stalls in ImagePullBackOff and you need immediate mitigation (follow up by reverting Git so GitOps does not re-apply the broken commit).',
        },
        {
            id: 'helm-upgrade-atomic',
            command: 'helm upgrade --install checkout oci://ghcr.io/acme/charts/checkout -n production -f values-prod.yaml --atomic --timeout 5m',
            category: 'Helm & RBAC',
            level: 'intermediate',
            description:
                'Idempotently install or upgrade a Helm release from an OCI chart registry with automatic rollback if Pods fail to become ready within the timeout.',
            flags: [
                { flag: '--install', meaning: 'Install the release if it does not already exist; otherwise upgrade it.' },
                { flag: '--atomic', meaning: 'Wait for resources to become Ready and automatically roll back to the previous healthy revision on failure.' },
                { flag: '-f values-prod.yaml', meaning: 'Supply environment-specific overrides from version-controlled YAML.' },
                { flag: '--timeout 5m', meaning: 'Bound the --atomic readiness wait window.' },
            ],
            exampleOutput: `Release "checkout" has been upgraded. Happy Helming!
NAME: checkout
LAST DEPLOYED: Sun Dec 20 10:15:11 2026
NAMESPACE: production
STATUS: deployed
REVISION: 12`,
            whenToUse:
                'Standard CI/CD deployment command for Helm-packaged applications and platform add-ons; pair with helm history <release> -n <ns> to audit revisions.',
        },
        {
            id: 'k8s-auth-can-i',
            command: 'kubectl auth can-i delete pods -n production --as=system:serviceaccount:production:ci-deployer',
            category: 'Helm & RBAC',
            level: 'intermediate',
            description:
                'Verify whether your user or an impersonated ServiceAccount has RBAC permission to execute a specific API verb on a resource.',
            flags: [
                { flag: '--as=<subject>', meaning: 'Impersonate a user or ServiceAccount (system:serviceaccount:<ns>:<name>) to audit least privilege.' },
                { flag: '--list', meaning: 'Print the complete matrix of allowed resources and verbs in the target namespace.' },
            ],
            exampleOutput: `no`,
            whenToUse:
                'When troubleshooting 403 Forbidden errors in CI pipelines/controllers or auditing ServiceAccount RBAC permissions before shipping to production.',
        },
    ],
    comparisons: [
        {
            title: 'Deployment vs StatefulSet vs DaemonSet',
            columns: ['Controller', 'Pod Identity, Ordering & Storage', 'Primary Production Use Case'],
            rows: [
                [
                    'Deployment',
                    'Ephemeral random Pod suffixes (app-7f9b-x2k), parallel scaling, and shared or stateless storage.',
                    'Stateless APIs, web frontends, background workers, and horizontally autoscaled microservices.',
                ],
                [
                    'StatefulSet',
                    'Stable ordinal hostnames (db-0, db-1), ordered creation/termination, and a dedicated PersistentVolumeClaim per replica.',
                    'Distributed databases, message brokers, and consensus systems (PostgreSQL, Kafka, etcd, Redis Cluster).',
                ],
                [
                    'DaemonSet',
                    'Runs exactly one Pod per matching worker node (auto-scheduled on new nodes) with node-local visibility.',
                    'Node-level infrastructure agents: log collectors (Fluent Bit), Prometheus node-exporter, CNI plugins, and CSI drivers.',
                ],
            ],
        },
        {
            title: 'Ingress vs Gateway API',
            columns: ['Dimension', 'Ingress (Legacy / Frozen)', 'Gateway API (Current Standard)'],
            rows: [
                [
                    'Lifecycle & Ecosystem',
                    'API is frozen by SIG Network; community ingress-nginx reached EOL. New features require vendor hacks.',
                    'Active Kubernetes SIG Network standard with broad conformance across Envoy Gateway, Cilium, Istio, and cloud LBs.',
                ],
                [
                    'Role Separation',
                    'Single monolithic Ingress object forces platform and app teams to share TLS, LB config, and path rules.',
                    'Decoupled roles: infra owns GatewayClass/Gateway; app teams own HTTPRoute/GRPCRoute across namespaces safely.',
                ],
                [
                    'Traffic Routing Features',
                    'Basic host/path HTTP routing only; canary weights, header matching, and rewrites require non-portable annotations.',
                    'First-class typed fields for weighted canary splits, header/query matching, traffic mirroring, and L4 TCP/UDP/gRPC routes.',
                ],
            ],
        },
    ],
    commonPitfalls: [
        {
            mistake: 'Setting aggressive CPU limits on latency-sensitive workloads',
            whyItHappens:
                'Teams often copy equal request/limit patterns from memory onto CPU (e.g., 250m limit). Linux enforces CPU limits via hard CFS quotas every 100ms, throttling multi-threaded runtimes (Go, JVM, Node.js) mid-request even when the worker node has plenty of idle CPU.',
            betterPractice:
                'Always set accurate CPU requests (to guarantee scheduling share and HPA baseline) and set memory requests equal to memory limits, but omit CPU limits or leave generous headroom unless strict multi-tenant hard caps are required.',
        },
        {
            mistake: 'Checking external databases or downstream APIs inside a livenessProbe',
            whyItHappens:
                'Developers reuse a deep /health endpoint for both readiness and liveness. When a database experiences a brief 15-second blip, every Pod fails its livenessProbe simultaneously—triggering a cluster-wide restart storm that hammers the recovering database with cold connection pools.',
            betterPractice:
                'Keep livenessProbe strictly local to the process (checking only that the event loop or server is not deadlocked). Put downstream dependency checks in readinessProbe only if shedding traffic actually helps—otherwise handle dependency errors gracefully with circuit breakers.',
        },
        {
            mistake: 'Running multi-replica services without a PodDisruptionBudget (PDB)',
            whyItHappens:
                'Deployments default to zero disruption protection. During managed Kubernetes control-plane/node upgrades, Cluster Autoscaler scale-downs, or manual kubectl drain operations, Kubernetes can evict all replicas of a service concurrently, causing an avoidable outage.',
            betterPractice:
                'Define a PodDisruptionBudget (e.g., minAvailable: 1 or maxUnavailable: 1) paired with at least 2 replicas and zone topologySpreadConstraints. Never set minAvailable equal to total replicas, or voluntary node drains will deadlock.',
        },
        {
            mistake: 'Omitting a preStop drain delay during rolling updates',
            whyItHappens:
                'Engineers assume Kubernetes stops sending traffic before sending SIGTERM. In reality, kubelet sends SIGTERM concurrently with asynchronous EndpointSlice updates across nodes, so applications close sockets while load balancers still route live requests—producing intermittent HTTP 502 errors on every deploy.',
            betterPractice:
                'Add a lifecycle.preStop sleep (5-15 seconds) so the container stays alive while EndpointSlices and kube-proxy/Gateway rules drain its IP, handle SIGTERM cleanly in application code, and size terminationGracePeriodSeconds comfortably above preStop + max request duration.',
        },
    ],
};
