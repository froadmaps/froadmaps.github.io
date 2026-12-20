import type { TopicExplanation } from '../../../types/explanation';

export const securityDevsecopsExplanation: TopicExplanation = {
    topicId: 'security-devsecops',
    title: 'DevSecOps, Supply Chain & Secrets Management',
    subtitle:
        'How modern engineering platforms weave secret hygiene, cryptographic provenance, Policy-as-Code, and eBPF runtime defense into every stage from laptop commit to production kernel.',
    readingTimeMinutes: 24,
    mentalModel:
        'Effective DevSecOps is not a late-stage checklist—it is a continuous chain of verifiable trust boundaries spanning six stages: Developer Workstation, Source Control, CI Build & Attestation, OCI Registry, Kubernetes Admission Control, and Live Linux Runtime. At every boundary, you enforce two complementary guarantees: Preventive Guardrails (stopping leaked secrets, vulnerable packages, unsigned images, and privileged containers before they execute) and Cryptographic & Behavioral Verification (short-lived OIDC/SPIFFE identities instead of static keys, keyless Cosign/SLSA attestations proving build provenance, and eBPF kernel monitoring catching anomalous syscalls if a zero-day bypasses earlier layers). Because every defense is expressed as version-controlled code—`.gitleaks.toml`, `.sops.yaml`, `ExternalSecret`, Rego/Kyverno policies, and Falco rules—security scales at the exact velocity of infrastructure delivery.',
    architectureFlow: {
        title: 'End-to-End DevSecOps Trust & Enforcement Pipeline',
        caption:
            'Security controls verify code, secrets, artifacts, admission manifests, and live kernel syscalls across every hop from commit to production.',
        ascii: `+--------------------+     +------------------------+     +-------------------------+
|  Dev Workstation   |---->|   Git + Pre-Commit /   |---->|   CI Build & Security   |
|  pre-commit hooks  |     |   SAST & Secret Gate   |     |   Trivy + Semgrep       |
|  gitleaks / sops   |     |   Push Protection      |     |   Syft SBOM + Cosign    |
+--------------------+     +------------------------+     +------------+------------+
                                                                       | OIDC -> Fulcio
                                                                       | Log  -> Rekor
                                                                       v
+--------------------+     +------------------------+     +-------------------------+
|   Live Runtime     |<----|   Kubernetes API &     |<----|   OCI Container Registry|
|   Falco (eBPF)     |     |   Admission Control    |     |   Image @sha256 Digest  |
|   Vault / ESO Sync |     |   OPA / Kyverno Policy |     |   Sig + SPDX + SLSA     |
|   SPIFFE/SPIRE mTLS|     |   cert-manager TLS     |     |   Referrer Artifacts    |
+--------------------+     +------------------------+     +-------------------------+`,
    },
    sections: [
        {
            id: 'defense-in-depth-secret-hygiene',
            title: 'Defense in Depth, Threat Modeling & Pre-Commit Secret Hygiene',
            level: 'beginner',
            summary:
                'How trust boundaries, STRIDE threat modeling, layered controls, and automated pre-commit scanning eliminate the highest-frequency security failures before code even leaves a workstation.',
            paragraphs: [
                'Almost every major cloud and Kubernetes breach begins with one of two preventable failures: an over-privileged identity or a leaked credential committed to source control. Defense in Depth starts by rejecting single points of security failure. Instead of trusting a firewall perimeter and running everything inside as root with wildcard IAM permissions, you treat every hop—developer laptop, CI runner, container image, pod network, and secret backend—as an explicit trust boundary with its own minimal privileges and verification mechanism.',
                'Before provisioning a new service or pipeline, lightweight STRIDE threat modeling (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege) forces teams to ask concrete engineering questions while changes are still cheap. Where can an attacker spoof identity (missing OIDC validation or forged headers)? Where could an artifact be tampered with (mutable `:latest` image tags)? What happens if a pod leaks its environment variables? Answering these questions directly produces actionable backlog items like enabling `automountServiceAccountToken: false` or switching to short-lived tokens.',
                'Secret hygiene operationalizes the earliest boundary: preventing credentials from ever entering Git history. Because Git is an append-only content-addressed graph, a later `git rm` never erases an earlier commit blob. Pairing local `pre-commit` hooks running Gitleaks with server-side push protection and CI full-diff scanning catches high-entropy tokens and custom internal key formats in milliseconds. When scanning reveals dependency or OS vulnerabilities (CVEs), mature triage goes beyond raw CVSS scores by prioritizing CISA KEV (actively exploited) findings, EPSS exploit probability, package reachability, and availability of a patched release.',
            ],
            keyTakeaways: [
                'Design around explicit trust boundaries so a single compromised pod or token cannot cascade into cluster-admin access.',
                'Run lightweight STRIDE reviews on architecture diagrams before writing Terraform or Kubernetes manifests.',
                'Stop secrets at three layers: local pre-commit hooks, Git server push protection, and CI scanning—and rotate immediately if a key ever reaches a remote.',
                'Triage CVEs by exploitability (KEV, EPSS, reachability, fix availability) rather than blindly blocking builds on unfixable low-risk noise.',
            ],
            diagram: {
                title: 'Layered Defense-in-Depth Concentric Barriers',
                caption:
                    'Even if an outer layer is bypassed by an application bug, inner identity, filesystem, network, and kernel layers contain the blast radius.',
                ascii: `+-------------------------------------------------------------------+
| Layer 1: Shift-Left Hygiene  (Gitleaks, Semgrep, Trivy IaC/Image) |
|  +-------------------------------------------------------------+  |
|  | Layer 2: Supply Chain & Admission (Cosign, OPA/Kyverno, PSA)|  |
|  |  +-------------------------------------------------------+  |  |
|  |  | Layer 3: Workload Sandbox (non-root, readOnlyRootFS,  |  |  |
|  |  |          drop ALL caps, seccomp, strict NetworkPolicy)|  |  |
|  |  |  +-------------------------------------------------+  |  |  |
|  |  |  | Layer 4: Identity & Runtime (Vault/ESO, SPIFFE, |  |  |  |
|  |  |  |          cert-manager mTLS, Falco eBPF alerts)  |  |  |  |
|  |  |  +-------------------------------------------------+  |  |  |
|  |  +-------------------------------------------------------+  |  |
|  +-------------------------------------------------------------+  |
+-------------------------------------------------------------------+`,
            },
            example: {
                title: 'Auditing Least Privilege & Scanning a Repo Before Opening a Pull Request',
                language: 'bash',
                code: `# 1. Scan staged changes and full local history without printing raw secret values
gitleaks protect --staged --redact --verbose
gitleaks detect --source . --redact

# 2. Verify a Kubernetes ServiceAccount cannot list Secrets cluster-wide
kubectl auth can-i --as=system:serviceaccount:payments:payments-api list secrets --all-namespaces

# 3. Scan local lockfiles and IaC templates for fixable HIGH/CRITICAL issues
trivy fs --scanners vuln,misconfig,secret --severity HIGH,CRITICAL --ignore-unfixed .`,
                walkthrough:
                    '`gitleaks protect --staged --redact` checks only staged files in milliseconds (ideal for pre-commit), while `detect` inspects full commit history. `kubectl auth can-i --as=...` impersonates a workload ServiceAccount to prove least privilege empirically rather than guessing from RBAC YAML. Finally, `trivy fs` unifies vulnerability, IaC misconfiguration, and secret scanning in one local pass.',
            },
        },
        {
            id: 'secrets-management-vault-sops-eso',
            title: 'Secrets Management Architecture: Vault, SOPS + age & External Secrets Operator',
            level: 'intermediate',
            summary:
                'How to eliminate `.env` sprawl and static plaintext manifests by combining Git-encrypted SOPS secrets for bootstrapping with Vault and External Secrets Operator for dynamic runtime rotation.',
            paragraphs: [
                'Kubernetes Secrets are Base64-encoded—not encrypted—by default, and committing raw Secret YAML to Git turns every developer clone and CI cache into a credential vault. Two production-proven architectures solve this cleanly depending on whether a secret belongs to cluster bootstrap or live application runtime. For bootstrap secrets and small GitOps repositories, Mozilla SOPS paired with `age` (modern X25519 public-key encryption) or cloud KMS encrypts only the values inside `data`/`stringData` while leaving YAML structure and key names readable, enabling standard pull-request reviews and direct Flux/ArgoCD decryption.',
                'At scale, application credentials belong in a dedicated secrets manager like HashiCorp Vault (or AWS Secrets Manager / GCP Secret Manager) rather than inside Git history. Vault provides centralized audit logs of every read, KV v2 versioned storage with rollback, Transit encryption-as-a-service, and Dynamic Secrets engines that mint short-lived per-pod database credentials on demand and revoke them automatically when the lease expires. Pods authenticate to Vault without static passwords using Kubernetes Auth (presenting a short-lived projected ServiceAccount JWT validated against the Kubernetes TokenReview API).',
                'External Secrets Operator (ESO) bridges external secret stores and Kubernetes workloads declaratively. A platform team creates a `ClusterSecretStore` defining how to authenticate to Vault or cloud secret managers, while application teams declare lightweight `ExternalSecret` CRDs in Git specifying which remote keys to project and how often to refresh (`refreshInterval: 15m`). When stricter isolation is required—such as preventing secret values from ever touching etcd—teams mount secrets directly into container memory (`tmpfs`) via the Secrets Store CSI Driver or Vault Agent Injector.',
            ],
            keyTakeaways: [
                'Kubernetes Secrets use Base64 encoding, not encryption; always enable etcd KMS envelope encryption and tight RBAC alongside ESO.',
                'SOPS + `age`/KMS keeps GitOps diffs clean by encrypting only `data`/`stringData` values via `.sops.yaml` `encrypted_regex`.',
                'HashiCorp Vault KV v2 policies must reference `secret/data/<path>` (and `secret/metadata/<path>`) rather than the v1 `secret/<path>` layout.',
                'Combine SOPS for zero-dependency cluster bootstrap with ESO + Vault for auditable, continuously rotated runtime secrets.',
            ],
            fileTree: {
                title: 'Production Multi-Layer GitOps Secrets Layout',
                root: 'gitops-platform/',
                nodes: [
                    {
                        name: '.sops.yaml',
                        highlight: true,
                        comment: 'Maps prod/staging paths to KMS ARNs & age public keys',
                    },
                    {
                        name: 'infrastructure',
                        children: [
                            {
                                name: 'external-secrets',
                                children: [
                                    {
                                        name: 'cluster-secret-store.yaml',
                                        highlight: true,
                                        comment: 'Vault Kubernetes auth endpoint & CA bundle',
                                    },
                                ],
                            },
                            {
                                name: 'vault-bootstrap',
                                children: [
                                    {
                                        name: 'kms-init.enc.yaml',
                                        comment: 'SOPS-encrypted bootstrap material safe in Git',
                                    },
                                ],
                            },
                        ],
                    },
                    {
                        name: 'apps',
                        children: [
                            {
                                name: 'payments',
                                children: [
                                    {
                                        name: 'external-secret.yaml',
                                        highlight: true,
                                        comment: 'Declarative Vault -> K8s Secret sync spec (no plaintext)',
                                    },
                                    {
                                        name: 'deployment.yaml',
                                        comment: 'Consumes synced Secret via envFrom or volume mount',
                                    },
                                ],
                            },
                        ],
                    },
                ],
            },
            example: {
                title: 'Configuring Vault Kubernetes Auth and a Least-Privilege KV v2 Policy',
                language: 'bash',
                code: `# 1. Enable KV v2 secrets engine and Kubernetes auth backend
vault secrets enable -path=secret kv-v2
vault auth enable kubernetes

# 2. Write a minimal read-only policy scoped strictly to one service path
vault policy write payments-eso-ro - <<'EOF'
path "secret/data/apps/prod/payments-api" {
    capabilities = ["read"]
}
EOF

# 3. Bind the Vault role to a single Kubernetes ServiceAccount and namespace
vault write auth/kubernetes/role/payments-eso \
    bound_service_account_names=external-secrets \
    bound_service_account_namespaces=external-secrets \
    audience=vault \
    policies=payments-eso-ro \
    ttl=15m`,
                walkthrough:
                    'This configuration guarantees zero static credentials exist between Kubernetes and Vault. The Vault role verifies the projected JWT issuer, `audience=vault`, exact ServiceAccount name, and namespace before issuing a short-lived 15-minute token restricted exclusively to reading `secret/data/apps/prod/payments-api`.',
            },
        },
        {
            id: 'ci-gates-pki-workload-hardening',
            title: 'CI Security Gates, PKI Automation (cert-manager) & Workload Hardening',
            level: 'intermediate',
            summary:
                'How to integrate fast SAST/SCA/IaC checks into pull requests, eliminate TLS expiry outages with cert-manager, and strip unnecessary Linux kernel privileges from running pods.',
            paragraphs: [
                'Pull requests are the highest-leverage choke point for catching insecure code and infrastructure before deployment. A well-balanced CI pipeline layers four fast, complementary scanners: SAST (Semgrep or CodeQL) inspects source code ASTs for injection, auth bypass, and cryptographic bugs; SCA inspects lockfiles (`package-lock.json`, `go.sum`, `poetry.lock`) for vulnerable dependencies; IaC scanning (`trivy config` or Checkov) audits Terraform, Helm, and Kubernetes manifests for public buckets, wildcard IAM, and privileged containers; and container image scanning (`trivy image`) checks the final built artifact. Exporting findings as SARIF surfaces inline annotations directly on PR lines so fixes happen in minutes.',
                'Manual certificate renewals inevitably cause unexpected overnight TLS outages. Public Key Infrastructure (PKI) automation with `cert-manager` models certificates as Kubernetes CRDs (`Issuer`/`ClusterIssuer` -> `Certificate` -> `CertificateRequest` -> `Order` -> `Challenge`). For public endpoints and wildcard domains, ACME DNS-01 proves domain ownership by writing a temporary `_acme-challenge` TXT record via cloud IAM workload identity (Route53 IRSA or GCP Workload Identity) without exposing port 80 publicly. For internal service-to-service TLS, `cert-manager` connects directly to Vault’s PKI engine or an internal CA to issue short-lived certificates automatically.',
                'Even scanned images with valid TLS remain dangerous if pods run as UID 0 with default Linux capabilities and writable root filesystems. Kubernetes Pod Security Standards (PSS) enforce a baseline-to-restricted hardening bar natively at the namespace level (`pod-security.kubernetes.io/enforce: restricted`). Every production container should run on a minimal or distroless base image with `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `readOnlyRootFilesystem: true`, `capabilities.drop: ["ALL"]`, `seccompProfile.type: RuntimeDefault`, and `automountServiceAccountToken: false` unless API access is explicitly needed.',
            ],
            keyTakeaways: [
                'Combine SAST, SCA, IaC, and container image scanning in CI and publish SARIF so developers see exact line-level feedback in PRs.',
                'Use ACME DNS-01 with workload IAM identity for wildcard and private-network certificates; set `renewBefore` to one-third of certificate duration.',
                'Enable Kubernetes Pod Security Admission (`restricted`) on application namespaces to enforce non-root execution, seccomp, and dropped capabilities automatically.',
                'Mount an `emptyDir` volume for `/tmp` so apps work seamlessly with `readOnlyRootFilesystem: true` while blocking attacker binary drops.',
            ],
            diagram: {
                title: 'cert-manager ACME DNS-01 Reconciliation Loop',
                caption:
                    'cert-manager watches Certificate CRDs, proves domain ownership via DNS TXT records, and rotates the TLS Secret before expiration.',
                ascii: `Certificate CRD (payments-api-tls, renewBefore: 720h)
       |
       v
CertificateRequest --> ACME Order --> DNS-01 Challenge
                                            |
           +--------------------------------+-------------------------------+
           | 1. Create TXT _acme-challenge  | 2. Let's Encrypt verifies TXT |
           v                                v                               |
    Route53 / CloudDNS              ACME CA Issues X.509 Cert               |
    (via IRSA / Pod Identity)               |                               |
                                            v                               |
                           Kubernetes TLS Secret Updated <------------------+
                           (Ingress / Envoy hot-reloads cert automatically)`,
            },
            example: {
                title: 'Restricted-Compliant Hardened Kubernetes Deployment Spec',
                language: 'yaml',
                code: `apiVersion: apps/v1
kind: Deployment
metadata:
    name: payments-api
    namespace: payments
spec:
    replicas: 3
    selector:
        matchLabels:
            app: payments-api
    template:
        metadata:
            labels:
                app: payments-api
        spec:
            automountServiceAccountToken: false
            securityContext:
                runAsNonRoot: true
                runAsUser: 65532
                runAsGroup: 65532
                fsGroup: 65532
                seccompProfile:
                    type: RuntimeDefault
            containers:
                - name: api
                  image: ghcr.io/acme/payments-api@sha256:9d4c2b8f7e6a5d4c3b2a1908f7e6d5c4b3a291807f6e5d4c3b2a1908f7e6d5c4
                  securityContext:
                      allowPrivilegeEscalation: false
                      readOnlyRootFilesystem: true
                      capabilities:
                          drop: ["ALL"]
                  volumeMounts:
                      - name: tmp
                        mountPath: /tmp
            volumes:
                - name: tmp
                  emptyDir:
                      sizeLimit: 64Mi`,
                walkthrough:
                    'Setting `automountServiceAccountToken: false` removes the default Kubernetes API bearer token from the pod filesystem. Pod-level `runAsNonRoot` + `seccompProfile: RuntimeDefault` combined with container-level `allowPrivilegeEscalation: false`, `readOnlyRootFilesystem: true`, and `capabilities.drop: ["ALL"]` satisfies the strict Kubernetes `restricted` Pod Security Standard while giving the app a bounded 64 MiB `/tmp` scratch space.',
            },
        },
        {
            id: 'supply-chain-cosign-slsa-admission',
            title: 'Software Supply Chain Security: SBOMs, Keyless Cosign, SLSA & Admission Control',
            level: 'advanced',
            summary:
                'How cryptographic provenance (SBOMs, Fulcio/Rekor keyless signing, and SLSA attestations) connects directly to OPA and Kyverno admission webhooks to block tampered or unverified artifacts.',
            paragraphs: [
                'Even hardened containers fail if an attacker poisons a build dependency, compromises a CI runner, or pushes a malicious image tag straight to a container registry. Software Supply Chain Security establishes end-to-end cryptographic provenance from Git commit to running pod. First, during build time, tools like Syft generate a machine-readable Software Bill of Materials (SBOM in SPDX or CycloneDX JSON) enumerating every OS package, Go module, or npm dependency compiled into the image—turning a zero-day incident (like Log4Shell) from a week-long grep into a two-second inventory query.',
                'Second, Sigstore Cosign replaces fragile long-lived signing keys with keyless OIDC signing. Your CI job exchanges its short-lived GitHub Actions or GitLab OIDC token with Fulcio (Sigstore’s Certificate Authority) for an ephemeral X.509 certificate bound to that exact repository, branch, and workflow path. Cosign signs the immutable `@sha256` image digest—alongside `in-toto` attestations carrying the SPDX SBOM and SLSA Build Level 3 provenance—logs the event in the immutable Rekor transparency log, and immediately discards the ephemeral private key.',
                'Third, signatures only protect production when enforced at the Kubernetes API boundary by Policy-as-Code Admission Controllers. Open Policy Agent (OPA / Gatekeeper) excels at multi-domain Rego policies shared across Terraform plans (`conftest`), CI checks, and Kubernetes clusters, while Kyverno offers Kubernetes-native YAML policies with first-class `verifyImages` rules that validate Cosign Fulcio certificates, Rekor log inclusion, and SBOM/SLSA attestations before kubelet can schedule a single container. Rolling policies out in `Audit` mode first, inspecting `PolicyReport` resources, and excluding `kube-system` prevents accidental cluster lockouts.',
            ],
            keyTakeaways: [
                'Always sign and deploy immutable `@sha256:` image digests—mutable tags like `:v1.2` or `:latest` can be overwritten after verification.',
                'Keyless Cosign signing binds signatures to CI OIDC identity via Fulcio and timestamps them in Rekor, eliminating static signing key rotation risk.',
                'Attach SPDX/CycloneDX SBOMs and SLSA provenance as signed OCI attestations so admission controllers can verify who built the image and what is inside.',
                'Promote OPA/Kyverno policies gradually (`Audit` -> fix `PolicyReport` violations -> `Enforce`) with explicit control-plane exclusions.',
            ],
            diagram: {
                title: 'Keyless Sigstore Signing & Kyverno Admission Verification Flow',
                caption:
                    'CI mints a short-lived Fulcio certificate from OIDC, records the signature in Rekor, and Kyverno verifies the entire chain before pods start.',
                ascii: `CI Runner (GitHub OIDC JWT)
   |-- (1) Request ephemeral cert --> Fulcio CA (embeds repo + workflow SAN)
   |-- (2) Sign image @sha256 + attach SPDX SBOM & SLSA attestation
   |-- (3) Store signature + cert --> Rekor Transparency Log & OCI Registry
                                              |
   kubectl apply (Deployment @sha256)         v
          |                     Kyverno Admission Webhook
          +------------------->   [x] Verify Fulcio cert chain + Rekor proof
                                  [x] Match issuer & repo workflow regexp
                                  [x] Verify signed SPDX / SLSA attestation
                                        |                    |
                                   PASS v               FAIL v
                               Schedule Pod         Reject (403 Denied)`,
            },
            example: {
                title: 'Kyverno ClusterPolicy Enforcing Keyless Cosign Signatures & SPDX Attestations',
                language: 'yaml',
                code: `apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
    name: verify-signed-prod-images
spec:
    validationFailureAction: Enforce
    background: false
    webhookTimeoutSeconds: 15
    rules:
        - name: check-cosign-signature-and-sbom
          match:
              any:
                  - resources:
                        kinds: ["Pod"]
                        namespaces: ["payments", "checkout"]
          verifyImages:
              - imageReferences:
                    - "ghcr.io/acme/*"
                mutateDigest: true
                verifyDigest: true
                required: true
                attestors:
                    - entries:
                          - keyless:
                                subjectRegExp: "^https://github\\.com/acme/.+/.github/workflows/build-sign-attest\\.yaml@refs/heads/main$"
                                issuer: "https://token.actions.githubusercontent.com"
                                rekor:
                                    url: https://rekor.sigstore.dev
                attestations:
                    - predicateType: https://spdx.dev/Document
                      attestors:
                          - entries:
                                - keyless:
                                      subjectRegExp: "^https://github\\.com/acme/.+/.github/workflows/build-sign-attest\\.yaml@refs/heads/main$"
                                      issuer: "https://token.actions.githubusercontent.com"`,
                walkthrough:
                    'Scoped strictly to `payments` and `checkout`, this `ClusterPolicy` automatically resolves tags to immutable digests (`mutateDigest: true`), verifies the keyless Cosign signature against Fulcio and Rekor for the exact `main` branch workflow, and rejects any image missing a validly signed SPDX SBOM attestation.',
            },
        },
        {
            id: 'runtime-falco-ebpf-workload-identity',
            title: 'Runtime Threat Detection (Falco / eBPF) & Zero-Trust Workload Identity',
            level: 'advanced',
            summary:
                'How kernel-level eBPF sensors detect post-compromise behavior inside running containers and how SPIFFE/SPIRE and cloud OIDC federation eliminate static machine credentials altogether.',
            paragraphs: [
                'Preventive controls cannot stop a zero-day remote code execution vulnerability in an otherwise signed, non-root, patched container. Runtime Threat Detection provides the last line of defense by observing actual Linux kernel system calls (`execve`, `openat`, `connect`, `ptrace`, `setns`) directly from Kernel Space. Modern Falco uses the CO-RE (Compile Once – Run Everywhere) eBPF driver rather than legacy kernel modules, safely attaching verified bytecode to kernel tracepoints with low overhead and zero risk of kernel panics. Falco enriches every syscall with container runtime and Kubernetes metadata (pod, namespace, image digest, labels) and evaluates declarative rules in real time.',
                'Writing effective runtime rules requires balancing signal against alert fatigue. Immutable containers have highly predictable runtime behavior: a Go or Java API container built on distroless should never spawn `/bin/sh`, execute `curl` or `apt`, read `/etc/shadow`, or write binaries to `/usr/local/bin`. By tuning Falco with explicit `lists`, `macros`, and narrowly scoped `exceptions` (keyed on exact namespace, image repository, and parent process) and routing alerts via Falcosidekick to SIEM, Prometheus, or automated pod-quarantine workflows, responders get crisp, actionable breach signals instead of noise.',
                'Simultaneously, zero-trust workload identity removes the highest-value target attackers look for after gaining shell access: static credentials. Cloud OIDC federation (GitHub Actions OIDC, AWS IRSA / EKS Pod Identity, GCP Workload Identity) trades short-lived signed JWTs for temporary cloud STS credentials scoped to a single pod or workflow. For multi-cloud and east-west service-to-service communication, SPIFFE (Secure Production Identity Framework for Everyone) and SPIRE issue cryptographically verifiable workload identities (`spiffe://prod.acme.internal/ns/payments/sa/payments-api`) backed by automatically rotated X.509 SVIDs (often expiring every hour), enabling seamless mTLS without ever distributing long-lived API keys.',
            ],
            keyTakeaways: [
                'Prefer Falco’s `modern_ebpf` (CO-RE) driver over kernel modules for safe, portable, low-overhead syscall monitoring across Linux kernels.',
                'Immutable containers make runtime anomaly detection high-signal: alert critically on unexpected shells, credential file reads, and package-manager execution.',
                'Suppress Falco false positives using narrow rule `exceptions` bound to exact `(namespace, image, process)` tuples rather than disabling rules globally.',
                'Replace static cloud keys and service tokens with short-lived federated OIDC credentials and SPIFFE/SPIRE X.509 SVIDs.',
            ],
            diagram: {
                title: 'Falco eBPF Runtime Sensor & SPIFFE/SPIRE Workload Identity Architecture',
                caption:
                    'Kernel eBPF probes stream syscall telemetry to Falco while the node SPIRE Agent attests workloads and rotates short-lived X.509 SVIDs.',
                ascii: `+-------------------------------------------------------------------+
| Kubernetes Worker Node (Linux Kernel + User Space)                |
|                                                                   |
|  [ Pod: payments-api ] --------> Unix Socket: /run/spire/agent    |
|     |   (execve / openat)             | (Kernel UID + K8s Pod     |
|     v                                 |  attestation -> 1h SVID)  |
|  +---------------------------+        v                           |
|  | Linux Kernel Tracepoints  |   [ SPIRE Agent ] <-> SPIRE Server |
|  | (Falco CO-RE eBPF Probe)  |                                    |
|  +-------------+-------------+                                    |
|                | Ring Buffer (zero-copy events)                   |
|                v                                                  |
|  [ Falco Engine + K8s Metadata ] --> [ Falcosidekick ]            |
|                                         |-> SIEM / Loki           |
|                                         |-> PagerDuty / Slack     |
|                                         +-> Quarantine Webhook    |
+-------------------------------------------------------------------+`,
            },
            example: {
                title: 'Deploying Falco with Modern eBPF & Inspecting Live SPIFFE Workload Identity',
                language: 'bash',
                code: `# 1. Install Falco via Helm using the CO-RE modern_ebpf driver + JSON output
helm upgrade --install falco falcosecurity/falco \
    --namespace falco --create-namespace \
    --set driver.kind=modern_ebpf \
    --set falco.json_output=true \
    --set falcosidekick.enabled=true \
    --set-file customRules.custom-workload-rules\\.yaml=./falco/rules/custom-workload-rules.yaml

# 2. Verify Falco loaded custom rules cleanly without syntax errors
kubectl -n falco logs ds/falco --tail=40 | grep -E "Enabled event|Loading rules|modern_ebpf"

# 3. Inspect a workload's live short-lived SPIFFE X.509 SVID (SAN URI & expiry)
spire-agent api fetch x509 -socketPath /run/spire/sockets/agent.sock -write /tmp/svid/
openssl x509 -in /tmp/svid/svid.0.pem -noout -subject -ext subjectAltName -dates`,
                walkthrough:
                    'Setting `driver.kind=modern_ebpf` avoids compiling kernel headers on worker nodes and works out of the box on modern Linux 5.8+ kernels with BTF enabled. Checking `spire-agent api fetch x509` followed by `openssl x509` confirms the workload receives a short-lived certificate whose SAN URI encodes `spiffe://<trust-domain>/ns/<ns>/sa/<sa>` with zero static secrets stored on disk.',
            },
        },
    ],
    commandCheatsheet: [
        {
            id: 'cmd-gitleaks-detect',
            command: 'gitleaks detect --source . --redact --verbose',
            category: 'Secret & Repo Scanning',
            level: 'beginner',
            description:
                'Scans a Git repository and its commit history for leaked API keys, private keys, and high-entropy tokens while masking secret values in terminal output.',
            flags: [
                { flag: '--source .', meaning: 'Target local repository directory to scan.' },
                { flag: '--redact', meaning: 'Replace matched secret values with REDACTED so CI logs do not re-leak them.' },
                { flag: '--config .gitleaks.toml', meaning: 'Apply custom organization regex rules and allowlists.' },
                { flag: '--log-opts="origin/main..HEAD"', meaning: 'Restrict scan to commits introduced on the current branch.' },
            ],
            exampleOutput: `Finding:     API_KEY=REDACTED
Secret:      REDACTED
RuleID:      acme-internal-api-token
Entropy:     4.281045
File:        config/local.env
Line:        12
Commit:      a8f19c2e4b0d7123a45c67890123456789abcdef
WRN leaks found: 1`,
            whenToUse:
                'Run locally before pushing sensitive branches and in CI pull-request checks to block secrets before merge.',
        },
        {
            id: 'cmd-pre-commit-run',
            command: 'pre-commit run --all-files',
            category: 'Secret & Repo Scanning',
            level: 'beginner',
            description:
                'Executes all configured pre-commit security and linting hooks (Gitleaks, private-key checks, YAML validation) across every tracked file in the repository.',
            flags: [
                { flag: '--all-files', meaning: 'Validate the entire repository, not just currently staged files.' },
                { flag: 'install', meaning: 'Write the hook shim into `.git/hooks/pre-commit` for automatic local runs.' },
                { flag: 'autoupdate', meaning: 'Bump hook repository `rev:` pins to their latest release tags.' },
                { flag: '--show-diff-on-failure', meaning: 'Display exact file diffs when a hook modifies or rejects files.' },
            ],
            exampleOutput: `Detect hardcoded secrets (gitleaks)......................................Passed
Detect Private Key.......................................................Passed
Check for merge conflicts................................................Passed
Check Yaml...............................................................Passed`,
            whenToUse:
                'Run after cloning a repository, adding new `.gitleaks.toml` rules, or verifying CI parity locally.',
        },
        {
            id: 'cmd-trivy-image',
            command: 'trivy image --severity HIGH,CRITICAL --ignore-unfixed ghcr.io/acme/payments-api:1.8.2',
            category: 'Container & IaC Scanning',
            level: 'beginner',
            description:
                'Scans OS packages and language dependencies inside a container image for known CVEs, focusing strictly on actionable high-severity vulnerabilities with upstream fixes.',
            flags: [
                { flag: '--severity HIGH,CRITICAL', meaning: 'Filter output and exit status to HIGH and CRITICAL CVEs.' },
                { flag: '--ignore-unfixed', meaning: 'Exclude CVEs that have no patched upstream version yet.' },
                { flag: '--exit-code 1', meaning: 'Return exit code 1 when matching vulnerabilities exist (for CI gates).' },
                { flag: '--format sarif -o trivy.sarif', meaning: 'Output SARIF JSON for GitHub/GitLab Security dashboards.' },
            ],
            exampleOutput: `ghcr.io/acme/payments-api:1.8.2 (alpine 3.20.3)
Total: 1 (HIGH: 1, CRITICAL: 0)

+-----------+----------------+----------+-------------------+---------------+
|  LIBRARY  | VULNERABILITY  | SEVERITY | INSTALLED VERSION | FIXED VERSION |
+-----------+----------------+----------+-------------------+---------------+
| openssl   | CVE-2024-9143  | HIGH     | 3.3.1-r3          | 3.3.2-r1      |
+-----------+----------------+----------+-------------------+---------------+`,
            whenToUse:
                'Run locally after `docker build` and in CI right before pushing or signing container images.',
        },
        {
            id: 'cmd-trivy-config',
            command: 'trivy config --severity HIGH,CRITICAL ./infra',
            category: 'Container & IaC Scanning',
            level: 'beginner',
            description:
                'Audits Terraform, Kubernetes YAML, Helm charts, and Dockerfiles for security misconfigurations such as public storage buckets, privileged containers, or missing encryption.',
            flags: [
                { flag: '--severity HIGH,CRITICAL', meaning: 'Report only high-impact misconfigurations.' },
                { flag: '--exit-code 1', meaning: 'Fail CI pipelines when policy violations are detected.' },
                { flag: '--tf-vars prod.tfvars', meaning: 'Evaluate Terraform configurations with environment-specific variable values.' },
                { flag: '--helm-values values-prod.yaml', meaning: 'Render Helm charts using production values before scanning.' },
            ],
            exampleOutput: `k8s/deployment.yaml (kubernetes)
Tests: 24 (SUCCESSES: 22, FAILURES: 2)

HIGH: Container 'api' of Deployment 'payments-api' should set 'securityContext.readOnlyRootFilesystem' to true (KSV014)
HIGH: Container 'api' of Deployment 'payments-api' should drop 'ALL' capabilities (KSV003)`,
            whenToUse:
                'Run on every IaC and Kubernetes manifest pull request to catch insecure defaults before `terraform apply` or GitOps sync.',
        },
        {
            id: 'cmd-semgrep-scan',
            command: 'semgrep scan --config p/owasp-top-ten --config p/docker --error',
            category: 'Container & IaC Scanning',
            level: 'intermediate',
            description:
                'Performs fast, AST-aware Static Application Security Testing (SAST) across source code and Dockerfiles to catch injection flaws, SSRF, and insecure crypto.',
            flags: [
                { flag: '--config p/owasp-top-ten', meaning: 'Load curated OWASP Top 10 security ruleset.' },
                { flag: '--error', meaning: 'Exit non-zero if any blocking finding is detected.' },
                { flag: '--baseline-commit origin/main', meaning: 'Report only newly introduced findings on a PR branch.' },
                { flag: '--sarif --output semgrep.sarif', meaning: 'Export findings in SARIF format for code-scanning UIs.' },
            ],
            exampleOutput: `Scanning 84 files with 212 rules...

  src/handlers/webhook.go
    go.lang.security.audit.crypto.use_of_weak_crypto
      MD5 is cryptographically broken for webhook HMAC verification; use SHA-256.
      42| h := md5.New()

Ran 212 rules on 84 files: 1 finding.`,
            whenToUse:
                'Use in CI pull-request pipelines (especially with `--baseline-commit`) for fast, low-noise SAST feedback without blocking on legacy tech debt.',
        },
        {
            id: 'cmd-sops-encrypt',
            command: 'sops --encrypt --in-place clusters/prod/bootstrap/vault-init.enc.yaml',
            category: 'Vault & Policy',
            level: 'intermediate',
            description:
                'Encrypts targeted YAML/JSON secret values in place using the `age` or cloud KMS rules defined in `.sops.yaml` while preserving readable keys for Git diffs.',
            flags: [
                { flag: '--encrypt (-e)', meaning: 'Encrypt a plaintext file according to `.sops.yaml` creation rules.' },
                { flag: '--decrypt (-d)', meaning: 'Decrypt to stdout (never commit decrypted output to Git).' },
                { flag: '--in-place (-i)', meaning: 'Overwrite the target file atomically after encryption.' },
                { flag: 'updatekeys <file>', meaning: 'Re-encrypt the file data key after adding or revoking an `age`/KMS recipient.' },
            ],
            exampleOutput: `apiVersion: v1
kind: Secret
metadata:
    name: vault-bootstrap
stringData:
    UNSEAL_TOKEN: ENC[AES256_GCM,data:9k2mPq8...,iv:x8T...,tag:4bA...,type:str]
sops:
    kms:
        - arn: arn:aws:kms:eu-central-1:111122223333:alias/gitops-prod-sops`,
            whenToUse:
                'Use when storing GitOps bootstrap secrets or environment configs safely inside version control.',
        },
        {
            id: 'cmd-vault-kv-put',
            command: 'vault kv put -mount=secret apps/prod/payments-api db_user=payments db_pass="rot-9f3a"',
            category: 'Vault & Policy',
            level: 'intermediate',
            description:
                'Writes a new versioned secret entry into HashiCorp Vault’s KV v2 engine with full audit logging and automatic version tracking.',
            flags: [
                { flag: '-mount=secret', meaning: 'Explicitly target the KV v2 mount path.' },
                { flag: 'kv get -version=2 ...', meaning: 'Retrieve a specific historical version of the secret.' },
                { flag: 'kv patch ...', meaning: 'Update a single key without overwriting sibling keys in the same secret.' },
                { flag: 'kv metadata get ...', meaning: 'Inspect version history, timestamps, and deletion status without reading values.' },
            ],
            exampleOutput: `==== Secret Path ====
secret/data/apps/prod/payments-api

======= Metadata =======
Key                Value
---                -----
created_time       2026-04-12T10:15:42.810412Z
custom_metadata    <nil>
deletion_time      n/a
destroyed          false
version            4`,
            whenToUse:
                'Use during secret provisioning or rotation when External Secrets Operator or Vault Agent consumes credentials from Vault KV v2.',
        },
        {
            id: 'cmd-syft-sbom',
            command: 'syft ghcr.io/acme/payments-api:1.8.2 -o spdx-json=sbom.spdx.json',
            category: 'Signing & SBOMs',
            level: 'intermediate',
            description:
                'Generates a complete Software Bill of Materials (SBOM) cataloging every OS package, binary, and language dependency embedded in a container image or directory.',
            flags: [
                { flag: '-o spdx-json=<file>', meaning: 'Emit ISO-standard SPDX JSON format suitable for Cosign attestations.' },
                { flag: '-o cyclonedx-json=<file>', meaning: 'Emit OWASP CycloneDX JSON format for dependency-track platforms.' },
                { flag: '-o table', meaning: 'Print a human-readable package inventory directly to stdout.' },
                { flag: 'dir:.', meaning: 'Generate an SBOM from a local source directory instead of an OCI image.' },
            ],
            exampleOutput: ` ✔ Parsed image                                    sha256:9d4c2b8f7e6a5d4c...
 ✔ Cataloged contents                              118 packages
   ├── ✔ Packages                        [118 packages]
   ├── ✔ File metadata                   [412 locations]
   └── ✔ Executables                     [14 binaries]`,
            whenToUse:
                'Run in every release CI pipeline to attach an SBOM attestation alongside container images for instant zero-day vulnerability lookups.',
        },
        {
            id: 'cmd-cosign-sign',
            command: 'cosign sign --yes ghcr.io/acme/payments-api@sha256:9d4c2b8f7e6a5d4c...',
            category: 'Signing & SBOMs',
            level: 'advanced',
            description:
                'Performs keyless Sigstore signing of an immutable OCI image digest using CI OIDC identity, Fulcio ephemeral certificates, and the Rekor transparency log.',
            flags: [
                { flag: '--yes', meaning: 'Non-interactively accept Rekor public transparency log upload in CI.' },
                { flag: 'attest --predicate sbom.spdx.json --type spdxjson', meaning: 'Attach a signed in-toto SBOM or SLSA attestation to the digest.' },
                { flag: '--key cosign.key', meaning: 'Sign using a local or KMS-managed key instead of keyless OIDC (air-gapped clusters).' },
                { flag: '-a git_sha=$GITHUB_SHA', meaning: 'Embed custom signed annotations into the signature payload.' },
            ],
            exampleOutput: `Generating ephemeral keys...
Retrieving signed certificate...
Successfully verified SCT...
tlog entry created with index: 148291042
Pushing signature to: ghcr.io/acme/payments-api`,
            whenToUse:
                'Run immediately after a container image passes vulnerability gates in CI so downstream clusters can verify build authenticity.',
        },
        {
            id: 'cmd-cosign-verify',
            command: 'cosign verify --certificate-identity-regexp "^https://github\\.com/acme/" --certificate-oidc-issuer https://token.actions.githubusercontent.com ghcr.io/acme/payments-api@sha256:9d4c2b8f...',
            category: 'Signing & SBOMs',
            level: 'advanced',
            description:
                'Cryptographically verifies an image digest’s Cosign signature against Fulcio, Rekor, and the exact expected CI OIDC issuer and repository workflow identity.',
            flags: [
                { flag: '--certificate-identity-regexp', meaning: 'Regex matching the expected Fulcio SAN identity (repo + workflow + ref).' },
                { flag: '--certificate-oidc-issuer', meaning: 'Required OIDC provider URL that authenticated the signer.' },
                { flag: 'verify-attestation --type spdxjson', meaning: 'Verify and extract an attached signed SBOM or SLSA provenance predicate.' },
                { flag: '--offline', meaning: 'Verify using bundled Rekor inclusion proof without outbound network calls.' },
            ],
            exampleOutput: `Verification for ghcr.io/acme/payments-api@sha256:9d4c2b8f... --
The following checks were performed on each of these signatures:
  - The cosign claims were validated
  - Existence of the claims in the transparency log was verified offline
  - The code-signing certificate was verified using trusted certificate authority certificates`,
            whenToUse:
                'Use in deployment verification jobs, incident response audits, or while testing identity regexes before configuring Kyverno `verifyImages`.',
        },
        {
            id: 'cmd-conftest-test',
            command: 'conftest test --policy ./policy/kubernetes k8s/deployment.yaml',
            category: 'Vault & Policy',
            level: 'advanced',
            description:
                'Evaluates Kubernetes YAML, Terraform plan JSON, or Dockerfiles against OPA Rego policies locally and in CI before manifests ever reach a cluster.',
            flags: [
                { flag: '--policy <dir>', meaning: 'Directory containing `.rego` policy files.' },
                { flag: '--all-namespaces', meaning: 'Evaluate rules across every Rego package namespace.' },
                { flag: '--output json', meaning: 'Emit machine-readable test results for CI reporting.' },
                { flag: 'verify --policy ./policy', meaning: 'Execute Rego unit tests (`*_test.rego`) to validate policy logic itself.' },
            ],
            exampleOutput: `FAIL - k8s/deployment.yaml - kubernetes.admission.workload_security - container "api" image "ghcr.io/acme/payments-api:latest" must be pinned to an immutable @sha256 digest
FAIL - k8s/deployment.yaml - kubernetes.admission.workload_security - container "api" must drop ALL Linux capabilities

5 tests, 3 passed, 0 warnings, 2 failures, 0 exceptions`,
            whenToUse:
                'Run in CI on Kubernetes manifests and `terraform show -json tfplan` to enforce the exact same Rego guardrails shifted left.',
        },
        {
            id: 'cmd-kyverno-apply',
            command: 'kyverno apply ./policies/ --resource k8s/deployment.yaml',
            category: 'Vault & Policy',
            level: 'advanced',
            description:
                'Dry-runs Kyverno `ClusterPolicy` manifests against local Kubernetes YAML or live cluster resources to preview admission pass/fail impact before enabling `Enforce` mode.',
            flags: [
                { flag: '--resource <file>', meaning: 'Local Kubernetes manifest file or directory to evaluate.' },
                { flag: '--cluster', meaning: 'Evaluate policies against live workloads already running in the current kubeconfig context.' },
                { flag: '--policy-report', meaning: 'Print output in standard Kubernetes `PolicyReport` format.' },
                { flag: 'test ./policies/', meaning: 'Run declarative Kyverno policy unit test suites (`kyverno-test.yaml`).' },
            ],
            exampleOutput: `Applying 2 policy rule(s) to 1 resource(s)...

pass: 1, fail: 1, warn: 0, error: 0, skip: 0`,
            whenToUse:
                'Run in CI and against staging/production clusters with `--cluster` before promoting any new Kyverno policy from `Audit` to `Enforce`.',
        },
    ],
    comparisons: [
        {
            title: 'SOPS + age vs. External Secrets Operator vs. Vault CSI Driver',
            columns: ['SOPS + age / KMS', 'External Secrets Operator (ESO)', 'Vault Secrets Store CSI Driver'],
            rows: [
                [
                    'Storage Model: Encrypted YAML files live directly in Git alongside manifests.',
                    'Storage Model: Source of truth lives in Vault / AWS SM / GCP SM; ESO syncs into K8s Secrets.',
                    'Storage Model: Source of truth lives in Vault; mounted straight into pod memory (`tmpfs`).',
                ],
                [
                    'etcd Exposure: Decrypted Secret is persisted in Kubernetes etcd by Flux/ArgoCD.',
                    'etcd Exposure: Synced Kubernetes Secret is stored in etcd (requires KMS envelope encryption).',
                    'etcd Exposure: Zero secret data written to etcd unless optional Secret sync is explicitly enabled.',
                ],
                [
                    'Rotation Workflow: Requires re-encrypting and committing a new Git PR per secret change.',
                    'Rotation Workflow: Automatic polling on `refreshInterval` (e.g., 15m) with zero Git commits.',
                    'Rotation Workflow: Live file rotation inside pod `tmpfs` (apps must reload files or watch inotify).',
                ],
                [
                    'Audit & Dynamic Leases: Git commit audit only; cannot mint dynamic short-lived DB creds.',
                    'Audit & Dynamic Leases: Central Vault/cloud audit logs; supports Vault dynamic secrets.',
                    'Audit & Dynamic Leases: Per-pod Vault auth and audit trails with short-lived dynamic leases.',
                ],
                [
                    'Best Production Fit: Cluster bootstrap secrets, small teams, air-gapped GitOps repos.',
                    'Best Production Fit: Default standard for multi-team Kubernetes runtime secrets.',
                    'Best Production Fit: Strict compliance workloads prohibiting secrets in etcd or env vars.',
                ],
            ],
        },
        {
            title: 'SAST vs. DAST vs. Runtime Detection (Falco / eBPF)',
            columns: ['SAST (Static Analysis)', 'DAST (Dynamic Testing)', 'Runtime Detection (Falco / eBPF)'],
            rows: [
                [
                    'Lifecycle Stage: IDE, pre-commit, and pull-request CI before code is even built.',
                    'Lifecycle Stage: Staging or ephemeral preview environments against a live running app.',
                    'Lifecycle Stage: Production Linux kernel during live container execution.',
                ],
                [
                    'Visibility Scope: Full source code AST, dataflow, IaC templates, and lockfiles.',
                    'Visibility Scope: Black-box HTTP/API responses, auth flows, headers, and misrouted ingress.',
                    'Visibility Scope: Every kernel syscall (`execve`, `openat`, `connect`, `setns`) + K8s pod metadata.',
                ],
                [
                    'What It Catches Best: SQLi, hardcoded crypto, SSRF, insecure Terraform/K8s configs.',
                    'What It Catches Best: Broken auth/CORS, exposed admin endpoints, runtime header/TLS flaws.',
                    'What It Catches Best: Zero-day RCE shells, container escapes, `/etc/shadow` reads, drift.',
                ],
                [
                    'Primary Blind Spot: Cannot see runtime config drift, live auth boundaries, or zero-day exploits.',
                    'Primary Blind Spot: Misses internal background workers, non-HTTP paths, and hidden code branches.',
                    'Primary Blind Spot: Detective (post-execution) unless wired to automated quarantine webhooks.',
                ],
            ],
        },
        {
            title: 'OPA Gatekeeper vs. Kyverno',
            columns: ['Dimension', 'OPA Gatekeeper (Rego)', 'Kyverno (YAML-Native)'],
            rows: [
                [
                    'Policy Language',
                    'Rego (general-purpose declarative policy language with rich unit testing via `opa test`).',
                    'Declarative Kubernetes YAML with JMESPath expressions and CEL support (no new language required).',
                ],
                [
                    'Cross-Domain Reuse',
                    'Excellent — share Rego logic across Kubernetes, Terraform plans (`conftest`), Envoy, and app APIs.',
                    'Kubernetes-focused — purpose-built for Kubernetes API resources, manifests, and OCI artifacts.',
                ],
                [
                    'Supply Chain Signing',
                    'Requires external integration (e.g., Ratify) to verify Cosign signatures and SBOM attestations.',
                    'Built-in `verifyImages` rule natively validates Cosign keyless signatures, Rekor, and SPDX/SLSA.',
                ],
                [
                    'Mutation & Generation',
                    'Supports validation and targeted mutations; does not natively generate downstream K8s objects.',
                    'First-class validate, mutate, and `generate` rules (e.g., auto-create NetworkPolicy per new Namespace).',
                ],
                [
                    'Operational Fit',
                    'Best when platform teams standardize one policy engine across cloud IaC, microservices, and K8s.',
                    'Best when Kubernetes platform teams want fast YAML authoring, native Cosign checks, and resource generation.',
                ],
            ],
        },
    ],
    commonPitfalls: [
        {
            mistake: 'Assuming `git rm` or a follow-up commit removes an accidentally pushed secret.',
            whyItHappens:
                'Developers treat Git like a regular filesystem, forgetting that every historical commit remains reachable by SHA in remote refs, CI caches, and automated public scrapers.',
            betterPractice:
                'Always rotate and revoke the credential immediately as step one, audit provider logs for unauthorized usage, then scrub history with `git filter-repo` and enforce pre-commit + push-protection Gitleaks rules.',
        },
        {
            mistake: 'Pinning container images in Kubernetes manifests or CI pipelines to mutable tags like `:latest` or `:v1.4` instead of `@sha256` digests.',
            whyItHappens:
                'Tags are human-readable and convenient, so teams forget that a compromised registry credential can silently overwrite `:v1.4` with a malicious image after CI scanning and signing already succeeded.',
            betterPractice:
                'Build, scan, sign, and deploy by immutable `@sha256:...` digest (or enable Kyverno `mutateDigest: true`), and pin third-party GitHub Actions to full 40-character commit SHAs.',
        },
        {
            mistake: 'Enabling a strict `Enforce` OPA or Kyverno admission policy cluster-wide without an `Audit` phase or `kube-system` exclusions.',
            whyItHappens:
                'Teams copy a hardened policy example and apply it straight to production, overlooking privileged CNI/CSI DaemonSets or node agents that require host networking or specific Linux capabilities.',
            betterPractice:
                'Always deploy new policies in `Audit` mode first, inspect `PolicyReport` violations, exclude control-plane namespaces at the webhook `namespaceSelector`, create narrow `PolicyException` entries for approved agents, and only then switch to `Enforce`.',
        },
        {
            mistake: 'Blocking every CI build on all Trivy `MEDIUM`/`LOW` and unfixed CVEs without a triage or VEX process.',
            whyItHappens:
                'Teams equate "zero CVEs in scanner output" with security, which immediately stalls legitimate hotfixes when upstream Linux distributions have not yet released a patch for an unreachable library.',
            betterPractice:
                'Shrink base images to distroless/minimal first, gate CI on `--severity HIGH,CRITICAL --ignore-unfixed`, prioritize KEV/EPSS-flagged reachable findings, and require an expiration date and tracking ticket on every VEX / `.trivyignore` entry.',
        },
        {
            mistake: 'Storing long-lived cloud IAM access keys or static Vault root tokens inside CI secrets and Kubernetes `env:` blocks.',
            whyItHappens:
                'Static keys are fast to set up during early prototyping and rarely get replaced once pipelines go live—leaving permanent, unrotated high-privilege credentials exposed across logs and pod specs.',
            betterPractice:
                'Adopt federated workload identity everywhere: GitHub Actions / GitLab OIDC for CI-to-cloud deploys, AWS IRSA / EKS Pod Identity or GCP Workload Identity for pods, Vault Kubernetes auth for ESO, and SPIFFE/SPIRE SVIDs for east-west mTLS.',
        },
    ],
};
