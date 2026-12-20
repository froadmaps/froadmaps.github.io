import type { RoadmapCapstone, RoadmapMatrixRow } from '../../types/roadmap';

export const COMPLEXITY_PROGRESSION_MATRIX: RoadmapMatrixRow[] = [
    {
        domain: 'Workflow & Scope',
        beginner:
            'Navigate the terminal, configure local environments, run single-service setups, and follow documented runbooks reliably.',
        intermediate:
            'Automate multi-service pipelines, own repeatable staging and production environments, and author reusable templates and runbooks.',
        advanced:
            'Architect multi-region, self-service internal developer platforms, lead incident response, and balance reliability, security, and unit cost at scale.',
    },
    {
        domain: 'Linux, Git & Networking',
        beginner:
            'File permissions, systemd units, basic shell scripts, Git branching, DNS records, SSH, and HTTP/TLS fundamentals.',
        intermediate:
            'Defensive Bash/Python automation, Nginx/HAProxy reverse proxies, TLS lifecycle, systemd hardening, and ss/dig/curl diagnostics.',
        advanced:
            'Linux kernel tuning (sysctl), cgroups v2, namespaces, eBPF/perf/strace/tcpdump root-cause debugging, and L4/L7 traffic engineering.',
    },
    {
        domain: 'Containers & Stateful Data',
        beginner:
            'Write clean Dockerfiles, run Docker Compose stacks, connect to PostgreSQL/Redis, and run logical backups.',
        intermediate:
            'Multi-stage Distroless builds, BuildKit cache/secret mounts, connection pooling (PgBouncer), replication, zero-downtime migrations, and Kafka/RabbitMQ basics.',
        advanced:
            'Multi-arch OCI images, containerd/runc/OverlayFS internals, rootless Podman, automated HA failover (Patroni), WAL PITR, and quorum/storage recovery.',
    },
    {
        domain: 'CI/CD & GitOps',
        beginner:
            'Build basic lint/test/build YAML workflows, publish versioned artifacts, and trigger repeatable deployments.',
        intermediate:
            'Layer and dependency caching, keyless OIDC federation, reusable workflow templates, and pull-based ArgoCD or Flux reconciliation.',
        advanced:
            'Progressive delivery (Canary & Blue-Green with Argo Rollouts), multi-cluster ApplicationSets, hermetic builds, SLSA provenance, and DORA metrics.',
    },
    {
        domain: 'Cloud, IaC & Kubernetes',
        beginner:
            'Navigate VPCs, subnets, IAM roles, apply existing Terraform modules, and inspect Kubernetes Pods, Deployments, and Services.',
        intermediate:
            'Multi-AZ VPCs, FinOps right-sizing, versioned Terraform/OpenTofu modules with remote locking, Ansible roles, Helm/Kustomize, and Gateway API.',
        advanced:
            'Multi-account landing zones, zero-downtime Terraform state refactors, policy-as-code gates, Karpenter/KEDA autoscaling, CRDs/Operators, and etcd DR.',
    },
    {
        domain: 'Security, Observability & Platform',
        beginner:
            'Block secret commits with pre-commit/Gitleaks, read Grafana dashboards, query basic PromQL, and triage noisy alerts.',
        intermediate:
            'Vault + External Secrets Operator, SOPS, Trivy/Semgrep gates, OpenTelemetry instrumentation, structured logging, and SLO burn-rate alerts.',
        advanced:
            'Keyless Cosign signing, OPA/Kyverno admission control, Falco eBPF detection, SPIFFE/SPIRE, service mesh mTLS, chaos GameDays, and active-active DR.',
    },
];

export const CAPSTONE_BLUEPRINT: RoadmapCapstone = {
    title: 'End-to-End Production Platform Capstone',
    summary:
        'Unify all 13 chapters into one reproducible, hardened, observable cloud-native platform that progresses from local container development to automated multi-AZ delivery and chaos-tested recovery.',
    steps: [
        'Build a multi-service application (API, worker, frontend, PostgreSQL, Redis, and message queue) with a reproducible dev environment, strict .dockerignore, multi-stage Distroless non-root Dockerfiles, and a local Docker Compose v2 stack with healthchecks.',
        'Provision a multi-AZ cloud VPC (public/private subnets, VPC endpoints, least-privilege IAM OIDC roles, managed PostgreSQL with PITR backups, object storage, and Kubernetes cluster) using modular Terraform/OpenTofu with native remote state locking and automated policy checks.',
        'Create a CI pipeline using keyless OIDC authentication that runs linting, unit/integration tests, secret scanning (Gitleaks), SAST/IaC checks, multi-arch Buildx builds, Syft SBOM generation, Trivy vulnerability gating, and keyless Cosign signing.',
        'Manage all Kubernetes environments declaratively through a GitOps repository reconciled by ArgoCD or Flux using Helm/Kustomize overlays, Gateway API routing, cert-manager TLS, HPA/KEDA autoscaling, PodDisruptionBudgets, and default-deny NetworkPolicies.',
        'Eliminate static secrets with HashiCorp Vault or cloud Secrets Manager + External Secrets Operator, enforce Restricted Pod Security Standards and Kyverno/OPA admission policies, and enable runtime eBPF anomaly detection with Falco.',
        'Instrument every service with OpenTelemetry (metrics, structured JSON logs, distributed traces) routed through an OTel Collector into Prometheus/Mimir, Loki, Tempo, and Grafana with RED/USE dashboards and multi-window SLO error-budget burn alerts.',
        'Validate resilience end to end by executing an automated Canary rollout with metric-driven rollback, running a database backup-and-restore PITR drill, injecting a pod/AZ failure GameDay, and documenting the architecture, runbooks, and blameless postmortem.',
    ],
};
