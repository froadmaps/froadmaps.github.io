import type { TopicExplanation } from '../../../types/explanation';

export const cicdGitopsExplanation: TopicExplanation = {
    topicId: 'cicd-gitops',
    title: 'CI/CD Pipelines & GitOps',
    subtitle:
        'Fast fail-fast CI pipelines, immutable signed artifacts, keyless OIDC federation, pull-based GitOps reconciliation, and metric-driven progressive delivery.',
    readingTimeMinutes: 24,
    mentalModel:
        'Split software delivery cleanly into two decoupled control planes. Continuous Integration (CI) runs once per commit on ephemeral runners to test, scan, package, and cryptographically sign an immutable artifact identified by its SHA-256 digest—never rebuilding per environment. Continuous Delivery and GitOps hand off through Git: an in-cluster controller (ArgoCD or Flux) pulls declarative environment manifests continuously, detects and heals configuration drift, and hands live traffic progression to a progressive delivery controller (Argo Rollouts or Flagger) that promotes or auto-aborts based on real SLO telemetry.',
    architectureFlow: {
        title: 'Commit to Progressive Rollout: End-to-End CI/CD & GitOps Flow',
        caption:
            'Every commit produces a verified, keyless-signed OCI digest once; GitOps reconciles the promoted manifest PR, and Argo Rollouts shifts live traffic safely.',
        ascii: `+-------------+   git push / PR   +------------------------------------------+
|  App Repo   | ----------------> | CI Pipeline (Ephemeral Runner + OIDC)    |
| (src, tests)|                   | 1. Lint, Test & Service-Container Suite  |
+-------------+                   | 2. Buildx Cache -> @sha256 OCI Digest    |
                                  | 3. Trivy CVE Gate + SBOM + Cosign/SLSA   |
                                  +--------------------+---------------------+
                                                       |
                     automated digest PR               | push image + sig + SBOM
               +---------------------------------------+------------------+
               v                                                          v
+-----------------------------+                            +---------------------------+
|     GitOps Env Repo         |                            |   Immutable OCI Registry  |
| overlays/staging -> prod PR |                            | (image@sha256 + Cosign)   |
+--------------+--------------+                            +-------------+-------------+
               | pull / webhook                                          |
               v                                                         | verify & pull
+-----------------------------+                                          | (Kyverno gate)
|  ArgoCD / Flux Controller   |                                          |
| (Observe -> Diff -> Sync)   |                                          |
+--------------+--------------+                                          |
               | reconcile Rollout CRD                                   v
               v                                           +---------------------------+
+--------------------------------------------------------------------------------------+
|    Kubernetes Cluster + Argo Rollouts (10% -> 30% -> 60% -> 100% + Prometheus SLO)   |
+--------------------------------------------------------------------------------------+`,
    },
    sections: [
        {
            id: 'ci-fundamentals-quality-gates-immutable-artifacts',
            title: 'CI Pipeline Fundamentals, Quality Gates & Immutable Artifacts',
            level: 'beginner',
            summary:
                'Build deterministic, fail-fast CI pipelines that verify code quality on pull requests and publish a single immutable, versioned artifact promoted unchanged across environments.',
            paragraphs: [
                'A dependable CI pipeline optimizes for rapid, trustworthy feedback. Structure jobs as a directed acyclic graph (DAG) ordered from cheapest to most expensive: formatting, linting, and static type checks finish in under a minute; parallelized unit and service-container integration tests validate behavior next; container builds and vulnerability scans run only after code checks succeed. Locking dependencies with strict lockfiles (package-lock.json, go.sum, uv.lock) and uploading JUnit XML plus coverage artifacts turns every failed build into an immediately debuggable report.',
                'The foundational principle of modern delivery is "build once, promote many." Never compile or execute docker build separately for dev, staging, and production. Rebuilding per environment introduces silent drift—an OS package patch or transitive dependency change between staging and production means production executes bytes that were never tested. Externalize every environment difference into runtime configuration (ConfigMaps, environment variables, and secret managers) so one artifact runs everywhere.',
                'Mutable container tags like :latest, :main, or even :v1.4 are convenient labels for humans, not reliable deployment references—an accidental re-push can overwrite a tag without changing a single line of Kubernetes YAML. Capture the content-addressable OCI digest (registry/app@sha256:...) returned by the registry after build, pair Semantic Versioning tags with registry tag immutability, scan that exact digest with Trivy, and promote that exact digest string across every environment.',
            ],
            keyTakeaways: [
                'Order CI checks fail-fast (lint and typecheck -> parallel tests -> package -> CVE scan) so developers get red/green signals in minutes.',
                'Use ephemeral CI service containers (PostgreSQL, Redis) and frozen lockfile installs to eliminate "works on my machine" flakiness.',
                'Build the container artifact once per commit, publish SemVer plus commit-SHA tags for traceability, and deploy by immutable @sha256:... digest.',
                'Gate pull requests with required status checks, secret scanning, and Trivy vulnerability thresholds before artifacts can be promoted.',
            ],
            example: {
                title: 'Fail-Fast GitHub Actions Pipeline Publishing an Immutable Digest',
                language: 'yaml',
                code: `name: ci-verify-and-package
on:
    push:
        branches: [main]
    pull_request:
        branches: [main]

permissions:
    contents: read

jobs:
    verify:
        runs-on: ubuntu-latest
        steps:
            - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
            - uses: actions/setup-node@39370e3970a6d050c480ffad7ff0ed4d3fdee5af # v4.1.0
              with:
                  node-version: "22"
                  cache: "npm"
            - run: npm ci && npm run lint && npm test -- --ci

    package-and-scan:
        needs: verify
        runs-on: ubuntu-latest
        permissions:
            contents: read
            packages: write
        outputs:
            image_digest: \${{ steps.build.outputs.digest }}
        steps:
            - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
            - uses: docker/setup-buildx-action@b5ca514318bd6ebac0fb2aedd5d36ec1b5c232a2 # v3.10.0
            - if: github.event_name == 'push'
              uses: docker/login-action@74a5d142397b4f367a81961eba4e8cd7edddf772 # v3.4.0
              with:
                  registry: ghcr.io
                  username: \${{ github.actor }}
                  password: \${{ secrets.GITHUB_TOKEN }}
            - id: build
              uses: docker/build-push-action@ca878d92e5e4d5050fbe4b17130f14a0933f9324 # v6.6.0
              with:
                  push: \${{ github.event_name == 'push' }}
                  tags: ghcr.io/\${{ github.repository }}:sha-\${{ github.sha }}
                  cache-from: type=gha
                  cache-to: type=gha,mode=max
            - if: github.event_name == 'push'
              run: |
                  trivy image --exit-code 1 --ignore-unfixed --severity HIGH,CRITICAL \\
                    "ghcr.io/\${{ github.repository }}@\${{ steps.build.outputs.digest }}"`,
                walkthrough:
                    'Every third-party Action is pinned to a 40-character commit SHA so an upstream tag rewrite cannot inject malicious code. Pull requests validate builds without pushing; default-branch merges push once, expose the immutable sha256 digest as a job output, and gate promotion on Trivy scanning that exact digest.',
            },
        },
        {
            id: 'caching-matrix-oidc-security',
            title: 'Caching, Matrix Parallelism & Keyless OIDC Authentication',
            level: 'beginner',
            summary:
                'Speed up pipelines through lockfile caches, BuildKit layers, and matrix fan-out while replacing static cloud secrets with short-lived OIDC workload identity tokens.',
            paragraphs: [
                'Slow pipelines quietly erode engineering productivity: once CI exceeds 15 minutes, developers context-switch, batch larger riskier PRs, and accumulate merge conflicts. Three techniques routinely cut CI time by 60–80%: lockfile-keyed dependency caches (npm, pip/uv, Go mod, Cargo), Docker BuildKit remote layer caches (type=gha or registry cache with mode=max) paired with Dockerfiles that copy dependency manifests before source code, and parallel matrix fan-out (strategy.matrix or GitLab parallel:matrix) to shard tests or compile multi-arch images concurrently. Always add PR concurrency cancellation (cancel-in-progress: true on PRs, false on main) so rapid follow-up pushes stop burning runner minutes on stale commits.',
                'Just as important as pipeline speed is credential hygiene. Storing long-lived static cloud keys (AWS_ACCESS_KEY_ID, GCP service account JSON files, Azure client secrets) inside CI secret vaults creates persistent blast radius: static keys are rarely rotated, often over-privileged, and dangerous if leaked through logs or compromised workflow steps. OpenID Connect (OIDC) workload identity federation eliminates static cloud keys entirely.',
                'When a CI job requests an OIDC token (permissions: id-token: write in GitHub Actions or id_tokens in GitLab CI), the CI platform mints a short-lived signed JWT embedding verifiable claims: repository, Git ref, protected environment name, and workflow file path. AWS STS, GCP Workload Identity Federation, or Azure Federated Credentials validates the JWT against a strict IAM trust policy—for example, permitting only repo:acme/orders-api:environment:prod—and issues ephemeral credentials valid for 15 to 60 minutes. No static secret ever exists to leak or rotate.',
            ],
            keyTakeaways: [
                'Key dependency caches strictly on lockfile hashes and use BuildKit mode=max caching so intermediate multi-stage Docker build layers survive across ephemeral runners.',
                'Cancel superseded pull-request runs automatically with concurrency groups, but never cancel in-flight default-branch release jobs.',
                'Replace static AWS/GCP/Azure CI secrets with OIDC federation so runners receive short-lived, least-privilege tokens bound to exact repo, branch, or environment claims.',
                'Enforce least-privilege workflow permissions (top-level contents: read) and elevate id-token: write only on the specific job that needs cloud or signing auth.',
            ],
            diagram: {
                title: 'Keyless OIDC Credential Exchange & Sigstore Signing Flow',
                caption:
                    'Cloud IAM and Sigstore evaluate cryptographically signed OIDC claims per run—no static keys reside in CI.',
                ascii: `+-------------+   1. Request JWT (id-token: write)   +-------------+
|  CI Runner  | -----------------------------------> | GitHub /    |
| (prod env)  | <----------------------------------- | GitLab OIDC |
+------+------+   2. Signed JWT (repo, env, wf ref)  +-------------+
       |
       | 3. AssumeRoleWithWebIdentity / WIF Exchange (JWT)
       v
+-------------------+  4. Verify aud & sub claims   +--------------+
| Cloud STS / IAM   | ----------------------------> | Trust Policy |
| & Sigstore Fulcio | <---------------------------- | (repo + env) |
+------+------------+  5. Approve scoped identity   +--------------+
       |
       | 6. Temporary cloud creds (15-60m) + Ephemeral Fulcio cert
       v
+------------------------------------------------------------------+
| Push OCI Digest -> Keyless Cosign Sign -> Log Entry in Rekor     |
+------------------------------------------------------------------+`,
            },
            example: {
                title: 'OIDC AWS Authentication + Matrix Build with PR Concurrency Control',
                language: 'yaml',
                code: `concurrency:
    group: \${{ github.workflow }}-\${{ github.ref }}
    cancel-in-progress: \${{ github.event_name == 'pull_request' }}

jobs:
    test-matrix:
        runs-on: ubuntu-latest
        strategy:
            fail-fast: false
            matrix:
                shard: [1, 2, 3, 4]
        steps:
            - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
            - run: npm ci && npm test -- --shard=\${{ matrix.shard }}/4

    publish-ecr:
        needs: test-matrix
        if: github.ref == 'refs/heads/main' && github.event_name == 'push'
        runs-on: ubuntu-latest
        environment: prod-registry
        permissions:
            contents: read
            id-token: write
        steps:
            - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
            - uses: aws-actions/configure-aws-credentials@ececac1a45f3b08a01d2dd070d28d111c5fe6722 # v4.1.0
              with:
                  role-to-assume: arn:aws:iam::123456789012:role/github-ecr-publisher
                  aws-region: us-east-1`,
                walkthrough:
                    'Four test shards run concurrently with fail-fast: false so every shard reports full results instead of hiding failures. The publish job attaches environment: prod-registry, injecting an environment claim into the OIDC JWT that AWS IAM verifies before issuing temporary STS credentials.',
            },
        },
        {
            id: 'pull-based-gitops-reconciliation',
            title: 'Pull-Based GitOps Reconciliation with ArgoCD & Flux',
            level: 'intermediate',
            summary:
                'Invert cluster deployment control with an in-cluster GitOps reconciler that pulls declarative manifests from Git, continuously heals drift, and keeps cluster credentials off CI runners.',
            paragraphs: [
                'Traditional push-based CD scripts invoke kubectl apply or helm upgrade directly from CI runners. At scale, push-based CD introduces two structural hazards: external CI platforms must hold high-privilege cluster credentials with network access into private production VPCs, and CI runs only when triggered—leaving manual kubectl hotfixes or accidental console edits completely undetected until the next deploy overwrites or collides with them.',
                'Pull-based GitOps, defined by the four CNCF OpenGitOps principles (Declarative, Versioned and Immutable, Pulled Automatically, Continuously Reconciled), moves the deployment controller inside Kubernetes. ArgoCD or Flux polls a Git repository (accelerated by webhooks) over outbound-only HTTPS or SSH, renders Kustomize overlays or Helm charts, computes a Server-Side Diff against live cluster objects, and converges cluster state automatically. Because credentials never leave the cluster boundary, compromising an application CI pipeline cannot directly mutate production clusters.',
                'In production, sync policies require deliberate tuning. Enabling selfHeal automatically reverts unauthorized kubectl edits back to Git; enabling prune cleans up resources deleted from Git (protect stateful PVCs or databases with argocd.argoproj.io/sync-options: Prune=false). Enable ServerSideApply=true so ArgoCD manages only the fields declared in Git without clashing with admission webhooks, and configure ignoreDifferences (such as /spec/replicas for HPA-scaled workloads) so live autoscaling never causes endless OutOfSync loops.',
            ],
            keyTakeaways: [
                'Pull-based GitOps eliminates kubeconfig credentials from CI runners and keeps production Kubernetes API endpoints completely private.',
                'Continuous reconciliation detects manual cluster drift within minutes and can automatically self-heal workloads back to the committed Git revision.',
                'Use ServerSideApply=true and targeted ignoreDifferences (e.g., HPA /spec/replicas) to prevent noisy OutOfSync oscillations.',
                'Every deployment and rollback is a versioned, peer-reviewed Git commit—rolling back means running git revert on the digest commit without rebuilding artifacts.',
            ],
            diagram: {
                title: 'In-Cluster GitOps Reconciliation Loop',
                caption:
                    'ArgoCD and Flux execute a continuous Observe -> Diff -> Sync control loop inside the cluster security boundary.',
                ascii: `                 +-------------------------------+
                 |   GitOps Config Repository    |
                 |  apps/orders/overlays/prod    |
                 +---------------+---------------+
                                 | 1. Outbound Pull / Webhook
                                 v
         +-----------------------------------------------+
         |          ArgoCD / Flux Controller             |
         |  [2. Observe Live] ---> [3. Server-Side Diff] |
         |         ^                         |           |
         |         |                         v           |
         |  [5. Health Check] <--- [4. Apply / Prune]    |
         +-----------------------+-----------------------+
                                 | Server-Side Apply / Self-Heal
                                 v
                 +-------------------------------+
                 |     Kubernetes API Server     |
                 |     (Live Cluster State)      |
                 +-------------------------------+`,
            },
            fileTree: {
                title: 'Two-Repo Pattern: App Repo vs GitOps Env Repo',
                root: 'acme-org/',
                caption: 'Separating source code from deployment manifests avoids CI commit loops and isolates production approval policies.',
                nodes: [
                    {
                        name: 'orders-api (App Repo)',
                        kind: 'folder',
                        children: [
                            { name: 'src/', kind: 'folder', defaultCollapsed: true },
                            { name: 'Dockerfile', kind: 'file' },
                            { name: '.github/workflows/ci.yml', kind: 'file', comment: 'Builds, scans, signs @sha256 digest' },
                        ],
                    },
                    {
                        name: 'k8s-gitops-config (Env Repo)',
                        kind: 'folder',
                        highlight: true,
                        children: [
                            {
                                name: 'apps/orders-api',
                                kind: 'folder',
                                children: [
                                    { name: 'base/', kind: 'folder', comment: 'Shared Deployment/Rollout & Service' },
                                    { name: 'overlays/staging/kustomization.yaml', kind: 'file', comment: 'Auto-updated by CI PR' },
                                    { name: 'overlays/prod/kustomization.yaml', kind: 'file', highlight: true, comment: 'CODEOWNERS-gated promotion PR' },
                                ],
                            },
                            {
                                name: 'clusters/prod',
                                kind: 'folder',
                                children: [
                                    { name: 'orders-api-app.yaml', kind: 'file', comment: 'ArgoCD Application / Flux Kustomization' },
                                ],
                            },
                        ],
                    },
                ],
            },
            example: {
                title: 'Flux GitRepository & Kustomization with Health Checks and Prune',
                language: 'yaml',
                code: `apiVersion: source.toolkit.fluxcd.io/v1
kind: GitRepository
metadata:
    name: gitops-config
    namespace: flux-system
spec:
    interval: 1m
    url: https://github.com/acme-org/k8s-gitops-config
    ref:
        branch: main
---
apiVersion: kustomize.toolkit.fluxcd.io/v1
kind: Kustomization
metadata:
    name: orders-api-prod
    namespace: flux-system
spec:
    interval: 5m
    retryInterval: 1m
    path: ./apps/orders-api/overlays/prod
    prune: true
    wait: true
    timeout: 3m
    sourceRef:
        kind: GitRepository
        name: gitops-config
    healthChecks:
        - apiVersion: apps/v1
          kind: Deployment
          name: orders-api
          namespace: orders-prod`,
                walkthrough:
                    'Flux separates source fetching (GitRepository) from manifest application (Kustomization). Setting prune: true deletes removed objects, wait: true blocks dependent Kustomizations until healthChecks turn ready, and retryInterval: 1m ensures transient API errors converge automatically.',
            },
        },
        {
            id: 'reusable-pipelines-promotion-monorepo',
            title: 'Reusable Pipelines, Multi-Environment Promotion & Monorepo Routing',
            level: 'intermediate',
            summary:
                'Eliminate copy-pasted YAML across microservices with versioned workflow templates, scale fleet deployments using ApplicationSets, and keep monorepo CI fast via affected-path filtering.',
            paragraphs: [
                'Once an organization grows past five services, copy-pasting 150-line CI YAML files into every repository becomes an operational liability. Updating a Trivy flag, rotating a Buildx version, or rolling out SLSA provenance requires dozens of pull requests. Platform teams solve this by publishing versioned reusable workflows (GitHub workflow_call or GitLab CI/CD Components) from a central repository. Application repos drop down to a 15-line caller referencing a pinned platform release tag or SHA, immediately inheriting security gates, caching, and OIDC signing.',
                'Promoting immutable artifacts across dev, staging, and production should follow a structured Git trail rather than manual copy-paste. When CI publishes a verified @sha256 digest on main, automation opens a pull request updating overlays/staging/kustomization.yaml; once integration and synthetic checks pass in staging, a promotion workflow (or Kargo stage) opens a reviewable PR copying that identical digest into overlays/prod/kustomization.yaml. Every environment transition records who approved it, which tests passed, and exact timestamps.',
                'At multi-cluster or monorepo scale, two additional patterns prevent operational bottlenecks. First, ArgoCD ApplicationSets replace repetitive hand-maintained Application files with dynamic generators—a matrix generator pairs every cluster with every environment overlay, while a pullRequest generator spins up ephemeral preview namespaces whenever a PR carries the preview label and prunes them cleanly on close. Second, monorepo pipelines run path filters (dorny/paths-filter, GitLab rules:changes, or build-graph tools like Bazel/Nx/Turborepo) so a change inside services/billing never triggers builds for twenty untouched services.',
            ],
            keyTakeaways: [
                'Centralize build, CVE scanning, OIDC login, and Cosign signing in reusable workflow_call templates or GitLab CI/CD Components pinned to immutable versions.',
                'Promote identical @sha256 digests through staging and production via automated GitOps pull requests so every release carries a complete audit trail.',
                'Use ArgoCD ApplicationSets (git, cluster, matrix, pullRequest generators) to scale fleets and ephemeral PR preview environments declaratively.',
                'Apply monorepo path filtering and affected-target graphs so CI builds and tests only the services actually impacted by a commit.',
            ],
            fileTree: {
                title: 'Centralized Reusable CI + Monorepo Service Layout',
                root: 'acme-monorepo/',
                caption: 'Path filters map changed directories to only the affected service pipelines while calling shared templates.',
                nodes: [
                    {
                        name: '.github/workflows',
                        kind: 'folder',
                        children: [
                            { name: 'router.yml', kind: 'file', highlight: true, comment: 'Detects changed service paths' },
                            { name: 'service-orders.yml', kind: 'file', comment: 'Calls central reusable-oci.yml' },
                            { name: 'service-billing.yml', kind: 'file', comment: 'Calls central reusable-oci.yml' },
                        ],
                    },
                    {
                        name: 'services',
                        kind: 'folder',
                        children: [
                            { name: 'orders/', kind: 'folder' },
                            { name: 'billing/', kind: 'folder' },
                        ],
                    },
                    {
                        name: 'libs/shared-proto',
                        kind: 'folder',
                        comment: 'Changes here trigger both dependent services',
                    },
                ],
            },
            example: {
                title: 'Monorepo Path-Filtered Caller Invoking a Centralized Reusable Workflow',
                language: 'yaml',
                code: `name: Monorepo Service Router

on:
    push:
        branches: [main]
    pull_request:
        branches: [main]

permissions:
    contents: read

jobs:
    detect-changes:
        runs-on: ubuntu-latest
        outputs:
            orders: \${{ steps.filter.outputs.orders }}
            billing: \${{ steps.filter.outputs.billing }}
        steps:
            - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
            - id: filter
              uses: dorny/paths-filter@de90cc6fb38fc0963ad72b210f1f284cd68cea36 # v3.0.2
              with:
                  filters: |
                      orders:
                          - 'services/orders/**'
                          - 'libs/shared-proto/**'
                      billing:
                          - 'services/billing/**'
                          - 'libs/shared-proto/**'

    release-orders:
        needs: detect-changes
        if: needs.detect-changes.outputs.orders == 'true'
        permissions:
            contents: read
            id-token: write
            attestations: write
            security-events: write
        uses: acme-org/platform-ci/.github/workflows/reusable-container-release.yml@v2.4.0
        with:
            ecr_repository: orders-api
            aws_role_arn: \${{ vars.ORDERS_CI_ROLE_ARN }}
            push_image: \${{ github.event_name == 'push' && github.ref == 'refs/heads/main' }}`,
                walkthrough:
                    'The detect-changes job inspects the commit diff and emits boolean outputs per service—including shared library dependencies like libs/shared-proto. Only affected services invoke the central platform-ci reusable workflow, keeping monorepo CI fast and standardized.',
            },
        },
        {
            id: 'progressive-delivery-slsa-dora',
            title: 'Progressive Delivery, Supply-Chain Provenance (SLSA) & DORA Metrics',
            level: 'advanced',
            summary:
                'Contain production blast radius with metric-driven Canary and Blue-Green rollouts, enforce end-to-end build integrity with ephemeral runners and SLSA/Sigstore admission checks, and measure delivery health via DORA.',
            paragraphs: [
                'Standard Kubernetes RollingUpdates replace pods as soon as readinessProbes return HTTP 200. Readiness probes catch startup crashes, but they are blind to elevated 5xx error rates, latency regressions, or subtle business-logic bugs. Progressive delivery controllers like Argo Rollouts and Flagger decouple deployment from live traffic exposure. Blue-Green spins up a parallel Green ReplicaSet behind a preview Service for isolated smoke tests before flipping 100% of traffic atomically; Canary shifts weighted production traffic incrementally (e.g., 10% -> 30% -> 60% -> 100%) while continuously querying Prometheus or Datadog AnalysisTemplates. If error rate or p99 latency breaches an SLO threshold, the controller aborts automatically and routes 100% of traffic back to the stable ReplicaSet within seconds. Safe automated rollbacks require expand-and-contract database migrations so version N-1 remains schema-compatible.',
                'Securing the software supply chain end-to-end requires hardening both the build environment and cluster admission. Run builds on ephemeral, single-use runners (such as Actions Runner Controller on Kubernetes) so no job inherits leftover disk state or credentials from prior runs. Pin base images by digest for reproducible, hermetic builds, generate signed SLSA build provenance attestations alongside keyless Sigstore Cosign signatures, and close the loop inside Kubernetes using a Kyverno or Policy Controller admission policy that blocks any pod whose image lacks a valid signature from your exact CI workflow identity.',
                'Finally, elite delivery platforms measure outcomes objectively using the four DORA metrics rather than vanity counts: Deployment Frequency (how often production ships), Lead Time for Changes (commit to production duration), Change Failure Rate (percentage of releases causing incidents or rollbacks), and Failed Deployment Recovery Time. Contrary to intuition, DORA research demonstrates that speed and stability reinforce each other—small, automated, progressively rolled-out batches simultaneously shorten lead time and lower failure rates.',
            ],
            keyTakeaways: [
                'Wire Argo Rollouts AnalysisTemplates to golden-signal SLIs (5xx error rate, p99 latency) with zero-traffic guards so regressions auto-abort before reaching 100% of users.',
                'Enforce expand-and-contract database migrations so rolling back application code never fails against newer schema columns.',
                'Combine ephemeral runners, keyless Cosign signing, SLSA provenance, and Kyverno admission verification to guarantee only CI-built artifacts run in production.',
                'Track the four DORA metrics (Deployment Frequency, Lead Time, Change Failure Rate, Recovery Time) to verify security and release controls improve overall delivery performance.',
            ],
            diagram: {
                title: 'Canary Traffic Progression & Admission Verification',
                caption:
                    'Admission policy verifies Cosign/SLSA provenance before pods start; Argo Rollouts shifts traffic only while Prometheus SLOs stay green.',
                ascii: `[GitOps Updates Digest]
          |
          v
+----------------------------------------+     unsigned / wrong workflow
| Kyverno Admission: verifyImages        | ------------------------------> [REJECTED]
| (Cosign Fulcio OIDC + SLSA Provenance) |
+-------------------+--------------------+
                    | verified digest
                    v
+----------------------------------------+
| Argo Rollouts Canary Controller        |
| Step 1: 10% traffic -> 2m warm-up      |
| Step 2: Prometheus AnalysisRun         |
+---------+--------------------+---------+
          |                    |
   SLO Pass (>=99.5%)     SLO Breach (<99.5% or p99 > 250ms)
          |                    |
          v                    v
[30% -> 60% -> 100%]   [AUTO-ABORT -> 100% Stable ReplicaSet]`,
            },
            example: {
                title: 'Kyverno ClusterPolicy Enforcing Keyless Cosign Signatures at Admission',
                language: 'yaml',
                code: `apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
    name: verify-signed-prod-images
spec:
    validationFailureAction: Enforce
    background: false
    rules:
        - name: check-cosign-oidc-signature
          match:
              any:
                  - resources:
                        kinds:
                            - Pod
                        namespaces:
                            - orders-prod
          verifyImages:
              - imageReferences:
                    - "123456789012.dkr.ecr.us-east-1.amazonaws.com/orders-api*"
                mutateDigest: true
                verifyDigest: true
                required: true
                attestors:
                    - entries:
                          - keyless:
                                subjectRegExp: "^https://github\\.com/acme-org/platform-ci/\\.github/workflows/reusable-container-release\\.yml@refs/tags/v2\\..*$"
                                issuer: "https://token.actions.githubusercontent.com"
                                rekor:
                                    url: https://rekor.sigstore.dev`,
                walkthrough:
                    'Before any pod schedules into orders-prod, Kyverno resolves and locks the image digest, verifies the keyless Sigstore signature in Rekor, and enforces that the artifact was built exclusively by the approved central reusable release workflow—blocking ad-hoc laptop pushes or compromised feature branches.',
            },
        },
    ],
    commandCheatsheet: [
        {
            id: 'gh-run-watch',
            command: 'gh run watch --exit-status',
            category: 'CI Pipelines',
            level: 'beginner',
            description:
                'Streams live step-by-step progress of an active GitHub Actions workflow run in your terminal and exits with the run result code.',
            flags: [
                { flag: '--exit-status', meaning: 'Exit non-zero if the workflow run fails or is cancelled.' },
                { flag: '-i, --interval <sec>', meaning: 'Refresh polling interval in seconds (default 3).' },
                { flag: '--compact', meaning: 'Display only active and failed steps for concise output.' },
            ],
            exampleOutput: `✓ main CI Quality Gates & Build · 14829301422
Triggered via push about 1 minute ago

JOBS
✓ Lint & Typecheck in 28s (ID 41602918201)
✓ Unit & Integration Tests in 54s (ID 41602918202)
✓ Build Immutable OCI Artifact in 1m08s (ID 41602988412)

✓ Run CI Quality Gates & Build (14829301422) completed with 'success'`,
            whenToUse:
                'Right after pushing a commit or opening a PR when you want live CI status without leaving the terminal.',
        },
        {
            id: 'gh-run-view-failed',
            command: 'gh run view 14829301422 --log-failed',
            category: 'CI Pipelines',
            level: 'beginner',
            description:
                'Prints only the failing job and step logs from a GitHub Actions workflow run so you can diagnose CI breaks immediately.',
            flags: [
                { flag: '--log-failed', meaning: 'Fetch log output exclusively for failed steps.' },
                { flag: '--job <id>', meaning: 'Filter output to one specific job inside a matrix run.' },
                { flag: '--web', meaning: 'Open the visual workflow summary graph in your browser.' },
            ],
            exampleOutput: `Build Immutable OCI Artifact  Scan image with Trivy  2026-04-12T14:21:09Z
orders-api:9f86d08 (alpine 3.21.2)
Total: 1 (HIGH: 1, CRITICAL: 0)
+-----------+----------------+----------+-------------------+---------------+
|  LIBRARY  | VULNERABILITY  | SEVERITY | INSTALLED VERSION | FIXED VERSION |
+-----------+----------------+----------+-------------------+---------------+
| openssl   | CVE-2025-15467 | HIGH     | 3.3.2-r1          | 3.3.3-r0      |
+-----------+----------------+----------+-------------------+---------------+
Error: Process completed with exit code 1.`,
            whenToUse:
                'Whenever a CI check fails and you want the exact error trace directly in your terminal or pager.',
        },
        {
            id: 'trivy-image-scan-sbom',
            command: 'trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 ghcr.io/acme/api@sha256:9f86...',
            category: 'Artifacts & Security',
            level: 'beginner',
            description:
                'Scans an immutable OCI container digest for fixable OS and language library CVEs and fails non-zero when thresholds are breached.',
            flags: [
                { flag: '--severity <list>', meaning: 'Filter reported vulnerabilities by severity (e.g., HIGH,CRITICAL).' },
                { flag: '--ignore-unfixed', meaning: 'Fail only on vulnerabilities that have an available upstream fix.' },
                { flag: '--exit-code 1', meaning: 'Return exit code 1 when matching CVEs exist so CI blocks promotion.' },
                { flag: '--format cyclonedx -o sbom.cdx.json', meaning: 'Export a CycloneDX SBOM instead of a table report.' },
            ],
            exampleOutput: `ghcr.io/acme/api@sha256:9f86... (debian 12.10)
Total: 0 (HIGH: 0, CRITICAL: 0)

app/package-lock.json (npm)
Total: 0 (HIGH: 0, CRITICAL: 0)`,
            whenToUse:
                'In CI right after building an image (and before signing or pushing to production registries) to block known critical CVEs.',
        },
        {
            id: 'docker-buildx-cache-metadata',
            command: 'docker buildx build --cache-from type=registry,ref=ghcr.io/acme/api:buildcache --cache-to type=registry,ref=ghcr.io/acme/api:buildcache,mode=max --metadata-file meta.json --push -t ghcr.io/acme/api:sha-8c31a9f .',
            category: 'Artifacts & Security',
            level: 'beginner',
            description:
                'Builds a container with remote BuildKit full-stage caching and writes the resulting immutable SHA-256 digest into a machine-readable JSON metadata file.',
            flags: [
                { flag: '--cache-from / --cache-to', meaning: 'Import and export BuildKit layer caches across ephemeral CI runners.' },
                { flag: 'mode=max', meaning: 'Cache all intermediate multi-stage build layers, not only the final runtime stage.' },
                { flag: '--metadata-file <path>', meaning: 'Emit containerimage.digest and build metadata JSON for downstream signing and promotion.' },
                { flag: '--platform <list>', meaning: 'Build multi-arch manifests such as linux/amd64,linux/arm64.' },
            ],
            exampleOutput: `#12 [builder 4/5] RUN npm ci
#12 CACHED
#14 exporting to image
#14 pushing manifest for ghcr.io/acme/api:sha-8c31a9f@sha256:9f86d081884c7d65... done`,
            whenToUse:
                'In CI jobs running on ephemeral runners when you need fast incremental multi-stage builds and exact digest capture.',
        },
        {
            id: 'argocd-app-diff',
            command: 'argocd app diff orders-api-prod --server-side-diff',
            category: 'ArgoCD & GitOps',
            level: 'intermediate',
            description:
                'Computes the exact manifest diff between the target GitOps revision and live Kubernetes cluster state using server-side dry-run.',
            flags: [
                { flag: '--server-side-diff', meaning: 'Use Kubernetes server-side dry-run to avoid false positives from webhook mutations.' },
                { flag: '--revision <sha|branch>', meaning: 'Preview cluster impact of a PR branch or commit SHA before merging.' },
                { flag: '--hard-refresh', meaning: 'Bypass ArgoCD manifest cache and re-fetch commits directly from Git.' },
                { flag: '--exit-code', meaning: 'Return exit code 1 when drift exists (helpful in drift audit jobs).' },
            ],
            exampleOutput: `===== argoproj.io/Rollout orders-prod/orders-api ======
  spec:
    template:
      spec:
        containers:
        - name: orders-api
-         image: ghcr.io/acme/orders-api@sha256:4a1c...e901
+         image: ghcr.io/acme/orders-api@sha256:9f86...0a08`,
            whenToUse:
                'Before syncing a production release, when debugging OutOfSync drift, or in CI pull-request manifest preview checks.',
        },
        {
            id: 'argocd-app-sync',
            command: 'argocd app sync orders-api-prod --prune --server-side-apply',
            category: 'ArgoCD & GitOps',
            level: 'intermediate',
            description:
                'Triggers an immediate synchronization of an ArgoCD Application to its target Git revision, pruning removed objects safely.',
            flags: [
                { flag: '--prune', meaning: 'Delete live cluster objects that were removed from Git.' },
                { flag: '--dry-run', meaning: 'Validate the sync against the Kubernetes API server without mutating live state.' },
                { flag: '--resource <G:K:N>', meaning: 'Sync a single resource selectively during controlled recovery.' },
                { flag: '--server-side-apply', meaning: 'Use Kubernetes Server-Side Apply for clean field-ownership management.' },
            ],
            exampleOutput: `TIMESTAMP  GROUP        KIND     NAMESPACE    NAME        STATUS  HEALTH       MESSAGE
14:25:01   argoproj.io  Rollout  orders-prod  orders-api  Synced  Progressing  rollout.argoproj.io/orders-api configured
14:25:19   argoproj.io  Rollout  orders-prod  orders-api  Synced  Healthy      rollout.argoproj.io/orders-api ready

Name:               argocd/orders-api-prod
Sync Status:        Synced to main (8c31a9f)
Health Status:      Healthy`,
            whenToUse:
                'When auto-sync is disabled for manual production windows or when accelerating reconciliation immediately after a Git revert.',
        },
        {
            id: 'flux-reconcile-kustomization',
            command: 'flux reconcile kustomization orders-api-prod --with-source',
            category: 'ArgoCD & GitOps',
            level: 'intermediate',
            description:
                'Forces Flux to pull the latest GitRepository or OCIRepository artifact immediately and reconcile the target Kustomization.',
            flags: [
                { flag: '--with-source', meaning: 'Reconcile the upstream GitRepository/OCIRepository before applying manifests.' },
                { flag: '-n, --namespace <ns>', meaning: 'Namespace where the Flux Kustomization resides (default flux-system).' },
                { flag: '--timeout <duration>', meaning: 'Maximum wait time for readiness health checks (e.g., 5m).' },
            ],
            exampleOutput: `► annotating GitRepository gitops-config in flux-system namespace
✔ GitRepository annotated
◎ waiting for GitRepository reconciliation
✔ fetched revision main@sha1:8c31a9f402bc71e3...
► annotating Kustomization orders-api-prod in flux-system namespace
✔ Kustomization annotated
✔ applied revision main@sha1:8c31a9f402bc71e3...`,
            whenToUse:
                'On Flux-managed clusters right after merging a promotion PR or emergency rollback commit so you do not wait for the next poll interval.',
        },
        {
            id: 'kustomize-edit-set-image-digest',
            command: 'kustomize edit set image ghcr.io/acme/orders-api=ghcr.io/acme/orders-api@sha256:9f86d081...',
            category: 'ArgoCD & GitOps',
            level: 'intermediate',
            description:
                'Updates a Kustomize overlay kustomization.yaml deterministically to pin a new immutable OCI image digest for GitOps promotion.',
            flags: [
                { flag: 'old=new@sha256:...', meaning: 'Rewrites the matching image transformer entry cleanly without fragile sed regexes.' },
            ],
            exampleOutput: `# Resulting diff in apps/orders-api/overlays/prod/kustomization.yaml
images:
- name: ghcr.io/acme/orders-api
  digest: sha256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08`,
            whenToUse:
                'Inside automated CI promotion jobs or local GitOps PR scripts when bumping staging or production overlays to a verified digest.',
        },
        {
            id: 'argo-rollouts-watch',
            command: 'kubectl argo rollouts get rollout orders-api -n orders-prod -w',
            category: 'Progressive Delivery',
            level: 'advanced',
            description:
                'Streams real-time state of a Canary or Blue-Green Rollout including traffic weights, active ReplicaSets, and live AnalysisRun metrics.',
            flags: [
                { flag: '-w, --watch', meaning: 'Continuously refresh step countdowns, weights, and AnalysisRun evaluations.' },
                { flag: '-n, --namespace <ns>', meaning: 'Kubernetes namespace hosting the Rollout resource.' },
                { flag: '--no-color', meaning: 'Strip ANSI escape sequences when saving snapshots to incident timelines.' },
            ],
            exampleOutput: `Name:            orders-api
Namespace:       orders-prod
Status:          ◌ Progressing
Strategy:        Canary
  Step:          3/6
  SetWeight:     30
  ActualWeight:  30
Images:          ghcr.io/acme/orders-api@sha256:9f86... (canary)
                 ghcr.io/acme/orders-api@sha256:4a1c... (stable)
NAME                                  KIND         STATUS      AGE  INFO
⟳ orders-api                          Rollout      Progressing 90d
├──# revision:18
│  ├──⧉ orders-api-7f89c5b4d9         ReplicaSet   Healthy     4m   canary
│  └──α orders-api-7f89c5b4d9-18-2    AnalysisRun  Running     90s  ✔ 3
└──# revision:17
   └──⧉ orders-api-6b4d2c9a11         ReplicaSet   Healthy     4d   stable`,
            whenToUse:
                'During live Canary or Blue-Green production releases to monitor traffic steps and Prometheus AnalysisRun health.',
        },
        {
            id: 'argo-rollouts-promote-abort',
            command: 'kubectl argo rollouts abort orders-api -n orders-prod',
            category: 'Progressive Delivery',
            level: 'advanced',
            description:
                'Immediately aborts an in-progress Canary or Blue-Green rollout and restores 100% of live traffic to the stable ReplicaSet (use promote to advance paused steps).',
            flags: [
                { flag: 'abort', meaning: 'Halt rollout progression immediately and route 100% traffic back to stable pods.' },
                { flag: 'promote --full', meaning: 'Bypass remaining pauses/steps and complete promotion to 100% traffic.' },
                { flag: 'retry', meaning: 'Re-attempt an aborted rollout after fixing an external dependency or metric query.' },
            ],
            exampleOutput: `rollout 'orders-api' aborted`,
            whenToUse:
                'During an incident when a live canary exhibits customer impact before automated thresholds fire—follow with a GitOps revert commit.',
        },
        {
            id: 'cosign-verify-oidc',
            command: 'cosign verify --certificate-identity-regexp "^https://github\\.com/acme-org/platform-ci/\\.github/workflows/reusable-container-release\\.yml@refs/tags/v2\\..*$" --certificate-oidc-issuer "https://token.actions.githubusercontent.com" ghcr.io/acme/orders-api@sha256:9f86...',
            category: 'Supply Chain & SLSA',
            level: 'advanced',
            description:
                'Verifies a keyless Sigstore Cosign signature against an exact CI workflow OIDC identity and Rekor transparency log entry.',
            flags: [
                { flag: '--certificate-identity-regexp <re>', meaning: 'Regex matching the workflow URI and Git ref bound into the Fulcio certificate.' },
                { flag: '--certificate-oidc-issuer <url>', meaning: 'Expected OIDC token issuer URL (GitHub Actions, GitLab, etc.).' },
                { flag: 'cosign tree <image@digest>', meaning: 'List all attached signatures, SBOMs, and SLSA attestations for an OCI digest.' },
            ],
            exampleOutput: `Verification for ghcr.io/acme/orders-api@sha256:9f86... --
The following checks were performed on each of these signatures:
  - The cosign claims were validated
  - Existence of the claims in the transparency log was verified offline
  - The code-signing certificate was verified using trusted certificate authority certificates`,
            whenToUse:
                'When auditing artifact provenance manually or validating the exact identity regex before enforcing it in Kyverno policies.',
        },
        {
            id: 'cosign-copy-promote',
            command: 'cosign copy ghcr.io/acme/orders-api@sha256:9f86... 123456789012.dkr.ecr.us-east-1.amazonaws.com/orders-api@sha256:9f86...',
            category: 'Supply Chain & SLSA',
            level: 'advanced',
            description:
                'Promotes an immutable OCI image across registries while preserving its exact manifest digest, Cosign signatures, SBOMs, and SLSA attestations.',
            flags: [
                { flag: '-f, --force', meaning: 'Overwrite destination signature/attestation tags if re-syncing a mirror.' },
                { flag: '--only <sig,att,sbom>', meaning: 'Copy only specific OCI referrer artifact types when repairing missing metadata.' },
            ],
            exampleOutput: `Copying image manifest sha256:9f86...
Copying signature sha256:9f86....sig
Copying attestation sha256:9f86....att`,
            whenToUse:
                'When promoting signed images from a staging/build registry into an isolated production registry without breaking digest identity or Kyverno verification.',
        },
    ],
    comparisons: [
        {
            title: 'Push-Based CD vs Pull-Based GitOps',
            columns: ['Dimension', 'Push-Based CD', 'Pull-Based GitOps'],
            rows: [
                [
                    'Cluster Credentials',
                    'External CI runner stores cluster-admin kubeconfig or deploy tokens.',
                    'Cluster credentials stay inside the cluster; CI only opens Git PRs or pushes manifests.',
                ],
                [
                    'Network Exposure',
                    'Production Kubernetes API server must accept inbound connections from CI.',
                    'In-cluster controller makes outbound-only pulls to Git; API server stays private.',
                ],
                [
                    'Drift Detection',
                    'Blind to out-of-band kubectl edits until the next pipeline executes.',
                    'Continuously diffs live vs Git state and self-heals OutOfSync drift automatically.',
                ],
                [
                    'Rollback Speed & Safety',
                    'Re-running an old CI job risks rebuild drift or broken external dependencies.',
                    'git revert restores the exact prior @sha256 digest without rebuilding anything.',
                ],
                [
                    'Multi-Cluster Scale',
                    'CI loops sequentially across clusters with fragile imperative scripts.',
                    'ApplicationSets and per-cluster controllers reconcile fleets independently in parallel.',
                ],
            ],
        },
        {
            title: 'Blue-Green vs Canary Progressive Delivery',
            columns: ['Dimension', 'Blue-Green', 'Canary'],
            rows: [
                [
                    'Traffic Cutover',
                    'Atomic 0% -> 100% switch from Blue Service to Green Service.',
                    'Gradual weighted progression (e.g., 10% -> 30% -> 60% -> 100%) over minutes.',
                ],
                [
                    'Peak Compute Overhead',
                    'Roughly 2x steady-state replicas required while both stacks run.',
                    'Low overhead—typically 5–20% extra canary pods during rollout steps.',
                ],
                [
                    'Blast Radius',
                    'Bugs escaping preview tests impact 100% of users until traffic flips back.',
                    'Contained to the small initial traffic slice while automated SLI gates evaluate.',
                ],
                [
                    'Routing Prerequisites',
                    'Works with standard Kubernetes Services; no weighted Ingress or mesh needed.',
                    'Requires weighted routing via Ingress controller, Gateway API, or service mesh.',
                ],
                [
                    'Best-Fit Workloads',
                    'APIs or UIs where mixed versions cannot coexist or full preview QA is required.',
                    'Stateless high-traffic microservices where live SLO telemetry validates each step.',
                ],
            ],
        },
        {
            title: 'Static Cloud Keys vs OIDC Federation',
            columns: ['Dimension', 'Static Cloud Keys', 'OIDC Federation'],
            rows: [
                [
                    'Credential Lifetime',
                    'Long-lived (months or years) until manually rotated or revoked.',
                    'Ephemeral session tokens expiring automatically in 15–60 minutes.',
                ],
                [
                    'Secret Storage',
                    'Stored in CI repository/org secret vaults; vulnerable to sprawl and exfiltration.',
                    'Zero static cloud secrets stored anywhere in CI configuration.',
                ],
                [
                    'Trust Scope Granularity',
                    'Coarse IAM user permissions shared across branches, tags, and workflows.',
                    'Fine-grained JWT claims scoping access by exact repo, branch, environment, and workflow ref.',
                ],
                [
                    'Rotation Overhead',
                    'Requires scheduled rotation workflows and outage-prone key cutovers.',
                    'Zero rotation overhead; fresh credentials are minted per job invocation.',
                ],
                [
                    'Audit Attribution',
                    'CloudTrail logs show a generic shared CI IAM user name.',
                    'CloudTrail session names trace directly back to the exact repo, commit, and workflow run.',
                ],
            ],
        },
    ],
    commonPitfalls: [
        {
            mistake: 'Rebuilding container images separately for dev, staging, and production',
            whyItHappens:
                'Teams bake environment URLs or feature flags at build time (e.g., Docker build-args) or trigger separate build jobs per branch merge.',
            betterPractice:
                'Build the OCI image once per commit, inject all environment configuration at runtime via ConfigMaps/Secrets, and promote the exact @sha256:... digest across every overlay.',
        },
        {
            mistake: 'Pinning third-party GitHub Actions to mutable tags like @v4 instead of commit SHAs',
            whyItHappens:
                'Major version tags are short and widely copied from quickstart snippets, obscuring the fact that mutable tags can be retargeted if an upstream action repo is compromised.',
            betterPractice:
                'Pin every third-party Action to its immutable 40-character commit SHA (with a trailing version comment) and automate routine updates via Renovate or Dependabot.',
        },
        {
            mistake: 'Storing static cloud IAM keys or production kubeconfigs inside CI secrets',
            whyItHappens:
                'Generating an IAM user key or exporting a service-account kubeconfig feels faster during initial setup than configuring OIDC trust policies and pull-based GitOps.',
            betterPractice:
                'Use OIDC workload identity federation with tight repo/environment trust claims for cloud access, and run an in-cluster GitOps controller (ArgoCD or Flux) so CI never holds cluster credentials.',
        },
        {
            mistake: 'Hardcoding spec.replicas in Git alongside a live HorizontalPodAutoscaler',
            whyItHappens:
                'Developers copy a base Deployment or Rollout template containing replicas: 3 and later add an HPA without realizing both controllers now fight over the same field.',
            betterPractice:
                'Omit spec.replicas from HPA-managed manifests or configure ArgoCD ignoreDifferences with RespectIgnoreDifferences=true on /spec/replicas.',
        },
        {
            mistake: 'Enabling automated canary rollbacks without backward-compatible database migrations',
            whyItHappens:
                'Teams focus exclusively on Kubernetes traffic routing and Prometheus AnalysisTemplates, forgetting that a destructive DROP COLUMN or column rename runs before the canary fails.',
            betterPractice:
                'Adopt expand-and-contract migrations strictly: add new nullable columns first, deploy dual-read/dual-write code, verify production stability, and drop obsolete columns only in a subsequent release.',
        },
    ],
};
