export interface MatrixRow {
    domain: string;
    beginner: string;
    intermediate: string;
}

export const JUNIOR_VS_MIDDLE_MATRIX: MatrixRow[] = [
    {
        domain: 'Ownership',
        beginner: 'Executes scoped tickets and runbooks under guidance.',
        intermediate: 'Owns environments, delivery pipelines, and team operational health autonomously.',
    },
    {
        domain: 'Linux & Networking',
        beginner: 'Permissions, systemd, basic logs, DNS records, SSH, Nginx basics.',
        intermediate: 'Kernel tuning, cgroups/namespaces, perf/strace/tcpdump debugging, L4/L7 load balancing.',
    },
    {
        domain: 'Containers & K8s',
        beginner: 'Writes Dockerfiles, runs Compose stacks, inspects Pods & logs via kubectl.',
        intermediate: 'Multi-stage distroless builds, Helm/Kustomize, Gateway API, HPA, PDB, NetworkPolicies.',
    },
    {
        domain: 'CI/CD & GitOps',
        beginner: 'Maintains existing YAML workflows and triggers releases.',
        intermediate: 'Designs reusable OIDC pipelines, Canary/Blue-Green delivery, and ArgoCD GitOps.',
    },
    {
        domain: 'Cloud & IaC',
        beginner: 'Applies existing Terraform modules; navigates VPC, IAM, EC2, S3.',
        intermediate: 'Authors modular IaC, manages remote state & drift, architects multi-AZ VPCs & FinOps.',
    },
    {
        domain: 'Observability & Sec',
        beginner: 'Reads Grafana dashboards, triages alerts, avoids hardcoding secrets.',
        intermediate: 'Defines SLIs/SLOs, writes PromQL burn-rate alerts, OpenTelemetry tracing, Vault & policy-as-code.',
    },
];

export const CAPSTONE_BLUEPRINT = {
    title: 'Mid-Level Readiness Capstone Project',
    summary:
        'Tie all 9 topics together into one reproducible, production-grade portfolio repository you can demo in Middle DevOps interviews.',
    steps: [
        'Containerize a 2-tier app (API + frontend + Postgres) using multi-stage non-root Dockerfiles with BuildKit cache mounts and Trivy scanning.',
        'Provision a cloud VPC (public/private subnets, NAT/endpoints, IAM OIDC role, managed DB, and Kubernetes cluster) using modular Terraform with remote state locking.',
        'Build a GitHub Actions CI pipeline using keyless OIDC auth that runs tests, builds multi-arch images, generates an SBOM, and updates a GitOps manifest repo.',
        'Deploy to Kubernetes with Helm/Kustomize reconciled by ArgoCD, enforcing readiness/liveness probes, HPA, PodDisruptionBudget, and default-deny NetworkPolicies.',
        'Wire Prometheus + Grafana + Loki + OpenTelemetry with one RED-method dashboard and a multi-window SLO error-budget alert.',
        'Write a concise architecture diagram, runbook, and simulated incident postmortem in README.md.',
    ],
};
