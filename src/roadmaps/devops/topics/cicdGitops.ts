import type { RoadmapTopic } from '../../../types/roadmap';

export const cicdGitopsTopic: RoadmapTopic = {
    id: 'cicd-gitops',
    order: 5,
    phase: 'Phase 2 · Delivery & Cloud',
    title: 'CI/CD Pipelines & GitOps',
    shortTitle: 'CI/CD & GitOps',
    tagline:
        'Ship immutable artifacts through fast, hardened pipelines and reconcile production declaratively with GitOps and progressive delivery.',
    estimatedWeeks: '3–4 weeks',
    overview:
        'Modern delivery splits responsibilities cleanly: Continuous Integration (CI) validates code, enforces supply-chain security gates, and produces immutable, signed artifacts once; Continuous Delivery and GitOps reconcile declarative environment state continuously from Git without granting cluster credentials to CI runners. Moving from Junior to Middle means evolving beyond basic build-and-push YAML into fast cached workflows, keyless OIDC federation, reusable platform templates, automated Canary/Blue-Green rollouts, and zero-rebuild rollbacks.',
    juniorExpectation:
        'Author clean GitHub Actions or GitLab CI pipelines with linting, unit tests, dependency/Docker caching, matrix builds, concurrency cancellation, pinned action SHAs, and OIDC-based cloud authentication—without hardcoding static secrets or rebuilding images per environment.',
    middleExpectation:
        'Design organization-wide reusable workflows, enforce supply-chain security gates (SAST, Trivy, SBOM, keyless Cosign signing, SLSA provenance), operate pull-based GitOps with ArgoCD or FluxCD across environments, and implement metric-driven Canary and Blue/Green releases with Argo Rollouts.',
    prerequisites: [
        'Git branching, pull requests, semantic versioning, and commit SHA immutability',
        'Docker multi-stage builds, container registries (OCI), and image digests',
        'Kubernetes Deployments, Services, Ingress/Gateway routing, and Kustomize or Helm',
    ],
    coreTools: [
        'GitHub Actions',
        'GitLab CI',
        'Docker Buildx',
        'ArgoCD',
        'FluxCD',
        'Argo Rollouts',
        'Trivy',
        'Cosign (Sigstore)',
    ],
    skills: [
        {
            id: 'cicd-pipeline-fundamentals',
            title: 'CI Pipeline Fundamentals: Lint, Test, Build & Immutable Artifacts',
            level: 'beginner',
            estimatedHours: 8,
            summary:
                'Structure deterministic CI stages that give developers fast feedback on pull requests and produce a single immutable artifact referenced by SHA digest.',
            keyPoints: [
                'Fail fast by ordering cheap static checks (lint, typecheck, format) ahead of heavier integration tests and container builds.',
                'Build once and promote the exact same OCI image digest (repo@sha256:...) from dev to staging to production—never rebuild per environment.',
                'Use concurrency groups with cancel-in-progress on PR branches to save runner minutes and prevent stale status checks from racing.',
                'Separate PR validation workflows (push: false) from default-branch release workflows that publish tagged and digest-pinned artifacts.',
            ],
            commandsOrTools: [
                'GitHub Actions (on, jobs, needs, concurrency)',
                'GitLab CI (stages, rules, artifacts)',
                'act (local workflow runner)',
                'docker buildx build',
            ],
        },
        {
            id: 'cicd-caching-matrix',
            title: 'Dependency Caching, Docker BuildKit Cache & Matrix Builds',
            level: 'beginner',
            estimatedHours: 6,
            summary:
                'Cut pipeline duration from tens of minutes to a couple of minutes through parallel fan-out, lockfile-keyed caches, and remote BuildKit layer caching.',
            keyPoints: [
                'Cache package manager stores (npm, pip, Go module cache, Cargo) keyed on lockfile hashes so cache invalidation is exact and safe.',
                'Enable Docker Buildx cache backends (type=gha or registry cache with mode=max) to cache intermediate multi-stage build layers across ephemeral runners.',
                'Run independent test suites, multi-version runtime checks, or multi-arch builds (linux/amd64, linux/arm64) in parallel using strategy.matrix.',
                'Watch cache eviction limits (e.g., 10 GB per GitHub repo) and scope BuildKit cache keys per branch to avoid cache thrashing.',
            ],
            commandsOrTools: [
                'actions/cache',
                'docker/setup-buildx-action',
                'docker/build-push-action (cache-from / cache-to)',
                'strategy.matrix & fail-fast',
            ],
        },
        {
            id: 'cicd-secrets-oidc',
            title: 'Secrets Hygiene, Least Privilege & OIDC Keyless Cloud Auth',
            level: 'beginner',
            estimatedHours: 7,
            summary:
                'Eliminate long-lived cloud access keys from CI/CD by federating short-lived OIDC tokens and locking down workflow permissions and third-party actions.',
            keyPoints: [
                'Replace static AWS_ACCESS_KEY_ID / GCP JSON keys with OpenID Connect (OIDC) federation so runners mint ephemeral, scoped tokens per job.',
                'Restrict IAM trust policies by repository, branch, or GitHub Environment claim (sub: repo:org/app:environment:prod) to prevent PRs from assuming prod roles.',
                'Set top-level permissions: contents: read (or permissions: {}) and grant id-token: write or packages: write only on the specific job that needs it.',
                'Pin every third-party GitHub Action to a full 40-character commit SHA (with version comment) and automate updates via Dependabot or Renovate.',
            ],
            commandsOrTools: [
                'GitHub OIDC (id-token: write)',
                'aws-actions/configure-aws-credentials',
                'google-github-actions/auth',
                'GitHub Environments & required reviewers',
            ],
        },
        {
            id: 'cicd-reusable-promotion',
            title: 'Reusable Pipelines & Multi-Environment Promotion',
            level: 'intermediate',
            estimatedHours: 8,
            summary:
                'Standardize CI/CD across dozens of microservices using versioned reusable templates and auditable Git-backed promotion across environments.',
            keyPoints: [
                'Extract duplicated build, scan, and release logic into central GitHub reusable workflows (workflow_call) or GitLab CI/CD Components (include:component).',
                'Keep application source repos decoupled from environment config repos (the Two-Repo GitOps pattern) so CI updates image digests via automated PRs rather than running kubectl apply directly.',
                'Promote releases across dev, staging, and prod by updating Kustomize overlays or Helm values files in Git, preserving a full audit trail of who approved what and when.',
                'Enforce branch protection, deployment protection rules, and environment-scoped secrets before production promotion merges.',
            ],
            commandsOrTools: [
                'GitHub workflow_call & composite actions',
                'GitLab CI/CD Components & parent-child pipelines',
                'Kustomize overlays / Helm values promotion',
                'Renovate / ArgoCD Image Updater',
            ],
        },
        {
            id: 'cicd-progressive-delivery',
            title: 'Progressive Delivery: Rolling, Blue/Green & Canary Rollouts',
            level: 'intermediate',
            estimatedHours: 10,
            summary:
                'Reduce release blast radius by decoupling deployment from traffic exposure and automating promotion or rollback based on live SLO telemetry.',
            keyPoints: [
                'Compare trade-offs: Kubernetes RollingUpdate is simple but lacks traffic-split control; Blue/Green avoids mixed versions during schema/API shifts; Canary limits user impact to a small traffic slice.',
                'Use Argo Rollouts with an Ingress controller, Gateway API, or service mesh (Istio, NGINX, Envoy Gateway) to shift weighted traffic (e.g., 5% -> 25% -> 50% -> 100%).',
                'Back every production Canary with Prometheus or Datadog AnalysisTemplates evaluating HTTP 5xx error rate and p99 latency, automatically aborting on breach.',
                'Pair Rollouts with PodDisruptionBudgets, readiness probes, and bounded revisionHistoryLimit to protect availability and etcd health.',
            ],
            commandsOrTools: [
                'Argo Rollouts (Rollout, AnalysisTemplate)',
                'kubectl argo rollouts status / promote / abort',
                'Flagger',
                'Gateway API HTTPRoute / NGINX Ingress traffic splitting',
            ],
        },
        {
            id: 'cicd-gitops-reconciliation',
            title: 'GitOps Pull-Based Reconciliation with ArgoCD & FluxCD',
            level: 'intermediate',
            estimatedHours: 10,
            summary:
                'Implement the four OpenGitOps principles—declarative, versioned & immutable, pulled automatically, and continuously reconciled—across clusters.',
            keyPoints: [
                'Eliminate push-based CD security risks by running an in-cluster controller (ArgoCD or FluxCD) that pulls desired manifests from Git rather than exposing cluster admin tokens to CI.',
                'Configure automated sync policies carefully: selfHeal reverts out-of-band kubectl drift, while prune deletes orphaned resources (guard critical stateful resources with Prune=false annotations).',
                'Scale multi-cluster and multi-tenant fleets using ArgoCD ApplicationSets (Git directory, cluster, or matrix generators) and RBAC-scoped AppProjects.',
                'Understand the GitOps + Progressive Delivery boundary: Git declares the target version and rollout strategy while Argo Rollouts owns live traffic progression and emergency aborts.',
            ],
            commandsOrTools: [
                'ArgoCD (Application, ApplicationSet, AppProject)',
                'argocd app sync / diff / rollback',
                'FluxCD (GitRepository, Kustomization, HelmRelease)',
                'OpenGitOps v1.0 specification',
            ],
        },
        {
            id: 'cicd-supply-chain-gates',
            title: 'CI/CD Supply Chain Security: SAST, Trivy, SBOM, Cosign & SLSA',
            level: 'intermediate',
            estimatedHours: 9,
            summary:
                'Verify code and container integrity end-to-end by blocking critical vulnerabilities in CI, signing image digests keylessly, and enforcing signatures at admission time.',
            keyPoints: [
                'Run fast SAST (Semgrep, CodeQL) and secret scanning (Gitleaks, TruffleHog) on every PR before code merges.',
                'Scan built container images with Trivy (failing builds on unpatched HIGH/CRITICAL CVEs with ignore-unfixed tuned to policy) and generate CycloneDX or SPDX SBOMs from the final image.',
                'Use Sigstore Cosign keyless signing via OIDC (Fulcio short-lived certs + Rekor transparency log) to sign image digests and attach signed SBOM and SLSA provenance attestations.',
                'Close the loop at runtime with a Kubernetes admission controller (Kyverno or OPA Gatekeeper) that rejects unsigned images or images not built by your trusted CI workflow identity.',
            ],
            commandsOrTools: [
                'Trivy (image scan & CycloneDX SBOM)',
                'Sigstore Cosign (keyless sign & attest)',
                'actions/attest-build-provenance (SLSA)',
                'Semgrep / Gitleaks / Kyverno',
            ],
        },
    ],
    examples: [
        {
            id: 'gha-production-ci-oidc',
            title: 'Hardened GitHub Actions CI/CD with OIDC, Pinned SHAs, Buildx Cache & Trivy',
            level: 'beginner',
            language: 'yaml',
            filename: '.github/workflows/ci-build-push.yml',
            description:
                'Production-grade workflow using least-privilege permissions, concurrency cancellation, SHA-pinned actions, BuildKit GHA layer caching, Trivy CVE gating, AWS OIDC federation, and keyless Cosign digest signing.',
            code: `name: Build, Scan & Push Image

on:
    push:
        branches: ["main"]
    pull_request:
        branches: ["main"]

# Cancel outdated PR runs automatically; never cancel main branch releases
concurrency:
    group: \${{ github.workflow }}-\${{ github.ref }}
    cancel-in-progress: \${{ github.event_name == 'pull_request' }}

# Deny-by-default permissions; elevate only per job
permissions:
    contents: read

env:
    AWS_REGION: us-east-1
    ECR_REPOSITORY: orders-api

jobs:
    test:
        name: Lint & Unit Tests
        runs-on: ubuntu-latest
        steps:
            - name: Checkout repository
              uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2

            - name: Setup Node.js with lockfile cache
              uses: actions/setup-node@39370e3970a6d050c480ffad7ff0ed4d3fdee5af # v4.1.0
              with:
                  node-version: "22"
                  cache: "npm"

            - run: npm ci
            - run: npm run lint
            - run: npm test -- --ci

    build-scan-push:
        name: Build, Scan & Sign Container
        needs: test
        runs-on: ubuntu-latest
        permissions:
            contents: read
            id-token: write # Needed for AWS OIDC and Sigstore Cosign keyless signing
            security-events: write
        steps:
            - name: Checkout repository
              uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2

            - name: Set up Docker Buildx
              uses: docker/setup-buildx-action@b5ca514318bd6ebac0fb2aedd5d36ec1b5c232a2 # v3.10.0

            - name: Build local image with BuildKit GHA cache (PR & main)
              uses: docker/build-push-action@ca878d92e5e4d5050fbe4b17130f14a0933f9324 # v6.6.0
              with:
                  context: .
                  load: true
                  tags: \${{ env.ECR_REPOSITORY }}:\${{ github.sha }}
                  cache-from: type=gha
                  cache-to: type=gha,mode=max

            - name: Scan image with Trivy (fail on fixable HIGH/CRITICAL CVEs)
              uses: aquasecurity/trivy-action@915b19bbe73b91a6cf82a1eba12b0eb0451b3898 # 0.28.0
              with:
                  image-ref: \${{ env.ECR_REPOSITORY }}:\${{ github.sha }}
                  format: table
                  exit-code: "1"
                  ignore-unfixed: true
                  severity: CRITICAL,HIGH

            - name: Authenticate to AWS via OIDC (main only)
              if: github.ref == 'refs/heads/main' && github.event_name == 'push'
              uses: aws-actions/configure-aws-credentials@ececac1a45f3b08a01d2dd070d28d111c5fe6722 # v4.1.0
              with:
                  role-to-assume: \${{ vars.AWS_CI_DEPLOY_ROLE_ARN }}
                  aws-region: \${{ env.AWS_REGION }}

            - name: Login to Amazon ECR
              if: github.ref == 'refs/heads/main' && github.event_name == 'push'
              id: ecr
              uses: aws-actions/amazon-ecr-login@062b18b96a7aff071d4dc91bc00c4c1a7945b076 # v2.0.1

            - name: Push immutable image by commit SHA
              if: github.ref == 'refs/heads/main' && github.event_name == 'push'
              id: push
              uses: docker/build-push-action@ca878d92e5e4d5050fbe4b17130f14a0933f9324 # v6.6.0
              with:
                  context: .
                  push: true
                  tags: \${{ steps.ecr.outputs.registry }}/\${{ env.ECR_REPOSITORY }}:\${{ github.sha }}
                  cache-from: type=gha

            - name: Install Cosign and sign image digest keylessly
              if: github.ref == 'refs/heads/main' && github.event_name == 'push'
              uses: sigstore/cosign-installer@d7d6bc7722e3daa8354c50bcb52f4837da5e9b6a # v3.8.0

            - name: Sign pushed digest via Sigstore OIDC
              if: github.ref == 'refs/heads/main' && github.event_name == 'push'
              env:
                  IMAGE_REF: \${{ steps.ecr.outputs.registry }}/\${{ env.ECR_REPOSITORY }}@\${{ steps.push.outputs.digest }}
              run: cosign sign --yes "\${IMAGE_REF}"`,
        },
        {
            id: 'gha-reusable-workflow',
            title: 'Reusable GitHub Actions Workflow (workflow_call) for Microservices',
            level: 'beginner',
            language: 'yaml',
            filename: '.github/workflows/reusable-container-ci.yml',
            description:
                'Centralized reusable workflow hosted in a platform repository so service teams inherit standardized Docker builds, SBOM generation, and Trivy scanning without copy-pasting YAML.',
            code: `name: Reusable Container CI

on:
    workflow_call:
        inputs:
            image_name:
                description: "OCI repository path (e.g. ghcr.io/acme/payments)"
                required: true
                type: string
            dockerfile:
                description: "Path to Dockerfile"
                required: false
                type: string
                default: "./Dockerfile"
            push_image:
                description: "Push image to registry (true on default branch)"
                required: false
                type: boolean
                default: false
        outputs:
            image_digest:
                description: "Immutable sha256 digest of the built container"
                value: \${{ jobs.build.outputs.digest }}

permissions:
    contents: read

jobs:
    build:
        runs-on: ubuntu-latest
        permissions:
            contents: read
            packages: write
            id-token: write
            attestations: write
        outputs:
            digest: \${{ steps.docker.outputs.digest }}
        steps:
            - name: Checkout caller repository
              uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2

            - name: Set up Docker Buildx
              uses: docker/setup-buildx-action@b5ca514318bd6ebac0fb2aedd5d36ec1b5c232a2 # v3.10.0

            - name: Log in to GHCR using short-lived GITHUB_TOKEN
              if: inputs.push_image
              uses: docker/login-action@9780b0c442fbb1117ed29e0efdff1e18412f7f67 # v3.3.0
              with:
                  registry: ghcr.io
                  username: \${{ github.actor }}
                  password: \${{ secrets.GITHUB_TOKEN }}

            - name: Build and optionally push with SBOM & provenance
              id: docker
              uses: docker/build-push-action@ca878d92e5e4d5050fbe4b17130f14a0933f9324 # v6.6.0
              with:
                  context: .
                  file: \${{ inputs.dockerfile }}
                  push: \${{ inputs.push_image }}
                  tags: \${{ inputs.image_name }}:\${{ github.sha }}
                  sbom: true
                  provenance: mode=max
                  cache-from: type=gha,scope=\${{ inputs.image_name }}
                  cache-to: type=gha,scope=\${{ inputs.image_name }},mode=max

            - name: Generate SLSA Build Provenance Attestation
              if: inputs.push_image
              uses: actions/attest-build-provenance@c074443f1aee8d4aeeae555aebba3282517141b2 # v2.2.0
              with:
                  subject-name: \${{ inputs.image_name }}
                  subject-digest: \${{ steps.docker.outputs.digest }}
                  push-to-registry: true`,
        },
        {
            id: 'argocd-application-manifest',
            title: 'ArgoCD Application with Automated Sync, Prune, SelfHeal & Drift Exceptions',
            level: 'intermediate',
            language: 'yaml',
            filename: 'gitops/apps/orders-api-prod.yaml',
            description:
                'Declarative ArgoCD Application reconciling a Kustomize production overlay with automated drift self-healing, safe pruning, retry backoff, and ignoreDifferences for HPA-managed replica counts.',
            code: `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
    name: orders-api-prod
    namespace: argocd
    finalizers:
        - resources-finalizer.argocd.argoproj.io
spec:
    project: payments-platform
    source:
        repoURL: https://github.com/acme-org/k8s-gitops-config.git
        targetRevision: main
        path: apps/orders-api/overlays/prod
    destination:
        server: https://kubernetes.default.svc
        namespace: orders-prod
    syncPolicy:
        automated:
            prune: true      # Remove Kubernetes objects deleted from Git
            selfHeal: true   # Revert out-of-band kubectl edits back to Git state
            allowEmpty: false
        syncOptions:
            - CreateNamespace=true
            - PrunePropagationPolicy=foreground
            - PruneLast=true
            - ServerSideApply=true
            - RespectIgnoreDifferences=true
        retry:
            limit: 5
            backoff:
                duration: 5s
                factor: 2
                maxDuration: 3m
    # Prevent false OutOfSync loops when HPA mutates replica counts live
    ignoreDifferences:
        - group: argoproj.io
          kind: Rollout
          jsonPointers:
              - /spec/replicas`,
        },
        {
            id: 'argo-rollouts-canary-prometheus',
            title: 'Argo Rollouts Canary Strategy with Automated Prometheus Analysis',
            level: 'intermediate',
            language: 'yaml',
            filename: 'apps/orders-api/base/rollout.yaml',
            description:
                'Progressive Canary rollout shifting traffic incrementally (10% -> 30% -> 60% -> 100%) while continuously querying Prometheus error rates and auto-aborting back to the stable ReplicaSet if SLOs degrade.',
            code: `apiVersion: argoproj.io/v1alpha1
kind: AnalysisTemplate
metadata:
    name: orders-api-success-rate
spec:
    args:
        - name: service-name
    metrics:
        - name: http-success-rate
          interval: 30s
          count: 4
          failureLimit: 1
          successCondition: result[0] >= 0.99
          provider:
              prometheus:
                  address: http://prometheus-operated.monitoring.svc:9090
                  query: |
                      sum(rate(http_requests_total{service="{{args.service-name}}",status!~"5.."}[2m]))
                      /
                      sum(rate(http_requests_total{service="{{args.service-name}}"}[2m]))
---
apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
    name: orders-api
spec:
    replicas: 6
    revisionHistoryLimit: 4
    selector:
        matchLabels:
            app: orders-api
    template:
        metadata:
            labels:
                app: orders-api
        spec:
            containers:
                - name: orders-api
                  image: ghcr.io/acme-org/orders-api@sha256:4f8a1c9b2e7d0a6b3c5f8e1a9d4c2b7e6f0a1d2c3b4e5f6a7b8c9d0e1f2a3b4c
                  ports:
                      - containerPort: 8080
                  readinessProbe:
                      httpGet:
                          path: /healthz
                          port: 8080
                      initialDelaySeconds: 5
                      periodSeconds: 5
    strategy:
        canary:
            canaryService: orders-api-canary
            stableService: orders-api-stable
            trafficRouting:
                nginx:
                    stableIngress: orders-api-ingress
            analysis:
                templates:
                    - templateName: orders-api-success-rate
                startingStep: 2
                args:
                    - name: service-name
                      value: orders-api-canary
            steps:
                - setWeight: 10
                - pause: { duration: 2m }
                - setWeight: 30
                - pause: { duration: 5m }
                - setWeight: 60
                - pause: { duration: 5m }`,
        },
    ],
    labs: [
        {
            title: 'Build a Hardened, Cached CI Pipeline with Trivy & SBOM Generation',
            level: 'beginner',
            duration: '60–90 mins',
            objective:
                'Convert a slow, unhardened container build workflow into a fast GitHub Actions pipeline with SHA-pinned actions, BuildKit layer caching, concurrency limits, Trivy CVE gating, and CycloneDX SBOM export.',
            steps: [
                'Fork or initialize a small containerized HTTP service (Node.js, Go, or Python) with a multi-stage Dockerfile and a unit test script.',
                'Create `.github/workflows/ci.yml` with top-level `permissions: { contents: read }` and a PR-scoped `concurrency` group with `cancel-in-progress: true`.',
                'Pin `actions/checkout`, `docker/setup-buildx-action`, `docker/build-push-action`, and `aquasecurity/trivy-action` to their full 40-character commit SHAs.',
                'Enable BuildKit caching (`cache-from: type=gha` and `cache-to: type=gha,mode=max`), build the image locally (`load: true`), and run Trivy with `exit-code: "1"` on fixable `CRITICAL,HIGH` vulnerabilities.',
                'Add a step that runs `trivy image --format cyclonedx -o sbom.cdx.json <image>` and uploads `sbom.cdx.json` as a workflow artifact.',
                'Open a PR, observe the cold-cache build time, push a tiny code-only change (leaving dependencies untouched), and verify the warm-cache build completes in a fraction of the time.',
            ],
            verification:
                'Inspect the second GitHub Actions run logs to confirm `CACHED` BuildKit layer hits, zero unpinned action tags (`grep -E "uses:.*@v[0-9]" .github/workflows/ci.yml` returns nothing), Trivy passing with 0 fixable HIGH/CRITICAL CVEs, and a downloadable `sbom.cdx.json` artifact.',
        },
        {
            title: 'GitOps Canary Delivery with ArgoCD & Argo Rollouts on Local Kubernetes',
            level: 'intermediate',
            duration: '90–120 mins',
            objective:
                'Bootstrap a local kind or k3d cluster with ArgoCD and Argo Rollouts, reconcile a Rollout declaratively from Git, and test both a healthy Canary promotion and an automated abort/rollback.',
            steps: [
                'Create a local Kubernetes cluster (`kind create cluster --name gitops-lab`) and install ArgoCD into the `argocd` namespace and Argo Rollouts into the `argo-rollouts` namespace.',
                'Create a Git config repository containing a Kustomize overlay for a demo app (`argoproj/rollouts-demo:blue`) using a `Rollout` manifest with Canary steps (`setWeight: 20`, `pause: { duration: 1m }`, `setWeight: 50`, `pause: { duration: 1m }`).',
                'Apply an ArgoCD `Application` pointing at your Git repo with `automated: { prune: true, selfHeal: true }` and wait for status `Synced` and `Healthy`.',
                'Verify `selfHeal` by running `kubectl patch rollout rollouts-demo -p \'{"spec":{"replicas":1}}\'` and watching ArgoCD automatically restore the Git-defined replica count.',
                'Update the image tag in Git to `argoproj/rollouts-demo:yellow`, push to `main`, and watch progressive rollout steps in real time with `kubectl argo rollouts get rollout rollouts-demo --watch`.',
                'Trigger an abort mid-canary (`kubectl argo rollouts abort rollouts-demo`) or inject a failing AnalysisTemplate metric, and observe instant traffic restoration to the `blue` stable ReplicaSet without rebuilding any image.',
            ],
            verification:
                'Run `argocd app get rollouts-demo` to confirm GitOps sync/health tracking and `kubectl argo rollouts get rollout rollouts-demo` to verify the canary progressed cleanly on promotion and reverted 100% of traffic to the stable revision upon abort.',
        },
    ],
    troubleshooting: [
        {
            id: 'ci-slow-pipeline-no-cache',
            title: 'CI Pipeline Takes 25+ Minutes Due to Missing Cache & Serial Jobs',
            level: 'beginner',
            symptom:
                'Every pull request waits 25–30 minutes for CI checks to finish, blocking merges and burning through monthly runner minutes even for one-line documentation or source edits.',
            rootCause:
                'Jobs run sequentially in a single runner (lint -> unit tests -> integration tests -> Docker build), package dependencies are re-downloaded from scratch on every run, and the Dockerfile copies the entire repo (`COPY . .`) before installing dependencies—busting Docker layer cache on every commit.',
            diagnosticSteps: [
                'Inspect step timing breakdowns in GitHub Actions or GitLab CI job logs to identify which steps dominate wall-clock time.',
                'Check Dockerfile instruction ordering to verify whether `package.json`/`go.mod`/`requirements.txt` are copied and installed before `COPY . .`.',
                'Verify whether `docker/build-push-action` configures `cache-from` / `cache-to` (BuildKit cache) and whether `actions/cache` reports cache hits vs. misses.',
                'Audit `needs:` dependencies between jobs to see which test suites and linters can fan out in parallel.',
            ],
            resolution:
                'Split lint, unit tests, SAST, and integration tests into parallel jobs; reorder the Dockerfile to copy lockfiles and install dependencies before source code; enable BuildKit remote caching (`type=gha,mode=max` or registry cache) and lockfile-keyed dependency caching; and add `paths-ignore` plus `concurrency` cancellation on PR branches. Pipelines typically drop from 25+ minutes to 3–5 minutes.',
        },
        {
            id: 'argocd-stuck-outofsync-drift',
            title: 'ArgoCD Application Stuck in OutOfSync or Degraded After Cluster Drift',
            level: 'intermediate',
            symptom:
                'An ArgoCD Application permanently oscillates between `Synced` and `OutOfSync`, or stays `Degraded` even though pods are healthy and the Git manifest has not changed.',
            rootCause:
                'Another Kubernetes controller (such as HorizontalPodAutoscaler mutating `spec.replicas`, a mutating admission webhook injecting sidecars/defaults, or a Helm hook resource) modifies live fields that differ from the static manifest in Git, or an old immutable field (like `Job` spec or `Service` clusterIP) blocks client-side apply.',
            diagnosticSteps: [
                'Run `argocd app diff <app-name>` (or inspect the Diff tab in ArgoCD UI) to pinpoint the exact JSON paths differing between Git and live cluster state.',
                'Check `kubectl get events -n <namespace>` and `argocd app get <app-name>` conditions for sync errors such as immutable field rejections or CRD schema validation failures.',
                'Inspect `kubectl get <resource> -o yaml` managedFields (`--show-managed-fields`) to identify which controller or user last mutated the drifting field.',
                'Check if `syncOptions` uses client-side apply vs. `ServerSideApply=true`, and verify whether `spec.replicas` is hardcoded in Git while an HPA targets the same workload.',
            ],
            resolution:
                'Remove `spec.replicas` from Git manifests managed by an HPA (or add `ignoreDifferences` with `RespectIgnoreDifferences=true` on `/spec/replicas`); enable `ServerSideApply=true` so ArgoCD only owns fields it declares without fighting webhooks; and annotate one-off migration Jobs with `argocd.argoproj.io/hook: PreSync` and `HookDeletePolicy: BeforeHookCreation` so immutable specs do not block future syncs.',
        },
        {
            id: 'broken-prod-release-instant-rollback',
            title: 'Broken Production Release Needs Instant Rollback Without Rebuilding Artifacts',
            level: 'intermediate',
            symptom:
                'A newly merged release spikes HTTP 500 errors and checkout latency in production, and the team realizes a standard CI rebuild + re-test + push cycle will take 15 minutes while customers are actively impacted.',
            rootCause:
                'The release pipeline either relies on mutable tags (like `:latest` or `:prod`) that were overwritten during the bad push, or lacks automated progressive rollback and Git-revert workflows, forcing engineers to rebuild code to recover.',
            diagnosticSteps: [
                'Check live rollout status and active ReplicaSets via `kubectl argo rollouts get rollout <name>` or `kubectl rollout history deployment/<name>`.',
                'Verify the previously healthy immutable image digest (`@sha256:...`) from the prior commit in the GitOps config repository.',
                'Confirm whether a backward-incompatible database schema migration ran with the bad release before triggering rollback (expand-and-contract check).',
                'Inspect ArgoCD `selfHeal` state so a manual `kubectl rollout undo` is not immediately overwritten back to the broken version 3 minutes later.',
            ],
            resolution:
                'If using Argo Rollouts mid-canary, run `kubectl argo rollouts abort <name>` (or let the Prometheus AnalysisTemplate auto-abort) to restore 100% traffic to the warm stable ReplicaSet in seconds. To persist the rollback cleanly in GitOps without rebuilding, run `git revert <bad-tag-commit>` on the GitOps config repo pointing back to the previous immutable `@sha256:` digest—ArgoCD pulls the existing cached image from the registry and reconciles immediately. Long-term, forbid mutable tags in production manifests and enforce expand-and-contract DB migrations.',
        },
    ],
    interviewQuestions: [
        {
            id: 'cicd-iq-oidc-vs-static-keys',
            level: 'beginner',
            question:
                'Why should CI/CD pipelines use OIDC federation instead of storing static cloud IAM access keys as repository secrets?',
            answer:
                'Static IAM access keys are long-lived credentials that must be manually rotated and, if leaked via logs, compromised runners, or misconfigured PR triggers, grant persistent access until revoked. With OIDC, the CI platform mints a short-lived signed JWT containing claims (repo, branch, environment, workflow ref) that the cloud provider verifies against an IAM trust policy to issue temporary, least-privilege session credentials that expire automatically after the job finishes.',
            followUp:
                'How do you prevent an untrusted pull request from assuming your production IAM role when using GitHub Actions OIDC?',
        },
        {
            id: 'cicd-iq-build-once-immutable',
            level: 'beginner',
            question:
                'What does "build once, deploy anywhere" mean in CI/CD, and why is referencing container images by digest safer than using tags like :latest or :prod?',
            answer:
                'Building once means compiling code and packaging the container image a single time in CI, then promoting that exact binary artifact across dev, staging, and production while injecting environment differences via runtime configuration (ConfigMaps, Secrets, env vars). Tags like :latest or :v1 are mutable pointers that can be overwritten—breaking reproducibility and rollbacks—whereas a SHA-256 digest (`image@sha256:...`) cryptographically guarantees the exact bytes tested in staging are what run in production.',
            followUp:
                'How do you handle frontend apps or build-time configuration that historically required rebuilding per environment?',
        },
        {
            id: 'cicd-iq-push-vs-pull-gitops',
            level: 'intermediate',
            question:
                'What are the architectural and security advantages of pull-based GitOps (ArgoCD/Flux) over traditional push-based CD from CI runners?',
            answer:
                'In push-based CD, external CI runners hold high-privilege cluster credentials (kubeconfig/service account tokens) and only fire during pipeline runs, leaving configuration drift undetected between deploys. In pull-based GitOps, an in-cluster controller pulls declarative desired state from Git, keeping cluster credentials inside the cluster boundary, reducing blast radius, enforcing continuous drift detection and self-healing, and making Git the single auditable source of truth for deployments and rollbacks.',
            followUp:
                'How does GitOps reconcile with Argo Rollouts when an automated canary analysis fails and rolls back live pods while Git still specifies the new version?',
        },
        {
            id: 'cicd-iq-canary-vs-blue-green',
            level: 'intermediate',
            question:
                'When would you choose a Blue/Green deployment strategy over a Canary rollout, and what prerequisites are needed before enabling automated canary rollbacks?',
            answer:
                'Choose Blue/Green when two application versions cannot safely serve traffic simultaneously (e.g., tightly coupled UI/API contracts or stateful protocol changes) or when you want to run full smoke tests against an isolated preview endpoint before flipping 100% of traffic atomically. Choose Canary for stateless microservices where gradual traffic shifting (e.g., 5% -> 25% -> 100%) limits blast radius. Automated canary rollbacks require reliable per-version SLI metrics (error rate, p99 latency), sufficient traffic volume for statistical significance, and backward-compatible expand-and-contract database migrations.',
            followUp:
                'What happens to long-lived WebSocket connections or background queue consumers during a Blue/Green cutover?',
        },
    ],
    resources: [
        {
            title: 'GitHub Actions Documentation',
            url: 'https://docs.github.com/en/actions',
            type: 'docs',
            description:
                'Official reference for workflows, reusable workflows (workflow_call), OIDC cloud authentication, security hardening, and caching.',
        },
        {
            title: 'GitLab CI/CD Documentation',
            url: 'https://docs.gitlab.com/ee/ci/',
            type: 'docs',
            description:
                'Comprehensive guide to GitLab pipelines, DAG execution (needs), CI/CD Components, environments, and runner architecture.',
        },
        {
            title: 'Argo CD Documentation',
            url: 'https://argo-cd.readthedocs.io/en/stable/',
            type: 'docs',
            description:
                'Official documentation covering declarative GitOps sync policies, ApplicationSets, diffing/ignoreDifferences, RBAC, and disaster recovery.',
        },
        {
            title: 'OpenGitOps Principles',
            url: 'https://opengitops.dev/',
            type: 'spec',
            description:
                'CNCF specification defining the four canonical principles of GitOps: Declarative, Versioned and Immutable, Pulled Automatically, and Continuously Reconciled.',
        },
        {
            title: 'SLSA — Supply-chain Levels for Software Artifacts',
            url: 'https://slsa.dev/',
            type: 'spec',
            description:
                'OpenSSF security framework and specification for build provenance, isolated ephemeral builders, and end-to-end software supply chain integrity.',
        },
    ],
};
