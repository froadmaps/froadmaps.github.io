import type { RoadmapTopic } from '../../../types/roadmap';

export const cicdGitopsTopic: RoadmapTopic = {
    id: 'cicd-gitops',
    order: 7,
    phase: 'Phase 2 · Containers, Data & Delivery',
    title: 'CI/CD Pipelines & GitOps',
    shortTitle: 'CI/CD & GitOps',
    tagline:
        'Ship immutable, signed artifacts through fast pipelines and reconcile production declaratively with GitOps and progressive delivery.',
    estimatedWeeks: '3–4 weeks',
    overview:
        'Modern software delivery decouples artifact creation from environment convergence. Continuous Integration (CI) validates changes quickly, enforces automated quality and security gates, and produces an immutable, verifiable artifact once per commit. Continuous Delivery and GitOps reconcile declarative environment state continuously from Git without handing cluster credentials to CI runners. Progression moves from foundational lint-test-build pipelines and immutable versioning, through cached matrix builds, keyless OIDC federation, reusable templates, and pull-based GitOps controllers, to metric-driven progressive rollouts, fleet-scale ApplicationSets, hermetic SLSA builds, and DORA delivery telemetry.',
    foundationalOutcome:
        'Author deterministic GitHub Actions or GitLab CI pipelines with fail-fast triggers, automated linting and test quality gates, artifact uploads, Semantic Versioning, and build-once immutable OCI image digests ready for environment promotion.',
    intermediateOutcome:
        'Accelerate CI with lockfile and BuildKit layer caching, parallel matrix builds, and PR concurrency controls; eliminate static cloud credentials via OIDC workload identity federation; standardize pipelines with reusable workflow templates; and operate pull-based GitOps reconciliation with ArgoCD or Flux.',
    advancedOutcome:
        'Orchestrate automated Canary and Blue-Green rollouts backed by live SLO telemetry in Argo Rollouts; scale multi-environment promotion, monorepo change detection, and dynamic PR previews with ApplicationSets; and harden delivery end-to-end using ephemeral runners, hermetic builds, keyless Cosign/SLSA provenance, and DORA metrics.',
    prerequisites: [
        'Git branching strategies, pull requests, commit SHA immutability, and Semantic Versioning',
        'Container multi-stage builds, OCI registries, and content-addressable SHA-256 digests',
        'Kubernetes Deployments, Services, Ingress or Gateway API routing, Kustomize overlays, and Helm charts',
    ],
    coreTools: [
        'GitHub Actions',
        'GitLab CI',
        'Docker Buildx',
        'ArgoCD',
        'FluxCD',
        'Argo Rollouts',
        'Kustomize',
        'Trivy',
        'Cosign (Sigstore)',
        'SLSA Provenance',
    ],
    skills: [
        {
            id: 'cicd-pipeline-fundamentals',
            title: 'CI Pipeline Fundamentals: Triggers, Jobs, Steps & Fast Feedback',
            level: 'beginner',
            estimatedHours: 6,
            summary:
                'Structure clean, deterministic CI pipelines that react to Git events, surface failures within minutes, and isolate build outputs as reproducible job artifacts.',
            keyPoints: [
                'Configure precise event triggers (push, pull_request, workflow_dispatch, tags) and branch/path filters so pipelines run only when relevant code changes.',
                'Model pipelines as directed acyclic graphs (jobs linked with needs:) so independent checks execute in parallel while downstream packaging waits on upstream verification.',
                'Fail fast by placing sub-minute checks (formatting, linting, static type checking) before heavier unit tests, integration suites, and container builds.',
                'Pass build outputs, JUnit XML test reports, and coverage bundles cleanly between jobs using explicit workflow artifacts with bounded retention windows.',
            ],
            commandsOrTools: [
                'GitHub Actions (on, jobs, steps, needs, upload-artifact)',
                'GitLab CI (stages, rules, needs, artifacts)',
                'gh run watch / gh run view',
                'act (local workflow execution)',
            ],
        },
        {
            id: 'cicd-test-lint-quality-gates',
            title: 'Test Automation, Linting & Pull-Request Quality Gates',
            level: 'beginner',
            estimatedHours: 7,
            summary:
                'Enforce consistent code quality, test reliability, and baseline security hygiene automatically on every pull request before merge.',
            keyPoints: [
                'Gate pull requests with required status checks covering formatting, linting, static typing, unit tests, and contract or integration tests.',
                'Run containerized ephemeral dependencies (PostgreSQL, Redis, LocalStack) via CI service containers or Testcontainers so integration tests stay deterministic and isolated.',
                'Shift security left by adding fast secret scanning (Gitleaks) and SAST rules (Semgrep, CodeQL) directly into PR workflows with SARIF reporting.',
                'Quarantine and track flaky tests aggressively so developers trust red builds instead of clicking "Re-run failed jobs" blindly.',
            ],
            commandsOrTools: [
                'Branch protection & required status checks',
                'GitHub Actions services / GitLab services',
                'Testcontainers',
                'Gitleaks / Semgrep / SARIF uploads',
            ],
        },
        {
            id: 'cicd-immutable-artifacts-semver',
            title: 'Immutable Artifacts, Semantic Versioning & Registry Promotion',
            level: 'beginner',
            estimatedHours: 7,
            summary:
                'Implement "build once, promote many" by publishing immutable, versioned OCI artifacts referenced by cryptographic SHA-256 digests across every environment.',
            keyPoints: [
                'Compile and package an artifact exactly once per commit, injecting environment differences exclusively through runtime configuration rather than per-environment rebuilds.',
                'Apply Semantic Versioning (MAJOR.MINOR.PATCH) alongside Git SHA tags for human traceability, while pinning deployment manifests to immutable @sha256:... digests.',
                'Enable registry tag immutability policies in ECR, GAR, ACR, or GHCR so published release tags can never be silently overwritten.',
                'Scan built images with Trivy before promotion and retain SBOM manifests (CycloneDX or SPDX) alongside the published digest.',
            ],
            commandsOrTools: [
                'docker buildx build (--metadata-file / digest output)',
                'crane / skopeo (registry inspection & promotion)',
                'Semantic Versioning (SemVer 2.0.0) & release-please',
                'Trivy (CVE scanning & SBOM generation)',
            ],
        },
        {
            id: 'cicd-caching-matrix-concurrency',
            title: 'Dependency & Layer Caching, Matrix Builds & Concurrency Control',
            level: 'intermediate',
            estimatedHours: 8,
            summary:
                'Cut pipeline duration and runner spend dramatically using lockfile-keyed caches, remote BuildKit layer caches, matrix fan-out, and PR concurrency cancellation.',
            keyPoints: [
                'Cache package manager stores (npm, pip/uv, Go module cache, Cargo, Maven) keyed on exact lockfile hashes with scoped restore-keys fallback.',
                'Configure Docker Buildx remote cache backends (type=gha or OCI registry cache with mode=max) and order Dockerfile layers from least to most frequently changed.',
                'Fan out multi-version test matrices, sharded integration suites, and multi-architecture builds (linux/amd64, linux/arm64) via strategy.matrix or GitLab parallel:matrix.',
                'Enforce PR concurrency groups with cancel-in-progress: true while keeping default-branch release runs serialized (cancel-in-progress: false) to prevent partial deployments.',
            ],
            commandsOrTools: [
                'actions/cache & setup-* built-in caching',
                'docker/setup-buildx-action & cache-from / cache-to',
                'strategy.matrix & fail-fast',
                'concurrency groups & GitLab resource_group',
            ],
        },
        {
            id: 'cicd-oidc-reusable-workflows',
            title: 'Keyless Cloud Auth (OIDC) & Reusable Workflow Templates',
            level: 'intermediate',
            estimatedHours: 9,
            summary:
                'Eliminate static cloud credentials with short-lived OIDC federation and standardize CI/CD across dozens of repositories using versioned reusable templates.',
            keyPoints: [
                'Replace static AWS IAM keys, GCP JSON keys, and Azure client secrets with OpenID Connect (OIDC) workload identity federation minting ephemeral per-job tokens.',
                'Lock down IAM trust policies on exact subject claims (repository, branch, or protected environment) and set least-privilege top-level permissions: contents: read.',
                'Pin every third-party Action or container image used in CI to an immutable 40-character commit SHA or SHA-256 digest and automate bumps with Renovate or Dependabot.',
                'Centralize build, scan, and release pipelines in GitHub reusable workflows (workflow_call), composite actions, or GitLab CI/CD Components so platform fixes roll out once.',
            ],
            commandsOrTools: [
                'GitHub OIDC (id-token: write) & GitLab ID tokens',
                'AWS STS AssumeRoleWithWebIdentity / GCP WIF',
                'workflow_call & composite actions',
                'GitLab CI/CD Components (include:component)',
            ],
        },
        {
            id: 'cicd-gitops-argocd-flux',
            title: 'Pull-Based GitOps with ArgoCD or Flux',
            level: 'intermediate',
            estimatedHours: 10,
            summary:
                'Operate in-cluster continuous reconciliation loops that pull declarative Kubernetes manifests from Git, detect drift automatically, and enforce strict cluster boundaries.',
            keyPoints: [
                'Apply all four OpenGitOps principles—declarative, versioned and immutable, pulled automatically, and continuously reconciled—so CI never needs kubeconfig credentials.',
                'Configure sync policies intentionally: selfHeal reverts manual kubectl drift, prune deletes orphaned resources (protect stateful PVCs with Prune=false), and ServerSideApply avoids field-ownership conflicts.',
                'Resolve noisy OutOfSync diffs by configuring ignoreDifferences for controller-mutated fields like HPA-managed /spec/replicas and inspecting custom health checks.',
                'Separate the application source repository from the GitOps environment repository (Two-Repo pattern) to isolate production approval rules and prevent CI trigger loops.',
            ],
            commandsOrTools: [
                'ArgoCD (Application, AppProject, syncPolicy, ignoreDifferences)',
                'argocd app diff / sync / rollback',
                'FluxCD (GitRepository, OCIRepository, Kustomization, HelmRelease)',
                'flux reconcile / flux get all',
            ],
        },
        {
            id: 'cicd-progressive-delivery',
            title: 'Progressive Delivery: Canary, Blue-Green & Automated Analysis',
            level: 'advanced',
            estimatedHours: 10,
            summary:
                'Decouple code deployment from live user exposure by shifting traffic incrementally and wiring real-time SLI metrics to promote or abort rollouts automatically.',
            keyPoints: [
                'Select the right release strategy per workload: Blue-Green for atomic cutover and full preview smoke testing without mixed versions; Canary for minimal blast radius and low compute overhead.',
                'Integrate Argo Rollouts or Flagger with NGINX Ingress, Gateway API HTTPRoute, or service meshes (Istio, Cilium, Envoy Gateway) for fine-grained weighted traffic splitting.',
                'Attach Prometheus, Datadog, or CloudWatch AnalysisTemplates measuring HTTP 5xx error rates and p99 latency so regressions auto-abort within minutes without manual paging.',
                'Design backward-compatible expand-and-contract database migrations and API contracts so rolling back to version N-1 never breaks against live data.',
            ],
            commandsOrTools: [
                'Argo Rollouts (Rollout, AnalysisTemplate, AnalysisRun)',
                'kubectl argo rollouts get / promote / abort / undo',
                'Flagger (Canary CRD)',
                'Gateway API HTTPRoute / Istio VirtualService',
            ],
        },
        {
            id: 'cicd-multienv-applicationsets-monorepo',
            title: 'Multi-Environment Promotion, ApplicationSets & Monorepo Change Detection',
            level: 'advanced',
            estimatedHours: 9,
            summary:
                'Scale declarative delivery across many clusters, environments, and monorepo services with automated promotion PRs, dynamic generators, and path-aware pipelines.',
            keyPoints: [
                'Drive fleet-wide cluster onboarding and environment generation using ArgoCD ApplicationSets (Git directory, cluster, matrix, and pullRequest generators) rather than hand-crafting Applications.',
                'Spin up ephemeral PR preview environments automatically on pull request open and garbage-collect all namespaces and ingresses when the PR closes.',
                'Keep monorepo CI fast using affected-target path filtering (dorny/paths-filter, GitLab rules:changes, Bazel/Turborepo/Nx) so only modified services rebuild and test.',
                'Promote verified digests cleanly across dev -> staging -> prod overlays via automated GitOps pull requests, Kargo stages, or GitOps promoter controllers with full audit history.',
            ],
            commandsOrTools: [
                'ArgoCD ApplicationSet (git, cluster, matrix, pullRequest generators)',
                'Kustomize overlays & Helmfile',
                'Kargo / Renovate / ArgoCD Image Updater',
                'Path filters & affected-graph task runners',
            ],
        },
        {
            id: 'cicd-ephemeral-hermetic-slsa-dora',
            title: 'Ephemeral Runners, Hermetic Builds, SLSA Provenance & Delivery Metrics (DORA)',
            level: 'advanced',
            estimatedHours: 10,
            summary:
                'Harden build infrastructure against supply-chain tampering with single-use runners and verifiable SLSA provenance while measuring delivery performance using DORA metrics.',
            keyPoints: [
                'Operate ephemeral, autoscaling self-hosted runners (GitHub Actions Runner Controller on Kubernetes or GitLab Kubernetes Executor) so every job gets a clean, isolated environment destroyed immediately after exit.',
                'Pursue hermetic, reproducible builds by pinning base images by digest, vendoring or mirroring dependencies, and disabling unverified network fetches during compilation.',
                'Generate signed SLSA build provenance attestations and keyless Sigstore Cosign signatures bound to OIDC workflow identity, then enforce verification at cluster admission with Kyverno or OPA Gatekeeper.',
                'Instrument the four DORA metrics—Deployment Frequency, Lead Time for Changes, Change Failure Rate, and Time to Restore Service—to identify delivery bottlenecks objectively.',
            ],
            commandsOrTools: [
                'Actions Runner Controller (ARC) / GitLab Runner',
                'Sigstore Cosign (Fulcio & Rekor) & actions/attest-build-provenance',
                'Kyverno verifyImages / Sigstore Policy Controller',
                'DORA metrics (Four Keys / OpenTelemetry CI telemetry)',
            ],
        },
    ],
    examples: [
        {
            id: 'gha-ci-fundamentals-quality-gates',
            title: 'GitHub Actions CI with Quality Gates, Service Containers & Immutable SemVer Build',
            level: 'beginner',
            language: 'yaml',
            filename: '.github/workflows/ci.yml',
            description:
                'A foundational fail-fast CI pipeline demonstrating path filtering, parallel lint and test jobs, a PostgreSQL service container for integration tests, artifact upload, and immutable SHA/SemVer image publishing.',
            code: `name: CI Quality Gates & Build

on:
    push:
        branches: ["main"]
        tags: ["v*.*.*"]
    pull_request:
        branches: ["main"]
        paths-ignore:
            - "docs/**"
            - "**/*.md"

concurrency:
    group: \${{ github.workflow }}-\${{ github.ref }}
    cancel-in-progress: \${{ github.event_name == 'pull_request' }}

permissions:
    contents: read

jobs:
    lint-and-typecheck:
        name: Lint & Typecheck
        runs-on: ubuntu-latest
        steps:
            - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
            - uses: actions/setup-node@39370e3970a6d050c480ffad7ff0ed4d3fdee5af # v4.1.0
              with:
                  node-version: "22"
                  cache: "npm"
            - run: npm ci
            - run: npm run lint
            - run: npm run typecheck

    integration-tests:
        name: Unit & Integration Tests
        runs-on: ubuntu-latest
        services:
            postgres:
                image: postgres:16.6-alpine
                env:
                    POSTGRES_USER: app
                    POSTGRES_PASSWORD: testpassword
                    POSTGRES_DB: orders_test
                ports:
                    - 5432:5432
                options: >-
                    --health-cmd pg_isready
                    --health-interval 5s
                    --health-timeout 3s
                    --health-retries 5
        env:
            DATABASE_URL: postgres://app:testpassword@localhost:5432/orders_test
        steps:
            - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
            - uses: actions/setup-node@39370e3970a6d050c480ffad7ff0ed4d3fdee5af # v4.1.0
              with:
                  node-version: "22"
                  cache: "npm"
            - run: npm ci
            - run: npm test -- --ci --coverage --reporters=default --reporters=jest-junit
            - name: Upload test & coverage artifacts
              if: always()
              uses: actions/upload-artifact@ea165f8d65b6e75b540449e92b4886f43607fa02 # v4.6.2
              with:
                  name: test-reports
                  path: |
                      junit.xml
                      coverage/
                  retention-days: 14

    package-image:
        name: Build Immutable OCI Artifact
        needs: [lint-and-typecheck, integration-tests]
        runs-on: ubuntu-latest
        permissions:
            contents: read
            packages: write
        outputs:
            image_digest: \${{ steps.build.outputs.digest }}
        steps:
            - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
            - uses: docker/setup-buildx-action@b5ca514318bd6ebac0fb2aedd5d36ec1b5c232a2 # v3.10.0
            - name: Extract SemVer & SHA tags
              id: meta
              uses: docker/metadata-action@902fa8ec7d6ecbf8d84d538b9b233a880e428804 # v5.7.0
              with:
                  images: ghcr.io/\${{ github.repository }}
                  tags: |
                      type=sha,prefix=sha-
                      type=semver,pattern={{version}}
                      type=semver,pattern={{major}}.{{minor}}
            - name: Log in to GHCR on default branch or release tags
              if: github.event_name == 'push'
              uses: docker/login-action@74a5d142397b4f367a81961eba4e8cd7edddf772 # v3.4.0
              with:
                  registry: ghcr.io
                  username: \${{ github.actor }}
                  password: \${{ secrets.GITHUB_TOKEN }}
            - name: Build and optionally push immutable image
              id: build
              uses: docker/build-push-action@ca878d92e5e4d5050fbe4b17130f14a0933f9324 # v6.6.0
              with:
                  context: .
                  push: \${{ github.event_name == 'push' }}
                  tags: \${{ steps.meta.outputs.tags }}
                  labels: \${{ steps.meta.outputs.labels }}
                  cache-from: type=gha
                  cache-to: type=gha,mode=max`,
        },
        {
            id: 'gitlab-ci-dag-buildx-matrix',
            title: 'GitLab CI DAG Pipeline with Matrix Tests & Multi-Arch Buildx Release',
            level: 'beginner',
            language: 'yaml',
            filename: '.gitlab-ci.yml',
            description:
                'A GitLab CI pipeline using DAG execution (needs:) so jobs start immediately when their direct prerequisites finish, paired with parallel matrix tests, lockfile caching, and multi-arch OCI image packaging.',
            code: `workflow:
    rules:
        - if: \$CI_PIPELINE_SOURCE == "merge_request_event"
        - if: \$CI_COMMIT_BRANCH == \$CI_DEFAULT_BRANCH
        - if: \$CI_COMMIT_TAG =~ /^v[0-9]+\\.[0-9]+\\.[0-9]+$/

stages:
    - verify
    - package
    - scan

default:
    interruptible: true

lint:
    stage: verify
    image: golang:1.23-alpine
    script:
        - go vet ./...
        - test -z "\$(gofmt -l .)"

unit-test:
    stage: verify
    image: golang:\${GO_VERSION}-alpine
    parallel:
        matrix:
            - GO_VERSION: ["1.22", "1.23"]
    cache:
        key:
            files:
                - go.sum
        paths:
            - .cache/go-mod
    variables:
        GOPATH: \$CI_PROJECT_DIR/.cache/go-mod
    script:
        - go test -race -coverprofile=coverage.out ./...
    artifacts:
        when: always
        expire_in: 7 days
        paths:
            - coverage.out

build-oci:
    stage: package
    needs:
        - job: lint
        - job: unit-test
    image: docker:27.4-cli
    services:
        - docker:27.4-dind
    variables:
        IMAGE_REF: \$CI_REGISTRY_IMAGE:\$CI_COMMIT_SHORT_SHA
        CACHE_REF: \$CI_REGISTRY_IMAGE:buildcache
    before_script:
        - echo "\$CI_REGISTRY_PASSWORD" | docker login \$CI_REGISTRY -u \$CI_REGISTRY_USER --password-stdin
        - docker buildx create --use --name multiarch
    script:
        - |
            docker buildx build \\
                --platform linux/amd64,linux/arm64 \\
                --cache-from type=registry,ref=\$CACHE_REF \\
                --cache-to type=registry,ref=\$CACHE_REF,mode=max \\
                --metadata-file metadata.json \\
                --tag \$IMAGE_REF \\
                --push .
        - DIGEST=\$(jq -r '.["containerimage.digest"]' metadata.json)
        - echo "IMAGE_DIGEST=\$CI_REGISTRY_IMAGE@\$DIGEST" > build.env
    artifacts:
        reports:
            dotenv: build.env
    rules:
        - if: \$CI_COMMIT_BRANCH == \$CI_DEFAULT_BRANCH
        - if: \$CI_COMMIT_TAG =~ /^v[0-9]+\\.[0-9]+\\.[0-9]+$/

trivy-scan:
    stage: scan
    needs:
        - job: build-oci
          artifacts: true
    image:
        name: aquasec/trivy:0.59.1
        entrypoint: [""]
    script:
        - trivy image --exit-code 1 --ignore-unfixed --severity HIGH,CRITICAL "\$IMAGE_DIGEST"`,
        },
        {
            id: 'gha-reusable-oidc-sign-workflow',
            title: 'Reusable GitHub Actions Workflow with AWS OIDC, Trivy, Cosign & SLSA Provenance',
            level: 'intermediate',
            language: 'yaml',
            filename: '.github/workflows/reusable-container-release.yml',
            description:
                'Centralized platform workflow (workflow_call) that assumes an AWS role via keyless OIDC, builds with BuildKit caching, gates on Trivy CVEs, signs the immutable digest with Cosign, and attaches SLSA provenance.',
            code: `name: Reusable Hardened Container Release

on:
    workflow_call:
        inputs:
            ecr_repository:
                description: "Target ECR repository name"
                required: true
                type: string
            aws_region:
                description: "AWS region hosting ECR"
                required: false
                type: string
                default: "us-east-1"
            aws_role_arn:
                description: "IAM Role ARN configured with GitHub OIDC trust"
                required: true
                type: string
            push_image:
                description: "Push, sign, and attest image (true on main/tags)"
                required: false
                type: boolean
                default: false
        outputs:
            image_ref:
                description: "Full immutable image@sha256 digest reference"
                value: \${{ jobs.release.outputs.image_ref }}

permissions:
    contents: read

jobs:
    release:
        runs-on: ubuntu-latest
        permissions:
            contents: read
            id-token: write
            attestations: write
            security-events: write
        outputs:
            image_ref: \${{ steps.digest.outputs.image_ref }}
        steps:
            - name: Checkout caller repository
              uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2

            - name: Set up Docker Buildx
              uses: docker/setup-buildx-action@b5ca514318bd6ebac0fb2aedd5d36ec1b5c232a2 # v3.10.0

            - name: Build local image for pre-push Trivy gate
              uses: docker/build-push-action@ca878d92e5e4d5050fbe4b17130f14a0933f9324 # v6.6.0
              with:
                  context: .
                  load: true
                  tags: \${{ inputs.ecr_repository }}:\${{ github.sha }}
                  cache-from: type=gha,scope=\${{ inputs.ecr_repository }}
                  cache-to: type=gha,scope=\${{ inputs.ecr_repository }},mode=max

            - name: Scan image with Trivy before pushing
              uses: aquasecurity/trivy-action@915b19bbe73b91a6cf82a1eba12b0eb0451b3898 # 0.28.0
              with:
                  image-ref: \${{ inputs.ecr_repository }}:\${{ github.sha }}
                  format: table
                  exit-code: "1"
                  ignore-unfixed: true
                  severity: CRITICAL,HIGH

            - name: Assume AWS role via OIDC (zero static keys)
              if: inputs.push_image
              uses: aws-actions/configure-aws-credentials@ececac1a45f3b08a01d2dd070d28d111c5fe6722 # v4.1.0
              with:
                  role-to-assume: \${{ inputs.aws_role_arn }}
                  aws-region: \${{ inputs.aws_region }}

            - name: Log in to Amazon ECR
              if: inputs.push_image
              id: ecr
              uses: aws-actions/amazon-ecr-login@062b18b96a7aff071d4dc91bc00c4c1a7945b076 # v2.0.1

            - name: Push immutable image with SBOM
              if: inputs.push_image
              id: push
              uses: docker/build-push-action@ca878d92e5e4d5050fbe4b17130f14a0933f9324 # v6.6.0
              with:
                  context: .
                  push: true
                  sbom: true
                  tags: \${{ steps.ecr.outputs.registry }}/\${{ inputs.ecr_repository }}:\${{ github.sha }}
                  cache-from: type=gha,scope=\${{ inputs.ecr_repository }}

            - name: Record immutable digest reference
              if: inputs.push_image
              id: digest
              run: |
                  echo "image_ref=\${{ steps.ecr.outputs.registry }}/\${{ inputs.ecr_repository }}@\${{ steps.push.outputs.digest }}" >> "\$GITHUB_OUTPUT"

            - name: Install Cosign
              if: inputs.push_image
              uses: sigstore/cosign-installer@d7d6bc7722e3daa8354c50bcb52f4837da5e9b6a # v3.8.0

            - name: Keyless sign digest via Sigstore OIDC
              if: inputs.push_image
              run: cosign sign --yes "\${{ steps.digest.outputs.image_ref }}"

            - name: Generate SLSA Build Provenance Attestation
              if: inputs.push_image
              uses: actions/attest-build-provenance@c074443f1aee8d4aeeae555aebba3282517141b2 # v2.2.0
              with:
                  subject-name: \${{ steps.ecr.outputs.registry }}/\${{ inputs.ecr_repository }}
                  subject-digest: \${{ steps.push.outputs.digest }}
                  push-to-registry: true`,
        },
        {
            id: 'argocd-application-kustomize-gitops',
            title: 'ArgoCD Application & Kustomize Multi-Environment GitOps Repository',
            level: 'intermediate',
            language: 'yaml',
            filename: 'gitops/clusters/prod/orders-api-app.yaml',
            description:
                'Declarative ArgoCD Application reconciling a Kustomize production overlay pinned to an immutable image digest, with automated drift self-healing, Server-Side Apply, retry backoff, and HPA diff exclusions.',
            fileTree: {
                title: 'Two-Repo GitOps Environment Repository',
                root: 'k8s-gitops-config/',
                caption: 'Base manifests stay environment-agnostic while overlays pin immutable @sha256 digests per stage.',
                nodes: [
                    {
                        name: 'apps',
                        kind: 'folder',
                        children: [
                            {
                                name: 'orders-api',
                                kind: 'folder',
                                children: [
                                    {
                                        name: 'base',
                                        kind: 'folder',
                                        children: [
                                            { name: 'kustomization.yaml', kind: 'file' },
                                            { name: 'rollout.yaml', kind: 'file', comment: 'Workload spec without env secrets' },
                                            { name: 'service.yaml', kind: 'file' },
                                            { name: 'hpa.yaml', kind: 'file' },
                                        ],
                                    },
                                    {
                                        name: 'overlays',
                                        kind: 'folder',
                                        children: [
                                            {
                                                name: 'staging',
                                                kind: 'folder',
                                                children: [
                                                    { name: 'kustomization.yaml', kind: 'file', comment: 'Staging image digest & patches' },
                                                ],
                                            },
                                            {
                                                name: 'prod',
                                                kind: 'folder',
                                                highlight: true,
                                                children: [
                                                    { name: 'kustomization.yaml', kind: 'file', highlight: true, comment: 'Promoted @sha256 digest' },
                                                    { name: 'pdb.yaml', kind: 'file', comment: 'Production PodDisruptionBudget' },
                                                ],
                                            },
                                        ],
                                    },
                                ],
                            },
                        ],
                    },
                    {
                        name: 'clusters',
                        kind: 'folder',
                        children: [
                            {
                                name: 'prod',
                                kind: 'folder',
                                children: [
                                    { name: 'orders-api-app.yaml', kind: 'file', highlight: true, comment: 'ArgoCD Application manifest' },
                                ],
                            },
                        ],
                    },
                ],
            },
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
    ignoreDifferences:
        - group: argoproj.io
          kind: Rollout
          jsonPointers:
              - /spec/replicas
---
# apps/orders-api/overlays/prod/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: orders-prod
resources:
    - ../../base
    - pdb.yaml
images:
    - name: ghcr.io/acme-org/orders-api
      digest: sha256:4f8a1c9b2e7d0a6b3c5f8e1a9d4c2b7e6f0a1d2c3b4e5f6a7b8c9d0e1f2a3b4c`,
        },
        {
            id: 'argo-rollouts-canary-prometheus',
            title: 'Argo Rollouts Canary Strategy with Automated Prometheus SLO Analysis',
            level: 'advanced',
            language: 'yaml',
            filename: 'apps/orders-api/base/rollout.yaml',
            description:
                'Progressive Canary rollout shifting traffic incrementally (10% -> 30% -> 60% -> 100%) while continuously querying Prometheus error rate and p99 latency, automatically aborting back to the stable ReplicaSet if SLOs degrade.',
            code: `apiVersion: argoproj.io/v1alpha1
kind: AnalysisTemplate
metadata:
    name: orders-api-slo-gate
spec:
    args:
        - name: service-name
    metrics:
        - name: http-success-rate
          interval: 30s
          count: 4
          failureLimit: 1
          successCondition: len(result) > 0 && result[0] >= 0.995
          provider:
              prometheus:
                  address: http://prometheus-operated.monitoring.svc:9090
                  query: |
                      sum(rate(http_requests_total{service="{{args.service-name}}",status!~"5.."}[2m]))
                      /
                      clamp_min(sum(rate(http_requests_total{service="{{args.service-name}}"}[2m])), 1e-6)
        - name: http-p99-latency-ms
          interval: 30s
          count: 4
          failureLimit: 1
          successCondition: len(result) > 0 && result[0] <= 250
          provider:
              prometheus:
                  address: http://prometheus-operated.monitoring.svc:9090
                  query: |
                      1000 * histogram_quantile(
                          0.99,
                          sum(rate(http_request_duration_seconds_bucket{service="{{args.service-name}}"}[2m])) by (le)
                      )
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
                    - templateName: orders-api-slo-gate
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
        {
            id: 'argocd-applicationset-pr-previews',
            title: 'ArgoCD ApplicationSet for Ephemeral PR Preview Environments',
            level: 'advanced',
            language: 'yaml',
            filename: 'platform/argocd/applicationsets/pr-previews.yaml',
            description:
                'ArgoCD ApplicationSet using the pullRequest generator to deploy isolated preview namespaces per labeled PR automatically and prune every resource once the PR merges or closes.',
            fileTree: {
                title: 'Monorepo Platform & Preview Layout',
                root: 'platform-gitops/',
                caption: 'One ApplicationSet reconciles dozens of ephemeral PR environments from a shared preview chart.',
                nodes: [
                    {
                        name: 'platform',
                        kind: 'folder',
                        children: [
                            {
                                name: 'argocd',
                                kind: 'folder',
                                children: [
                                    {
                                        name: 'applicationsets',
                                        kind: 'folder',
                                        children: [
                                            { name: 'fleet-matrix.yaml', kind: 'file', comment: 'Cluster x env production generator' },
                                            { name: 'pr-previews.yaml', kind: 'file', highlight: true, comment: 'Dynamic PR preview generator' },
                                        ],
                                    },
                                ],
                            },
                        ],
                    },
                    {
                        name: 'charts',
                        kind: 'folder',
                        children: [
                            {
                                name: 'web-preview',
                                kind: 'folder',
                                children: [
                                    { name: 'Chart.yaml', kind: 'file' },
                                    { name: 'values.yaml', kind: 'file', comment: 'Default resource quotas & TTL' },
                                    { name: 'templates', kind: 'folder', defaultCollapsed: true },
                                ],
                            },
                        ],
                    },
                ],
            },
            code: `apiVersion: argoproj.io/v1alpha1
kind: ApplicationSet
metadata:
    name: web-pr-previews
    namespace: argocd
spec:
    goTemplate: true
    goTemplateOptions: ["missingkey=error"]
    generators:
        - pullRequest:
              github:
                  owner: acme-org
                  repo: storefront-web
                  tokenRef:
                      secretName: github-pr-generator-token
                      key: token
                  labels:
                      - preview
              requeueAfterSeconds: 60
    template:
        metadata:
            name: 'storefront-pr-{{.number}}'
            labels:
                env: preview
                pr: '{{.number}}'
        spec:
            project: previews
            source:
                repoURL: https://github.com/acme-org/platform-gitops.git
                targetRevision: main
                path: charts/web-preview
                helm:
                    parameters:
                        - name: image.tag
                          value: 'sha-{{.head_short_sha}}'
                        - name: ingress.host
                          value: 'pr-{{.number}}.preview.acme.internal'
            destination:
                server: https://kubernetes.default.svc
                namespace: 'preview-pr-{{.number}}'
            syncPolicy:
                automated:
                    prune: true
                    selfHeal: true
                syncOptions:
                    - CreateNamespace=true
                    - ServerSideApply=true`,
        },
    ],
    labs: [
        {
            title: 'Build a Fast, Deterministic CI Pipeline with Quality Gates & Immutable SemVer Artifacts',
            level: 'beginner',
            duration: '60–90 mins',
            objective:
                'Author a clean GitHub Actions or GitLab CI pipeline for a containerized service with parallel lint/test quality gates, artifact archiving, Trivy CVE gating, and digest-pinned OCI builds.',
            steps: [
                'Initialize a small HTTP service (Go, Node.js, or Python) with a multi-stage Dockerfile, a linter config, and unit tests outputting JUnit XML and coverage reports.',
                'Create `.github/workflows/ci.yml` with `permissions: { contents: read }`, PR-scoped `concurrency` (`cancel-in-progress: true`), and `paths-ignore` for documentation edits.',
                'Split `lint` and `test` into parallel jobs and make `build-and-scan` depend on both via `needs: [lint, test]`.',
                'Pin all third-party Actions to full 40-character commit SHAs and configure `docker/metadata-action` to emit `sha-<commit>` and SemVer tags without overwriting `:latest`.',
                'Add a Trivy image scan (`exit-code: "1"`, `severity: CRITICAL,HIGH`, `ignore-unfixed: true`) and export a CycloneDX SBOM (`sbom.cdx.json`) via `actions/upload-artifact`.',
                'Open a pull request, confirm lint and test run concurrently, merge to `main`, and record the immutable `@sha256:...` digest published to GHCR.',
            ],
            verification:
                'Confirm `grep -E "uses:.*@v[0-9]" .github/workflows/ci.yml` returns zero matches, `gh run view --log` shows parallel lint/test execution and zero fixable HIGH/CRITICAL CVEs, and `sbom.cdx.json` plus JUnit reports appear in workflow artifacts.',
        },
        {
            title: 'Migrate CI from Static Cloud Keys to OIDC Federation, Reusable Workflows & BuildKit Cache',
            level: 'intermediate',
            duration: '75–90 mins',
            objective:
                'Eliminate static cloud credentials by configuring OIDC workload identity federation, extracting build/scan/sign steps into a reusable `workflow_call` template, and measuring BuildKit cache speedup.',
            steps: [
                'Create an AWS IAM OIDC Identity Provider (or GCP Workload Identity Pool) for GitHub Actions and an IAM role with a trust policy restricted strictly to `repo:<org>/<repo>:ref:refs/heads/main`.',
                'Create a reusable workflow `.github/workflows/reusable-oci.yml` accepting `image_name`, `role_arn`, and `push_image` inputs and exposing `image_digest` as a job output.',
                'Configure lockfile dependency caching and BuildKit remote caching (`cache-from: type=gha` and `cache-to: type=gha,mode=max`), reordering the Dockerfile so dependency manifests copy before source code.',
                'Grant `id-token: write` only on the publish job, authenticate via `aws-actions/configure-aws-credentials` without static keys, and sign the pushed digest with `cosign sign --yes`.',
                'Call the reusable workflow from a slim 15-line caller workflow on both a pull request (verifying `push_image: false` cannot assume the main-only role) and a `main` push.',
                'Push a one-line application code edit leaving lockfiles unchanged and compare cold-cache vs. warm-cache build step duration.',
            ],
            verification:
                'Verify zero static cloud keys exist in repository secrets, confirm the warm-cache run logs `CACHED` on dependency installation layers with at least a 50% duration drop, and validate the pushed digest signature using `cosign verify`.',
        },
        {
            title: 'Reconcile Multi-Environment Overlays with Pull-Based GitOps (ArgoCD) & Drift Self-Healing',
            level: 'intermediate',
            duration: '90–120 mins',
            objective:
                'Set up a Two-Repo GitOps workflow on a local kind cluster using ArgoCD and Kustomize overlays, test automated drift self-healing, and perform a zero-rebuild Git revert rollback.',
            fileTree: {
                title: 'Lab GitOps Repository Structure',
                root: 'gitops-lab-config/',
                nodes: [
                    {
                        name: 'apps/demo-api/base',
                        kind: 'folder',
                        children: [
                            { name: 'kustomization.yaml', kind: 'file' },
                            { name: 'deployment.yaml', kind: 'file' },
                            { name: 'service.yaml', kind: 'file' },
                        ],
                    },
                    {
                        name: 'apps/demo-api/overlays',
                        kind: 'folder',
                        children: [
                            { name: 'staging/kustomization.yaml', kind: 'file', comment: '2 replicas + staging digest' },
                            { name: 'prod/kustomization.yaml', kind: 'file', highlight: true, comment: '4 replicas + prod digest' },
                        ],
                    },
                    {
                        name: 'argocd',
                        kind: 'folder',
                        children: [
                            { name: 'demo-staging-app.yaml', kind: 'file' },
                            { name: 'demo-prod-app.yaml', kind: 'file', highlight: true },
                        ],
                    },
                ],
            },
            steps: [
                'Create a local cluster (`kind create cluster --name gitops-lab`) and install ArgoCD into the `argocd` namespace.',
                'Create a Git config repository containing `base/` manifests and `overlays/staging` plus `overlays/prod` Kustomize overlays pinning an immutable `@sha256:` image digest.',
                'Apply two ArgoCD `Application` manifests (`demo-staging` and `demo-prod`) configured with `automated: { prune: true, selfHeal: true }` and `ServerSideApply=true`.',
                'Simulate unauthorized cluster drift by running `kubectl scale deployment demo-api -n prod --replicas=1` and watch ArgoCD detect `OutOfSync` and restore 4 replicas automatically.',
                'Promote a new image digest into `overlays/staging/kustomization.yaml`, verify staging syncs cleanly, then promote the exact same digest into `overlays/prod/kustomization.yaml` via a pull request.',
                'Execute `git revert HEAD` on the GitOps repo to simulate an emergency rollback and observe ArgoCD restore the previous immutable digest without running CI.',
            ],
            verification:
                'Run `argocd app get demo-prod` and `argocd app diff demo-prod --server-side-diff` to confirm `Synced`/`Healthy` status with zero diff, and inspect `kubectl get rs -n prod` to confirm the reverted pod template matches the prior digest.',
        },
        {
            title: 'End-to-End Progressive Canary Delivery, Prometheus Auto-Rollback & Admission Verification',
            level: 'advanced',
            duration: '120 mins',
            objective:
                'Combine ArgoCD, Argo Rollouts, Prometheus metrics, and Kyverno image signature verification to run a Canary release that auto-aborts on synthetic 5xx errors and rejects unsigned images.',
            fileTree: {
                title: 'Progressive Delivery & Policy Layout',
                root: 'progressive-delivery-lab/',
                nodes: [
                    {
                        name: 'app',
                        kind: 'folder',
                        children: [
                            { name: 'rollout.yaml', kind: 'file', highlight: true, comment: 'Canary steps + AnalysisTemplate ref' },
                            { name: 'analysis-template.yaml', kind: 'file', highlight: true, comment: 'Prometheus 5xx & latency query' },
                            { name: 'services.yaml', kind: 'file', comment: 'Stable & canary ClusterIP Services' },
                            { name: 'ingress.yaml', kind: 'file', comment: 'NGINX traffic-split Ingress' },
                        ],
                    },
                    {
                        name: 'policies',
                        kind: 'folder',
                        children: [
                            { name: 'verify-cosign-signature.yaml', kind: 'file', highlight: true, comment: 'Kyverno ClusterPolicy' },
                        ],
                    },
                ],
            },
            steps: [
                'Install NGINX Ingress Controller, Prometheus (kube-prometheus-stack), Argo Rollouts, and Kyverno on your lab Kubernetes cluster.',
                'Deploy a Kyverno `ClusterPolicy` with `verifyImages` enforcing that pods in the `prod` namespace only pull Cosign-signed digests from your trusted GitHub Actions OIDC issuer.',
                'Attempt to deploy an unsigned test image into `prod` and confirm the Kubernetes API server rejects pod creation at admission time.',
                'Deploy a healthy baseline `Rollout` referencing a signed image digest alongside a Prometheus `AnalysisTemplate` requiring `http_success_rate >= 0.99`.',
                'Update the Rollout digest in Git to a faulty canary build configured to return HTTP 500 on 15% of requests and generate steady synthetic load against the Ingress endpoint.',
                'Watch `kubectl argo rollouts get rollout orders-api -n prod -w` as traffic shifts to 10%, the `AnalysisRun` breaches the error threshold, and Argo Rollouts automatically aborts and restores 100% traffic to the stable ReplicaSet.',
            ],
            verification:
                'Confirm Kyverno blocks the unsigned pod with a clear signature verification error, `kubectl argo rollouts get rollout orders-api -n prod` reports status `Degraded` / `Aborted` with `ActualWeight: 0` on the canary revision, and steady-state requests return 100% HTTP 200 from the stable pods.',
        },
    ],
    troubleshooting: [
        {
            id: 'ci-cache-misses-flaky-pipeline',
            title: 'Slow & Flaky CI Pipelines Caused by Cache Misses & Unpinned Dependencies',
            level: 'beginner',
            symptom:
                'Pull request pipelines take 25+ minutes despite having caching configured, and builds randomly fail on unrelated commits with dependency resolution or timeout errors.',
            rootCause:
                'Cache keys hash volatile files or omit lockfiles, Dockerfiles run `COPY . .` before installing dependencies (busting every BuildKit layer), tests rely on shared mutable state or unpinned floating package versions (`^` without lockfile enforcement), and jobs execute serially instead of fanning out.',
            diagnosticSteps: [
                'Inspect CI step timing logs and check whether `actions/cache` or BuildKit logs `Cache restored` / `CACHED` versus rebuilding every layer from scratch.',
                'Audit the Dockerfile line order to confirm dependency manifests (`package-lock.json`, `go.sum`, `uv.lock`) are copied and installed before application source files.',
                'Check whether CI runs `npm install` instead of `npm ci` (or unpinned `pip install`) and verify cache storage usage has not hit the repository eviction cap (e.g., 10 GB in GitHub Actions).',
                'Review test failure traces for race conditions, hardcoded ports, or external third-party HTTP calls that cause intermittent flakiness.',
            ],
            resolution:
                'Enforce frozen lockfile installs (`npm ci`, `uv sync --frozen`, `go mod download`), key dependency caches strictly on `hashFiles("**/lockfile")`, reorder Dockerfile instructions with `cache-from`/`cache-to` BuildKit remote caching (`mode=max`), scope BuildKit cache keys per service to prevent eviction thrashing, and split lint, unit, and integration suites into parallel jobs backed by isolated service containers.',
        },
        {
            id: 'oidc-trust-policy-failure',
            title: 'OIDC Cloud Role Assumption Fails with STS Web Identity Authorization Error',
            level: 'intermediate',
            symptom:
                'The CI release job fails at the cloud login step with `Error: Credentials could not be loaded` or `AccessDenied: Not authorized to perform: sts:AssumeRoleWithWebIdentity`.',
            rootCause:
                'Either the workflow omitted `permissions: id-token: write`, the JWT `aud` claim does not match the cloud OIDC provider audience (`sts.amazonaws.com`), or the JWT `sub` claim emitted by the job (for example, `repo:org/app:environment:prod` when using GitHub Environments) does not match the `StringEquals` / `StringLike` condition in the IAM trust policy (which expected `ref:refs/heads/main`).',
            diagnosticSteps: [
                'Verify the failing job explicitly declares `permissions: id-token: write` (note that job-level permissions override workflow-level permissions completely).',
                'Inspect the exact IAM role trust policy (`aws iam get-role --role-name <role>`) checking both `aud` (`sts.amazonaws.com`) and `sub` string conditions.',
                'Check whether the job sets an `environment:` key or runs from a pull request/tag, since GitHub changes the `sub` claim format to `:environment:<name>` whenever an environment is attached.',
                'Check CloudTrail `AssumeRoleWithWebIdentity` error events or decode a non-sensitive test JWT payload claim structure to compare actual `sub` and `aud` values against the trust policy.',
            ],
            resolution:
                'Align the IAM trust policy `sub` condition with the exact workflow context—preferring protected GitHub Environments (`repo:org/app:environment:prod`) or explicit `job_workflow_ref` claims for reusable workflows—ensure `id-token: write` is declared on the specific job, and keep `aud` locked to `sts.amazonaws.com` (or the matching GCP Workload Identity Pool audience).',
        },
        {
            id: 'argocd-outofsync-stuck-finalizer',
            title: 'ArgoCD Application Stuck in OutOfSync Loop or Terminating Due to Finalizers',
            level: 'intermediate',
            symptom:
                'An ArgoCD Application continuously flaps between `Synced` and `OutOfSync`, rejects syncs on immutable fields, or hangs indefinitely in `Deleting` state when removing an old preview environment.',
            rootCause:
                'OutOfSync loops occur when live cluster controllers (such as HPA mutating `/spec/replicas` or mutating admission webhooks injecting defaults) modify fields owned by Git manifests. Stuck deletions happen when the `resources-finalizer.argocd.argoproj.io` cannot prune child objects blocked by namespace/CRD finalizers or an unreachable target cluster.',
            diagnosticSteps: [
                'Run `argocd app diff <app> --server-side-diff` to isolate the exact JSON paths drifting between Git and live Kubernetes state.',
                'Inspect `kubectl get <resource> -n <ns> -o yaml --show-managed-fields` to identify which controller or webhook owns the conflicting field.',
                'For stuck deletions, check `kubectl get app <app> -n argocd -o jsonpath="{.metadata.finalizers}"` and inspect `kubectl api-resources --verbs=list --namespaced -o name` in the target namespace for orphaned objects holding finalizers.',
                'Check `argocd app get <app>` conditions for CRD schema validation failures or immutable field errors on `Job` or `Service` manifests.',
            ],
            resolution:
                'Omit HPA-managed `spec.replicas` from Git (or add `ignoreDifferences` with `RespectIgnoreDifferences=true`), enable `ServerSideApply=true` so ArgoCD shares field ownership cleanly with webhooks, and convert migration Jobs to `PreSync` hooks with `HookDeletePolicy: BeforeHookCreation`. For genuinely orphaned Applications targeting deleted clusters, remove lingering child finalizers first and only clear the Application finalizer once you confirm no leaked cloud resources (like LoadBalancers) remain.',
        },
        {
            id: 'canary-rollout-rollback-loop',
            title: 'Canary Rollout Stuck in Repeated Auto-Rollback Loop Despite Healthy Pods',
            level: 'advanced',
            symptom:
                'Every time a new release merges, canary pods start cleanly and pass `/healthz`, yet the Argo Rollouts `AnalysisRun` fails within two minutes and aborts the rollout back to the stable revision.',
            rootCause:
                'The Prometheus `AnalysisTemplate` query returns `NaN` or empty vector during low-traffic windows (division by zero when `sum(rate(...))` equals 0), scrapes a mismatched `service` label that does not distinguish canary pods from stable pods, or evaluates latency before JVM/JIT warm-up and connection pool initialization complete.',
            diagnosticSteps: [
                'Inspect the failed `AnalysisRun` details via `kubectl argo rollouts get rollout <name> -n <ns>` and `kubectl describe analysisrun <run-name> -n <ns>` to read exact metric measurements and error messages.',
                'Execute the exact PromQL query from the `AnalysisTemplate` directly in Prometheus for the failure window to see whether it returned `NaN`, empty results, or genuine 5xx spikes.',
                'Verify whether the canary Service and ServiceMonitor expose distinct labels for canary traffic and confirm traffic is actually reaching canary pods via Ingress/Gateway annotations.',
                'Check canary pod logs and startup CPU throttling metrics during the first 60 seconds after traffic shifts to rule out cold-start latency spikes.',
            ],
            resolution:
                'Harden PromQL expressions against zero-traffic division (`clamp_min(..., 1e-6)` and `len(result) > 0` or `inconclusiveLimit`), add a short warm-up `pause` before `startingStep` begins analysis, ensure canary pods receive a distinct metric label via `canaryMetadata`, and separate genuine application regressions from telemetry misconfiguration by testing the `AnalysisTemplate` against baseline traffic first.',
        },
        {
            id: 'artifact-digest-drift-signature-failure',
            title: 'Artifact Digest Drift Across Environments & Admission Signature Rejection',
            level: 'advanced',
            symptom:
                'A release verified in staging fails to schedule in production with a Kyverno `verifyImages` admission error, or production exhibits behavior different from staging despite referencing the same version tag.',
            rootCause:
                'The pipeline rebuilt or re-tagged a mutable image tag (`:v2.4.0` or `:prod`) between environments, copied only the image layers without copying OCI referrer signatures/attestations across registries, or pinned a tag instead of an immutable `@sha256:...` digest whose signature was bound to a different workflow ref.',
            diagnosticSteps: [
                'Compare the exact running image digests in staging and production via `kubectl get pods -A -o jsonpath="{range .items[*]}{.metadata.namespace} {.spec.containers[*].imageID}{\"\\n\"}{end}"`.',
                'Run `cosign tree <registry>/<repo>@sha256:<digest>` to inspect attached signatures, SBOMs, and SLSA attestations in the target registry.',
                'Run `cosign verify` with the exact `--certificate-identity-regexp` and `--certificate-oidc-issuer` configured in your Kyverno policy to inspect the Fulcio certificate SAN mismatch.',
                'Check whether cross-registry promotion used `docker pull && docker push` (which strips OCI referrers and alters manifest digests) instead of `crane copy` or `cosign copy`.',
            ],
            resolution:
                'Enforce build-once promotion by writing the exact `@sha256:...` digest into both staging and production GitOps overlays, enable tag immutability on container registries, copy images together with signatures and attestations across registries using `cosign copy` or ORAS, and keep Kyverno `verifyImages` identity regexes aligned with your centralized reusable release workflow path.',
        },
    ],
    interviewQuestions: [
        {
            id: 'cicd-iq-build-once-immutable',
            level: 'beginner',
            question:
                'What does "build once, promote many" mean in CI/CD, and why is pinning container images by SHA-256 digest safer than using tags like :latest or :v1.4?',
            answer:
                'Building once means compiling code and packaging the container image a single time per commit in CI, then promoting that identical binary artifact through dev, staging, and production while injecting environment-specific differences solely via runtime configuration (ConfigMaps, Secrets, environment variables). Tags such as :latest or :v1.4 are mutable registry pointers that can be overwritten silently—causing drift between what was tested in staging and what runs in production, and breaking deterministic rollbacks. Pinning manifests to a cryptographic content digest (`repo@sha256:...`) guarantees every environment runs byte-for-byte identical layers.',
            followUp:
                'How do you handle Single-Page Application (SPA) frontends that historically baked environment URLs at build time so they still follow "build once, promote many"?',
        },
        {
            id: 'cicd-iq-fast-reliable-ci',
            level: 'beginner',
            question:
                'A team complains their CI pipeline takes 30 minutes per pull request and fails randomly. What concrete steps would you take to make it fast and trustworthy?',
            answer:
                'First, measure step timings to locate bottlenecks. Then restructure the pipeline to fail fast (lint and typecheck in under a minute before heavy suites), parallelize independent test jobs via a DAG or matrix sharding, add lockfile-keyed dependency caches and BuildKit remote layer caching (`mode=max`) with properly ordered Dockerfiles, enable PR concurrency cancellation so superseded commits stop immediately, isolate integration tests with ephemeral service containers and frozen lockfiles, and quarantine flaky tests so CI signals stay reliable.',
            followUp:
                'Why should `cancel-in-progress: true` be enabled for pull request runs but disabled for default-branch release pipelines?',
        },
        {
            id: 'cicd-iq-oidc-vs-static-keys',
            level: 'intermediate',
            question:
                'Why should CI/CD pipelines use OIDC workload identity federation instead of storing static cloud IAM keys as repository secrets?',
            answer:
                'Static IAM access keys or GCP service account JSON files are long-lived credentials that require manual rotation and grant persistent access if leaked via logs, compromised third-party actions, or overly broad PR triggers. With OIDC federation, the CI platform mints a short-lived signed JWT containing verifiable claims (repository, branch, environment, workflow file path). The cloud provider validates that JWT against an IAM trust policy and returns temporary session credentials that expire automatically after the job finishes, eliminating secret rotation and shrinking the blast radius dramatically.',
            followUp:
                'How do you configure an AWS IAM trust policy so a pull request from a fork or feature branch cannot assume your production release role?',
        },
        {
            id: 'cicd-iq-push-vs-pull-gitops',
            level: 'intermediate',
            question:
                'What are the architectural and security advantages of pull-based GitOps (ArgoCD or Flux) compared to push-based CD from CI runners?',
            answer:
                'In push-based CD, external CI runners hold high-privilege Kubernetes credentials and require network reachability to private cluster API servers; moreover, CI is fire-and-forget and cannot detect out-of-band `kubectl` edits between pipeline runs. In pull-based GitOps, an in-cluster controller pulls declarative desired state from Git over outbound HTTPS/SSH, keeping cluster credentials inside the cluster boundary, continuously detecting and self-healing configuration drift, scaling cleanly across fleets of clusters, and making Git history the single auditable record for every deployment and zero-rebuild rollback.',
            followUp:
                'Why do most production teams separate the application source repository from the GitOps environment repository?',
        },
        {
            id: 'cicd-iq-canary-vs-blue-green-gitops',
            level: 'advanced',
            question:
                'When would you choose Blue-Green over Canary delivery, and how do ArgoCD and Argo Rollouts avoid fighting each other when an automated canary aborts?',
            answer:
                'Choose Blue-Green when two versions cannot safely serve users simultaneously (tightly coupled API/frontend schemas or stateful protocol changes) or when full preview testing is required before an atomic cutover. Choose Canary for stateless services where gradual weighted traffic shifts (e.g., 10% -> 30% -> 100%) minimize user blast radius without doubling steady-state compute. When an Argo Rollouts Canary aborts due to failing Prometheus metrics, the live Rollout status transitions to `Degraded` while the Rollout spec still matches Git, so ArgoCD does not overwrite the abort in an infinite loop; operators then `git revert` the bad digest commit in the GitOps repository to reconcile back to a healthy state.',
            followUp:
                'What database migration discipline is mandatory before enabling automated canary or Blue-Green rollbacks?',
        },
        {
            id: 'cicd-iq-supply-chain-slsa-dora',
            level: 'advanced',
            question:
                'How do ephemeral runners, keyless Cosign/SLSA provenance, and Kubernetes admission controllers work together to harden a delivery pipeline end-to-end—and how do you verify those controls do not hurt delivery speed?',
            answer:
                'Ephemeral single-use runners prevent cross-build contamination and credential persistence between jobs. During the build, pinned actions produce an immutable OCI digest, generate an SBOM and SLSA provenance attestation describing exact source commit and builder identity, and sign the digest keylessly via Sigstore OIDC (Fulcio + Rekor). At deployment time, an admission controller (Kyverno or Policy Controller) verifies that every pod image matches a valid signature from the approved CI workflow identity before scheduling. To ensure security gates do not cripple velocity, track the four DORA metrics—Deployment Frequency, Lead Time for Changes, Change Failure Rate, and Time to Restore—aiming for high frequency and short lead time alongside low change failure rates.',
            followUp:
                'What is the difference between SLSA Build Level 2 and Level 3, and why does an isolated hosted or ephemeral builder matter for Level 3?',
        },
    ],
    resources: [
        {
            title: 'GitHub Actions Documentation',
            url: 'https://docs.github.com/en/actions',
            type: 'docs',
            description:
                'Official reference covering workflow syntax, reusable workflows (workflow_call), caching, concurrency, OIDC federation, and security hardening.',
        },
        {
            title: 'GitLab CI/CD Documentation',
            url: 'https://docs.gitlab.com/ee/ci/',
            type: 'docs',
            description:
                'Comprehensive documentation on DAG pipelines (needs), parallel matrix builds, CI/CD Components, ID tokens (OIDC), and runner architecture.',
        },
        {
            title: 'Argo CD Documentation',
            url: 'https://argo-cd.readthedocs.io/en/stable/',
            type: 'docs',
            description:
                'Official guide to declarative GitOps sync policies, ApplicationSets, Server-Side Apply, diffing customization, AppProjects, and disaster recovery.',
        },
        {
            title: 'Argo Rollouts Documentation',
            url: 'https://argo-rollouts.readthedocs.io/en/stable/',
            type: 'docs',
            description:
                'Reference for Canary and Blue-Green Rollout CRDs, traffic routing integrations (NGINX, Gateway API, Istio), and automated AnalysisTemplates.',
        },
        {
            title: 'Flux Documentation',
            url: 'https://fluxcd.io/flux/',
            type: 'docs',
            description:
                'Official CNCF Flux documentation covering GitRepository/OCIRepository sources, Kustomize and Helm controllers, multi-tenancy, and image automation.',
        },
        {
            title: 'OpenGitOps Principles',
            url: 'https://opengitops.dev/',
            type: 'spec',
            description:
                'CNCF specification defining the four canonical principles of GitOps: Declarative, Versioned and Immutable, Pulled Automatically, and Continuously Reconciled.',
        },
        {
            title: 'Continuous Delivery — Jez Humble & David Farley',
            url: 'https://continuousdelivery.com/',
            type: 'book',
            description:
                'Foundational book establishing deployment pipelines, immutable build artifacts, automated acceptance gates, zero-downtime releases, and configuration management.',
        },
        {
            title: 'DORA Research & Accelerate Metrics',
            url: 'https://dora.dev/',
            type: 'article',
            description:
                'Empirical DevOps Research and Assessment guidance on measuring and improving Deployment Frequency, Lead Time for Changes, Change Failure Rate, and Recovery Time.',
        },
        {
            title: 'SLSA & Sigstore Supply-Chain Documentation',
            url: 'https://slsa.dev/',
            type: 'spec',
            description:
                'OpenSSF specification for build provenance and isolated builders (SLSA), paired with Sigstore Cosign keyless signing and transparency logs (https://docs.sigstore.dev/).',
        },
    ],
};
