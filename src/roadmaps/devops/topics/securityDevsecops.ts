import type { RoadmapTopic } from '../../../types/roadmap';

export const securityDevsecopsTopic: RoadmapTopic = {
    id: 'security-devsecops',
    order: 11,
    phase: 'Phase 3 · Infrastructure, Orchestration & Security',
    title: 'DevSecOps, Supply Chain & Secrets Management',
    shortTitle: 'DevSecOps',
    tagline:
        'Embed automated security gates across code, builds, secrets, admission control, and live kernel runtimes without slowing delivery.',
    estimatedWeeks: '3–4 weeks',
    overview:
        'Modern infrastructure fails catastrophically when security is bolted on as a manual pre-release audit. DevSecOps shifts verification left into developer workstations and CI pipelines while simultaneously extending cryptographic enforcement right into container registries, Kubernetes admission controllers, and Linux eBPF runtime sensors. Progression in this domain moves from foundational secret hygiene, threat modeling, and automated TLS toward centralized zero-sprawl secrets management, verifiable software supply chains (SBOMs, keyless Cosign signatures, SLSA provenance), Policy-as-Code enforcement, and live runtime threat detection backed by cryptographic workload identity.',
    foundationalOutcome:
        'Apply least privilege and defense in depth, run STRIDE threat modeling on service designs, block accidental secret commits with pre-commit hooks and Gitleaks, triage CVE reports pragmatically, and automate TLS certificate issuance with cert-manager.',
    intermediateOutcome:
        'Eliminate plaintext credentials using HashiCorp Vault, SOPS with age/KMS, and External Secrets Operator; enforce SAST, SCA, container, and IaC security gates in CI pipelines; harden Kubernetes workloads with restricted Pod Security Standards, non-root containers, and dropped Linux capabilities.',
    advancedOutcome:
        'Design end-to-end software supply chain integrity with SPDX/CycloneDX SBOMs, keyless Sigstore Cosign signing and attestations, and SLSA provenance; enforce admission policies across clusters using OPA/Rego and Kyverno; detect container escapes with eBPF-powered Falco rules and replace static credentials with SPIFFE/SPIRE and OIDC workload identity.',
    prerequisites: [
        'Linux permissions, namespaces, capabilities, and syscalls',
        'Container image layers, multi-stage Dockerfiles, and OCI registries',
        'Kubernetes RBAC, Pod specs, Secrets, ServiceAccounts, and CRDs',
        'CI/CD pipelines (GitHub Actions / GitLab CI) and GitOps workflows',
    ],
    coreTools: [
        'Gitleaks / pre-commit',
        'Trivy / Semgrep',
        'SOPS + age',
        'HashiCorp Vault',
        'External Secrets Operator',
        'cert-manager',
        'Syft / Cosign (Sigstore)',
        'OPA (Rego) / Kyverno',
        'Falco (eBPF)',
        'SPIFFE / SPIRE',
    ],
    skills: [
        {
            id: 'sec-fundamentals-threat-modeling',
            title: 'Security Fundamentals: Least Privilege, Defense in Depth & Threat Modeling',
            level: 'beginner',
            estimatedHours: 6,
            summary:
                'Build a structured security mindset grounded in trust boundaries, minimal blast radius, and systematic threat identification before writing infrastructure code.',
            keyPoints: [
                'Design layered defenses (network segmentation, authentication, authorization, container sandboxing, runtime auditing) so no single misconfiguration grants full cluster takeover.',
                'Apply the Principle of Least Privilege across IAM roles, Kubernetes RBAC bindings, database grants, and Linux capabilities—start from deny-all and add only required actions.',
                'Run lightweight STRIDE threat modeling (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege) on architecture diagrams during design reviews.',
                'Map every trust boundary (public internet to ingress, ingress to mesh, CI runner to registry, workload to secrets store) and identify what cryptographic proof crosses each boundary.',
            ],
            commandsOrTools: [
                'STRIDE',
                'OWASP Threat Dragon',
                'kubectl auth can-i',
                'AWS IAM Access Analyzer',
            ],
        },
        {
            id: 'sec-hygiene-precommit-triage',
            title: 'Secret Hygiene, Pre-Commit Scanning & Vulnerability Triage',
            level: 'beginner',
            estimatedHours: 6,
            summary:
                'Stop credentials from ever entering Git history and learn how to prioritize real exploitable CVEs over scanner noise.',
            keyPoints: [
                'Configure local pre-commit hooks with Gitleaks or TruffleHog alongside server-side push protection so API keys, private keys, and tokens are blocked before leaving a laptop.',
                'Distinguish high-risk secrets (cloud root keys, database credentials, signing keys) from public identifiers and use scoped allowlists with inline comments only for verified test fixtures.',
                'Evaluate vulnerabilities beyond raw CVSS scores by checking EPSS exploit probability, KEV (Known Exploited Vulnerabilities) status, reachability in the call graph, and whether a patched version exists.',
                'Establish a clear exception process with time-boxed VEX (Vulnerability Exploitability eXchange) or `.trivyignore` entries tied to an expiration date and tracking ticket.',
            ],
            commandsOrTools: [
                'gitleaks',
                'trufflehog',
                'pre-commit',
                'trivy fs',
                'EPSS / CISA KEV',
            ],
        },
        {
            id: 'sec-secrets-vault-sops-eso',
            title: 'Secrets Management: Vault, SOPS + age & External Secrets Operator',
            level: 'intermediate',
            estimatedHours: 10,
            summary:
                'Store, encrypt, distribute, and automatically rotate sensitive configuration across GitOps repositories and Kubernetes clusters without exposing plaintext.',
            keyPoints: [
                'Encrypt GitOps secret manifests at rest with Mozilla SOPS backed by `age` keys or cloud KMS (AWS KMS, GCP KMS, Azure Key Vault), encrypting values while keeping YAML keys readable for clean Git diffs.',
                'Operate HashiCorp Vault with KV v2 versioned secrets, dynamic short-lived database credentials, Transit encryption-as-a-service, and Kubernetes auth method bound to narrow ServiceAccounts.',
                'Deploy External Secrets Operator (ESO) with `ClusterSecretStore` and `ExternalSecret` resources to synchronize secrets continuously from Vault or AWS Secrets Manager into Kubernetes Secrets on a defined refresh interval.',
                'Understand the security trade-offs between Kubernetes etcd Secrets (requiring envelope encryption at rest and strict RBAC) versus in-memory `tmpfs` injection via the Secrets Store CSI Driver.',
            ],
            commandsOrTools: [
                'sops',
                'age / age-keygen',
                'vault',
                'External Secrets Operator',
                'Secrets Store CSI Driver',
            ],
        },
        {
            id: 'sec-ci-sast-sca-container-iac',
            title: 'Automated SAST, Dependency, Container & IaC Security Gates in CI',
            level: 'intermediate',
            estimatedHours: 10,
            summary:
                'Wire fast, high-signal static analysis, dependency auditing, container image scanning, and IaC misconfiguration checks directly into pull requests.',
            keyPoints: [
                'Run SAST (Semgrep, CodeQL) with curated rulesets to catch injection flaws, insecure deserialization, SSRF, and hardcoded crypto pitfalls directly on pull request diffs.',
                'Scan OS packages and language lockfiles (SCA) alongside container images using Trivy or Grype, filtering on `--ignore-unfixed` and `HIGH,CRITICAL` severities to prevent alert fatigue.',
                'Validate Terraform, Helm charts, Kubernetes manifests, and Dockerfiles with Trivy `config` or Checkov to block public S3 buckets, wildcard IAM policies, and privileged containers before merge.',
                'Publish unified SARIF reports to your Git platform security tab so developers see line-level findings inside pull requests instead of digging through raw CI logs.',
            ],
            commandsOrTools: [
                'trivy image / config',
                'semgrep',
                'grype',
                'checkov',
                'SARIF',
            ],
        },
        {
            id: 'sec-pki-cert-manager-hardening',
            title: 'PKI, TLS Automation with cert-manager & Workload Hardening',
            level: 'intermediate',
            estimatedHours: 9,
            summary:
                'Automate X.509 certificate lifecycles end to end and lock down Linux container runtime privileges using Kubernetes Pod Security Standards.',
            keyPoints: [
                'Understand X.509 chains of trust, root vs. intermediate CAs, CSRs, SANs, key algorithms (ECDSA P-256 vs. RSA 2048+), and OCSP/CRL revocation mechanics.',
                'Configure `cert-manager` with ACME HTTP-01 and DNS-01 `ClusterIssuer` resources (plus internal Vault/CA issuers) to auto-renew certificates 30 days before expiry without manual restarts.',
                'Enforce Kubernetes Pod Security Admission (`restricted` profile) on application namespaces: `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `readOnlyRootFilesystem: true`, `capabilities.drop: ["ALL"]`, and `seccompProfile.type: RuntimeDefault`.',
                'Harden container builds with distroless or minimal base images, pinned immutable image digests (`@sha256:...`), and `automountServiceAccountToken: false` for pods that never call the Kubernetes API.',
            ],
            commandsOrTools: [
                'cert-manager',
                'cmctl',
                'openssl x509',
                'Pod Security Admission',
                'seccomp / AppArmor',
            ],
        },
        {
            id: 'sec-supply-chain-sbom-cosign-slsa',
            title: 'Software Supply Chain Security: SBOMs, Keyless Cosign Signing & SLSA Provenance',
            level: 'advanced',
            estimatedHours: 12,
            summary:
                'Establish cryptographic provenance from source commit to deployed container image so compromised registries or tampered artifacts cannot enter production.',
            keyPoints: [
                'Generate machine-readable Software Bills of Materials (SBOMs) in SPDX and CycloneDX formats with Syft during CI builds and attach them as OCI referrers alongside the image digest.',
                'Sign container digests keylessly with Sigstore Cosign: CI exchanges its short-lived OIDC identity token with Fulcio for an ephemeral signing certificate and records the signature immutably in the Rekor transparency log.',
                'Generate and verify SLSA Build Level 3 provenance attestations (`in-toto` DSSE envelopes) proving exactly which source repo, commit SHA, workflow file, and isolated builder produced the artifact.',
                'Pin third-party GitHub Actions to full 40-character commit SHAs, enforce branch protection with signed commits, and isolate build steps from deploy credentials.',
            ],
            commandsOrTools: [
                'syft',
                'cosign',
                'Fulcio / Rekor',
                'SLSA Provenance',
                'in-toto',
            ],
        },
        {
            id: 'sec-policy-as-code-opa-kyverno',
            title: 'Policy-as-Code & Admission Control with OPA / Rego and Kyverno',
            level: 'advanced',
            estimatedHours: 12,
            summary:
                'Codify organizational security guardrails once and enforce them consistently in CI pipelines and Kubernetes Validating/Mutating admission webhooks.',
            keyPoints: [
                'Write declarative Rego policies for Open Policy Agent (OPA), testing them locally with `opa test` and shifting checks left against Terraform plans and Kubernetes YAML via Conftest.',
                'Deploy OPA Gatekeeper (`ConstraintTemplate` + `Constraint`) or Kubernetes-native Kyverno (`ClusterPolicy`) to validate, mutate, and generate resources at admission time.',
                'Verify Cosign image signatures and SBOM/SLSA attestations directly inside Kyverno `verifyImages` rules so unsigned or unverified images are rejected before kubelet ever pulls them.',
                'Roll out new cluster policies safely using `Audit` mode first, monitoring policy report violations, excluding critical control-plane namespaces (`kube-system`), and setting appropriate webhook `failurePolicy` and timeouts.',
            ],
            commandsOrTools: [
                'opa / rego',
                'conftest',
                'OPA Gatekeeper',
                'kyverno',
                'ValidatingAdmissionPolicy (CEL)',
            ],
        },
        {
            id: 'sec-runtime-falco-workload-identity',
            title: 'Runtime Threat Detection (Falco / eBPF) & Workload Identity (SPIFFE/SPIRE, OIDC)',
            level: 'advanced',
            estimatedHours: 12,
            summary:
                'Detect post-compromise behavior directly at the Linux kernel syscall boundary and eliminate long-lived static secrets using cryptographic workload identity.',
            keyPoints: [
                'Deploy Falco using its modern CO-RE eBPF driver to stream kernel syscall telemetry (execve, openat, connect, setuid) enriched with Kubernetes pod, namespace, and container metadata.',
                'Author precise Falco custom rules, lists, and macros to detect interactive shell spawns, `/etc/shadow` reads, unexpected outbound C2 connections, and container drift while suppressing vetted baseline noise.',
                'Route Falco alerts through Falcosidekick into SIEM, Prometheus, Slack, or automated containment workflows (network quarantine or pod eviction) with deduplication and priority tiers.',
                'Replace static cloud keys and API tokens with federated workload identity: cloud OIDC federation (GitHub Actions OIDC, AWS IRSA / EKS Pod Identity, GCP Workload Identity) and SPIFFE/SPIRE short-lived X.509 SVIDs for zero-trust service-to-service mTLS.',
            ],
            commandsOrTools: [
                'falco',
                'falcosidekick',
                'eBPF CO-RE',
                'SPIFFE / SPIRE',
                'AWS IRSA / Pod Identity',
            ],
        },
    ],
    examples: [
        {
            id: 'sec-ex-precommit-gitleaks',
            title: 'Pre-Commit Secret Prevention & Custom Gitleaks Policy',
            level: 'beginner',
            language: 'yaml',
            filename: '.pre-commit-config.yaml & .gitleaks.toml',
            description:
                'Combines local pre-commit hooks with a tailored Gitleaks ruleset to block cloud keys, internal service tokens, and private keys before commits reach a remote repository.',
            fileTree: {
                title: 'Repository Secret-Guardrail Layout',
                root: 'payments-service/',
                nodes: [
                    {
                        name: '.pre-commit-config.yaml',
                        highlight: true,
                        comment: 'Local git hook definitions (Gitleaks, YAML/JSON hygiene)',
                    },
                    {
                        name: '.gitleaks.toml',
                        highlight: true,
                        comment: 'Custom secret regex rules & audited fixture allowlist',
                    },
                    {
                        name: '.github',
                        children: [
                            {
                                name: 'workflows',
                                children: [
                                    {
                                        name: 'secret-scan.yaml',
                                        comment: 'Server-side PR & full-history Gitleaks check',
                                    },
                                ],
                            },
                        ],
                    },
                    {
                        name: 'tests',
                        children: [
                            {
                                name: 'fixtures',
                                comment: 'Synthetic non-sensitive test payloads (allowlisted)',
                            },
                        ],
                    },
                ],
            },
            code: `# --- File 1: .pre-commit-config.yaml ---
# Install once per developer clone: pre-commit install
repos:
    - repo: https://github.com/gitleaks/gitleaks
      rev: v8.21.2
      hooks:
          - id: gitleaks
            args: ["--config=.gitleaks.toml", "--redact"]

    - repo: https://github.com/pre-commit/pre-commit-hooks
      rev: v5.0.0
      hooks:
          - id: detect-private-key
          - id: check-merge-conflict
          - id: check-yaml
            args: ["--allow-multiple-documents"]

# --- File 2: .gitleaks.toml ---
# title = "Acme Payments Secret Detection Policy"
# [extend]
# useDefault = true
#
# [[rules]]
# id = "acme-internal-api-token"
# description = "Acme Internal Payments Bearer Token"
# regex = '''acme_live_[0-9a-zA-Z]{32}'''
# keywords = ["acme_live_"]
# entropy = 3.5
#
# [allowlist]
# description = "Verified synthetic test fixtures and lockfiles"
# paths = [
#     '''^tests/fixtures/.*\.json$''',
#     '''package-lock\.json$''',
# ]
# regexes = [
#     '''acme_live_00000000000000000000000000000000''',
# ]`,
        },
        {
            id: 'sec-ex-cert-manager-tls',
            title: 'Automated Wildcard TLS with cert-manager (ACME DNS-01)',
            level: 'beginner',
            language: 'yaml',
            filename: 'k8s/tls/clusterissuer-and-certificate.yaml',
            description:
                'Configures a production Let’s Encrypt ACME DNS-01 ClusterIssuer backed by IRSA/Route53 (no static AWS keys) and an ECDSA P-256 Certificate with automatic rotation 30 days before expiry.',
            code: `apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
    name: letsencrypt-prod-dns01
spec:
    acme:
        email: platform-security@acme.example.com
        server: https://acme-v02.api.letsencrypt.org/directory
        privateKeySecretRef:
            name: letsencrypt-prod-account-key
        solvers:
            - selector:
                  dnsZones:
                      - "acme.example.com"
              dns01:
                  route53:
                      region: eu-central-1
                      hostedZoneID: Z0123456789ABCDEFGH
                      # Uses cert-manager ServiceAccount IAM role (IRSA / Pod Identity)
---
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
    name: payments-api-tls
    namespace: payments
spec:
    secretName: payments-api-tls-secret
    duration: 2160h      # 90 days
    renewBefore: 720h    # Auto-renew 30 days before expiration
    privateKey:
        algorithm: ECDSA
        size: 256
        rotationPolicy: Always
    usages:
        - server auth
        - digital signature
    dnsNames:
        - "payments.acme.example.com"
        - "*.payments.acme.example.com"
    issuerRef:
        name: letsencrypt-prod-dns01
        kind: ClusterIssuer
        group: cert-manager.io`,
        },
        {
            id: 'sec-ex-sops-and-eso',
            title: 'SOPS + age Encryption Config & External Secrets Operator Sync',
            level: 'intermediate',
            language: 'yaml',
            filename: '.sops.yaml & clusters/prod/payments/external-secret.yaml',
            description:
                'Demonstrates two complementary GitOps secret patterns: `.sops.yaml` for encrypting bootstrap secrets safely in Git with age + KMS, and an `ExternalSecret` continuously pulling runtime credentials from HashiCorp Vault.',
            fileTree: {
                title: 'GitOps Secrets Repository Structure',
                root: 'platform-gitops/',
                nodes: [
                    {
                        name: '.sops.yaml',
                        highlight: true,
                        comment: 'Path-based age + KMS encryption rules for SOPS',
                    },
                    {
                        name: 'clusters',
                        children: [
                            {
                                name: 'prod',
                                children: [
                                    {
                                        name: 'bootstrap',
                                        children: [
                                            {
                                                name: 'vault-unseal-kms.enc.yaml',
                                                comment: 'SOPS-encrypted bootstrap material',
                                            },
                                        ],
                                    },
                                    {
                                        name: 'payments',
                                        children: [
                                            {
                                                name: 'cluster-secret-store.yaml',
                                                comment: 'Vault Kubernetes auth backend config',
                                            },
                                            {
                                                name: 'external-secret.yaml',
                                                highlight: true,
                                                comment: 'Syncs DB & Stripe keys from Vault KV v2',
                                            },
                                        ],
                                    },
                                ],
                            },
                        ],
                    },
                ],
            },
            code: `# --- File 1: .sops.yaml ---
creation_rules:
    - path_regex: ^clusters/prod/.*\.enc\.yaml$
      encrypted_regex: ^(data|stringData)$
      kms: "arn:aws:kms:eu-central-1:111122223333:alias/gitops-prod-sops"
      age: >-
          age1ql3z7hjy54pw3hyww5ayyfg7zqgvc7w3j2elw8zmrj2kg5sfn9aqmcac8p

    - path_regex: ^clusters/staging/.*\.enc\.yaml$
      encrypted_regex: ^(data|stringData)$
      age: >-
          age18f9k3m2x4v7n8p0q2r5s6t9w1y3z5a7c9e2g4j6l8n0p2r4t6v8x0z2a4c

# --- File 2: clusters/prod/payments/external-secret.yaml ---
---
apiVersion: external-secrets.io/v1beta1
kind: ExternalSecret
metadata:
    name: payments-runtime-secrets
    namespace: payments
spec:
    refreshInterval: 15m
    secretStoreRef:
        name: vault-prod-backend
        kind: ClusterSecretStore
    target:
        name: payments-runtime-secrets
        creationPolicy: Owner
        deletionPolicy: Retain
        template:
            type: Opaque
            metadata:
                labels:
                    app.kubernetes.io/managed-by: external-secrets
            data:
                DATABASE_URL: "postgres://{{ .db_user }}:{{ .db_pass }}@pg-prod.internal:5432/payments?sslmode=verify-full"
                STRIPE_WEBHOOK_SECRET: "{{ .stripe_webhook_secret }}"
    data:
        - secretKey: db_user
          remoteRef:
              key: apps/prod/payments-api
              property: db_user
        - secretKey: db_pass
          remoteRef:
              key: apps/prod/payments-api
              property: db_pass
        - secretKey: stripe_webhook_secret
          remoteRef:
              key: apps/prod/payments-api
              property: stripe_webhook_secret`,
        },
        {
            id: 'sec-ex-ci-trivy-syft-cosign',
            title: 'CI Supply Chain Pipeline: Trivy Gate, SPDX SBOM & Keyless Cosign Signing',
            level: 'intermediate',
            language: 'yaml',
            filename: '.github/workflows/build-sign-attest.yaml',
            description:
                'Builds a container image, blocks HIGH/CRITICAL fixed CVEs via Trivy, generates an SPDX SBOM with Syft, and performs keyless Sigstore Cosign signing and SBOM attestation pinned by immutable digest.',
            code: `name: Build, Scan, SBOM & Keyless Sign

on:
    push:
        branches: ["main"]

permissions:
    contents: read
    packages: write
    id-token: write       # Required for keyless Sigstore Fulcio OIDC cert
    security-events: write

jobs:
    build-and-attest:
        runs-on: ubuntu-24.04
        env:
            IMAGE: ghcr.io/\${{ github.repository }}
        steps:
            - name: Checkout source
              uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683

            - name: Log in to GHCR
              uses: docker/login-action@74a5d142397b4f367a81961eba4e8cd7edddf772
              with:
                  registry: ghcr.io
                  username: \${{ github.actor }}
                  password: \${{ secrets.GITHUB_TOKEN }}

            - name: Build and push immutable digest
              id: build
              uses: docker/build-push-action@263435318d21b8e681c14492fe198d362a7d2c83
              with:
                  push: true
                  tags: \${{ env.IMAGE }}:\${{ github.sha }}

            - name: Scan pushed image with Trivy (fail on fixable HIGH/CRITICAL)
              uses: aquasecurity/trivy-action@915b19bbe73b92a6cf82a1bc12b087c9a19a5fe2
              with:
                  image-ref: \${{ env.IMAGE }}@\${{ steps.build.outputs.digest }}
                  format: sarif
                  output: trivy-results.sarif
                  severity: HIGH,CRITICAL
                  ignore-unfixed: true
                  exit-code: "1"

            - name: Upload Trivy SARIF to Security tab
              if: always()
              uses: github/codeql-action/upload-sarif@ff0a06e83cb2de871e5a09832bc6a81e7276941f
              with:
                  sarif_file: trivy-results.sarif

            - name: Install Syft and Cosign
              uses: sigstore/cosign-installer@d7d6bc7722e3daa8354c50bcb52f4837da5e9b6a
              with:
                  cosign-release: v2.4.1

            - name: Generate SPDX SBOM and attach keyless Cosign signature + attestation
              run: |
                  curl -sSfL https://raw.githubusercontent.com/anchore/syft/main/install.sh | sh -s -- -b /usr/local/bin v1.18.1
                  IMAGE_REF="\${IMAGE}@\${{ steps.build.outputs.digest }}"
                  syft "\${IMAGE_REF}" -o spdx-json=sbom.spdx.json
                  cosign sign --yes "\${IMAGE_REF}"
                  cosign attest --yes --predicate sbom.spdx.json --type spdxjson "\${IMAGE_REF}"`,
        },
        {
            id: 'sec-ex-opa-rego-admission',
            title: 'OPA / Rego Admission Policy Enforcing Digests, Non-Root & Dropped Capabilities',
            level: 'advanced',
            language: 'rego',
            filename: 'policy/kubernetes/workload_security.rego',
            description:
                'Production Rego v1 policy executable both in CI with Conftest and inside Kubernetes via OPA Gatekeeper to enforce trusted registries, immutable digests, non-root execution, read-only rootfs, and dropped Linux capabilities.',
            code: `package kubernetes.admission.workload_security

import rego.v1

trusted_registries := {
    "ghcr.io/acme/",
    "111122223333.dkr.ecr.eu-central-1.amazonaws.com/acme/",
}

exempt_namespaces := {"kube-system", "falco", "cert-manager"}

is_exempt if {
    exempt_namespaces[input.metadata.namespace]
}

all_containers contains container if {
    some container in input.spec.template.spec.containers
}

all_containers contains container if {
    some container in input.spec.template.spec.initContainers
}

deny contains msg if {
    not is_exempt
    some c in all_containers
    not image_from_trusted_registry(c.image)
    msg := sprintf("container %q uses untrusted image registry %q", [c.name, c.image])
}

deny contains msg if {
    not is_exempt
    some c in all_containers
    not contains(c.image, "@sha256:")
    msg := sprintf("container %q image %q must be pinned to an immutable @sha256 digest", [c.name, c.image])
}

deny contains msg if {
    not is_exempt
    some c in all_containers
    not runs_as_non_root(c)
    msg := sprintf("container %q must enforce runAsNonRoot: true (pod or container securityContext)", [c.name])
}

deny contains msg if {
    not is_exempt
    some c in all_containers
    c.securityContext.allowPrivilegeEscalation != false
    msg := sprintf("container %q must set securityContext.allowPrivilegeEscalation: false", [c.name])
}

deny contains msg if {
    not is_exempt
    some c in all_containers
    not drops_all_capabilities(c)
    msg := sprintf("container %q must drop ALL Linux capabilities", [c.name])
}

image_from_trusted_registry(image) if {
    some prefix in trusted_registries
    startswith(image, prefix)
}

runs_as_non_root(container) if {
    container.securityContext.runAsNonRoot == true
} else if {
    input.spec.template.spec.securityContext.runAsNonRoot == true
    container.securityContext.runAsNonRoot != false
}

drops_all_capabilities(container) if {
    some cap in container.securityContext.capabilities.drop
    upper(cap) == "ALL"
}`,
        },
        {
            id: 'sec-ex-falco-custom-rules',
            title: 'Falco eBPF Custom Runtime Rules for Shell Spawns & Credential Access',
            level: 'advanced',
            language: 'yaml',
            filename: 'falco/rules/custom-workload-rules.yaml',
            description:
                'Detects post-exploitation activity inside production containers—interactive shells, `/etc/shadow` reads, and package-manager execution (container drift)—while cleanly allowlisting approved incident debug images.',
            fileTree: {
                title: 'Falco Helm & Custom Rules Bundle',
                root: 'platform-security/falco/',
                nodes: [
                    {
                        name: 'values-prod.yaml',
                        comment: 'CO-RE eBPF driver, Kubernetes metadata & Falcosidekick routing',
                    },
                    {
                        name: 'rules',
                        children: [
                            {
                                name: 'custom-workload-rules.yaml',
                                highlight: true,
                                comment: 'High-signal shell, credential-read & drift detection rules',
                            },
                            {
                                name: 'exceptions-prod.yaml',
                                comment: 'Audited per-namespace noise suppressions',
                            },
                        ],
                    },
                ],
            },
            code: `- list: production_namespaces
  items: [payments, checkout, auth]

- list: shell_binaries
  items: [bash, sh, dash, ash, zsh, ksh]

- list: package_mgmt_binaries
  items: [apt, apt-get, apk, yum, dnf, pip, pip3, npm, curl, wget]

- macro: in_prod_container
  condition: >
      container and
      k8s.ns.name in (production_namespaces) and
      not container.image.repository in (ghcr.io/acme/breakglass-debug)

- rule: Unexpected Interactive Shell in Production Container
  desc: Detect shell spawned inside an immutable production container
  condition: >
      spawned_process and
      in_prod_container and
      proc.name in (shell_binaries) and
      not proc.pname in (entrypoint-init)
  output: >
      Shell spawned in prod container
      (ns=%k8s.ns.name pod=%k8s.pod.name container=%container.name
      image=%container.image.repository user=%user.name
      cmd=%proc.cmdline parent=%proc.pname)
  priority: CRITICAL
  tags: [container, shell, mitre_execution, T1059]

- rule: Sensitive Credential File Read in Container
  desc: Detect non-system processes reading /etc/shadow or Kubernetes SA tokens unexpectedly
  condition: >
      open_read and
      in_prod_container and
      (fd.name = /etc/shadow or fd.name = /etc/gshadow)
  output: >
      Sensitive credential file read in container
      (file=%fd.name ns=%k8s.ns.name pod=%k8s.pod.name
      image=%container.image.repository proc=%proc.cmdline uid=%user.uid)
  priority: CRITICAL
  tags: [filesystem, credential_access, mitre_credential_access, T1003]

- rule: Container Drift via Package Manager or Downloader
  desc: Detect runtime package installation or remote binary fetch in immutable containers
  condition: >
      spawned_process and
      in_prod_container and
      proc.name in (package_mgmt_binaries)
  output: >
      Container drift tool executed in prod
      (ns=%k8s.ns.name pod=%k8s.pod.name cmd=%proc.cmdline
      image=%container.image.repository user=%user.name)
  priority: WARNING
  tags: [container, drift, mitre_defense_evasion]`,
        },
    ],
    labs: [
        {
            title: 'Prevent Secret Leaks Locally and Scan Repository History with Gitleaks',
            level: 'beginner',
            duration: '30 min',
            objective:
                'Configure pre-commit secret scanning on a Git repository, trigger an intentional synthetic secret block, and verify full-history scanning without leaking secrets to stdout.',
            steps: [
                'Initialize a throwaway repository (`mkdir sec-lab && cd sec-lab && git init`) and add `.pre-commit-config.yaml` and `.gitleaks.toml` with a custom rule matching `acme_live_[0-9a-zA-Z]{32}`.',
                'Install the Git pre-commit hook with `pre-commit install` and verify the hook script exists under `.git/hooks/pre-commit`.',
                'Create `app.env` containing a fake token `API_KEY=acme_live_9f8e7d6c5b4a3210fedcba9876543210`, stage it with `git add app.env`, and run `git commit -m "test secret"` to confirm the hook rejects the commit.',
                'Bypass the hook intentionally in a separate local branch using `git commit --no-verify -m "simulated leak"`, then run `gitleaks detect --source . --redact --verbose` to simulate a CI server-side catch.',
                'Remove the leaked file and rewrite the local throwaway branch cleanly (or reset before pushing) and re-run `gitleaks detect --source . --redact` to confirm zero findings.',
            ],
            verification:
                'The `git commit` command exits non-zero with a redacted Gitleaks finding on the staged token, and after cleanup `gitleaks detect --source . --redact` exits `0` with `no leaks found`.',
        },
        {
            title: 'GitOps Secrets with SOPS + age and Kubernetes External Secrets Operator',
            level: 'intermediate',
            duration: '50 min',
            objective:
                'Encrypt Kubernetes secrets safely in Git using `age` + SOPS and synchronize a live runtime secret from a dev HashiCorp Vault instance via External Secrets Operator.',
            fileTree: {
                title: 'Lab Workspace Files',
                root: 'secrets-lab/',
                nodes: [
                    { name: '.sops.yaml', comment: 'age public key rule targeting data/stringData' },
                    { name: 'bootstrap-secret.enc.yaml', comment: 'SOPS-encrypted Kubernetes Secret' },
                    { name: 'vault-secretstore.yaml', comment: 'Vault KV v2 ClusterSecretStore' },
                    { name: 'payments-externalsecret.yaml', comment: 'ExternalSecret syncing into payments ns' },
                ],
            },
            steps: [
                'Generate an `age` keypair (`age-keygen -o ~/.config/sops/age/keys.txt`), extract the public key (`age1...`), and write `.sops.yaml` with `encrypted_regex: ^(data|stringData)$`.',
                'Create a Kubernetes Secret manifest `bootstrap-secret.enc.yaml`, encrypt it in-place with `sops -e -i bootstrap-secret.enc.yaml`, and inspect the file to confirm YAML keys remain plaintext while secret values are encrypted.',
                'In a local `kind` or `minikube` cluster, install HashiCorp Vault in dev mode and External Secrets Operator via Helm, enable the Vault Kubernetes auth method, and create a read-only policy for `secret/data/apps/prod/payments-api`.',
                'Write a sample credential (`vault kv put secret/apps/prod/payments-api db_pass="s3cr3t-v1"`), apply `ClusterSecretStore` and `ExternalSecret`, and confirm the target Kubernetes Secret materializes.',
                'Rotate the secret in Vault (`db_pass="s3cr3t-v2"`) and observe ESO automatically reconcile the Kubernetes Secret within `refreshInterval`.',
            ],
            verification:
                '`kubectl get externalsecret -n payments` reports `STATUS: SecretSynced` and `READY: True`, and decoding the managed Kubernetes Secret shows `s3cr3t-v2` after rotation while Git contains zero plaintext values.',
        },
        {
            title: 'Shift-Left Container, IaC & Policy Gates with Trivy, Semgrep and Conftest',
            level: 'intermediate',
            duration: '45 min',
            objective:
                'Build an automated local security gate that fails on vulnerable base images, misconfigured Kubernetes manifests, and OPA/Rego policy violations—then remediate every finding to green.',
            steps: [
                'Create a deliberately insecure `Dockerfile` (`FROM python:3.9`, running as root) and an insecure `deployment.yaml` (using `:latest`, missing `securityContext`, and mounting the host `/var/run/docker.sock`).',
                'Scan the Kubernetes manifest with `trivy config --severity HIGH,CRITICAL deployment.yaml` and with your custom Rego policy via `conftest test --policy ./policy deployment.yaml`, recording every failure.',
                'Refactor the `Dockerfile` to a pinned multi-stage distroless or minimal non-root build (`USER 65532:65532`) and build it locally.',
                'Update `deployment.yaml` with an immutable digest reference, `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `readOnlyRootFilesystem: true`, `capabilities.drop: ["ALL"]`, and remove the hostPath mount.',
                'Re-run `trivy image --severity HIGH,CRITICAL --ignore-unfixed`, `trivy config`, and `conftest test` together in a single gate script.',
            ],
            verification:
                'All three commands (`trivy image`, `trivy config`, `conftest test`) exit with status code `0` and report zero `HIGH`/`CRITICAL` policy or vulnerability failures.',
        },
        {
            title: 'End-to-End Supply Chain Verification: Sign with Cosign, Enforce with Kyverno & Monitor with Falco',
            level: 'advanced',
            duration: '75 min',
            objective:
                'Sign a container image with Cosign and an SPDX SBOM attestation, enforce signature verification at Kubernetes admission time via Kyverno, and trigger a live Falco eBPF runtime alert.',
            steps: [
                'Push a sample container image to an OCI registry (such as `ttl.sh` or `ghcr.io`), capture its `@sha256:...` digest, generate an SPDX SBOM with `syft`, and sign + attest it using `cosign sign` and `cosign attest` (either keyless OIDC or a generated `cosign generate-key-pair` key for local testing).',
                'Install Kyverno in a local cluster and apply a `ClusterPolicy` containing a `verifyImages` rule scoped to the `payments` namespace that requires a valid Cosign signature and `spdxjson` attestation.',
                'Attempt to deploy an unsigned image (`kubectl -n payments run bad-pod --image=nginx:alpine`) and verify Kyverno blocks admission immediately with a signature verification error.',
                'Deploy your signed digest image into `payments` and verify the pod starts cleanly.',
                'Install Falco with the `modern_ebpf` driver and load your custom shell-spawn rule; execute `kubectl -n payments exec -it <pod> -- /bin/sh` (or run a test busybox shell in a monitored namespace) and watch Falco emit a `CRITICAL` structured JSON alert within milliseconds.',
            ],
            verification:
                'Unsigned pods are rejected at API admission by Kyverno, the Cosign-signed image runs cleanly, and Falco logs a `CRITICAL` alert containing the exact Kubernetes namespace, pod name, container image, and executed command line.',
        },
    ],
    troubleshooting: [
        {
            id: 'sec-ts-leaked-git-secret',
            title: 'Production API Key Committed to Git History & Pushed to Remote',
            level: 'beginner',
            symptom:
                'GitHub secret scanning or a CI Gitleaks run flags a live cloud or payment API key committed three commits ago on a feature branch that was already pushed to origin.',
            rootCause:
                'Running `git rm` and making a new commit only removes the key from the latest tree; the secret remains permanently readable in earlier Git commit objects, fork clones, CI logs, and reflogs.',
            diagnosticSteps: [
                'Treat the secret as compromised the instant it hit any remote repository—check cloud/provider audit logs (CloudTrail, Stripe, Vault audit log) for unauthorized usage since the commit timestamp.',
                'Locate every commit and branch referencing the secret: `git log --all -S "<redacted-prefix>" --oneline`.',
                'Identify all services, CI variables, and Kubernetes Secrets currently consuming that credential so rotation does not cause an outage.',
            ],
            resolution:
                '1) Immediately revoke and rotate the leaked credential at the provider first (rotation is mandatory—history scrubbing alone is never sufficient). 2) Rewrite Git history with `git filter-repo --path <file> --invert-paths` (or `--replace-text`), force-push cleaned branches, and ask the Git host support to purge dangling PR refs and cached commit views. 3) Enable repository push protection and enforce local `.pre-commit-config.yaml` Gitleaks hooks.',
        },
        {
            id: 'sec-ts-cert-manager-pending',
            title: 'cert-manager ACME DNS-01 / HTTP-01 Certificate Stuck in Pending',
            level: 'intermediate',
            symptom:
                '`kubectl get certificate -n payments` stays `READY: False` for hours and Ingress serves the default self-signed fallback certificate.',
            rootCause:
                'Either the `ClusterIssuer` IAM role lacks Route53/CloudDNS permissions to create `_acme-challenge` TXT records (DNS-01), a stale CNAME/split-horizon DNS view blocks recursive resolvers from seeing the TXT record, or an Ingress/NetworkPolicy blocks `/.well-known/acme-challenge/` (HTTP-01).',
            diagnosticSteps: [
                'Walk the cert-manager resource hierarchy in order: `kubectl describe certificate`, `kubectl describe certificaterequest`, `kubectl describe order`, and `kubectl describe challenge -n payments`.',
                'Inspect controller logs for exact ACME/DNS API errors: `kubectl -n cert-manager logs deploy/cert-manager --tail=100`.',
                'Verify public authoritative DNS propagation directly: `dig TXT _acme-challenge.payments.acme.example.com @8.8.8.8 +short`.',
                'Check if Let’s Encrypt rate limits (50 certs/week per domain or 5 failed validations/hour) were hit in the Challenge status reason.',
            ],
            resolution:
                'Grant the cert-manager ServiceAccount IAM role the exact `route53:ChangeResourceRecordSets`, `route53:ListHostedZonesByName`, and `route53:GetChange` permissions for the target Hosted Zone (or allow TCP 80 for HTTP-01). Use the Let’s Encrypt staging directory URL while debugging to avoid burning production rate limits, then delete the stuck `Order`/`CertificateRequest` to trigger immediate re-issuance.',
        },
        {
            id: 'sec-ts-eso-vault-auth-error',
            title: 'External Secrets Operator Sync Failing with Vault Auth / RBAC Error',
            level: 'intermediate',
            symptom:
                '`ExternalSecret` transitions to `STATUS: SecretSyncedError` with `permission denied` or `invalid role name` after deploying a new microservice or upgrading Kubernetes.',
            rootCause:
                'The Kubernetes ServiceAccount JWT presented to Vault does not match the bound ServiceAccount name/namespace/audience configured on the Vault Kubernetes auth role, the Vault policy targets KV v1 path `secret/apps/...` instead of KV v2 `secret/data/apps/...`, or Vault’s TokenReviewer JWT expired.',
            diagnosticSteps: [
                'Inspect the `ExternalSecret` and `ClusterSecretStore` status conditions: `kubectl describe externalsecret payments-runtime-secrets -n payments` and `kubectl describe clustersecretstore vault-prod-backend`.',
                'Test the exact Vault Kubernetes auth login and secret read path from a debug shell or Vault CLI: `vault policy read payments-ro` and `vault read auth/kubernetes/role/payments-eso`.',
                'Verify KV v2 path semantics: policies must grant `capabilities = ["read"]` on `secret/data/apps/prod/payments-api` (and `secret/metadata/...` if listing), not `secret/apps/prod/payments-api`.',
                'Confirm the ESO controller logs (`kubectl -n external-secrets logs deploy/external-secrets`) for `403 permission denied` versus `401 invalid jwt` errors.',
            ],
            resolution:
                'Update the Vault policy to use the `secret/data/<path>` prefix for KV v2 mounts, align `bound_service_account_names`, `bound_service_account_namespaces`, and `audience` on the Vault role with the `ClusterSecretStore` spec, and ensure Vault’s `auth/kubernetes/config` uses short-lived projected tokens (omit static `token_reviewer_jwt` when running Vault in-cluster so it uses its own auto-rotated ServiceAccount token).',
        },
        {
            id: 'sec-ts-policy-blocks-system-pods',
            title: 'Kyverno / OPA Admission Policy Blocking Legitimate System Pods After Rollout',
            level: 'advanced',
            symptom:
                'Immediately after promoting a strict `Enforce` admission policy (e.g., requiring non-root containers or signed images), CNI DaemonSet updates, CSI node plugins, or node-agent pods fail to schedule with `admission webhook denied the request`.',
            rootCause:
                'The policy was switched directly to `Enforce` mode without namespace exclusions (`kube-system`, CNI/CSI namespaces) or `PolicyException` entries, and the webhook `failurePolicy: Fail` also risked deadlocking cluster recovery if the policy engine pods themselves got evicted.',
            diagnosticSteps: [
                'Check DaemonSet and ReplicaSet events to see the exact denying policy and rule name: `kubectl describe ds aws-node -n kube-system`.',
                'Inspect admission webhook configurations (`kubectl get validatingwebhookconfigurations -o yaml`) to verify `namespaceSelector` exclusions and `failurePolicy`.',
                'Review `PolicyReport` / `ClusterPolicyReport` objects (`kubectl get polr -A`) to list every workload currently violating the new rule.',
            ],
            resolution:
                'Temporarily flip the offending policy back to `Audit` (`validationFailureAction: Audit` in Kyverno or `enforcementAction: dryrun` in Gatekeeper) to restore cluster health. Add explicit `namespaceSelector` exclusions for critical control-plane namespaces at the webhook layer (so the admission engine never deadlocks itself), scope `PolicyException` resources narrowly by image/namespace/container for legitimate privileged agents, and burn down audit violations before re-enabling `Enforce`.',
        },
        {
            id: 'sec-ts-falco-false-positives-vs-breakout',
            title: 'Falco Alert Flood Masking a Real Container Escape Attempt',
            level: 'advanced',
            symptom:
                'Security Slack channels and SIEM receive thousands of Falco warnings per hour from backup cronjobs and observability agents, causing responders to mute alerts right as a real reverse shell fires.',
            rootCause:
                'Default rules were enabled globally without environment-specific tuning or Falco rule `exceptions`, treating normal telemetry/backup patterns identically to high-severity production container anomalies.',
            diagnosticSteps: [
                'Aggregate top noisy rules by `rule`, `k8s.ns.name`, `container.image.repository`, and `proc.cmdline` in Loki/SIEM over the last 24 hours.',
                'Separate `CRITICAL` / `ALERT` severity detections (unexpected shell in distroless prod pod, `/etc/shadow` read, `setns`/`unshare` escape attempts, crypto-miner outbound connections) from noisy `NOTICE` / `WARNING` informational rules.',
                'Verify whether the triggering process lineage (`proc.pname` -> `proc.name` -> `proc.cmdline`) matches the container’s documented entrypoint and immutable image digest.',
            ],
            resolution:
                'Create narrowly scoped Falco `exceptions` keyed on the exact tuple of `(k8s.ns.name, container.image.repository, proc.name)`—never disable an entire critical rule globally. Route `CRITICAL` rules to high-urgency paging with deduplication while sending `WARNING`/`NOTICE` events to searchable SIEM dashboards for hunting, and automate containment only for ultra-low-false-positive rules.',
        },
    ],
    interviewQuestions: [
        {
            id: 'sec-iq-1',
            level: 'beginner',
            question:
                'A developer accidentally pushes a database password to a public GitHub repository and then immediately runs `git rm .env && git commit && git push`. Is the secret safe now?',
            answer:
                'No. `git rm` only removes the file from the new commit tree; the original commit blob containing the plaintext password remains completely accessible in Git history, pull request caches, forks, and automated scraper bots that monitor public GitHub events in real time. The mandatory first step is to assume compromise, immediately rotate and revoke the database password, and inspect database audit logs for unauthorized logins. Only after rotation should you scrub Git history with `git filter-repo` and install pre-commit + server-side secret scanning to prevent recurrence.',
            followUp:
                'How do you prevent secret scanning rules from creating constant developer friction on unit test fixtures?',
        },
        {
            id: 'sec-iq-2',
            level: 'beginner',
            question:
                'Explain the difference between Least Privilege and Defense in Depth with a concrete Kubernetes example.',
            answer:
                'Least Privilege ensures every human, ServiceAccount, and process receives only the minimum permissions required for its job—for example, giving a `payments-api` pod `automountServiceAccountToken: false` (or a Role with read-only access to a single ConfigMap) instead of cluster-admin. Defense in Depth assumes any single control can still fail, so you stack independent barriers: even if an attacker exploits an application RCE bug, `runAsNonRoot: true` and dropped Linux capabilities block privilege escalation, `readOnlyRootFilesystem: true` blocks dropping persistence binaries, a restrictive `NetworkPolicy` blocks lateral movement to the database or cloud metadata endpoint, and Falco alerts on the shell spawn.',
            followUp:
                'How would you validate that a Kubernetes ServiceAccount truly has no unintended cluster-wide permissions?',
        },
        {
            id: 'sec-iq-3',
            level: 'intermediate',
            question:
                'Compare storing encrypted secrets in Git with SOPS + age versus pulling them dynamically with External Secrets Operator (ESO) from HashiCorp Vault.',
            answer:
                'SOPS + age encrypts values inside YAML manifests committed to Git so Git remains the single source of truth, diffs stay reviewable, and clusters need no external runtime dependency to decrypt—making it ideal for bootstrap secrets or smaller teams. However, secret rotation requires a new Git commit and PR, and revoking a decrypted key or auditing every secret read is harder. External Secrets Operator backed by Vault (or AWS Secrets Manager) decouples secret lifecycles from Git entirely: security teams get centralized audit logs, fine-grained access policies, dynamic short-lived credentials, and automatic rotation on `refreshInterval` without touching Git. Many production platforms combine both: SOPS for cluster bootstrap secrets and ESO + Vault for application runtime secrets.',
            followUp:
                'When would you choose the Vault Secrets Store CSI Driver (tmpfs volume mount) over External Secrets Operator creating Kubernetes Secret objects?',
        },
        {
            id: 'sec-iq-4',
            level: 'intermediate',
            question:
                'Your CI Trivy scan reports 140 vulnerabilities in a newly built container image, and developers complain that builds are permanently broken. How do you make vulnerability gating effective rather than ignored?',
            answer:
                'Start by fixing the base image architecture—switching from full Debian/Ubuntu images to minimal or distroless images typically eliminates 70–90% of OS package CVEs overnight. Next, configure the CI gate to fail only on `HIGH` and `CRITICAL` vulnerabilities that actually have an upstream fix (`--ignore-unfixed`), while still logging `MEDIUM` and unfixed findings to the security dashboard. Prioritize remediation using EPSS exploit probability, CISA KEV status, and runtime reachability rather than raw CVSS alone, and provide a governed, time-boxed VEX / `.trivyignore` workflow requiring an expiry date and owner for temporary exceptions.',
            followUp:
                'Why is scanning only at CI build time insufficient for long-running production deployments?',
        },
        {
            id: 'sec-iq-5',
            level: 'advanced',
            question:
                'How does Sigstore Cosign keyless signing work under the hood, and why is it often more secure than managing a long-lived static signing key?',
            answer:
                'With static keys, teams must securely store, distribute, and rotate a long-lived private key—if that key leaks from CI, an attacker can forge trusted signatures indefinitely. In keyless Cosign signing, the CI runner (e.g., GitHub Actions) requests a short-lived signed OIDC identity JWT from its identity provider proving the exact repository, workflow file, and commit ref. Cosign generates an ephemeral keypair in memory, sends the OIDC token and public key to Fulcio (Sigstore’s root CA), and receives an X.509 signing certificate valid for roughly 10 minutes embedding the OIDC identity claims. Cosign signs the image digest, records the signature and certificate in Rekor (an immutable append-only transparency log with a cryptographic timestamp), and discards the private key. At admission time, Kyverno or Cosign verifies the certificate chain to Fulcio, confirms the timestamp against Rekor, and asserts the exact expected OIDC issuer and repository workflow identity.',
            followUp:
                'What happens if a CI workflow itself is compromised via an unpinned third-party GitHub Action, and how does SLSA address this?',
        },
        {
            id: 'sec-iq-6',
            level: 'advanced',
            question:
                'How do Kubernetes Admission Control (OPA/Kyverno) and Runtime Detection (Falco/eBPF) complement each other, and what blind spots does each have?',
            answer:
                'Admission Control is preventive and operates on declarative Kubernetes API manifests before a pod ever runs—it guarantees invariants like signed images, non-root UIDs, dropped capabilities, and approved registries. However, admission controllers cannot inspect what happens inside a running process after startup (such as a zero-day memory-corruption exploit, malicious deserialization, or credential exfiltration over an allowed egress port). Runtime Detection with Falco uses eBPF probes attached to Linux kernel tracepoints and syscalls to observe actual execution behavior—unexpected `execve` calls, sensitive file reads, kernel module loads, or suspicious network connections—in real time. Used together, Admission Control shrinks the attack surface dramatically while Falco provides high-signal detection and response when an attacker bypasses preventive controls.',
            followUp:
                'Why does Falco prefer the modern CO-RE eBPF driver over loading a traditional out-of-tree kernel module on Kubernetes worker nodes?',
        },
    ],
    resources: [
        {
            title: 'OWASP DevSecOps Guideline',
            url: 'https://owasp.org/www-project-devsecops-guideline/',
            type: 'docs',
            description:
                'Vendor-neutral blueprint for integrating SAST, DAST, SCA, IaC scanning, and secrets governance into CI/CD pipelines.',
        },
        {
            title: 'Sigstore & Cosign Documentation',
            url: 'https://docs.sigstore.dev/',
            type: 'docs',
            description:
                'Official documentation for keyless container signing, Fulcio ephemeral certificates, Rekor transparency logs, and in-toto attestations.',
        },
        {
            title: 'SLSA (Supply-chain Levels for Software Artifacts) Specification',
            url: 'https://slsa.dev/spec/v1.0/',
            type: 'spec',
            description:
                'Industry framework defining incremental build and provenance integrity levels to defend software supply chains against tampering.',
        },
        {
            title: 'HashiCorp Vault Documentation',
            url: 'https://developer.hashicorp.com/vault/docs',
            type: 'docs',
            description:
                'Authoritative reference for Vault architecture, Kubernetes auth, KV v2, dynamic secrets engines, PKI, and audit devices.',
        },
        {
            title: 'External Secrets Operator Documentation',
            url: 'https://external-secrets.io/latest/',
            type: 'docs',
            description:
                'Complete guide to synchronizing secrets from Vault, AWS Secrets Manager, GCP Secret Manager, and Azure Key Vault into Kubernetes.',
        },
        {
            title: 'Kyverno Policy Engine Documentation',
            url: 'https://kyverno.io/docs/',
            type: 'docs',
            description:
                'Kubernetes-native Policy-as-Code documentation covering validation, mutation, generation, PolicyExceptions, and Cosign image verification.',
        },
        {
            title: 'Open Policy Agent (OPA) Documentation',
            url: 'https://www.openpolicyagent.org/docs/latest/',
            type: 'docs',
            description:
                'Language reference and best practices for Rego policies across Kubernetes Gatekeeper, Terraform plans, CI (Conftest), and APIs.',
        },
        {
            title: 'Falco Runtime Security Documentation',
            url: 'https://falco.org/docs/',
            type: 'docs',
            description:
                'CNCF graduated runtime threat detection docs covering the modern CO-RE eBPF driver, custom rule authoring, exceptions, and Falcosidekick.',
        },
        {
            title: 'Trivy Security Scanner Documentation',
            url: 'https://trivy.dev/latest/docs/',
            type: 'docs',
            description:
                'Comprehensive reference for container image vulnerability scanning, IaC misconfiguration checks, secret scanning, and SBOM/VEX workflows.',
        },
    ],
};
