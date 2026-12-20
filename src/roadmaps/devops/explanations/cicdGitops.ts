import type { TopicExplanation } from '../../../types/explanation';

export const cicdGitopsExplanation: TopicExplanation = {
    topicId: 'cicd-gitops',
    title: 'CI/CD Pipelines & GitOps',
    subtitle:
        'Immutable artifact pipelines, keyless OIDC federation, declarative GitOps reconciliation loops, and metric-driven progressive delivery.',
    readingTimeMinutes: 18,
    mentalModel:
        'Split delivery cleanly into two decoupled halves. Continuous Integration (CI) runs once per commit to turn source code into an immutable, vulnerability-scanned, cryptographically signed artifact identified by its SHA-256 digest—never rebuilding per environment. Continuous Delivery / GitOps hands off via Git: an in-cluster controller (ArgoCD or Flux) continuously watches a declarative environment repository and reconciles live cluster state to match Git. Continuous Delivery keeps a human or policy gate before production; Continuous Deployment automates that final promotion when SLO checks pass.',
    architectureFlow: {
        title: 'End-to-End CI to Pull-Based GitOps Delivery Flow',
        caption:
            'CI produces a signed, digest-pinned OCI artifact once using short-lived OIDC tokens; ArgoCD or Flux pulls the updated GitOps manifest and reconciles the cluster.',
        ascii: `+----------+   git push   +------------------------------------+
| App Repo | -----------> | CI Runner (GitHub Actions / GitLab)|
+----------+              | 1. Test & Build -> sha256 digest   |
                          | 2. Trivy Scan + Cosign OIDC Sign   |
                          +---------+----------------+---------+
                                    |                |
                 update digest PR   |                | push image+sig
                                    v                v
+------------------+      +-----------------+  +---------------+
| ArgoCD / Flux    | <--- | GitOps Env Repo |  | OCI Registry  |
| (In-Cluster)     | pull | (digest pinned) |  | (immutable)   |
+--------+---------+      +-----------------+  +-------+-------+
         | reconcile desired state                     |
         | (self-heal + progressive rollout)           | pull digest
         v                                             v
+--------------------------------------------------------------+
|          Kubernetes Cluster (Staging / Production)           |
+--------------------------------------------------------------+`,
    },
    sections: [
        {
            id: 'ci-pipeline-immutable-artifacts',
            title: 'Anatomy of a Fast, Reliable CI Pipeline & Immutable Artifacts',
            level: 'beginner',
            summary:
                'Design fail-fast CI pipelines that validate code in minutes and publish a single digest-pinned artifact promoted unchanged across every environment.',
            paragraphs: [
                'A high-performing CI pipeline optimizes for rapid, deterministic feedback. Order stages from cheapest and fastest to most expensive: static linting, formatting, and type-checking finish in seconds; parallelized unit tests run next; only after fast checks pass do you spend compute on container builds, integration suites, and vulnerability scans. Rely on strict lockfiles (package-lock.json, go.sum, uv.lock) and BuildKit layer caches so two runs of the same commit produce predictable results without flaky network downloads.',
                'The golden rule of modern artifact delivery is "build once, promote many." Never compile or run docker build separately for dev, staging, and production. Rebuilding per environment introduces subtle drift—a base OS patch or upstream dependency bump between Tuesday (staging) and Thursday (production) means you are no longer deploying the exact binary you tested. Instead, inject environment differences solely through runtime configuration (ConfigMaps, environment variables, and external secret stores).',
                'Container tags such as :latest, :main, or even :v1.4 are mutable pointers that can be overwritten silently. Always capture the content-addressable OCI digest (registry/app@sha256:...) returned by the registry after pushing, scan that exact digest with Trivy, sign that exact digest, and promote that exact digest string into staging and production manifests. If two clusters reference the same sha256 digest, you have cryptographic certainty they execute byte-for-byte identical layers.',
            ],
            keyTakeaways: [
                'CI integrates and verifies code into an immutable artifact; Continuous Delivery keeps production release-ready behind a gate; Continuous Deployment promotes automatically.',
                'Order stages fail-fast (lint -> unit test -> build -> scan -> publish) and fan out independent test suites in parallel to keep PR feedback under 10 minutes.',
                'Build the container once, capture its immutable @sha256:... digest, and promote that exact digest from dev to staging to production.',
                'Separate build-time code from runtime config so the same container image works cleanly across every environment.',
            ],
            example: {
                title: 'Fail-Fast GitHub Actions CI Job Publishing a Digest-Pinned Image',
                language: 'yaml',
                code: `name: ci-build-and-scan
on:
    push:
        branches: [main]

permissions:
    contents: read
    packages: write

jobs:
    test:
        runs-on: ubuntu-latest
        steps:
            - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
            - run: npm ci && npm run lint && npm test

    build-and-scan:
        needs: test
        runs-on: ubuntu-latest
        outputs:
            image_digest: \${{ steps.build.outputs.digest }}
        steps:
            - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
            - uses: docker/setup-buildx-action@b5ca514318bd6ebac0fb2aedd5d36ec1b5c232a2 # v3.10.0
            - uses: docker/login-action@74a5d142397b4f367a81961eba4e8cd7edddf772 # v3.4.0
              with:
                  registry: ghcr.io
                  username: \${{ github.actor }}
                  password: \${{ secrets.GITHUB_TOKEN }}
            - id: build
              uses: docker/build-push-action@471d1dc4e07e5cdedd4c2171150001c434f0b7a4 # v6.15.0
              with:
                  push: true
                  tags: ghcr.io/\${{ github.repository }}:\${{ github.sha }}
                  cache-from: type=gha
                  cache-to: type=gha,mode=max
            - name: Fail build on HIGH/CRITICAL CVEs
              run: |
                  trivy image --exit-code 1 --severity HIGH,CRITICAL \\
                    "ghcr.io/\${{ github.repository }}@\${{ steps.build.outputs.digest }}"`,
                walkthrough:
                    'Every third-party Action is pinned to an immutable 40-character commit SHA (with the version noted in a comment) to prevent supply-chain tag hijacking. The job pushes once, captures the registry-assigned sha256 digest in steps.build.outputs.digest, and runs Trivy against that exact digest before downstream jobs can promote it.',
            },
        },
        {
            id: 'secrets-hygiene-oidc',
            title: 'Secrets Hygiene & Keyless OIDC Cloud Authentication',
            level: 'beginner',
            summary:
                'Eliminate static cloud keys and long-lived signing private keys by federating short-lived OIDC identity tokens directly from CI runners.',
            paragraphs: [
                'Historically, CI/CD pipelines relied on static cloud credentials—AWS IAM access keys, GCP service account JSON files, or long-lived kubeconfig tokens—pasted into CI secret vaults. Static keys create massive operational risk: they rarely get rotated, they are frequently over-privileged, and a single leaked key or compromised workflow step grants persistent access until someone manually revokes it.',
                'OpenID Connect (OIDC) workload identity federation removes static secrets completely. When a GitHub Actions or GitLab CI job requests an OIDC token (requiring permissions: id-token: write in GitHub), the CI provider mints a short-lived, cryptographically signed JWT containing verifiable claims: repository, branch, environment, workflow file path, and actor. Your cloud IAM role (AWS IAM OIDC provider, GCP Workload Identity Federation, or Azure Federated Credentials) validates that JWT against a strict trust policy—for example, allowing only ref:refs/heads/main in org/payments-api—and returns temporary STS credentials valid for 15 to 60 minutes.',
                'The same keyless OIDC model secures your software supply chain through Sigstore Cosign. Instead of storing a private GPG or Cosign signing key in CI secrets, Cosign sends the runner OIDC JWT to Fulcio (Sigstore certificate authority), receives a short-lived ephemeral code-signing certificate bound to that exact GitHub workflow identity, signs the container digest, and records the entry in the immutable Rekor transparency log. Downstream Kubernetes admission controllers (Kyverno or Policy Controller) then reject any image not signed by your exact CI workflow identity.',
            ],
            keyTakeaways: [
                'Replace static AWS/GCP/Azure keys in CI secrets with OIDC workload identity federation so credentials expire automatically within minutes.',
                'Scope cloud IAM trust policies tightly to repository, branch or GitHub Environment, and workflow path—never wildcard an entire organization.',
                'Set explicit least-privilege permissions blocks (contents: read, id-token: write) on every workflow rather than relying on broad default tokens.',
                'Use keyless Cosign signing with OIDC so artifacts carry cryptographic provenance verifiable against Fulcio and Rekor without managing private keys.',
            ],
            diagram: {
                title: 'Keyless OIDC Credential Exchange & Artifact Signing',
                caption:
                    'No static AWS keys or signing keys are stored in CI; trust is evaluated per-run from signed OIDC claims.',
                ascii: `+-------------+   1. Request JWT (id-token: write)   +-------------+
|  CI Runner  | -----------------------------------> | GitHub OIDC |
| (main job)  | <----------------------------------- |   Provider  |
+------+------+   2. Signed JWT (repo, ref, wf)      +-------------+
       |
       | 3. AssumeRoleWithWebIdentity (JWT)
       v
+-------------------+  4. Validate sub/aud claims   +--------------+
| AWS STS / Cloud   | ----------------------------> | Trust Policy |
| IAM / Sigstore    | <---------------------------- | (repo+main)  |
+------+------------+  5. Allow scoped role         +--------------+
       |
       | 6. Ephemeral creds (15-60m) / Fulcio cert
       v
+------------------------------------------------------------------+
| Push to ECR / Sign digest with Cosign -> Log in Rekor            |
+------------------------------------------------------------------+`,
            },
            example: {
                title: 'Keyless AWS OIDC Login + Cosign Digest Signing in GitHub Actions',
                language: 'yaml',
                code: `jobs:
    sign-and-attest:
        needs: build-and-scan
        runs-on: ubuntu-latest
        environment: production-release
        permissions:
            contents: read
            packages: write
            id-token: write # Required for AWS OIDC & Sigstore Fulcio
        steps:
            - name: Assume AWS role via OIDC (zero static keys)
              uses: aws-actions/configure-aws-credentials@ececac1a45f3b08a01d2dd070d28d111c5fe6722 # v4.1.0
              with:
                  role-to-assume: arn:aws:iam::123456789012:role/github-ci-release
                  aws-region: us-east-1

            - name: Install Cosign
              uses: sigstore/cosign-installer@d7d6bc7722e3daa8354c50bcb52f4837da5e9b6a # v3.8.1

            - name: Keyless sign immutable image digest
              env:
                  IMAGE_REF: ghcr.io/\${{ github.repository }}@\${{ needs.build-and-scan.outputs.image_digest }}
              run: |
                  cosign sign --yes "\${IMAGE_REF}"`,
                walkthrough:
                    'The environment: production-release directive embeds an environment claim into the OIDC JWT so AWS IAM can require manual reviewer approval before granting the role. Cosign uses the same OIDC token to mint an ephemeral signing certificate bound to this exact workflow and signs the immutable sha256 digest.',
            },
        },
        {
            id: 'push-cd-vs-pull-gitops',
            title: 'Push-Based CD vs Pull-Based GitOps Reconciliation Loops',
            level: 'intermediate',
            summary:
                'Understand why moving deployment credentials out of CI into an in-cluster GitOps reconciler eliminates configuration drift and tightens cluster security.',
            paragraphs: [
                'In traditional push-based CD, your CI runner runs kubectl apply or helm upgrade directly against production clusters at the end of a pipeline. While simple to prototype, push-based CD has two structural weaknesses at scale: first, your CI platform must hold powerful cluster-admin credentials and network reachability into private production VPCs; second, CI is event-driven and fire-and-forget. If an engineer runs a quick kubectl edit during an incident, CI has no idea live state has drifted from Git until the next deployment overwrites—or breaks on—that undocumented change.',
                'Pull-based GitOps (formalized by the CNCF OpenGitOps principles: Declarative, Versioned and Immutable, Pulled Automatically, Continuously Reconciled) flips the control plane inside the cluster. An operator such as ArgoCD or Flux runs inside Kubernetes with outbound-only read access to a GitOps environment repository. Every few minutes (or immediately upon a Git webhook), the controller renders the desired manifests (Helm, Kustomize, or plain YAML), compares them against the live Kubernetes API server using Server-Side Diff, and reconciles any discrepancy automatically.',
                'A critical architectural pattern in GitOps is separating the Application Repository (source code, Dockerfile, CI tests) from the GitOps Environment Repository (Kubernetes manifests, Kustomize overlays per environment, Helm values). Separating repositories avoids infinite CI trigger loops when pipelines commit updated image digests, lets platform teams enforce stricter branch protection and CODEOWNERS on production directories, and makes full-cluster disaster recovery or auditing a single git log inspection.',
            ],
            keyTakeaways: [
                'Pull-based GitOps removes cluster-admin credentials from CI runners and keeps production Kubernetes API servers completely private.',
                'Continuous reconciliation detects manual hotfixes (OutOfSync drift) within minutes and can automatically self-heal clusters back to Git.',
                'Split the App Repo from the GitOps Env Repo to prevent CI commit loops, isolate production RBAC, and maintain a clean deployment audit log.',
                'Enable Server-Side Diff and Server-Side Apply in ArgoCD/Flux to avoid noisy diff false positives from admission webhooks and CRD defaults.',
            ],
            diagram: {
                title: 'GitOps Continuous Reconciliation Control Loop',
                caption:
                    'Unlike one-shot CI pushes, the in-cluster controller runs an endless Observe -> Diff -> Act loop.',
                ascii: `                 +-----------------------------+
                 |   GitOps Repo (Desired)     |
                 |  env/prod/kustomization.yml |
                 +--------------+--------------+
                                | 1. Poll / Webhook
                                v
        +----------------------------------------------+
        |         ArgoCD / Flux Controller             |
        |  [2. Observe Live] ---> [3. Server-Side Diff]|
        |         ^                        |           |
        |         |                        v           |
        |  [5. Report Health] <--- [4. Sync / Prune]   |
        +---------------------+------------------------+
                              | Apply / Self-Heal
                              v
                 +-----------------------------+
                 |  Kubernetes API Server      |
                 |  (Live Cluster State)       |
                 +-----------------------------+`,
            },
            example: {
                title: 'Production ArgoCD Application with Self-Heal, Prune & Server-Side Apply',
                language: 'yaml',
                code: `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
    name: payments-prod
    namespace: argocd
spec:
    project: payments
    source:
        repoURL: https://github.com/acme/gitops-manifests.git
        targetRevision: main
        path: apps/payments/overlays/prod
    destination:
        server: https://kubernetes.default.svc
        namespace: payments
    syncPolicy:
        automated:
            prune: true      # Delete resources removed from Git
            selfHeal: true   # Revert manual kubectl edits automatically
        syncOptions:
            - CreateNamespace=true
            - ServerSideApply=true
        retry:
            limit: 3
            backoff:
                duration: 10s
                factor: 2
                maxDuration: 2m`,
                walkthrough:
                    'With prune: true and selfHeal: true, ArgoCD continuously enforces that the payments namespace matches apps/payments/overlays/prod in Git. ServerSideApply=true delegates field ownership to the Kubernetes API server, preventing annotation-size limits on large CRDs and reducing diff noise.',
            },
        },
        {
            id: 'progressive-delivery-rollbacks',
            title: 'Progressive Delivery: Rolling, Blue/Green, Canary & Auto-Rollback',
            level: 'intermediate',
            summary:
                'Limit blast radius by shifting live traffic incrementally and wiring Prometheus/SLO metrics to abort and roll back regressions automatically.',
            paragraphs: [
                'Default Kubernetes RollingUpdate deployments replace pods one batch at a time as soon as container readinessProbes return 200 OK. That catches startup crashes, but it is blind to production regressions like elevated HTTP 5xx rates, memory leaks, slow database queries, or subtle business-logic bugs. If a broken build passes its /healthz endpoint, a standard RollingUpdate happily rolls it out to 100% of users within seconds.',
                'Progressive delivery controllers such as Argo Rollouts and Flagger replace blind rollouts with two safer strategies. Blue/Green spins up a complete parallel Green ReplicaSet behind a preview Service, allowing automated smoke tests before flipping the active Service selector atomically from Blue to Green—giving instant cutover and instant rollback at the cost of temporarily doubling compute. Canary shifts real production traffic in controlled increments (for example, 5% -> 20% -> 50% -> 100%) using Ingress, Gateway API, or service-mesh weights while continuously running metric queries (AnalysisRuns) against Prometheus or Datadog.',
                'When an AnalysisRun observes an SLO violation—such as canary 5xx error rate exceeding 1% or p99 latency spiking above baseline—the controller immediately aborts the rollout, routes 100% of traffic back to the stable ReplicaSet, and scales down the canary without waking an engineer at 3 AM. One critical prerequisite for safe rollbacks is database schema compatibility: always use the expand-and-contract migration pattern (add nullable columns first, deploy code that writes both, remove old columns in a later release) so rolling back application code never crashes against a newer database schema.',
            ],
            keyTakeaways: [
                'Kubernetes readinessProbes only confirm a pod started; progressive delivery validates real user error rates and latency before reaching 100% traffic.',
                'Choose Blue/Green when you need instant cutover and full-environment preview testing; choose Canary to minimize blast radius and compute overhead.',
                'Wire AnalysisTemplates to golden-signal metrics (5xx rate, p99 latency, saturation) so regressions auto-abort within minutes.',
                'Pair automated rollbacks with backward-compatible expand-and-contract database migrations so version N-1 stays compatible with the live schema.',
            ],
            example: {
                title: 'Argo Rollouts Canary Spec with Automated Prometheus Metric Gate',
                language: 'yaml',
                code: `apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
    name: checkout-api
    namespace: prod
spec:
    replicas: 10
    selector:
        matchLabels:
            app: checkout-api
    template:
        metadata:
            labels:
                app: checkout-api
        spec:
            containers:
                - name: api
                  image: ghcr.io/acme/checkout-api@sha256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08
    strategy:
        canary:
            stableService: checkout-stable
            canaryService: checkout-canary
            steps:
                - setWeight: 10
                - pause: { duration: 2m }
                - analysis:
                      templates:
                          - templateName: http-5xx-slo-check
                      args:
                          - name: service-name
                            value: checkout-canary
                - setWeight: 50
                - pause: { duration: 5m }
                - setWeight: 100`,
                walkthrough:
                    'When GitOps updates the container digest, Argo Rollouts shifts 10% of traffic to the canary pods, waits 2 minutes for warm-up, and executes the http-5xx-slo-check AnalysisTemplate against Prometheus. If the check fails, Argo Rollouts automatically aborts, restores 100% traffic to checkout-stable, and marks the Rollout Degraded.',
            },
        },
    ],
    commandCheatsheet: [
        {
            id: 'gh-run-watch',
            command: 'gh run watch --exit-status',
            category: 'GitHub CLI & CI',
            level: 'beginner',
            description:
                'Streams live step-by-step progress of an active GitHub Actions workflow run directly in the terminal and exits with the run result code.',
            flags: [
                { flag: '--exit-status', meaning: 'Exit with a non-zero status code if the workflow run fails or is cancelled.' },
                { flag: '-i, --interval <sec>', meaning: 'Refresh polling interval in seconds (default 3).' },
                { flag: '--compact', meaning: 'Show only active and failed steps for concise output.' },
            ],
            exampleOutput: `✓ main ci-build-and-scan · 14829301422
Triggered via push about 1 minute ago

JOBS
✓ test in 34s (ID 41602918201)
✓ build-and-scan in 1m12s (ID 41602988412)
✓ sign-and-attest in 18s (ID 41603091204)

✓ Run ci-build-and-scan (14829301422) completed with 'success'`,
            whenToUse:
                'Right after pushing a commit or opening a PR when you want terminal feedback without context-switching to a browser tab.',
        },
        {
            id: 'gh-run-view-failed',
            command: 'gh run view 14829301422 --log-failed',
            category: 'GitHub CLI & CI',
            level: 'beginner',
            description:
                'Fetches and prints only the failing step logs from a GitHub Actions workflow run so you can diagnose CI breaks immediately.',
            flags: [
                { flag: '--log-failed', meaning: 'Output logs exclusively for failed jobs and steps.' },
                { flag: '--job <id>', meaning: 'Restrict output to a specific job ID within a matrix workflow.' },
                { flag: '--web', meaning: 'Open the full workflow summary graph in your default browser.' },
            ],
            exampleOutput: `build-and-scan  Fail build on HIGH/CRITICAL CVEs  2026-04-12T14:21:09Z
ghcr.io/acme/checkout-api@sha256:9f86d08... (alpine 3.21.2)
Total: 1 (HIGH: 1, CRITICAL: 0)
+-----------+----------------+----------+-------------------+---------------+
|  LIBRARY  | VULNERABILITY  | SEVERITY | INSTALLED VERSION | FIXED VERSION |
+-----------+----------------+----------+-------------------+---------------+
| openssl   | CVE-2025-15467 | HIGH     | 3.3.2-r1          | 3.3.3-r0      |
+-----------+----------------+----------+-------------------+---------------+
Error: Process completed with exit code 1.`,
            whenToUse:
                'Whenever a CI check fails and you want the exact error output piped straight into your terminal or pager without scrolling web logs.',
        },
        {
            id: 'argocd-app-diff',
            command: 'argocd app diff payments-prod --server-side-diff',
            category: 'ArgoCD & GitOps',
            level: 'beginner',
            description:
                'Previews the exact manifest differences between the desired GitOps target revision and the live Kubernetes cluster state.',
            flags: [
                { flag: '--server-side-diff', meaning: 'Computes diffs via Kubernetes server-side dry-run to avoid false positives from webhook defaults.' },
                { flag: '--revision <sha|branch>', meaning: 'Diff live state against a specific Git commit SHA or PR branch before merging.' },
                { flag: '--hard-refresh', meaning: 'Bypass ArgoCD manifest cache and re-fetch fresh commits from Git.' },
                { flag: '--exit-code', meaning: 'Return exit code 1 when drift is detected (useful in CI validation gates).' },
            ],
            exampleOutput: `===== apps/Deployment payments/payments-api ======
  spec:
    template:
      spec:
        containers:
        - name: payments-api
-         image: ghcr.io/acme/payments@sha256:4a1c...e901
+         image: ghcr.io/acme/payments@sha256:9f86...0a08`,
            whenToUse:
                'Before syncing a production change or during an incident to inspect whether live resources have drifted from Git.',
        },
        {
            id: 'argocd-app-sync',
            command: 'argocd app sync payments-prod --prune',
            category: 'ArgoCD & GitOps',
            level: 'beginner',
            description:
                'Triggers an immediate synchronization of an ArgoCD Application to match its target Git state, optionally pruning deleted resources.',
            flags: [
                { flag: '--prune', meaning: 'Delete live cluster resources that were removed from the GitOps repository.' },
                { flag: '--dry-run', meaning: 'Simulate the sync against the Kubernetes API server without mutating live objects.' },
                { flag: '--resource <G:K:N>', meaning: 'Scope the sync to a single resource (e.g., apps:Deployment:payments-api).' },
                { flag: '--async', meaning: 'Submit the sync request and return immediately without waiting for Healthy status.' },
            ],
            exampleOutput: `TIMESTAMP  GROUP  KIND        NAMESPACE  NAME          STATUS  HEALTH       MESSAGE
14:25:01   apps   Deployment  payments   payments-api  Synced  Progressing  deployment.apps/payments-api configured
14:25:14   apps   Deployment  payments   payments-api  Synced  Healthy      deployment.apps/payments-api ready

Name:               argocd/payments-prod
Sync Status:        Synced to main (8c31a9f)
Health Status:      Healthy`,
            whenToUse:
                'When auto-sync is disabled on sensitive production clusters or when you need to force an immediate reconciliation after a Git revert.',
        },
        {
            id: 'flux-reconcile-kustomization',
            command: 'flux reconcile kustomization payments --with-source',
            category: 'ArgoCD & GitOps',
            level: 'intermediate',
            description:
                'Forces Flux to immediately pull the latest GitRepository commit and reconcile the target Kustomization without waiting for its polling interval.',
            flags: [
                { flag: '--with-source', meaning: 'Reconcile the upstream GitRepository or OCIRepository source before applying manifests.' },
                { flag: '-n, --namespace <ns>', meaning: 'Namespace where the Flux Kustomization object lives (default flux-system).' },
                { flag: '--timeout <duration>', meaning: 'Maximum wait time for readiness checks to pass (e.g., 5m).' },
            ],
            exampleOutput: `► annotating GitRepository gitops-repo in flux-system namespace
✔ GitRepository annotated
◎ waiting for GitRepository reconciliation
✔ fetched revision main@sha1:8c31a9f402bc71e3...
► annotating Kustomization payments in flux-system namespace
✔ Kustomization annotated
◎ waiting for Kustomization reconciliation
✔ applied revision main@sha1:8c31a9f402bc71e3...`,
            whenToUse:
                'When operating Flux-managed clusters and you want to verify a freshly merged GitOps commit or hotfix revert immediately.',
        },
        {
            id: 'argo-rollouts-watch',
            command: 'kubectl argo rollouts get rollout checkout-api -n prod -w',
            category: 'Rollouts',
            level: 'intermediate',
            description:
                'Watches a live Blue/Green or Canary rollout in real time, displaying traffic weights, ReplicaSet revisions, and AnalysisRun pass/fail status.',
            flags: [
                { flag: '-w, --watch', meaning: 'Stream live status transitions, step countdowns, and analysis metrics until completion.' },
                { flag: '-n, --namespace <ns>', meaning: 'Target Kubernetes namespace containing the Rollout resource.' },
                { flag: '--no-color', meaning: 'Disable ANSI colors when piping output into incident logs or tickets.' },
            ],
            exampleOutput: `Name:            checkout-api
Namespace:       prod
Status:          ◌ Progressing
Strategy:        Canary
  Step:          3/6
  SetWeight:     10
  ActualWeight:  10
Images:          ghcr.io/acme/checkout-api@sha256:9f86... (canary)
                 ghcr.io/acme/checkout-api@sha256:4a1c... (stable)
NAME                                    KIND         STATUS     AGE  INFO
⟳ checkout-api                          Rollout      Progressing 90d
├──# revision:18
│  ├──⧉ checkout-api-7f89c5b4d9         ReplicaSet   Healthy    3m   canary
│  └──α checkout-api-7f89c5b4d9-18-2    AnalysisRun  Running    45s  ✔ 3
└──# revision:17
   └──⧉ checkout-api-6b4d2c9a11         ReplicaSet   Healthy    4d   stable`,
            whenToUse:
                'During an active production Canary or Blue/Green rollout to observe traffic weight progression and live Prometheus AnalysisRun checks.',
        },
        {
            id: 'argo-rollouts-promote',
            command: 'kubectl argo rollouts promote checkout-api -n prod',
            category: 'Rollouts',
            level: 'intermediate',
            description:
                'Advances a paused Canary step or cuts over a Blue/Green preview stack to live production traffic (pair with abort for instant rollback).',
            flags: [
                { flag: '--full', meaning: 'Skip all remaining canary steps/pauses and promote directly to 100% traffic.' },
                { flag: '--skip-current-step', meaning: 'Bypass the active pause or analysis step and continue with remaining steps.' },
                { flag: '-n, --namespace <ns>', meaning: 'Target Kubernetes namespace of the Rollout.' },
            ],
            exampleOutput: `rollout 'checkout-api' promoted`,
            whenToUse:
                'After verifying smoke tests on a Blue/Green preview URL or reviewing canary dashboards at a manual pause gate. Use `kubectl argo rollouts abort checkout-api -n prod` instead if metrics degrade.',
        },
        {
            id: 'cicd-trivy-image-scan',
            command: 'trivy image --severity HIGH,CRITICAL --exit-code 1 ghcr.io/acme/api@sha256:9f86...',
            category: 'Supply Chain',
            level: 'beginner',
            description:
                'Scans an immutable OCI container image digest for OS package and language library CVEs, failing the pipeline when severe vulnerabilities exist.',
            flags: [
                { flag: '--severity <list>', meaning: 'Comma-separated severity filter (e.g., HIGH,CRITICAL) to focus on actionable risk.' },
                { flag: '--exit-code 1', meaning: 'Return exit code 1 when matching vulnerabilities are detected so CI blocks promotion.' },
                { flag: '--ignore-unfixed', meaning: 'Report only CVEs that already have a vendor patch available to reduce alert fatigue.' },
                { flag: '--format sarif', meaning: 'Emit SARIF JSON for GitHub Code Scanning / Security tab integration.' },
            ],
            exampleOutput: `ghcr.io/acme/api@sha256:9f86... (debian 12.10)
Total: 0 (HIGH: 0, CRITICAL: 0)

app/package-lock.json (npm)
Total: 0 (HIGH: 0, CRITICAL: 0)`,
            whenToUse:
                'Inside CI immediately after building and pushing an image digest—and before signing or promoting it to any cluster.',
        },
        {
            id: 'cosign-verify-oidc',
            command: 'cosign verify --certificate-identity-regexp "^https://github\\.com/acme/api/\\.github/workflows/release\\.yml@refs/heads/main$" --certificate-oidc-issuer "https://token.actions.githubusercontent.com" ghcr.io/acme/api@sha256:9f86...',
            category: 'Supply Chain',
            level: 'intermediate',
            description:
                'Verifies that an OCI image digest carries a valid keyless Sigstore signature minted by a specific GitHub Actions workflow and logged in Rekor.',
            flags: [
                { flag: '--certificate-identity-regexp <re>', meaning: 'Regex matching the exact workflow URI and Git ref embedded in the Fulcio cert.' },
                { flag: '--certificate-oidc-issuer <url>', meaning: 'Expected OIDC issuer URL (e.g., GitHub Actions or GitLab OIDC provider).' },
                { flag: '--annotations <k=v>', meaning: 'Require custom signed key-value annotations (such as build provenance metadata).' },
            ],
            exampleOutput: `Verification for ghcr.io/acme/api@sha256:9f86... --
The following checks were performed on each of these signatures:
  - The cosign claims were validated
  - Existence of the claims in the transparency log was verified offline
  - The code-signing certificate was verified using trusted certificate authority certificates`,
            whenToUse:
                'When auditing container provenance manually or testing the exact identity regex before enforcing it in Kyverno or Gatekeeper admission policies.',
        },
    ],
    comparisons: [
        {
            title: 'Push-Based CD vs Pull-Based GitOps',
            columns: ['Dimension', 'Push-Based CD (CI Applies Directly)', 'Pull-Based GitOps (ArgoCD / Flux)'],
            rows: [
                [
                    'Cluster Credentials',
                    'CI runner stores cluster-admin kubeconfig or cloud deploy tokens.',
                    'Credentials stay strictly inside the cluster; CI only needs Git push/PR rights.',
                ],
                [
                    'Network Exposure',
                    'Production Kubernetes API server must be reachable from CI runners.',
                    'Cluster makes outbound-only HTTPS/SSH pulls to Git; API stays private.',
                ],
                [
                    'Drift Detection',
                    'Blind to manual kubectl edits between pipeline runs.',
                    'Continuously diffs live vs Git state and self-heals OutOfSync drift.',
                ],
                [
                    'Rollback Workflow',
                    'Re-run an old CI job (risking broken external dependencies or rebuild drift).',
                    'git revert the manifest commit; controller restores exact previous digest.',
                ],
                [
                    'Multi-Cluster Scale',
                    'CI scripts loop over clusters sequentially, growing brittle over time.',
                    'Each cluster pulls its own overlay or ApplicationSet independently.',
                ],
            ],
        },
        {
            title: 'Blue/Green vs Canary Deployments',
            columns: ['Dimension', 'Blue/Green Deployment', 'Canary Progressive Delivery'],
            rows: [
                [
                    'Traffic Cutover',
                    'Instantaneous 0% -> 100% switch on the active Service or load balancer.',
                    'Gradual weighted shift (e.g., 5% -> 20% -> 50% -> 100%) over minutes/hours.',
                ],
                [
                    'Peak Compute Cost',
                    '~2x steady-state replicas required while Blue and Green run simultaneously.',
                    'Minimal overhead (typically 5-20% extra canary pods during rollout).',
                ],
                [
                    'Blast Radius',
                    'If a bug escapes preview smoke tests, 100% of users feel it until flipped back.',
                    'Contained to the initial small traffic slice (e.g., 5%) while SLOs are checked.',
                ],
                [
                    'Routing Requirements',
                    'Works with standard Kubernetes Services; no service mesh required.',
                    'Requires weighted routing via Ingress, Gateway API, or service mesh for fine splits.',
                ],
                [
                    'Best Fit',
                    'Stateless APIs needing full-stack preview QA and instant single-step rollback.',
                    'High-traffic services where real production telemetry validates each promotion step.',
                ],
            ],
        },
    ],
    commonPitfalls: [
        {
            mistake: 'Rebuilding container images per environment (dev, staging, prod)',
            whyItHappens:
                'Teams bake environment-specific URLs or secrets into Dockerfiles or trigger separate docker build jobs when merging from staging to main.',
            betterPractice:
                'Build the OCI image once on commit, externalize all environment config to ConfigMaps/Secrets, and promote the exact @sha256:... digest across environments.',
        },
        {
            mistake: 'Pinning GitHub Actions to mutable tags like @v4 instead of full commit SHAs',
            whyItHappens:
                'Major version tags (@v4) look concise in YAML and are widely copy-pasted from quickstart docs, hiding the fact that tags can be force-pushed by a compromised upstream maintainer.',
            betterPractice:
                'Pin every third-party Action to its immutable 40-character commit SHA (with a trailing version comment) and let Dependabot or Renovate open automated SHA update PRs.',
        },
        {
            mistake: 'Storing long-lived static AWS/GCP keys inside CI secrets',
            whyItHappens:
                'Creating an IAM user with static access keys is fast during initial setup, so teams paste AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY into repository secrets and never revisit them.',
            betterPractice:
                'Configure OIDC workload identity federation with tight repository/branch/environment trust policies so CI jobs receive ephemeral 15-60 minute STS tokens with zero stored static credentials.',
        },
        {
            mistake: 'Using mutable :latest or :main image tags in GitOps manifests',
            whyItHappens:
                'Developers want clusters to pick up new builds automatically without updating manifests, forgetting that ArgoCD and Flux watch Git diffs rather than registry tag mutations.',
            betterPractice:
                'Write immutable image@sha256:... digests into your GitOps repository via CI automation or ArgoCD/Flux image updaters so every rollout is a visible, diffable, revertible Git commit.',
        },
    ],
};
