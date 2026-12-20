import type { RoadmapTopic } from '../../../types/roadmap';

export const kubernetesTopic: RoadmapTopic = {
    id: 'kubernetes',
    order: 10,
    phase: 'Phase 3 · Infrastructure, Orchestration & Security',
    title: 'Kubernetes & Container Orchestration',
    shortTitle: 'Kubernetes',
    tagline:
        'Run resilient, self-healing containerized workloads at scale with declarative APIs, modern Gateway API routing, autoscaling, and zero-trust cluster security.',
    estimatedWeeks: '4–6 weeks',
    overview:
        'Kubernetes is the de facto control plane for modern cloud-native infrastructure. Instead of imperatively scripting where containers run, you declare desired state through Kubernetes API objects and rely on continuous reconciliation loops across the control plane and node agents to maintain availability, scaling, and rollouts. Production proficiency spans the full stack: deploying hardened Pods, Deployments, and StatefulSets with accurate probes and resource boundaries; packaging multi-environment releases with Helm and Kustomize; routing traffic via the role-oriented Gateway API and eBPF/CNI networking; orchestrating multi-layer autoscaling with HPA, VPA, KEDA, and Karpenter; and operating secure, upgradeable clusters backed by RBAC, Pod Security Standards, Operators, and tested etcd backups.',
    foundationalOutcome:
        'Explain control plane and worker node roles, navigate clusters safely with kubectl, deploy stateless and batch workloads (Pods, Deployments, Services, Jobs, DaemonSets), externalize configuration with ConfigMaps and Secrets, configure startup/readiness/liveness probes and resource requests/limits, and triage CrashLoopBackOff, ImagePullBackOff, and OOMKilled failures.',
    intermediateOutcome:
        'Package and promote multi-environment releases using Helm charts and Kustomize overlays, route HTTP/gRPC traffic with Gateway API and CoreDNS/CNI diagnostics, manage persistent stateful workloads with StorageClasses, CSI drivers, PVCs, and StatefulSets, and resolve scheduling, PVC binding, and service networking incidents.',
    advancedOutcome:
        'Architect multi-AZ, zero-downtime platforms combining HPA, VPA, KEDA, Karpenter, topologySpreadConstraints, and PodDisruptionBudgets; enforce zero-trust isolation with least-privilege RBAC, workload identity, Restricted Pod Security Admission, and default-deny NetworkPolicies; extend clusters with CRDs and Operators; and execute etcd disaster recovery and zero-downtime cluster upgrades.',
    prerequisites: [
        'Linux processes, namespaces, cgroups, and systemd',
        'Container fundamentals (OCI images, Dockerfiles, multi-stage builds)',
        'TCP/IP networking, DNS resolution, HTTP/2, and TLS certificates',
        'YAML syntax, Git workflows, and basic CI/CD pipelines',
    ],
    coreTools: [
        'kubectl',
        'k9s',
        'kind / k3s',
        'Helm',
        'Kustomize',
        'Gateway API (Envoy Gateway / Cilium)',
        'KEDA / Karpenter / metrics-server',
        'EKS / GKE / AKS / kubeadm',
    ],
    skills: [
        {
            id: 'k8s-architecture-kubectl',
            title: 'Cluster Architecture, Control Plane & kubectl Mastery',
            level: 'beginner',
            estimatedHours: 8,
            summary:
                'Understand how Kubernetes reconciles desired state into running containers and navigate multi-cluster environments fluently with kubectl.',
            keyPoints: [
                'Control plane roles: kube-apiserver (authentication, RBAC, admission, and the sole etcd gateway), etcd (distributed Raft key-value store), kube-scheduler (filtering & scoring), and kube-controller-manager (reconciliation loops).',
                'Worker node anatomy: kubelet (Pod lifecycle & probes), container runtime via CRI (containerd/CRI-O), kube-proxy or eBPF dataplane (Cilium), CNI networking plugins, and CSI storage drivers.',
                'Managing kubeconfig files, contexts, namespaces, and safely switching clusters without executing destructive commands against production.',
                'Fast inspection with kubectl get -o wide/yaml/jsonpath, custom-columns, chronologically sorted events, dry-run=client manifest generation, and kubectl diff.',
            ],
            commandsOrTools: [
                'kubectl config get-contexts / use-context',
                'kubectl get events --sort-by=.lastTimestamp',
                'kubectl api-resources / kubectl explain',
                'kubectl diff -f manifest.yaml',
                'k9s / kubectx / kubens',
            ],
        },
        {
            id: 'k8s-workloads',
            title: 'Core Workloads: Pods, Deployments, Services, Jobs & DaemonSets',
            level: 'beginner',
            estimatedHours: 10,
            summary:
                'Select and operate the right Kubernetes workload controller and Service abstraction for stateless APIs, batch jobs, and node agents.',
            keyPoints: [
                'Pod design: shared network/IPC namespaces, initContainers for startup prerequisites, and native sidecar containers (initContainers with restartPolicy: Always) for proxies and log shippers.',
                'Deployments & ReplicaSets: declarative rolling updates (maxSurge, maxUnavailable), rollout history inspection, pause/resume, and fast rollbacks.',
                'Core Services (ClusterIP, NodePort, LoadBalancer, ExternalName) with label selectors mapping stable virtual IPs to dynamic Pod replicas.',
                'DaemonSets for per-node agents (node exporters, log collectors, CNI agents) and Jobs/CronJobs with backoffLimit, activeDeadlineSeconds, ttlSecondsAfterFinished, and concurrencyPolicy.',
            ],
            commandsOrTools: [
                'kubectl rollout status / history / undo',
                'kubectl scale deployment',
                'kubectl create job --from=cronjob/...',
                'kubectl get pods,rs,deploy,ds,svc',
            ],
        },
        {
            id: 'k8s-config-probes-resources',
            title: 'ConfigMaps, Secrets, Health Probes & Resource Requests/Limits',
            level: 'beginner',
            estimatedHours: 9,
            summary:
                'Decouple runtime configuration from images and configure accurate health checks, graceful shutdown, and CPU/memory boundaries.',
            keyPoints: [
                'Injecting ConfigMaps as environment variables vs. mounted files (understanding atomic symlink updates, subPath caveats, and immutable ConfigMaps for rollout safety).',
                'Kubernetes Secrets are base64-encoded—not encrypted—in YAML; enable etcd encryption at rest and sync production credentials via External Secrets Operator or the CSI Secrets Store Driver.',
                'Health probes: startupProbe protects slow boots, readinessProbe gates Service traffic, and livenessProbe restarts deadlocked containers (never query external databases inside livenessProbe).',
                'Resource requests vs. limits and QoS classes (Guaranteed, Burstable, BestEffort): how OOMKiller enforces memory limits (Exit 137) and why overly tight CPU limits trigger Linux CFS throttling.',
            ],
            commandsOrTools: [
                'kubectl get cm,secret,limitrange,resourcequota',
                'kubectl top nodes / pods --containers',
                'External Secrets Operator (ESO)',
                'Secrets Store CSI Driver',
            ],
        },
        {
            id: 'k8s-helm-kustomize',
            title: 'Packaging & Multi-Environment Delivery: Helm & Kustomize',
            level: 'intermediate',
            estimatedHours: 10,
            summary:
                'Combine Helm and Kustomize for repeatable chart packaging, declarative environment overlays, and GitOps-ready delivery pipelines.',
            keyPoints: [
                'Helm chart structure (Chart.yaml, values.yaml, values.schema.json, templates/, _helpers.tpl), OCI registry distribution, subchart dependencies, and lifecycle hooks.',
                'Auditing and shipping safely with helm lint, helm template, helm diff, and idempotent helm upgrade --install --atomic with automatic rollback on failure.',
                'Kustomize bases and overlays: declarative strategic merge patches, JSON 6902 patches, replacements, and configMapGenerator/secretGenerator content hashes that trigger automatic Deployment rollouts.',
                'Clean division of responsibilities: Helm for distributable third-party/platform stacks (Prometheus, cert-manager, Envoy Gateway) and Kustomize (or Helm chart inflation inside Kustomize) for first-party apps in Argo CD or Flux.',
            ],
            commandsOrTools: [
                'helm lint / template / upgrade --install --atomic',
                'helm history / rollback',
                'kubectl kustomize / kubectl diff -k / apply -k',
                'Argo CD / Flux',
            ],
        },
        {
            id: 'k8s-networking-gateway',
            title: 'Ingress, Gateway API, CoreDNS, EndpointSlices & CNI Networking',
            level: 'intermediate',
            estimatedHours: 11,
            summary:
                'Master east-west Pod networking, DNS resolution performance, and north-south L4/L7 traffic routing using the modern Gateway API standard.',
            keyPoints: [
                'CNI networking models (overlay VXLAN/Geneve vs. native VPC routing vs. Cilium eBPF kube-proxy replacement) and how EndpointSlices propagate ready Pod IPs efficiently at scale.',
                'CoreDNS resolution (<service>.<namespace>.svc.cluster.local), search domains, why default ndots:5 amplifies external DNS queries, and eliminating conntrack races with NodeLocal DNSCache.',
                'Migrating from legacy Ingress (frozen API and retired community ingress-nginx annotations) to Gateway API for portable, strongly typed L4/L7 routing.',
                'Gateway API role separation: GatewayClass (infrastructure), Gateway (platform listeners & TLS), HTTPRoute/GRPCRoute (application weighted canary splits, header matching, URL rewrites), and cross-namespace ReferenceGrants.',
            ],
            commandsOrTools: [
                'kubectl get svc,endpointslices,ingress',
                'kubectl get gatewayclass,gateway,httproute,referencegrant',
                'Envoy Gateway / Cilium Gateway / Calico',
                'dig / nslookup / hubble observe',
            ],
        },
        {
            id: 'k8s-config-storage',
            title: 'Persistent Storage: PVs, PVCs, StorageClasses, CSI & StatefulSets',
            level: 'intermediate',
            estimatedHours: 10,
            summary:
                'Operate durable stateful workloads with dynamic CSI provisioning, zonal volume scheduling, snapshots, and ordered StatefulSet identity.',
            keyPoints: [
                'PersistentVolumes, PersistentVolumeClaims, and StorageClasses with dynamic CSI provisioning, access modes (ReadWriteOnce, ReadWriteMany, ReadWriteOncePod), and reclaim policies (Retain vs. Delete).',
                'Preventing zonal scheduling deadlocks with volumeBindingMode: WaitForFirstConsumer so cloud block volumes (EBS, Persistent Disk) are created in the exact AZ chosen by kube-scheduler.',
                'StatefulSets with headless Services (clusterIP: None) for stable ordinal DNS identities (db-0.db-headless), ordered startup/termination, and per-replica volumeClaimTemplates.',
                'Day-2 stateful operations: online PVC expansion (allowVolumeExpansion: true), CSI VolumeSnapshots, and backup/restore orchestration with Velero or database-native operators.',
            ],
            commandsOrTools: [
                'kubectl get pv,pvc,sc,volumesnapshot,sts',
                'kubectl describe pvc / csidriver',
                'AWS EBS CSI / GCP PD CSI / Rook-Ceph',
                'Velero / CloudNativePG',
            ],
        },
        {
            id: 'k8s-scheduling-scaling',
            title: 'Autoscaling (HPA, VPA, KEDA, Karpenter) & PodDisruptionBudgets',
            level: 'advanced',
            estimatedHours: 12,
            summary:
                'Design multi-layer compute and workload autoscaling that reacts rapidly to traffic and queue bursts while surviving AZ failures and node churn.',
            keyPoints: [
                'HorizontalPodAutoscaler (autoscaling/v2): CPU, memory, custom/external metrics, and tuned scaleUp/scaleDown stabilizationWindowSeconds to eliminate replica thrashing.',
                'VerticalPodAutoscaler (VPA) for right-sizing container requests (understanding why VPA CPU scaling should not conflict with CPU-driven HPA) and In-Place Pod Vertical Scaling.',
                'Event-driven autoscaling with KEDA (scaling Deployments and Jobs from zero to N based on Kafka lag, SQS depth, Prometheus queries, or HTTP concurrency).',
                'Node-level autoscaling with Karpenter (just-in-time right-sized Spot/On-Demand instance selection and bin-packing consolidation) paired with PodDisruptionBudgets (unhealthyPodEvictionPolicy) and graceful preStop draining.',
            ],
            commandsOrTools: [
                'kubectl get hpa,vpa,scaledobject,pdb',
                'kubectl get nodepool,nodeclaim',
                'KEDA / Karpenter / Cluster Autoscaler',
                'Goldilocks / Prometheus Adapter',
            ],
        },
        {
            id: 'k8s-security-rbac-netpol',
            title: 'Zero-Trust Security: RBAC, Workload Identity, NetworkPolicies & PSA',
            level: 'advanced',
            estimatedHours: 12,
            summary:
                'Harden multi-tenant clusters across identity, admission control, container runtime isolation, and east-west network micro-segmentation.',
            keyPoints: [
                'Least-privilege RBAC: scope Roles and RoleBindings to exact namespaces, resources, and verbs; ban wildcard (*) rules; and continuously verify effective permissions with kubectl auth can-i.',
                'Workload identity hygiene: dedicated ServiceAccounts per service, automountServiceAccountToken: false by default, and short-lived OIDC projected tokens (EKS Pod Identity / IRSA / GKE Workload Identity).',
                'Micro-segmentation with NetworkPolicies: namespace-wide default-deny ingress/egress baselines plus explicit CoreDNS and peer service allowlists (or Cilium L7 DNS/HTTP policies).',
                'Pod Security Admission (Restricted profile: non-root, drop ALL capabilities, readOnlyRootFilesystem, RuntimeDefault seccomp) combined with Kubernetes ValidatingAdmissionPolicy (CEL) or Kyverno supply-chain signature verification.',
            ],
            commandsOrTools: [
                'kubectl auth can-i --as=system:serviceaccount:...',
                'kubectl get role,rolebinding,netpol,validatingadmissionpolicy',
                'Pod Security Admission namespace labels',
                'Cilium / Kyverno / Falco',
            ],
        },
        {
            id: 'k8s-debugging-upgrades',
            title: 'Scheduler Internals, Operators/CRDs, etcd Backups & Zero-Downtime Upgrades',
            level: 'advanced',
            estimatedHours: 14,
            summary:
                'Control advanced pod placement, extend the Kubernetes API with Operators, debug distroless containers live, and execute safe cluster upgrades and etcd recovery.',
            keyPoints: [
                'Scheduler internals: filtering and scoring pipelines, taints and tolerations (NoSchedule, PreferNoSchedule, NoExecute), required/preferred nodeAffinity, podAntiAffinity, and multi-AZ topologySpreadConstraints.',
                'Extending Kubernetes via Custom Resource Definitions (CRDs), custom controllers, Operator reconciliation patterns (finalizers, status subresources, exponential backoff, leader election), and avoiding admission webhook deadlocks.',
                'Production live debugging: kubectl debug with ephemeral containers (nicolaka/netshoot) and node debugging pods, plus inspecting kubelet, containerd, and CNI logs.',
                'Cluster lifecycle mastery: etcdctl snapshot save/restore verification, auditing deprecated APIs (pluto/kubent), enforcing the Kubernetes version skew policy, and executing surge/blue-green zero-downtime upgrades with safe cordon/drain.',
            ],
            commandsOrTools: [
                'kubectl debug -it --image=nicolaka/netshoot',
                'kubectl cordon / drain / uncordon / taint',
                'etcdctl snapshot save / status / restore',
                'kubectl get crd / pluto / kubent',
            ],
        },
    ],
    examples: [
        {
            id: 'k8s-hardened-deployment',
            title: 'Hardened Production Deployment (Probes, Requests/Limits & Graceful Shutdown)',
            level: 'beginner',
            language: 'yaml',
            filename: 'k8s/deployment.yaml',
            description:
                'A production-ready Deployment satisfying the Restricted Pod Security Standard, preventing HTTP 502 errors during rollouts via preStop draining, and spreading replicas across availability zones.',
            code: `apiVersion: apps/v1
kind: Deployment
metadata:
    name: orders-api
    namespace: commerce
    labels:
        app.kubernetes.io/name: orders-api
        app.kubernetes.io/version: "2.4.1"
spec:
    replicas: 3
    revisionHistoryLimit: 5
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
            serviceAccountName: orders-api
            automountServiceAccountToken: false
            terminationGracePeriodSeconds: 45
            securityContext:
                runAsNonRoot: true
                runAsUser: 10001
                runAsGroup: 10001
                fsGroup: 10001
                seccompProfile:
                    type: RuntimeDefault
            topologySpreadConstraints:
                - maxSkew: 1
                  topologyKey: topology.kubernetes.io/zone
                  whenUnsatisfiable: ScheduleAnyway
                  labelSelector:
                      matchLabels:
                          app.kubernetes.io/name: orders-api
            containers:
                - name: api
                  image: ghcr.io/acme/orders-api:2.4.1
                  imagePullPolicy: IfNotPresent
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
                      httpGet:
                          path: /healthz/startup
                          port: http
                      periodSeconds: 5
                      failureThreshold: 24
                  readinessProbe:
                      httpGet:
                          path: /healthz/ready
                          port: http
                      periodSeconds: 5
                      timeoutSeconds: 2
                      failureThreshold: 3
                  livenessProbe:
                      httpGet:
                          path: /healthz/live
                          port: http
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
        },
        {
            id: 'k8s-service-config-pvc',
            title: 'ConfigMap, ClusterIP/Headless Services & StatefulSet with Dynamic CSI Storage',
            level: 'beginner',
            language: 'yaml',
            filename: 'k8s/stateful-cache.yaml',
            description:
                'Demonstrates externalized configuration via an immutable ConfigMap, stable DNS identities with a headless Service, and zonal CSI storage binding with volumeClaimTemplates.',
            code: `apiVersion: v1
kind: ConfigMap
metadata:
    name: redis-config-v1
    namespace: commerce
immutable: true
data:
    redis.conf: |
        appendonly yes
        maxmemory 512mb
        maxmemory-policy allkeys-lru
---
apiVersion: v1
kind: Service
metadata:
    name: redis-headless
    namespace: commerce
spec:
    clusterIP: None
    selector:
        app.kubernetes.io/name: redis
    ports:
        - name: redis
          port: 6379
          targetPort: redis
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
    name: redis
    namespace: commerce
spec:
    serviceName: redis-headless
    replicas: 3
    selector:
        matchLabels:
            app.kubernetes.io/name: redis
    template:
        metadata:
            labels:
                app.kubernetes.io/name: redis
        spec:
            securityContext:
                runAsNonRoot: true
                runAsUser: 999
                fsGroup: 999
            containers:
                - name: redis
                  image: redis:7.4-alpine
                  command: ["redis-server", "/etc/redis/redis.conf"]
                  ports:
                      - name: redis
                        containerPort: 6379
                  resources:
                      requests:
                          cpu: 200m
                          memory: 640Mi
                      limits:
                          memory: 640Mi
                  volumeMounts:
                      - name: config
                        mountPath: /etc/redis
                        readOnly: true
                      - name: data
                        mountPath: /data
            volumes:
                - name: config
                  configMap:
                      name: redis-config-v1
    volumeClaimTemplates:
        - metadata:
              name: data
          spec:
              accessModes: ["ReadWriteOnce"]
              storageClassName: gp3-encrypted
              resources:
                  requests:
                      storage: 20Gi`,
        },
        {
            id: 'k8s-kustomize-overlays',
            title: 'Kustomize Base & Multi-Environment Overlays with Hash-Driven Rollouts',
            level: 'intermediate',
            language: 'yaml',
            filename: 'deploy/kustomize/overlays/prod/kustomization.yaml',
            description:
                'Declarative Kustomize structure keeping shared manifests in base/ while cleanly overriding replica counts, container tags, ConfigMap hashes, and production patches per environment.',
            fileTree: {
                title: 'Kustomize Base & Overlays Repository Layout',
                root: 'deploy/kustomize/',
                caption:
                    'Shared manifests live once in base/; each environment overlay applies small, auditable patches without copy-pasting YAML.',
                nodes: [
                    {
                        name: 'base',
                        kind: 'folder',
                        comment: 'Environment-agnostic core resources',
                        children: [
                            { name: 'kustomization.yaml', kind: 'file', comment: 'Lists base resources & common labels' },
                            { name: 'deployment.yaml', kind: 'file', comment: 'Core Deployment spec with probes & securityContext' },
                            { name: 'service.yaml', kind: 'file', comment: 'ClusterIP Service targeting port 8080' },
                            { name: 'serviceaccount.yaml', kind: 'file', comment: 'Dedicated workload ServiceAccount' },
                        ],
                    },
                    {
                        name: 'overlays',
                        kind: 'folder',
                        children: [
                            {
                                name: 'staging',
                                kind: 'folder',
                                comment: '2 replicas, relaxed log level',
                                children: [
                                    { name: 'kustomization.yaml', kind: 'file' },
                                    { name: 'app.properties', kind: 'file' },
                                ],
                            },
                            {
                                name: 'prod',
                                kind: 'folder',
                                highlight: true,
                                comment: 'Production overrides, HPA & PDB',
                                children: [
                                    { name: 'kustomization.yaml', kind: 'file', highlight: true },
                                    { name: 'app.properties', kind: 'file', comment: 'Hashed into immutable ConfigMap' },
                                    { name: 'patch-resources.yaml', kind: 'file', comment: 'Higher CPU/memory & AZ spread' },
                                    { name: 'hpa-pdb.yaml', kind: 'file', comment: 'Prod-only autoscaling & PDB' },
                                ],
                            },
                        ],
                    },
                ],
            },
            code: `apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: commerce-prod

resources:
    - ../../base
    - hpa-pdb.yaml

images:
    - name: ghcr.io/acme/orders-api
      newTag: "2.4.1"

replicas:
    - name: orders-api
      count: 6

configMapGenerator:
    - name: orders-api-config
      envs:
          - app.properties
      options:
          immutable: true

patches:
    - path: patch-resources.yaml
    - target:
          kind: Deployment
          name: orders-api
      patch: |-
          - op: replace
            path: /spec/template/spec/topologySpreadConstraints/0/whenUnsatisfiable
            value: DoNotSchedule`,
        },
        {
            id: 'k8s-gateway-httproute',
            title: 'Helm Chart Structure & Gateway API TLS Termination with Canary HTTPRoute',
            level: 'intermediate',
            language: 'yaml',
            filename: 'charts/orders-api/templates/httproute.yaml',
            description:
                'Production Helm chart layout paired with Gateway API v1 resources separating platform-owned TLS Gateway listeners from application-owned 90/10 weighted canary HTTPRoutes.',
            fileTree: {
                title: 'Production Helm Chart Directory Layout',
                root: 'charts/orders-api/',
                caption:
                    'Schema-validated Helm chart distributed via OCI registry with isolated templates for workloads, Gateway API routing, and policy objects.',
                nodes: [
                    { name: 'Chart.yaml', kind: 'file', comment: 'Chart metadata, appVersion & subchart deps' },
                    { name: 'values.yaml', kind: 'file', comment: 'Safe defaults for local & staging' },
                    { name: 'values-prod.yaml', kind: 'file', comment: 'Production overrides (replicas, canary weights)' },
                    { name: 'values.schema.json', kind: 'file', comment: 'JSON Schema validating values at helm lint/upgrade' },
                    {
                        name: 'templates',
                        kind: 'folder',
                        highlight: true,
                        children: [
                            { name: '_helpers.tpl', kind: 'file', comment: 'Shared naming, label & selector templates' },
                            { name: 'deployment.yaml', kind: 'file' },
                            { name: 'service.yaml', kind: 'file' },
                            { name: 'httproute.yaml', kind: 'file', highlight: true, comment: 'Gateway API canary route' },
                            { name: 'hpa.yaml', kind: 'file' },
                            { name: 'pdb.yaml', kind: 'file' },
                            { name: 'NOTES.txt', kind: 'file', comment: 'Post-install verification commands' },
                        ],
                    },
                ],
            },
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
              - path:
                    type: PathPrefix
                    value: /v2/orders
                headers:
                    - name: X-Canary
                      value: "true"
          backendRefs:
              - name: orders-api-canary
                port: 8080
        - matches:
              - path:
                    type: PathPrefix
                    value: /v2/orders
          backendRefs:
              - name: orders-api-stable
                port: 8080
                weight: 90
              - name: orders-api-canary
                port: 8080
                weight: 10`,
        },
        {
            id: 'k8s-hpa-pdb',
            title: 'Multi-Layer Autoscaling & Disruption Protection: HPA v2, KEDA, Karpenter & PDB',
            level: 'advanced',
            language: 'yaml',
            filename: 'k8s/autoscaling-resilience.yaml',
            description:
                'Combines tuned HPA v2 stabilization windows, event-driven KEDA queue scaling for workers, a Karpenter NodePool for just-in-time right-sized compute, and a deadlock-safe PodDisruptionBudget.',
            code: `apiVersion: autoscaling/v2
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
apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata:
    name: orders-worker-scaler
    namespace: commerce
spec:
    scaleTargetRef:
        name: orders-worker
    minReplicaCount: 0
    maxReplicaCount: 30
    cooldownPeriod: 180
    triggers:
        - type: kafka
          metadata:
              bootstrapServers: kafka.messaging.svc.cluster.local:9092
              consumerGroup: orders-fulfillment
              topic: orders.created
              lagThreshold: "50"
---
apiVersion: karpenter.sh/v1
kind: NodePool
metadata:
    name: general-compute
spec:
    template:
        spec:
            requirements:
                - key: kubernetes.io/arch
                  operator: In
                  values: ["arm64", "amd64"]
                - key: karpenter.sh/capacity-type
                  operator: In
                  values: ["spot", "on-demand"]
                - key: karpenter.k8s.aws/instance-category
                  operator: In
                  values: ["c", "m"]
            nodeClassRef:
                group: karpenter.k8s.aws
                kind: EC2NodeClass
                name: default
    disruption:
        consolidationPolicy: WhenEmptyOrUnderutilized
        consolidateAfter: 2m
        budgets:
            - nodes: "10%"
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
        },
        {
            id: 'k8s-network-policies',
            title: 'Zero-Trust Namespace Baseline: Restricted PSA, Least-Privilege RBAC & NetworkPolicies',
            level: 'advanced',
            language: 'yaml',
            filename: 'k8s/zero-trust-namespace.yaml',
            description:
                'Enforces Pod Security Admission Restricted mode on the namespace, grants minimal read-only RBAC to a CI verifier ServiceAccount, and applies default-deny networking with explicit CoreDNS, Gateway ingress, and PostgreSQL egress rules.',
            code: `apiVersion: v1
kind: Namespace
metadata:
    name: commerce
    labels:
        gateway-access: "commerce"
        pod-security.kubernetes.io/enforce: restricted
        pod-security.kubernetes.io/enforce-version: latest
        pod-security.kubernetes.io/audit: restricted
        pod-security.kubernetes.io/warn: restricted
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
    name: rollout-verifier
    namespace: commerce
rules:
    - apiGroups: ["apps"]
      resources: ["deployments", "replicasets"]
      verbs: ["get", "list", "watch"]
    - apiGroups: [""]
      resources: ["pods", "events"]
      verbs: ["get", "list", "watch"]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
    name: default-deny-all
    namespace: commerce
spec:
    podSelector: {}
    policyTypes:
        - Ingress
        - Egress
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
    name: allow-dns-egress
    namespace: commerce
spec:
    podSelector: {}
    policyTypes:
        - Egress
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
                port: 53
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
    name: orders-api-allow-traffic
    namespace: commerce
spec:
    podSelector:
        matchLabels:
            app.kubernetes.io/name: orders-api
    policyTypes:
        - Ingress
        - Egress
    ingress:
        - from:
              - namespaceSelector:
                    matchLabels:
                        kubernetes.io/metadata.name: gateway-system
          ports:
              - protocol: TCP
                port: 8080
    egress:
        - to:
              - namespaceSelector:
                    matchLabels:
                        kubernetes.io/metadata.name: database
                podSelector:
                    matchLabels:
                        app.kubernetes.io/name: postgres
          ports:
              - protocol: TCP
                port: 5432`,
        },
    ],
    labs: [
        {
            title: 'Multi-Node kind Cluster, Probes, ConfigMaps & Zero-Downtime Rollback',
            level: 'beginner',
            duration: '60 min',
            objective:
                'Stand up a local 3-node Kubernetes cluster with kind, deploy a hardened stateless service with ConfigMap injection and health probes, verify CoreDNS discovery, and prove a broken rollout is halted by readiness checks and rolled back cleanly.',
            steps: [
                'Create a kind cluster config with 1 control-plane node and 2 worker nodes, then run kind create cluster --name devops-lab --config kind-config.yaml.',
                'Create namespace app-demo, define an immutable ConfigMap containing a custom nginx server block, and deploy a 3-replica Deployment running nginxinc/nginx-unprivileged:1.27-alpine with CPU/memory requests, non-root securityContext, and HTTP readiness/liveness probes on port 8080.',
                'Expose the Deployment with a ClusterIP Service named web-svc on port 80 targeting port 8080, and verify CoreDNS resolution from an ephemeral curl pod hitting http://web-svc.app-demo.svc.cluster.local.',
                'Trigger a rolling update to a nonexistent tag (kubectl -n app-demo set image deploy/web web=nginxinc/nginx-unprivileged:broken-tag) and watch kubectl -n app-demo rollout status deploy/web while confirming existing healthy replicas remain Available.',
                'Inspect the stalled ReplicaSet and failing Pod events, then run kubectl -n app-demo rollout undo deploy/web to restore a healthy revision.',
            ],
            verification:
                'Run kubectl -n app-demo get deploy,rs,pods,endpointslices && kubectl -n app-demo rollout history deploy/web — confirm 3/3 pods are Ready, EndpointSlices list 3 ready addresses, and revision history records the rollback.',
        },
        {
            title: 'Packaging & Canary Traffic Splitting with Kustomize, Helm & Gateway API',
            level: 'intermediate',
            duration: '75 min',
            objective:
                'Structure a multi-environment Kustomize repository, install Envoy Gateway via Helm, and shift production traffic cleanly between stable and canary Deployments using a Gateway API HTTPRoute.',
            steps: [
                'Install Envoy Gateway into gateway-system using Helm (helm upgrade --install eg oci://docker.io/envoyproxy/gateway-helm -n gateway-system --create-namespace --wait).',
                'Create a Kustomize base/ defining a Deployment and ClusterIP Service, plus overlays/staging and overlays/prod using configMapGenerator to inject distinct version banners.',
                'Preview rendered manifests with kubectl kustomize overlays/prod and kubectl diff -k overlays/prod before applying both stable and canary variants to namespace commerce.',
                'Create a GatewayClass and Gateway in gateway-system allowing routes from namespaces labeled gateway-access=commerce, then apply an HTTPRoute splitting traffic 80/20 between stable and canary plus a header override rule (X-Canary: true).',
                'Send 50 requests through the Gateway endpoint with curl to observe ~80/20 weighted distribution and verify that passing -H "X-Canary: true" routes 100% to the canary backend.',
            ],
            verification:
                'Run kubectl get gateway -n gateway-system && kubectl get httproute -n commerce -o yaml — confirm Accepted=True and Programmed=True status conditions and observed weighted/header responses from curl.',
        },
        {
            title: 'StatefulSets, Dynamic CSI Storage, HPA Autoscaling & Controlled Node Drain',
            level: 'intermediate',
            duration: '90 min',
            objective:
                'Verify persistent data survival across StatefulSet Pod rescheduling, autoscale an HTTP service under load with HPA v2, and drain a worker node without violating PodDisruptionBudget availability.',
            steps: [
                'Deploy metrics-server into your multi-node cluster and verify kubectl top nodes and kubectl top pods return live metrics.',
                'Deploy a 2-replica StatefulSet backed by a headless Service and a WaitForFirstConsumer StorageClass; write test data inside pod-0, delete pod-0, and verify the recreated pod-0 reattaches the exact same PVC with data intact.',
                'Deploy a 3-replica stateless HTTP workload with topologySpreadConstraints across worker nodes, an autoscaling/v2 HPA targeting 50% CPU utilization (min 3, max 8), and a PodDisruptionBudget with minAvailable: 2.',
                'Generate sustained HTTP load with hey or vegeta until HPA scales replicas above minReplicas and watch replica convergence in real time.',
                'Run kubectl drain <worker-node> --ignore-daemonsets --delete-emptydir-data while polling the Service endpoint continuously, confirming zero failed requests and at least 2 replicas Ready throughout.',
            ],
            verification:
                'Run kubectl get sts,pvc,hpa,pdb,pods -o wide and kubectl get nodes — confirm pod-0 retained its written data, HPA scaled up and stabilized down, and the drained node shows SchedulingDisabled while the service maintained >=2 Ready pods.',
        },
        {
            title: 'Zero-Trust Hardening, etcd Snapshot/Restore & Zero-Downtime Upgrade Simulation',
            level: 'advanced',
            duration: '120 min',
            objective:
                'Enforce Restricted Pod Security Admission and default-deny NetworkPolicies, audit RBAC via impersonation, back up and verify an etcd snapshot, and run a deprecated-API upgrade readiness audit.',
            steps: [
                'Provision a cluster with a policy-enforcing CNI (Cilium or Calico) and label namespace prod-hardened with pod-security.kubernetes.io/enforce=restricted; confirm that attempting to deploy a privileged or root container is rejected at admission.',
                'Apply default-deny ingress/egress NetworkPolicies in prod-hardened, verify DNS fails before adding the explicit kube-system CoreDNS allow rule, and confirm an unauthorized pod in another namespace times out when curling the workload.',
                'Create a dedicated ServiceAccount and namespace-scoped Role granting read-only access to Deployments and Pods, and verify with kubectl auth can-i --as=... that secret reads and pod deletions return "no".',
                'Execute an etcd snapshot using etcdctl snapshot save /tmp/etcd-backup.db on the control-plane node, validate its integrity with etcdctl snapshot status --write-out=table, and practice restoring to an isolated data directory.',
                'Run pluto detect-files and pluto detect-helm against your manifests, cordon and drain worker nodes sequentially honoring PDBs, and attach an ephemeral nicolaka/netshoot container via kubectl debug to verify live pod networking without shelling into app containers.',
            ],
            verification:
                'Confirm PSA rejects non-compliant pods, unauthorized cross-namespace curls time out while authorized calls succeed, kubectl auth can-i confirms least privilege, etcdctl snapshot status reports a valid revision and key count, and pluto reports zero removed API versions.',
        },
    ],
    troubleshooting: [
        {
            id: 'k8s-crashloop-oom-vs-probe',
            title: 'CrashLoopBackOff: OOMKilled (Exit 137) vs. Liveness Probe Killing Slow-Starting Pods',
            level: 'beginner',
            symptom:
                'Pods repeatedly restart with status CrashLoopBackOff shortly after deployment or traffic spikes; application logs stop abruptly without a stack trace.',
            rootCause:
                'Either the Linux kernel OOMKiller terminated the container with SIGKILL (Exit Code 137) after exceeding its cgroup memory limit, or a misconfigured livenessProbe fired before the application finished warming up (or queried an unavailable external database), causing kubelet to kill a healthy-but-slow container.',
            diagnosticSteps: [
                'Run kubectl -n <ns> describe pod <pod> and inspect Last State -> Terminated -> Reason and Exit Code (OOMKilled / 137 vs. Error / 143 from SIGTERM).',
                'Check the Events section at the bottom of describe output for "Liveness probe failed" followed by "Killing container".',
                'Pull logs from the crashed instance with kubectl -n <ns> logs <pod> --previous to check for heap exhaustion, fatal startup errors, or slow initialization.',
                'Compare live usage against limits using kubectl -n <ns> top pod <pod> --containers and verify language runtime heap caps (e.g., JVM -XX:MaxRAMPercentage or Node --max-old-space-size).',
            ],
            resolution:
                'For OOMKilled containers, fix memory leaks or right-size memory requests and limits (setting requests == limits for predictable QoS) and cap runtime heaps to ~75% of the container limit. For slow startups, add a startupProbe with adequate failureThreshold * periodSeconds and remove external dependency checks from livenessProbe so only internal process deadlocks trigger restarts.',
        },
        {
            id: 'k8s-pending-unschedulable',
            title: 'Pods Stuck in Pending: Unschedulable Resources, Taints, Affinity & Unbound PVCs',
            level: 'intermediate',
            symptom:
                'New or scaled-up Pods remain indefinitely in Pending state with no container image pull starting.',
            rootCause:
                'kube-scheduler cannot find any node matching all scheduling predicates—commonly due to oversized CPU/memory requests exceeding allocatable node capacity, untolerated node taints, overly strict podAntiAffinity/topologySpreadConstraints, or a PersistentVolumeClaim stuck in Pending due to a missing StorageClass or availability-zone mismatch.',
            diagnosticSteps: [
                'Run kubectl -n <ns> describe pod <pod> and read the FailedScheduling event summary (e.g., "0/6 nodes are available: 4 Insufficient cpu, 2 node(s) had untolerated taint").',
                'Inspect node allocatable capacity and taints with kubectl describe nodes | grep -E "Name:|Taints:|Allocated resources" -A 5.',
                'If events mention unbound persistent volumes, run kubectl -n <ns> get pvc and kubectl -n <ns> describe pvc <pvc> to inspect CSI provisioner errors or zonal binding conflicts.',
                'Check namespace ResourceQuotas with kubectl -n <ns> describe resourcequota if ReplicaSet events report Forbidden quota exceeded rather than scheduler events.',
            ],
            resolution:
                'Right-size inflated resource requests, add matching tolerations or relax DoNotSchedule topology constraints to ScheduleAnyway where appropriate, configure StorageClasses with volumeBindingMode: WaitForFirstConsumer for zonal disks, or inspect Karpenter/Cluster Autoscaler logs if node provisioning is blocked by quotas or instance availability.',
        },
        {
            id: 'k8s-service-dns-netpol',
            title: 'Service Connection Refused, NetworkPolicy Drops & 5-Second CoreDNS Timeouts',
            level: 'intermediate',
            symptom:
                'Inter-service calls fail immediately with "Connection refused", hang silently until timeout, or experience intermittent 5-second DNS latency spikes.',
            rootCause:
                'Connection refused usually stems from an empty EndpointSlice (Service selector mismatch, failing readinessProbe, or wrong targetPort vs. containerPort). Silent timeouts typically mean a default-deny NetworkPolicy is dropping ingress/egress traffic (often missing UDP/TCP port 53 to CoreDNS). Intermittent 5-second DNS stalls arise from ndots:5 search-domain query amplification or Linux conntrack UDP source-port races.',
            diagnosticSteps: [
                'Verify backing endpoints with kubectl -n <ns> get endpointslices -l kubernetes.io/service-name=<svc> and confirm ready Pod IPs and targetPort match the listening port inside the container.',
                'Attach a diagnostic container via kubectl -n <ns> debug -it <client-pod> --image=nicolaka/netshoot --target=<container> and test direct Pod IP connectivity (nc -zv <pod-ip> <port>) vs. Service IP vs. DNS (dig <svc>.<ns>.svc.cluster.local).',
                'List active NetworkPolicies in both source and destination namespaces (kubectl get netpol -A) and inspect CNI drop telemetry (e.g., hubble observe --verdict DROPPED in Cilium).',
                'Check CoreDNS health and logs (kubectl -n kube-system logs -l k8s-app=kube-dns) and inspect /etc/resolv.conf ndots settings when external API traffic spikes.',
            ],
            resolution:
                'Align Service selector labels and targetPort with the Pod spec and fix failing readiness probes so EndpointSlices populate. Add explicit allow-dns-egress (UDP/TCP 53 to CoreDNS) and peer service NetworkPolicy rules. For DNS stalls, deploy NodeLocal DNSCache, tune dnsConfig ndots:2 or use trailing-dot FQDNs for external hosts, and scale CoreDNS across zones.',
        },
        {
            id: 'k8s-drain-deadlock-pdb-cfs',
            title: 'Node Drain Deadlocked by PDB & Tail-Latency Spikes from CFS CPU Throttling',
            level: 'advanced',
            symptom:
                'Worker node upgrades or Karpenter consolidations stall indefinitely during kubectl drain with "Cannot evict pod as it would violate the pod\'s disruption budget", while latency-sensitive APIs suffer periodic 100ms–500ms p99 spikes despite low average node CPU.',
            rootCause:
                'A PodDisruptionBudget was misconfigured with minAvailable equal to (or greater than) the Deployment replica count—or unhealthy CrashLooping pods consumed the allowed disruption budget without unhealthyPodEvictionPolicy: IfHealthyBudget. Separately, low hard CPU limits trigger Linux CFS quota enforcement every 100ms period, pausing multi-threaded runtimes mid-request even when node cores sit idle.',
            diagnosticSteps: [
                'Inspect blocked budgets with kubectl get pdb -A and identify any PDB showing ALLOWED DISRUPTIONS = 0 alongside its matching Deployment replica count.',
                'Check whether evicted pods are stuck in CrashLoopBackOff or Pending due to missing unhealthyPodEvictionPolicy: IfHealthyBudget.',
                'Query container CPU throttling ratio from cAdvisor/Prometheus (rate(container_cpu_cfs_throttled_periods_total[5m]) / rate(container_cpu_cfs_periods_total[5m])) or inspect /sys/fs/cgroup/cpu.stat inside the Pod.',
                'Compare container CPU requests vs. limits and node CPU utilization using kubectl top nodes and kubectl describe node <node>.',
            ],
            resolution:
                'Ensure every PDB leaves at least 1 disruption allowed under normal replica counts (e.g., replicas >= 3 with minAvailable: 2, or maxUnavailable: 1) and set unhealthyPodEvictionPolicy: IfHealthyBudget so broken pods never block node maintenance. For CFS throttling latency spikes, keep accurate CPU requests for scheduling and HPA, remove overly tight CPU limits (or raise them substantially), and scale horizontally with HPA.',
        },
        {
            id: 'k8s-etcd-quorum-upgrade-skew',
            title: 'Control Plane Degradation: etcd Quorum Loss, Admission Webhook Deadlock & Upgrade API Breakage',
            level: 'advanced',
            symptom:
                'kubectl commands time out or return 500/503 errors, new pods cannot be scheduled or created, or Helm/GitOps syncs fail immediately after a minor Kubernetes upgrade.',
            rootCause:
                'An etcd member lost Raft quorum (or hit its default 2GB/8GB storage quota and switched to NOSPACE alarm), a failing mutating/validating admission webhook with failurePolicy: Fail blocked kube-system pod creation (creating a bootstrap deadlock), or a cluster minor upgrade removed deprecated API versions still referenced in live Helm releases or manifests.',
            diagnosticSteps: [
                'Verify etcd cluster health, leader election, and active alarms with etcdctl endpoint status --write-out=table and etcdctl alarm list.',
                'Check kube-apiserver logs for admission webhook timeouts ("failed calling webhook ... context deadline exceeded") and inspect ValidatingWebhookConfiguration/MutatingWebhookConfiguration failurePolicy and namespaceSelector.',
                'Run pluto detect-helm and pluto detect-all-in-cluster (or inspect apiserver_requested_deprecated_apis Prometheus metric) to identify removed APIs blocking rollouts.',
                'Confirm control plane vs. kubelet version alignment against the Kubernetes version skew policy using kubectl get nodes -o wide and kubectl version.',
            ],
            resolution:
                'For etcd NOSPACE, compact old revisions, defragment members sequentially, and disarm the alarm (or restore a verified etcd snapshot if quorum is permanently lost). Exclude kube-system from third-party admission webhooks via namespaceSelector and use failurePolicy: Ignore on non-security webhooks. Upgrade Helm charts and manifests off deprecated APIs before upgrading the control plane, then roll worker node groups cleanly via surge/blue-green replacement.',
        },
    ],
    interviewQuestions: [
        {
            id: 'k8s-iq-apply-lifecycle',
            level: 'beginner',
            question:
                'Walk through what happens inside Kubernetes from the moment you run kubectl apply -f deployment.yaml until traffic reaches the new Pod.',
            answer:
                'kubectl sends the manifest over HTTPS to kube-apiserver, which authenticates the caller, checks RBAC authorization, runs mutating and validating admission controllers (including Pod Security Admission), and persists the Deployment in etcd. The Deployment controller observes the watch event and creates or updates a ReplicaSet; the ReplicaSet controller creates Pod objects in Pending state. kube-scheduler filters and scores eligible nodes based on resource requests, taints, affinity, and topology spread constraints, then binds each Pod to a node. That node\'s kubelet pulls the image via the CRI runtime (containerd/CRI-O), configures networking via the CNI plugin, mounts ConfigMaps/Secrets/volumes, and starts the container. Once the readinessProbe passes, the EndpointSlice controller adds the Pod IP so kube-proxy/eBPF and the Gateway controller begin routing traffic to it.',
            followUp:
                'What happens to already-running Pods on healthy worker nodes if etcd temporarily loses quorum?',
        },
        {
            id: 'k8s-iq-probes',
            level: 'beginner',
            question:
                'What is the difference between startupProbe, readinessProbe, and livenessProbe—and why is checking an external database inside a livenessProbe dangerous?',
            answer:
                'A startupProbe runs first and suspends readiness and liveness checks until a slow-initializing application finishes booting. A readinessProbe controls whether the Pod IP is included in Service EndpointSlices to receive traffic; failing it cleanly drains traffic without restarting the container. A livenessProbe detects deadlocked processes and instructs kubelet to kill and restart the container. Checking an external database inside livenessProbe turns a brief DB hiccup into a cascading outage: every replica fails liveness simultaneously, enters CrashLoopBackOff, and floods the recovering database with a thundering herd of cold starts and connection-pool storms.',
            followUp:
                'How does a lifecycle preStop hook work together with readinessProbe during a rolling update to achieve zero dropped HTTP requests?',
        },
        {
            id: 'k8s-iq-gateway-api',
            level: 'intermediate',
            question:
                'Why has Kubernetes moved from Ingress to the Gateway API, and how does Gateway API improve collaboration between platform and application teams?',
            answer:
                'Legacy Ingress bundled load balancer configuration, TLS termination, and L7 routing into one minimal resource, forcing teams to rely on brittle, controller-specific annotations (especially painful following the retirement of community ingress-nginx). Gateway API separates concerns cleanly across role-oriented resources: infrastructure providers define GatewayClass, platform/network teams manage shared Gateway listeners, TLS certificates, and cross-namespace policy, and application teams self-serve HTTPRoute or GRPCRoute objects with native header matching, URL rewrites, traffic mirroring, and weighted canary splits—without needing cluster-wide privileges or rewriting annotations when switching between Envoy Gateway, Cilium, or cloud controllers.',
            followUp:
                'How does Gateway API prevent an application team in namespace A from referencing a TLS Secret or backend Service in namespace B without authorization?',
        },
        {
            id: 'k8s-iq-qos-cpu-limits',
            level: 'intermediate',
            question:
                'How do resource requests, limits, and QoS classes work—and why do many production teams set memory requests equal to limits while omitting CPU limits?',
            answer:
                'Requests reserve capacity for kube-scheduler placement and guarantee baseline cgroup CPU weight, whereas limits cap maximum usage. Pods receive Guaranteed QoS when every container sets CPU and memory requests equal to limits, Burstable when requests < limits (or partially set), and BestEffort when none are set (evicted first under node memory pressure). Memory is incompressible: exceeding a memory limit triggers an immediate OOMKill (Exit 137), so setting memory requests == limits prevents node overcommit and unpredictable evictions. CPU is compressible: enforcing hard CPU limits activates Linux CFS quota throttling every 100ms, causing severe p99 tail-latency spikes even when the node has idle CPU cores—so many teams set accurate CPU requests (and use LimitRanges/HPA) without tight CPU limits unless strict multi-tenant noisy-neighbor capping is required.',
            followUp:
                'What QoS trade-off do you accept when omitting CPU limits, and how does kubelet eviction behavior change?',
        },
        {
            id: 'k8s-iq-autoscaling-pdb-spread',
            level: 'advanced',
            question:
                'How do HPA, VPA, KEDA, Karpenter, topologySpreadConstraints, and PodDisruptionBudgets interact during traffic surges, spot interruptions, and AZ outages?',
            answer:
                'HPA scales replicas horizontally based on CPU/memory/custom metrics, while KEDA extends HPA to scale event-driven workloads (even from zero) using queue depth or Kafka lag; VPA right-sizes container requests (and should not target CPU simultaneously with a CPU-driven HPA). When scaled Pods become Pending due to insufficient capacity, Karpenter inspects their exact resource requests, architecture, taints, and topologySpreadConstraints to provision right-sized On-Demand or Spot nodes within seconds. topologySpreadConstraints ensure replicas stay balanced across AZs so losing a zone leaves healthy capacity intact. During node consolidation, upgrades, or Spot interruptions, PodDisruptionBudgets throttle voluntary evictions so minimum healthy replicas stay online while preStop hooks drain in-flight connections cleanly.',
            followUp:
                'Why can a poorly configured PodDisruptionBudget deadlock Karpenter consolidation or managed cluster upgrades, and how does unhealthyPodEvictionPolicy help?',
        },
        {
            id: 'k8s-iq-operators-etcd-upgrades',
            level: 'advanced',
            question:
                'How do CRDs and Operators extend Kubernetes, and what is your end-to-end runbook for a zero-downtime Kubernetes minor-version upgrade with etcd disaster recovery?',
            answer:
                'Custom Resource Definitions (CRDs) register new declarative API schemas in kube-apiserver, while an Operator runs a domain-specific reconciliation loop (watching those custom resources, managing child Deployments/StatefulSets/Secrets, updating status subresources, and using finalizers for safe cleanup) to encode operational runbooks like PostgreSQL failover or TLS rotation in code. For a zero-downtime cluster upgrade: first audit and remediate removed APIs (pluto/kubent) and verify addon/CSI/CNI/Operator version compatibility; take and validate a fresh etcd snapshot (etcdctl snapshot save + status); upgrade the control plane one minor version at a time (never skipping minors) honoring the Kubernetes version skew policy; then upgrade worker nodes via surge or blue-green node groups (or sequential cordon/drain respecting PDBs) while monitoring error budgets, CoreDNS latency, and API server 5xx rates.',
            followUp:
                'What can go wrong if a third-party Operator registers a ValidatingWebhookConfiguration with failurePolicy: Fail and no namespace exclusion for kube-system?',
        },
    ],
    resources: [
        {
            title: 'Kubernetes Official Documentation',
            url: 'https://kubernetes.io/docs/home/',
            type: 'docs',
            description:
                'Canonical reference for Kubernetes architecture, workload APIs, scheduling, Pod Security Standards, and cluster administration.',
        },
        {
            title: 'Kubernetes the Hard Way (Kelsey Hightower)',
            url: 'https://github.com/kelseyhightower/kubernetes-the-hard-way',
            type: 'lab',
            description:
                'Hands-on guide to bootstrapping a Kubernetes cluster manually—PKI certificates, etcd, kube-apiserver, scheduler, and kubelet—for deep internals mastery.',
        },
        {
            title: 'Helm Official Documentation',
            url: 'https://helm.sh/docs/',
            type: 'docs',
            description:
                'Complete guide to chart authoring, values schema validation, OCI registries, hooks, and release lifecycle management.',
        },
        {
            title: 'Kustomize Official Documentation',
            url: 'https://kubectl.docs.kubernetes.io/references/kustomize/',
            type: 'docs',
            description:
                'Official SIG-CLI reference for template-free Kubernetes configuration management with bases, overlays, patches, and ConfigMap/Secret generators.',
        },
        {
            title: 'Kubernetes Gateway API Documentation',
            url: 'https://gateway-api.sigs.k8s.io/',
            type: 'spec',
            description:
                'Official SIG-Network specification and guides for GatewayClass, Gateway, HTTPRoute, GRPCRoute, ReferenceGrant, and migrating from Ingress.',
        },
        {
            title: 'Karpenter Official Documentation',
            url: 'https://karpenter.sh/docs/',
            type: 'docs',
            description:
                'Reference for just-in-time Kubernetes node provisioning, NodePools, Spot/On-Demand diversification, and cost-saving consolidation policies.',
        },
        {
            title: 'KEDA Official Documentation',
            url: 'https://keda.sh/docs/',
            type: 'docs',
            description:
                'Guide to event-driven Kubernetes autoscaling (ScaledObjects, ScaledJobs, scale-to-zero) across Kafka, SQS, RabbitMQ, and Prometheus scalers.',
        },
        {
            title: 'LearnK8s Production Best Practices',
            url: 'https://learnk8s.io/production-best-practices',
            type: 'article',
            description:
                'Comprehensive engineering checklist covering container hardening, probes, resource governance, multi-AZ resilience, and cluster operations.',
        },
        {
            title: 'Killercoda Interactive Kubernetes Labs',
            url: 'https://killercoda.com/playgrounds/scenario/kubernetes',
            type: 'lab',
            description:
                'Browser-based live Kubernetes playgrounds and troubleshooting scenarios for practicing kubectl, RBAC, NetworkPolicies, etcd backups, and cluster upgrades.',
        },
    ],
};
