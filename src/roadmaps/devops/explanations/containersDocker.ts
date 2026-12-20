import type { TopicExplanation } from '../../../types/explanation';

export const containersDockerExplanation: TopicExplanation = {
    topicId: 'containers-docker',
    title: 'Containers, OCI & Docker Deep Dive',
    subtitle:
        'From OCI image layers, OverlayFS, cache-friendly Dockerfiles, and Compose v2 stacks to BuildKit mounts, Distroless supply-chain hardening, containerd/runc internals, rootless Podman, and multi-arch Buildx.',
    readingTimeMinutes: 26,
    mentalModel:
        'A container is not a miniature virtual machine and never boots a guest kernel; it is an ordinary Linux process running directly on the host kernel under strict kernel-enforced boundaries. Build tools like BuildKit compile your Dockerfile into an immutable, content-addressed OCI image (or multi-architecture OCI Image Index) stored in a registry. At launch, a high-level runtime like containerd unpacks those read-only layers into an OverlayFS union mount and invokes a low-level OCI runtime like runc, which configures Linux namespaces (what the process can see), cgroups v2 (how much CPU, memory, and PIDs it can consume), capabilities, and seccomp filters before handing off execution to your application as PID 1.',
    architectureFlow: {
        title: 'End-to-End OCI Container Lifecycle: Build to Linux Kernel',
        caption:
            'Immutable OCI images built by BuildKit travel through a registry to containerd, containerd-shim, and runc, which wire Linux kernel primitives and exit.',
        ascii: `+----------------------------------------------------------------------+
|  1. Build & Package (BuildKit / Buildx)                              |
|  Dockerfile + .dockerignore -> LLB Parallel DAG -> Cache/Secret Mnts |
+----------------------------------+-----------------------------------+
                                   | produces immutable layers + attestations
                                   v
+----------------------------------------------------------------------+
|  2. OCI Registry (OCI Image Index -> Manifest -> Config + Layers)    |
|  linux/amd64 + linux/arm64 digests + Syft SBOM + Cosign Signatures   |
+----------------------------------+-----------------------------------+
                                   | docker / nerdctl / podman pull @sha256
                                   v
+----------------------------------------------------------------------+
|  3. High-Level Runtime (dockerd -> containerd -> containerd-shim)    |
|  Unpacks layers to snapshots; 1 shim per container holds stdio/exit  |
+----------------------------------+-----------------------------------+
                                   | invokes OCI runtime once, then exits
                                   v
+----------------------------------------------------------------------+
|  4. Low-Level OCI Runtime (runc / crun)                              |
|  Reads bundle config.json -> clone(), unshare(), pivot_root(), exec  |
+----------------------------------+-----------------------------------+
                                   | configures isolation on host OS
                                   v
+----------------------------------------------------------------------+
|  5. Linux Kernel Primitives                                          |
|  Namespaces (pid, net, mnt, uts, ipc, user)  -> Visibility Isolation |
|  cgroups v2 (cpu, memory, pids, io)          -> Resource Ceilings    |
|  OverlayFS  (lowerdir RO + upperdir RW)      -> Copy-on-Write RootFS |
|  Capabilities + seccomp-bpf + AppArmor/SELinux -> Least Privilege    |
+----------------------------------------------------------------------+`,
    },
    sections: [
        {
            id: 'how-containers-work-oci-overlayfs-lifecycle',
            title: 'How Containers Actually Work: OCI Images, OverlayFS Layers & Lifecycle',
            level: 'beginner',
            summary:
                'Separate immutable OCI images from ephemeral container processes, trace OverlayFS copy-on-write layers and whiteouts, and diagnose container exit codes cleanly.',
            paragraphs: [
                'When you execute docker run, no hypervisor starts and no guest operating system boots. Your application runs as a regular process visible in the host process table, scoped by Linux namespaces so it sees its own PID 1, virtual network interface, hostname, and root filesystem. Separating the immutable OCI image (the read-only build artifact stored in a registry) from the container instance (a live process paired with a thin ephemeral writable layer) is the foundation for every operational habit that follows.',
                'Under the Open Container Initiative (OCI) Image Specification, every image consists of a JSON manifest pointing to a config blob—encoding architecture, environment variables, default USER, WORKDIR, ENTRYPOINT, and CMD—and an ordered stack of compressed tar archives called layers. Each filesystem-changing Dockerfile instruction produces a content-addressed layer identified by its SHA-256 digest. Referencing an image by registry/namespace/repo:tag is convenient for humans, yet tags are mutable pointers that can silently move; pinning immutable @sha256 digests guarantees bit-for-bit identical deployments across laptops, CI, and production hosts.',
                'At startup, containerd mounts all read-only image layers as OverlayFS lowerdir entries and stacks a single writable upperdir on top, exposing the combined tree as the container merged root filesystem. Because lowerdir layers are immutable, twenty containers created from the same base image share one physical copy on disk and in the Linux kernel page cache. Reading a file searches upperdir first and falls through lowerdir; editing an existing lower-layer file triggers copy-on-write (copy-up) into upperdir; deleting a lower-layer file writes a 0/0 character-device whiteout in upperdir without shrinking the underlying layer.',
                'Understanding container lifecycle states and Linux exit codes eliminates guesswork during crashes. Exit code 0 indicates a clean exit, 1 signals an application error, 126 or 127 points to a non-executable or missing entrypoint binary, 143 (128 + 15) confirms graceful SIGTERM handling, and 137 (128 + 9) means the process received SIGKILL—either from the Linux OOM killer exceeding its memory limit or because PID 1 ignored SIGTERM during a stop grace period. Pairing docker logs, docker inspect, and docker system df keeps both running containers and host disk space predictable.',
            ],
            keyTakeaways: [
                'An OCI image is an immutable stack of SHA-256 content-addressed tar layers plus a JSON config; a container is a running Linux process with one thin writable upperdir.',
                'Multiple containers sharing a base image reuse the same read-only lowerdir bytes on disk and in the kernel page cache.',
                'OverlayFS deletion writes a 0/0 whiteout marker in upperdir—deleting large files in a later RUN instruction never shrinks earlier image layers.',
                'Mutable tags like :latest drift over time; use immutable Git SHA/SemVer tags and pin @sha256 digests for reproducible releases.',
                'Exit code 137 (SIGKILL) has two distinct root causes: cgroup OOM kill or a 10-second docker stop timeout after PID 1 ignored SIGTERM.',
            ],
            diagram: {
                title: 'OverlayFS Copy-on-Write Union Mount & Layer Sharing',
                caption:
                    'Containers share immutable lowerdir layers while isolating runtime file creation, copy-up edits, and whiteout deletions inside their private upperdir.',
                ascii: `+--------------------------------------------------------------------+
|  Merged View (/ inside container)  <- app reads & writes here      |
+--------------------------------------------------------------------+
          ^                                        ^
          | writes, copy-up, whiteouts             | reads fall through
+---------+------------------------+    +----------+-----------------+
|  upperdir (RW container layer)   |    |  lowerdir (RO OCI layers)  |
|  - /tmp/req.tmp    (new file)    |    |  L3: COPY ./app /app       |
|  - /etc/app.conf   (copied up)   |    |  L2: pip/npm install       |
|  - /var/cache/pkg  (0/0 whiteout)|    |  L1: base OS rootfs        |
+----------------------------------+    +----------------------------+
                                          (shared across containers)`,
            },
            example: {
                title: 'Inspecting OCI Image Layers, Container State & Disk Usage',
                language: 'bash',
                code: `# 1. Inspect layer sizes and exact Dockerfile instructions in an image
docker history --human --no-trunc python:3.12-slim-bookworm

# 2. Run a short-lived container with auto-removal and inspect its exit status
docker run --name probe-demo python:3.12-slim-bookworm python -c "import sys; print('ready'); sys.exit(0)"
docker inspect --format 'Status={{.State.Status}} Exit={{.State.ExitCode}} OOM={{.State.OOMKilled}} Image={{.Image}}' probe-demo
docker rm probe-demo

# 3. Audit disk footprint across images, writable layers, volumes, and build cache
docker system df`,
                walkthrough:
                    'docker history reveals which layers contributed the most megabytes so bloated instructions stand out immediately. Querying State.ExitCode and State.OOMKilled via Go templates distinguishes clean exits, app failures, and kernel kills without scrolling through megabytes of JSON. Finally, docker system df surfaces reclaimable image and BuildKit cache space before a host runs out of disk.',
            },
        },
        {
            id: 'dockerfiles-build-context-networking',
            title: 'Writing Fast, Deterministic Dockerfiles, Build Contexts & Bridge Networking',
            level: 'beginner',
            summary:
                'Structure Dockerfile layers for rapid rebuilds, keep build contexts minimal with .dockerignore, handle SIGTERM as PID 1, and isolate services on user-defined bridge networks.',
            paragraphs: [
                'Every Dockerfile instruction is cached by hashing the instruction text and the checksums of any files copied from the build context. The moment any layer changes, every instruction below it misses cache and re-executes. Ordering instructions from least-volatile to most-volatile—pinned base image, OS packages, non-root user creation, dependency manifests (requirements.txt, package-lock.json, go.mod), dependency installation, and finally COPY of application source—keeps routine code edits down to one-second rebuilds. Running Hadolint in CI enforces pinned package versions and catches shell anti-patterns automatically.',
                'Before BuildKit executes a single instruction, the CLI packages the build context directory and streams it to the builder. Without a strict .dockerignore file excluding .git, local node_modules, .venv, build outputs, test fixtures, and .env secrets, builds waste time transferring hundreds of megabytes, accidentally bake credentials into image layers, and suffer cache invalidation whenever Git refs or local scratch files change.',
                'Signal delivery is a classic production pitfall when containerizing services. Inside a container, the entrypoint runs as PID 1, which ignores default signal handlers in Linux and must reap orphaned child processes. Writing CMD or ENTRYPOINT in shell form (CMD uvicorn app.main:app) wraps the command inside /bin/sh -c, making the shell PID 1; when docker stop or Kubernetes sends SIGTERM, /bin/sh usually fails to forward it, forcing a 10-second hang followed by SIGKILL. Always use JSON exec form (["uvicorn", "app.main:app"]) so your application receives SIGTERM directly, and add --init (tini) whenever a runtime spawns child processes it does not reap.',
                'Networking and storage follow explicit isolation rules. Always attach containers to a user-defined bridge network rather than the legacy default bridge: user-defined bridges provide an embedded DNS server so api resolves postgres:5432 by container name while isolating unrelated stacks. Bind published ports to loopback (-p 127.0.0.1:8080:8080) unless host-wide exposure is intentional. For persistence, use Docker-managed named volumes for databases, bind mounts (preferring :ro for config files) for local source code, and tmpfs for ephemeral in-memory scratch files, remembering that Linux evaluates bind-mount permissions strictly by numeric UID/GID.',
            ],
            keyTakeaways: [
                'Copy dependency manifests and install packages before copying application source code so edits hit cached dependency layers.',
                'Maintain a strict .dockerignore excluding .git, .venv, node_modules, .env*, and build artifacts to keep contexts tiny and secret-free.',
                'Always use JSON exec form for ENTRYPOINT and CMD so the application runs directly as PID 1 and drains connections cleanly on SIGTERM.',
                'Prefer user-defined bridge networks for automatic DNS resolution by container name and publish local dev ports on 127.0.0.1.',
                'Use named volumes for stateful databases, bind mounts for local development files, and tmpfs for volatile scratch data.',
            ],
            diagram: {
                title: 'User-Defined Bridge Network DNS & Storage Mount Topology',
                caption:
                    'Containers on app-net resolve peers via embedded DNS while keeping PostgreSQL unexposed to the host and persisting data in a named volume.',
                ascii: `Host 127.0.0.1:8080
         |  -p 127.0.0.1:8080:8080 (loopback-only publish)
         v
+-------------------------------------------------------------------+
|  User-Defined Bridge Network: app-net (Embedded DNS 127.0.0.11)   |
|                                                                   |
|  +-----------------------+  DNS: postgres  +-------------------+  |
|  |  orders-api (UID 10001) +-------------->+  postgres:5432    |  |
|  |  tmpfs -> /tmp (RAM)  |  TCP/5432       |  (no host port)   |  |
|  +-----------------------+                 +---------+---------+  |
+------------------------------------------------------+------------+
                                                       |
                                                       v
                                          [Named Volume: pg-data]
                                          /var/lib/postgresql/data`,
            },
            fileTree: {
                title: 'Lean Service Build Context Layout',
                root: 'orders-service/',
                caption:
                    'Only manifests and application source enter the image; .dockerignore strips local environments, Git metadata, tests, and .env secrets.',
                nodes: [
                    { name: 'Dockerfile', kind: 'file', highlight: true, comment: 'Pinned base, lockfile-first cache order, non-root USER, exec CMD' },
                    { name: '.dockerignore', kind: 'file', highlight: true, comment: 'Excludes .git, .venv, .env*, tests/, __pycache__' },
                    { name: 'requirements.txt', kind: 'file', comment: 'Copied before app/ so pip layer stays cached' },
                    {
                        name: 'app/',
                        kind: 'folder',
                        children: [
                            { name: 'main.py', kind: 'file', comment: 'ASGI entrypoint handling SIGTERM gracefully' },
                            { name: 'routes.py', kind: 'file', comment: 'HTTP handlers and /healthz probe' },
                        ],
                    },
                    { name: 'tests/', kind: 'folder', comment: 'Ignored by .dockerignore (never enters build context)' },
                    { name: '.env', kind: 'file', comment: 'Ignored by .dockerignore and .gitignore' },
                ],
            },
            example: {
                title: 'Cache-Friendly Non-Root Python Dockerfile & .dockerignore',
                language: 'dockerfile',
                code: `# Pair with .dockerignore containing:
#   .git
#   .venv
#   __pycache__
#   *.pyc
#   .env*
#   tests/

FROM python:3.12-slim-bookworm

ENV PYTHONDONTWRITEBYTECODE=1 \\
    PYTHONUNBUFFERED=1

WORKDIR /app

# Create a dedicated system user early so ownership layers stay stable
RUN groupadd --system --gid 10001 app && \\
    useradd --system --uid 10001 --gid app --home-dir /app --shell /sbin/nologin app

# Copy dependency manifest before source code to preserve layer cache hits
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Copy source with explicit non-root ownership
COPY --chown=app:app app/ ./app/

USER app:app
EXPOSE 8000

# JSON exec form makes uvicorn PID 1 so SIGTERM drains active requests
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]`,
                walkthrough:
                    'Putting requirements.txt ahead of app/ ensures routine code edits skip pip install entirely. Creating UID/GID 10001 and copying files with --chown avoids an extra recursive chown layer that would double the image size on OverlayFS. JSON exec form launches uvicorn directly as PID 1 without a /bin/sh wrapper.',
            },
        },
        {
            id: 'multistage-buildkit-compose-v2',
            title: 'Multi-Stage Builds, BuildKit Cache/Secret Mounts & Docker Compose v2 Stacks',
            level: 'intermediate',
            summary:
                'Accelerate builds with BuildKit LLB parallelism, multi-stage targets, cache and secret mounts, and orchestrate resilient local stacks with Docker Compose v2.',
            paragraphs: [
                'BuildKit compiles Dockerfiles into a Low-Level Build (LLB) Directed Acyclic Graph (DAG) instead of executing lines strictly top-to-bottom. Independent build stages—such as compiling a Go API and bundling a frontend—run concurrently, and stages not reachable from the selected --target are skipped completely. Multi-stage Dockerfiles isolate compilers, header files, and build SDKs inside named AS builder stages and COPY --from=builder only the compiled artifact into a minimal runtime stage, routinely cutting final image size by 80–95 percent.',
                'Classic Docker builds forced an ugly compromise between slow cold downloads and bloated package caches baked into layers. Declaring # syntax=docker/dockerfile:1 unlocks BuildKit RUN mount types: --mount=type=cache attaches a host-managed cache directory (for /go/pkg/mod, /root/.npm, /root/.cache/pip, or /var/cache/apt with sharing=locked) strictly during that RUN instruction so rebuilds reuse cached packages while zero cache bytes enter any image layer. Similarly, --mount=type=secret and --mount=type=ssh mount private tokens or SSH agent sockets ephemerally into memory for a single step, eliminating credential leaks from ARG, ENV, and docker history. In CI, --cache-from and --cache-to (type=registry,mode=max or type=gha) share intermediate multi-stage cache layers across ephemeral runners.',
                'When services depend on databases, queues, and caches, modern Docker Compose v2—governed by the open Compose Specification—replaces fragile shell scripts. Use the canonical compose.yaml filename and omit the obsolete top-level version field. Never rely on bare depends_on alone, which only waits for container creation rather than service readiness; instead, define explicit healthcheck probes (pg_isready, redis-cli ping) paired with depends_on: condition: service_healthy and launch stacks with docker compose up -d --build --wait so startup fails fast if a dependency never becomes healthy.',
                'Production-grade Compose v2 stacks also mirror hardened runtime patterns locally. Segment traffic into an edge bridge network and a backend bridge network marked internal: true so databases cannot reach the internet or be exposed accidentally. Pass database credentials via top-level file-based secrets mounted at /run/secrets/ instead of plaintext environment variables, gate optional admin utilities (Adminer, Mailpit) behind profiles: ["tools"], and use develop.watch (sync, sync+restart, rebuild) for fast inner-loop feedback without fragile host bind mounts.',
            ],
            keyTakeaways: [
                'Start Dockerfiles with # syntax=docker/dockerfile:1 to enable stable BuildKit cache, secret, SSH, and bind mounts.',
                'Separate SDK compilation (AS builder) from minimal runtime images via COPY --from=builder so compilers and dev tools never ship.',
                'Use RUN --mount=type=cache for package managers and RUN --mount=type=secret for private registries—never store credentials in ARG or ENV.',
                'In compose.yaml, pair explicit healthchecks with depends_on: condition: service_healthy and docker compose up --wait to eliminate startup races.',
                'Isolate databases on internal: true networks, gate optional dev tools with profiles, and use develop.watch for smooth local iteration.',
            ],
            diagram: {
                title: 'BuildKit Parallel Multi-Stage LLB DAG with Ephemeral Mounts',
                caption:
                    'BuildKit runs independent stages in parallel, attaches persistent cache and ephemeral secret mounts only during RUN, and exports only the final runtime stage.',
                ascii: `                   +-----------------------------+
                   |    BuildKit LLB Frontend    |
                   |  # syntax=docker/dockerfile:1
                   +--------------+--------------+
                                  | concurrent DAG execution
            +---------------------+---------------------+
            v                                           v
+-----------------------+                   +-----------------------+
| Stage: web-builder    |                   | Stage: api-builder    |
| --mount=type=cache    |                   | --mount=type=cache    |
|   (/root/.npm)        |                   |   (/go/pkg/mod)       |
| npm ci && npm run build                   | --mount=type=secret   |
+-----------+-----------+                   |   (/root/.netrc)      |
            |                               | go build -> /out/api  |
            |                               +-----------+-----------+
            +---------------------+---------------------+
                                  | COPY --from=builder (artifacts only)
                                  v
                   +-----------------------------+
                   | Stage: runtime (~12 MB)     |
                   | FROM distroless:nonroot     |
                   | Zero cache, zero secrets,   |
                   | zero compilers or shells    |
                   +-----------------------------+`,
            },
            fileTree: {
                title: 'Modern Compose v2 & Multi-Stage Stack Layout',
                root: 'orders-stack/',
                caption:
                    'Separates canonical compose.yaml, gitignored secret files, database bootstrap scripts, and multi-stage service Dockerfiles.',
                nodes: [
                    { name: 'compose.yaml', kind: 'file', highlight: true, comment: 'Compose Spec stack: healthchecks, internal network, secrets, watch, profiles' },
                    { name: '.dockerignore', kind: 'file', highlight: true, comment: 'Excludes .git, secrets/, and build artifacts' },
                    {
                        name: 'secrets/',
                        kind: 'folder',
                        comment: 'Gitignored files mounted read-only at /run/secrets/',
                        children: [
                            { name: 'postgres_password.txt', kind: 'file', comment: 'Consumed via POSTGRES_PASSWORD_FILE' },
                        ],
                    },
                    {
                        name: 'services/',
                        kind: 'folder',
                        children: [
                            {
                                name: 'api/',
                                kind: 'folder',
                                children: [
                                    { name: 'Dockerfile', kind: 'file', highlight: true, comment: 'BuildKit multi-stage Go + Distroless build' },
                                    { name: 'go.mod', kind: 'file' },
                                    { name: 'cmd/', kind: 'folder', comment: 'Watched by develop.watch for rebuilds' },
                                    { name: 'internal/', kind: 'folder' },
                                ],
                            },
                        ],
                    },
                ],
            },
            example: {
                title: 'BuildKit Multi-Stage Dockerfile with Cache, Secret Mounts & Cross-Compilation',
                language: 'dockerfile',
                code: `# syntax=docker/dockerfile:1

# Run Go toolchain natively on the builder host to avoid QEMU emulation overhead
FROM --platform=$BUILDPLATFORM golang:1.24-alpine AS builder

ARG TARGETOS=linux
ARG TARGETARCH=amd64

WORKDIR /src

# Reuse Go module cache across builds and pass private git token via secret mount
COPY go.mod go.sum ./
RUN --mount=type=cache,target=/go/pkg/mod \\
    --mount=type=secret,id=netrc,target=/root/.netrc \\
    go mod download

# Compile a stripped static binary using persistent Go build cache
COPY . .
RUN --mount=type=cache,target=/go/pkg/mod \\
    --mount=type=cache,target=/root/.cache/go-build \\
    CGO_ENABLED=0 GOOS=$TARGETOS GOARCH=$TARGETARCH \\
    go build -trimpath -ldflags="-s -w" -o /out/orders-api ./cmd/orders-api

# Final stage: minimal non-root Distroless base (~2 MB + static binary)
FROM gcr.io/distroless/static-debian12:nonroot AS runtime

WORKDIR /app
COPY --from=builder --chown=nonroot:nonroot /out/orders-api /app/orders-api

EXPOSE 8080
USER nonroot:nonroot
ENTRYPOINT ["/app/orders-api"]`,
                walkthrough:
                    'The builder stage executes natively on $BUILDPLATFORM while cross-compiling for $TARGETOS/$TARGETARCH, keeping multi-arch builds fast. Cache mounts preserve downloaded modules and compiled object files across runs without committing a single cache byte to the OCI layers. The secret mount supplies /root/.netrc strictly during go mod download, and the runtime stage ships only the static binary as UID 65532.',
            },
        },
        {
            id: 'hardening-supply-chain-security',
            title: 'Hardening & Software Supply Chain: Distroless, Non-Root, SBOMs, Trivy & Cosign',
            level: 'intermediate',
            summary:
                'Shrink attack surfaces with Distroless or Chainguard bases, lock down container runtime privileges, and enforce SBOM, vulnerability, and cryptographic signature gates in CI.',
            paragraphs: [
                'Container hardening begins with what you leave out of the image. Traditional OS base images ship shells, package managers, curl, and dozens of C libraries that your application never invokes yet continually accumulate CVEs. Migrating production runtime stages to Google Distroless (gcr.io/distroless/*) or Chainguard Images (cgr.dev/chainguard/*) pinned by immutable @sha256 digest removes shells and package managers entirely. Choosing between glibc-based Distroless/Debian-Slim and musl-based Alpine also matters operationally: statically linked Go or Rust binaries run anywhere, whereas Python native wheels, Node C++ addons, and certain DNS configurations behave far more predictably on glibc. When a shell-less Distroless container needs live troubleshooting, attach an ephemeral debug container (docker debug or kubectl debug) instead of baking troubleshooting tools back into production images.',
                'Even a minimal image must be constrained at runtime under defense-in-depth. By default, Docker launches containers as UID 0 with 14 Linux capabilities and a writable root filesystem. Lock down every workload with a non-root USER (such as UID 65532 or 10001), --read-only root filesystem paired with bounded --tmpfs /tmp:rw,noexec,nosuid,size=64m mounts for scratch space, --cap-drop=ALL (adding back only a specific capability if strictly justified), and --security-opt=no-new-privileges:true to block setuid escalation. Always pair security flags with cgroup limits (--memory, --cpus, --pids-limit) and log rotation (--log-opt max-size=10m --log-opt max-file=3) so a noisy service cannot crash the host.',
                'Modern container security treats every image as a verifiable software supply-chain artifact. Immediately after building, generate an SPDX or CycloneDX Software Bill of Materials (SBOM) with Syft—or automatically via BuildKit --sbom=true—cataloging every OS package and language dependency inside the layers. Gate pull requests and release builds with Trivy scanning for vulnerabilities, leaked secrets, and Dockerfile misconfigurations (trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1) so fixable severe flaws never reach a production registry.',
                'Scanning alone cannot prove that an image pulled in production was actually built by your trusted CI workflow rather than tampered with in transit or swapped via a mutable tag. Attach SLSA provenance attestations (--provenance=mode=max) during Buildx builds and cryptographically sign the immutable @sha256 digest using Sigstore Cosign keyless OIDC signing. Cosign binds a short-lived Fulcio certificate to the CI workflow identity and records the signature in the Rekor transparency log, enabling deployment gates and Kubernetes admission controllers to verify both image integrity and build origin before a container starts.',
            ],
            keyTakeaways: [
                'Ship production workloads on Distroless or Chainguard bases pinned by @sha256 digest to eliminate shells, package managers, and OS CVE churn.',
                'Enforce least privilege at runtime: non-root USER, --read-only rootfs with noexec tmpfs, --cap-drop=ALL, no-new-privileges:true, and memory/CPU/PID ceilings.',
                'Debug shell-less production containers with ephemeral debug containers rather than adding bash or curl back into runtime images.',
                'Generate CycloneDX/SPDX SBOMs with Syft and block fixable HIGH/CRITICAL CVEs and leaked secrets with Trivy in CI.',
                'Sign and verify immutable @sha256 digests (never mutable tags) with Cosign keyless OIDC and SLSA provenance attestations.',
            ],
            diagram: {
                title: 'Defense-in-Depth Supply-Chain & Runtime Security Gate',
                caption:
                    'Every artifact passes deterministic build hardening, SBOM/CVE gating, cryptographic signing, and strict runtime confinement before serving traffic.',
                ascii: `[Multi-Stage Distroless Build]  (Pinned @sha256, non-root USER, no shell)
               |
               v
     [Syft / BuildKit SBOM]     (CycloneDX/SPDX package inventory + SLSA)
               |
               v
    [Trivy CI Security Gate]    (Fail on fixable HIGH/CRITICAL, secrets, IaC)
               |
               v
     [Cosign Keyless Sign]      (Sign immutable @sha256 digest via OIDC/Rekor)
               |
               v
  [Verify & Hardened Runtime]   (cosign verify -> --read-only, --cap-drop=ALL,
                                 no-new-privileges, non-root, cgroups limits)`,
            },
            example: {
                title: 'CI Supply-Chain Gate: SBOM, Trivy Scan, Cosign Keyless Sign & Verify',
                language: 'bash',
                code: `#!/usr/bin/env bash
set -euo pipefail

IMAGE="ghcr.io/acme/orders-api"
DIGEST="sha256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08"
IMMUTABLE_REF="\${IMAGE}@\${DIGEST}"

# 1. Generate CycloneDX SBOM from the immutable image digest
syft "\${IMMUTABLE_REF}" -o cyclonedx-json=sbom-cyclonedx.json

# 2. Fail CI on fixable HIGH/CRITICAL CVEs, leaked secrets, or misconfigurations
trivy image \\
    --severity HIGH,CRITICAL \\
    --ignore-unfixed \\
    --scanners vuln,secret,misconfig \\
    --exit-code 1 \\
    "\${IMMUTABLE_REF}"

# 3. Sign the immutable digest and attach the SBOM attestation via OIDC keyless signing
cosign sign --yes "\${IMMUTABLE_REF}"
cosign attest --yes --predicate sbom-cyclonedx.json --type cyclonedx "\${IMMUTABLE_REF}"

# 4. Verify signature and exact CI workflow identity before deploying
cosign verify \\
    --certificate-identity "https://github.com/acme/orders-api/.github/workflows/release.yml@refs/tags/v1.4.2" \\
    --certificate-issuer "https://token.actions.githubusercontent.com" \\
    "\${IMMUTABLE_REF}"`,
                walkthrough:
                    'Operating exclusively on the immutable @sha256 digest prevents time-of-check/time-of-use tag swaps between scanning and deployment. Syft produces a machine-readable dependency inventory, Trivy enforces an actionable zero-fixable-HIGH/CRITICAL gate, and Cosign cryptographically binds both the image and its SBOM attestation to the exact GitHub Actions workflow identity that built it.',
            },
        },
        {
            id: 'runtime-internals-rootless-multiarch',
            title: 'Runtime Internals: containerd, runc, Namespaces, cgroups v2, Rootless Podman & Multi-Arch Buildx',
            level: 'advanced',
            summary:
                'Trace container execution across containerd-shim, runc, namespaces, and cgroups v2; eliminate root daemons with rootless Podman and seccomp; and publish cross-compiled multi-arch OCI Image Indexes.',
            paragraphs: [
                'When a container starts in Docker or Kubernetes, the high-level engine delegates lifecycle management to containerd over gRPC. containerd pulls OCI layers, unpacks them via snapshotters (typically overlayfs), creates an OCI runtime bundle (config.json plus rootfs), spawns a lightweight containerd-shim process, and invokes the low-level OCI runtime (runc or crun). runc calls Linux syscalls—clone(), unshare(), pivot_root(), cgroup joins, capability drops, and seccomp-bpf filters—starts the target binary, and immediately exits. Leaving containerd-shim as the direct parent of each container decouples workloads from daemon restarts: upgrading dockerd or containerd does not interrupt live containers, while the shim holds stdio pipes, reaps zombies, and records exit codes.',
                'Because containers are ordinary Linux processes, you can verify every isolation boundary directly from the host kernel. Running lsns -p <pid> or inspecting /proc/<pid>/ns lists the exact namespace IDs (pid, net, mnt, uts, ipc, user, cgroup) separating the process from the host. Under cgroups v2 unified hierarchy, every container maps to a directory under /sys/fs/cgroup where memory.max enforces hard RAM ceilings, memory.events tracks OOM events, cpu.max caps CPU bandwidth (quota/period), and pids.max blocks fork bombs. Similarly, mount | grep overlay exposes the exact lowerdir, upperdir, and workdir paths backing the merged root filesystem—critical when diagnosing copy-up latency on large files or OverlayFS inode exhaustion (df -i).',
                'Standard Docker runs dockerd as root, making access to /var/run/docker.sock equivalent to root access on the host. Rootless Docker and daemonless Podman eliminate this privilege boundary by leveraging Linux user namespaces (/etc/subuid and /etc/subgid): UID 0 inside the container maps to an unprivileged UID on the host, so even a container breakout yields zero host root privileges. Podman runs each container as a direct child process of the user (or via systemd Quadlets in production), supports Docker CLI and Compose compatibility, maps host UIDs seamlessly with --userns=keep-id, and uses pasta or slirp4netns for rootless networking. For stronger syscall confinement, audit required syscalls with custom seccomp-bpf JSON profiles and SELinux/AppArmor labels (:Z/:z). When multi-tenant workloads execute untrusted code where any shared host kernel vulnerability is unacceptable, replace runc with a sandboxed OCI runtime like gVisor (runsc user-space kernel) or Kata Containers (hardware-virtualized microVMs).',
                'Modern fleets span x86_64 servers, AWS Graviton ARM64 nodes, and Apple Silicon developer laptops. Building with plain docker build creates a single-architecture manifest that crashes on other CPUs with exec format error. Creating a docker-container Buildx builder (docker buildx create --driver docker-container --use) unlocks multi-platform OCI Image Indexes (--platform linux/amd64,linux/arm64), BuildKit attestations (--sbom=true, --provenance=mode=max), and remote registry caches. Whenever toolchains support it (Go, Rust, Zig), prefer native cross-compilation via --platform=$BUILDPLATFORM and TARGETOS/TARGETARCH over slow QEMU user-mode emulation, and use crane or skopeo to inspect, copy, or mirror remote OCI Image Indexes without pulling layers to local disk.',
            ],
            keyTakeaways: [
                'containerd-shim decouples running containers from dockerd/containerd restarts; runc configures kernel namespaces, cgroups v2, and seccomp, then exits immediately.',
                'Inspect live container isolation directly on Linux via lsns -p <pid>, /proc/<pid>/uid_map, /sys/fs/cgroup/.../memory.max, and mount | grep overlay.',
                'Rootless Podman and rootless Docker use Linux user namespaces (subuid/subgid) so container UID 0 maps to an unprivileged host UID without a root daemon.',
                'Custom seccomp-bpf profiles shrink the host kernel syscall surface; gVisor (runsc) or Kata Containers add a stronger boundary for untrusted multi-tenant workloads.',
                'Use a docker-container Buildx builder with --platform=$BUILDPLATFORM cross-compilation to publish multi-arch OCI Image Indexes, and inspect them remotely with crane or skopeo.',
            ],
            diagram: {
                title: 'Rootless User-Namespace Mapping & Kernel Isolation Boundaries',
                caption:
                    'Rootless Podman (or rootless containerd) maps container UID 0 to an unprivileged host UID while enforcing cgroups v2, seccomp-bpf, and OverlayFS.',
                ascii: `Host User (UID 1000, non-root, no root daemon)
   |
   +--> podman / conmon (fork-exec per container; systemd Quadlet)
           |
           +--> crun / runc (reads OCI bundle config.json, then exits)
                   |
                   v
     +-------------------------------------------------------------+
     |  Container Process (PID 1 inside pidns; PID 48219 on host)  |
     |  User Namespace Map (/proc/48219/uid_map):                  |
     |    Container UID 0     -> Host UID 1000   (unprivileged)    |
     |    Container UID 10001 -> Host UID 110000 (from /etc/subuid)|
     |  cgroups v2: memory.max=268435456  cpu.max=50000 100000     |
     |  seccomp-bpf: allowlist only needed syscalls (no ptrace)    |
     |  RootFS: read-only OverlayFS + scoped noexec tmpfs /tmp     |
     +-------------------------------------------------------------+`,
            },
            fileTree: {
                title: 'OCI Runtime Bundle & Host Kernel Inspection Paths',
                root: '/',
                caption:
                    'Every running container maps to an OCI runtime bundle on disk plus live kernel namespace and cgroups v2 control files.',
                nodes: [
                    {
                        name: 'run/containerd/io.containerd.runtime.v2.task/moby/<id>/',
                        kind: 'folder',
                        comment: 'OCI runtime bundle handed to runc',
                        children: [
                            { name: 'config.json', kind: 'file', highlight: true, comment: 'OCI Runtime Spec: namespaces, mounts, caps, seccomp, rlimits' },
                            { name: 'rootfs/', kind: 'folder', comment: 'OverlayFS merged mount point' },
                        ],
                    },
                    {
                        name: 'proc/<host-pid>/',
                        kind: 'folder',
                        comment: 'Kernel view of the live container process',
                        children: [
                            { name: 'ns/', kind: 'folder', highlight: true, comment: 'Symlinks to pid, net, mnt, uts, ipc, user, cgroup namespaces' },
                            { name: 'uid_map', kind: 'file', highlight: true, comment: 'Container-to-host UID mapping for rootless user namespaces' },
                            { name: 'cgroup', kind: 'file', comment: 'Relative cgroups v2 path for this process' },
                        ],
                    },
                    {
                        name: 'sys/fs/cgroup/<cgroup-path>/',
                        kind: 'folder',
                        comment: 'cgroups v2 unified resource controllers',
                        children: [
                            { name: 'memory.max', kind: 'file', highlight: true, comment: 'Hard memory ceiling in bytes' },
                            { name: 'memory.events', kind: 'file', comment: 'Counts low/high/max/oom/oom_kill events' },
                            { name: 'cpu.max', kind: 'file', comment: 'CPU quota and period in microseconds' },
                            { name: 'pids.max', kind: 'file', comment: 'Maximum concurrent processes/threads' },
                        ],
                    },
                ],
            },
            example: {
                title: 'Rootless Podman with Custom Seccomp, Kernel Isolation Audit & Remote OCI Index Inspection',
                language: 'bash',
                code: `#!/usr/bin/env bash
set -euo pipefail

IMAGE="ghcr.io/acme/orders-api:v1.4.2"

# 1. Run daemonless & rootless with user-namespace mapping and custom seccomp profile
podman run -d \\
    --name orders-rootless \\
    --replace \\
    --publish 127.0.0.1:8080:8080 \\
    --userns=keep-id \\
    --read-only \\
    --tmpfs /tmp:rw,noexec,nosuid,size=64m \\
    --cap-drop=ALL \\
    --security-opt=no-new-privileges:true \\
    --security-opt=seccomp=./seccomp-orders.json \\
    --memory=256m \\
    --pids-limit=100 \\
    "\${IMAGE}"

# 2. Inspect Linux namespaces and rootless UID mapping directly on the host
HOST_PID="$(podman inspect --format '{{.State.Pid}}' orders-rootless)"
lsns -p "\${HOST_PID}"
cat "/proc/\${HOST_PID}/uid_map"

# 3. Verify cgroups v2 ceilings and OverlayFS union mount parameters
CG_PATH="/sys/fs/cgroup$(awk -F: '{print $3}' "/proc/\${HOST_PID}/cgroup")"
printf "memory.max=%s  cpu.max=%s  pids.max=%s\\n" \\
    "$(cat "\${CG_PATH}/memory.max")" \\
    "$(cat "\${CG_PATH}/cpu.max")" \\
    "$(cat "\${CG_PATH}/pids.max")"
mount | grep -E "overlay.*merged" | head -n 3

# 4. Inspect multi-arch OCI Image Index directly in the registry without pulling layers
crane manifest "\${IMAGE}" | jq '{mediaType, manifests: [.manifests[] | {platform, digest}]}'`,
                walkthrough:
                    'Podman launches the container directly under the current non-root user with --userns=keep-id and a custom seccomp allowlist. Inspecting lsns, /proc/<pid>/uid_map, and /sys/fs/cgroup proves the kernel boundaries are active rather than assumed. Finally, crane manifest fetches only the small JSON OCI Image Index from the registry to confirm both linux/amd64 and linux/arm64 digests exist.',
            },
        },
    ],
    commandCheatsheet: [
        {
            id: 'docker-build-target-plain',
            command: 'docker build --target runtime --progress=plain -t acme/api:1.4.2 .',
            category: 'Build & Images',
            level: 'beginner',
            description:
                'Builds a specific stage of a Dockerfile with full uncollapsed BuildKit logs to verify cache hits and context size.',
            flags: [
                { flag: '--target runtime', meaning: 'Stops building once the named stage finishes, skipping unrelated stages.' },
                { flag: '--progress=plain', meaning: 'Streams complete stdout/stderr and prints explicit CACHED markers per step.' },
                { flag: '-t acme/api:1.4.2', meaning: 'Tags the built OCI image with an explicit immutable version instead of :latest.' },
                { flag: '--no-cache', meaning: 'Optional flag to bypass BuildKit cache when troubleshooting stale layers.' },
            ],
            exampleOutput: `#4 [internal] load build context
#4 transferring context: 42.18kB 0.0s done
#6 [builder 3/5] COPY requirements.txt ./
#6 CACHED
#7 [builder 4/5] RUN pip install --no-cache-dir -r requirements.txt
#7 CACHED
#11 exporting to image
#11 naming to docker.io/acme/api:1.4.2 done`,
            whenToUse:
                'Use locally and in CI whenever verifying .dockerignore context size, layer cache ordering, or compiler errors.',
        },
        {
            id: 'docker-network-volume-run',
            command:
                'docker network create app-net && docker run -d --name api --network app-net -p 127.0.0.1:8080:8080 --mount type=volume,source=app-state,target=/var/lib/app acme/api:1.4.2',
            category: 'Networking & Volumes',
            level: 'beginner',
            description:
                'Creates an isolated user-defined bridge network with embedded DNS and starts a container bound only to loopback with a named volume.',
            flags: [
                { flag: '--network app-net', meaning: 'Attaches the container to a user-defined bridge for automatic container-name DNS resolution.' },
                { flag: '-p 127.0.0.1:8080:8080', meaning: 'Exposes the port strictly on host loopback rather than 0.0.0.0.' },
                { flag: '--mount type=volume,...', meaning: 'Mounts a Docker-managed named volume cleanly with explicit key=value syntax.' },
            ],
            exampleOutput: `9a4f31e2c8d1b0f97a32d6f89c54b1023c7e4a8d9b1e6f0c4a2b8d5e1f7c3a90
e8b41c2f7a093c44b2e19c5308a9f41d2e5f1a87442d1a0491cc9a0c8d20b3f7`,
            whenToUse:
                'Use when running standalone containers that need peer DNS discovery, host isolation, and durable storage.',
        },
        {
            id: 'docker-stats-snapshot',
            command:
                'docker stats --no-stream --format "table {{.Name}}\\t{{.CPUPerc}}\\t{{.MemUsage}}\\t{{.MemPerc}}\\t{{.PIDs}}"',
            category: 'Runtime & Diagnostics',
            level: 'beginner',
            description:
                'Captures a single tabular snapshot of live cgroups v2 CPU, memory usage, memory ceiling, and PID count per container.',
            flags: [
                { flag: '--no-stream', meaning: 'Prints one snapshot and exits instead of continuously redrawing the terminal.' },
                { flag: '--format "table ..."', meaning: 'Formats output with Go templates for crisp triage or logging.' },
            ],
            exampleOutput: `NAME      CPU %     MEM USAGE / LIMIT   MEM %     PIDS
api       1.42%     68.4MiB / 256MiB    26.72%    14
postgres  3.18%     184.2MiB / 512MiB   35.98%    9`,
            whenToUse:
                'Use for quick host resource triage to detect memory growth, CPU saturation, or runaway thread creation.',
        },
        {
            id: 'docker-system-df-prune',
            command: 'docker system df && docker builder prune --filter "until=168h" -f',
            category: 'Disk & Cleanup',
            level: 'beginner',
            description:
                'Audits disk usage across images, writable layers, volumes, and build cache, then safely purges build cache older than 7 days.',
            flags: [
                { flag: 'docker system df', meaning: 'Displays total and reclaimable disk space by object category before deleting anything.' },
                { flag: 'builder prune', meaning: 'Reclaims BuildKit build cache without touching active containers or named volumes.' },
                { flag: '--filter "until=168h"', meaning: 'Preserves the last 7 days of warm layers while evicting stale cache entries.' },
            ],
            exampleOutput: `TYPE            TOTAL     ACTIVE    SIZE      RECLAIMABLE
Images          14        4         3.82GB    2.41GB (63%)
Containers      4         4         12.4MB    0B (0%)
Local Volumes   3         2         1.18GB    420MB (35%)
Build Cache     68        0         6.94GB    6.94GB
Total reclaimed space: 5.12GB`,
            whenToUse:
                'Use on workstations and CI runners when disk utilization climbs—avoid blindly running docker system prune --volumes on stateful hosts.',
        },
        {
            id: 'docker-compose-up-wait',
            command: 'docker compose up -d --build --wait --remove-orphans',
            category: 'Compose v2',
            level: 'intermediate',
            description:
                'Builds updated images, starts the Compose v2 stack detached, deletes orphaned containers, and blocks until all healthchecks pass.',
            flags: [
                { flag: '-d', meaning: 'Starts the stack in detached mode.' },
                { flag: '--build', meaning: 'Rebuilds images for services with a build section before recreating containers.' },
                { flag: '--wait', meaning: 'Waits for every service healthcheck to report healthy, exiting non-zero on failure.' },
                { flag: '--remove-orphans', meaning: 'Removes stale containers whose services were deleted from compose.yaml.' },
            ],
            exampleOutput: `[+] Running 4/4
 ✔ Network orders_edge      Created                      0.1s
 ✔ Network orders_backend   Created                      0.1s
 ✔ Container orders-db-1    Healthy                      5.8s
 ✔ Container orders-api-1   Healthy                      7.4s`,
            whenToUse:
                'Use for deterministic local environment startup and CI integration test suites that must wait for real service readiness.',
        },
        {
            id: 'docker-compose-profile-exec',
            command: 'docker compose --profile tools up -d && docker compose exec -T db pg_isready -U app -d orders',
            category: 'Compose v2',
            level: 'intermediate',
            description:
                'Enables optional profile-gated utility services on demand and executes a non-interactive readiness check inside a running service.',
            flags: [
                { flag: '--profile tools', meaning: 'Activates services tagged with profiles: ["tools"] such as Adminer or Mailpit.' },
                { flag: '-T', meaning: 'Disables pseudo-TTY allocation so output works cleanly in scripts and CI pipes.' },
                { flag: 'db', meaning: 'Targets the logical Compose service name without looking up generated container IDs.' },
            ],
            exampleOutput: `[+] Running 1/1
 ✔ Container orders-adminer-1  Started                   0.4s
/var/run/postgresql:5432 - accepting connections`,
            whenToUse:
                'Use to start debugging UIs only when needed and run database checks or migrations inside a Compose v2 stack.',
        },
        {
            id: 'docker-inspect-hardening-state',
            command:
                "docker inspect --format 'status={{.State.Status}} oom={{.State.OOMKilled}} exit={{.State.ExitCode}} user={{.Config.User}} ro={{.HostConfig.ReadonlyRootfs}} caps={{.HostConfig.CapDrop}}' api",
            category: 'Runtime & Hardening',
            level: 'intermediate',
            description:
                'Inspects crash metadata and active runtime hardening controls in a single structured one-liner.',
            flags: [
                { flag: '.State.OOMKilled', meaning: 'Reports true if the Linux kernel OOM killer terminated the container.' },
                { flag: '.State.ExitCode', meaning: 'Distinguishes SIGKILL/OOM (137), SIGTERM (143), missing binary (127), and app errors (1).' },
                { flag: '.HostConfig.ReadonlyRootfs', meaning: 'Confirms whether the container root filesystem is mounted read-only.' },
                { flag: '.HostConfig.CapDrop', meaning: 'Verifies dropped Linux capabilities (expected: [ALL]).' },
            ],
            exampleOutput: `status=running oom=false exit=0 user=65532:65532 ro=true caps=[ALL]`,
            whenToUse:
                'Use immediately when triaging crash-loops (exit 137) or auditing that production runtime security flags actually took effect.',
        },
        {
            id: 'syft-trivy-supply-chain-gate',
            command:
                'syft ghcr.io/acme/api:1.4.2 -o cyclonedx-json=sbom.json && trivy image --severity HIGH,CRITICAL --ignore-unfixed --scanners vuln,secret,misconfig --exit-code 1 ghcr.io/acme/api:1.4.2',
            category: 'Supply-Chain Security',
            level: 'intermediate',
            description:
                'Generates a CycloneDX SBOM and runs an actionable Trivy security gate covering OS packages, language dependencies, secrets, and misconfigurations.',
            flags: [
                { flag: '-o cyclonedx-json=sbom.json', meaning: 'Exports a standardized CycloneDX SBOM file for compliance and attestation.' },
                { flag: '--severity HIGH,CRITICAL', meaning: 'Focuses CI blocking gates on severe findings to avoid alert fatigue.' },
                { flag: '--ignore-unfixed', meaning: 'Skips vulnerabilities with no upstream patch yet so builds stay actionable.' },
                { flag: '--exit-code 1', meaning: 'Fails the CI step automatically when policy-violating findings exist.' },
            ],
            exampleOutput: `ghcr.io/acme/api:1.4.2 (debian 12.10)
Total: 0 (HIGH: 0, CRITICAL: 0)

orders-api (gobinary)
Total: 0 (HIGH: 0, CRITICAL: 0)`,
            whenToUse:
                'Use in CI pipelines immediately after image build and on scheduled nightly scans to catch newly disclosed CVEs.',
        },
        {
            id: 'buildx-multiarch-attest-push',
            command:
                'docker buildx build --platform linux/amd64,linux/arm64 --secret id=netrc,src=.netrc --sbom=true --provenance=mode=max --cache-from type=registry,ref=ghcr.io/acme/api:buildcache --cache-to type=registry,ref=ghcr.io/acme/api:buildcache,mode=max --push -t ghcr.io/acme/api:1.4.2 .',
            category: 'Multi-Arch Buildx',
            level: 'advanced',
            description:
                'Builds and pushes a multi-architecture OCI Image Index with ephemeral secret mounts, remote BuildKit registry cache, SBOM, and SLSA provenance attestations.',
            flags: [
                { flag: '--platform linux/amd64,linux/arm64', meaning: 'Builds manifests for both x86_64 and ARM64 nodes into one OCI Image Index.' },
                { flag: '--secret id=netrc,src=.netrc', meaning: 'Injects build-time credentials only for RUN --mount=type=secret without persisting bytes.' },
                { flag: '--sbom=true --provenance=mode=max', meaning: 'Attaches BuildKit SBOM and detailed SLSA build provenance manifests.' },
                { flag: '--cache-to type=registry,...,mode=max', meaning: 'Exports all intermediate multi-stage cache layers to the registry for future CI runs.' },
            ],
            exampleOutput: `[+] Building 18.7s (26/26) FINISHED
 => [linux/amd64 builder 5/5] RUN go build ...       4.1s
 => [linux/arm64 builder 5/5] RUN go build ...       4.4s
 => exporting to image                               5.9s
 => => pushing manifest for ghcr.io/acme/api:1.4.2@sha256:9f86d081...`,
            whenToUse:
                'Use in CI release pipelines shipping to mixed amd64/Graviton fleets with strict provenance and remote cache requirements.',
        },
        {
            id: 'cosign-keyless-sign-verify',
            command:
                'cosign sign --yes ghcr.io/acme/api@sha256:9f86d081... && cosign verify --certificate-identity-regexp "^https://github.com/acme/api/" --certificate-issuer https://token.actions.githubusercontent.com ghcr.io/acme/api@sha256:9f86d081...',
            category: 'Supply-Chain Security',
            level: 'advanced',
            description:
                'Cryptographically signs an immutable OCI image digest using Sigstore keyless OIDC and verifies both signature and workflow identity.',
            flags: [
                { flag: '@sha256:...', meaning: 'Targets the immutable digest rather than a mutable tag to prevent tag-substitution attacks.' },
                { flag: '--certificate-identity-regexp', meaning: 'Restricts trusted signers to specific CI repository workflow identities.' },
                { flag: '--certificate-issuer', meaning: 'Pins the expected OIDC identity provider (e.g., GitHub Actions or GitLab CI).' },
            ],
            exampleOutput: `tlog entry created with index: 148920411
Pushing signature to: ghcr.io/acme/api

Verification for ghcr.io/acme/api@sha256:9f86d081... --
The following checks were performed on each of these signatures:
  - The cosign claims were validated
  - Existence of the claims in the transparency log was verified offline`,
            whenToUse:
                'Use at release time in CI and inside deployment gates or Kubernetes admission controllers before rolling out images.',
        },
        {
            id: 'podman-rootless-seccomp-run',
            command:
                'podman run -d --name api-rootless --userns=keep-id --read-only --tmpfs /tmp:rw,noexec,nosuid,size=64m --cap-drop=ALL --security-opt no-new-privileges:true --security-opt seccomp=./seccomp.json --memory 256m --pids-limit 100 ghcr.io/acme/api:1.4.2',
            category: 'Rootless & Hardening',
            level: 'advanced',
            description:
                'Launches an OCI container daemonless and rootless under Podman with user-namespace UID mapping, custom seccomp syscall filtering, and strict cgroups v2 limits.',
            flags: [
                { flag: '--userns=keep-id', meaning: 'Maps the invoking host UID directly inside the container user namespace for clean volume access.' },
                { flag: '--security-opt seccomp=./seccomp.json', meaning: 'Applies a minimal syscall allowlist profile enforced by the Linux kernel seccomp-bpf filter.' },
                { flag: '--read-only --tmpfs /tmp:rw,noexec,nosuid,size=64m', meaning: 'Prevents rootfs tampering while capping executable-free scratch memory.' },
                { flag: '--pids-limit 100', meaning: 'Sets cgroups v2 pids.max to contain fork bombs or runaway thread pools.' },
            ],
            exampleOutput: `7c19e4a2b8f50d113946a8c3e7f2b5019d8e4a6f2c1b09348e7d5a2c6b1f8e04`,
            whenToUse:
                'Use on hardened Linux hosts, CI workers, and edge servers where running a root-owned Docker daemon is unacceptable.',
        },
        {
            id: 'crane-lsns-oci-kernel-inspect',
            command:
                'crane manifest ghcr.io/acme/api:1.4.2 | jq "{mediaType, platforms: [.manifests[].platform]}" && lsns -p "$(docker inspect -f "{{.State.Pid}}" api)"',
            category: 'OCI & Kernel Internals',
            level: 'advanced',
            description:
                'Inspects a remote multi-arch OCI Image Index without pulling layers and enumerates the live Linux namespaces isolating a running container process.',
            flags: [
                { flag: 'crane manifest', meaning: 'Fetches raw OCI manifest/index JSON directly from the registry API without downloading tarballs.' },
                { flag: 'lsns -p <pid>', meaning: 'Lists every Linux namespace (pid, net, mnt, ipc, uts, user, cgroup) bound to the container host PID.' },
            ],
            exampleOutput: `{
  "mediaType": "application/vnd.oci.image.index.v1+json",
  "platforms": [
    { "architecture": "amd64", "os": "linux" },
    { "architecture": "arm64", "os": "linux" }
  ]
}
        NS TYPE   NPROCS   PID USER COMMAND
4026532481 mnt         1 48219 65532 /app/orders-api
4026532482 uts         1 48219 65532 /app/orders-api
4026532484 pid         1 48219 65532 /app/orders-api
4026532485 net         1 48219 65532 /app/orders-api`,
            whenToUse:
                'Use to diagnose exec format error architecture mismatches in registries and verify live kernel namespace boundaries on Linux hosts.',
        },
    ],
    comparisons: [
        {
            title: 'OCI Containers vs Virtual Machines',
            columns: ['Dimension', 'OCI Containers (Shared Host Kernel)', 'Virtual Machines (Hypervisor)'],
            rows: [
                [
                    'Isolation Boundary',
                    'Linux kernel namespaces (pid, net, mnt, user), cgroups v2, capabilities, and seccomp-bpf on one shared host kernel.',
                    'Hardware virtualization (KVM/Hyper-V/Xen) running a full, independent guest OS kernel per instance.',
                ],
                [
                    'Startup Time & Density',
                    'Milliseconds to ~1 second; hundreds of containers fit on one host sharing base layers and kernel page cache.',
                    'Seconds to minutes (or ~150 ms for Firecracker microVMs); higher per-instance RAM overhead for each guest kernel.',
                ],
                [
                    'Packaging & Portability',
                    'Content-addressed OCI images (typically 10–150 MB) with immutable SHA-256 layers and multi-arch indexes.',
                    'Multi-gigabyte VM disk images (AMI, QCOW2, VMDK) tightly coupled to hypervisor or cloud formats.',
                ],
                [
                    'OS & Kernel Flexibility',
                    'Must match the host kernel ABI (Linux containers require a Linux kernel; macOS/Windows run a hidden Linux VM).',
                    'Can run completely different operating systems or kernel versions side-by-side on the same physical host.',
                ],
                [
                    'Security Blast Radius',
                    'A host kernel vulnerability can allow container escape unless mitigated by rootless userns, seccomp, or gVisor/Kata.',
                    'Strong hardware boundary—guest kernel compromise stays trapped inside the VM unless the hypervisor itself is breached.',
                ],
                [
                    'Best Fit',
                    'Microservices, APIs, CI build runners, batch workers, and Kubernetes workloads.',
                    'Untrusted multi-tenant execution, legacy monoliths needing custom kernels, or mixed Windows/Linux hosting.',
                ],
            ],
        },
        {
            title: 'Base Image Families & Image Hardening Trade-Offs',
            columns: ['Base Image Family', 'Footprint, libc & Tooling', 'Security Surface & Best Fit'],
            rows: [
                [
                    'Debian-Slim (debian:bookworm-slim)',
                    '~75 MB; glibc; includes apt, bash, and coreutils.',
                    'High compatibility with Python native wheels and C/C++ extensions; larger OS CVE surface than minimal bases.',
                ],
                [
                    'Alpine Linux (alpine:3.21)',
                    '~8 MB; musl libc; includes apk and BusyBox sh.',
                    'Tiny footprint, but musl DNS quirks and missing manylinux Python wheels can cause subtle runtime bugs or slow builds.',
                ],
                [
                    'Google Distroless (gcr.io/distroless/*)',
                    '~2–20 MB; glibc (or static); no shell, no package manager.',
                    'Dramatically reduced attack surface and low CVE churn; ideal for Go, Rust, Java, and Node production workloads.',
                ],
                [
                    'Chainguard Images (cgr.dev/chainguard/*)',
                    'Minimal Wolfi-based APK packages; glibc; daily rebuilt with SBOMs and signatures.',
                    'Near-zero known CVEs with glibc compatibility and strong supply-chain metadata; strong choice for compliance-heavy teams.',
                ],
                [
                    'FROM scratch',
                    '0 MB empty rootfs; zero libraries, no CA certificates, no tzdata, no /etc/passwd.',
                    'Maximum minimalism for statically linked Go/Rust/Zig binaries, provided you explicitly copy CA certs, timezone data, and non-root UID entries.',
                ],
            ],
        },
        {
            title: 'Container Engines & OCI Runtimes: Docker vs containerd vs Podman',
            columns: ['Engine / Runtime', 'Architecture & Daemon Model', 'Primary Ecosystem & Operational Trade-offs'],
            rows: [
                [
                    'Docker Engine (dockerd)',
                    'Client-server daemon (traditionally root-owned) bundling BuildKit, Compose v2, networking, volumes, and delegating execution to containerd.',
                    'Best all-in-one developer ergonomics and ubiquitous tooling; requires rootless mode or strict socket controls to avoid host-root exposure.',
                ],
                [
                    'containerd (CRI / ctr / nerdctl)',
                    'Focused high-level CNCF runtime managing image pulls, snapshotters, and containerd-shim processes over gRPC.',
                    'Standard Kubernetes node runtime via CRI; lower overhead than full Docker Engine, paired with nerdctl for Docker-like CLI usage.',
                ],
                [
                    'Podman (Rootless / Daemonless)',
                    'Fork-exec daemonless model with native rootless user namespaces, pods, and systemd Quadlet integration (uses crun/runc).',
                    'Eliminates single-point-of-failure root daemon and offers drop-in Docker CLI compatibility; slight networking differences (pasta/slirp4netns) in rootless mode.',
                ],
                [
                    'runc / crun (Low-Level OCI)',
                    'Stateless CLI binaries implementing the OCI Runtime Spec; configure Linux namespaces, cgroups v2, and seccomp, then exit.',
                    'Invoked under the hood by containerd, CRI-O, and Podman (crun is written in C for faster startup and native cgroups v2/rootless speed).',
                ],
                [
                    'gVisor (runsc) & Kata Containers',
                    'Sandboxed OCI runtimes replacing direct host-kernel syscalls with a Go user-space kernel (gVisor) or lightweight microVM (Kata).',
                    'Strong multi-tenant isolation against kernel exploits, trading higher memory usage, slower cold starts, and syscall/I/O latency.',
                ],
            ],
        },
    ],
    commonPitfalls: [
        {
            mistake: 'Running COPY . . before installing dependencies and omitting a .dockerignore file.',
            whyItHappens:
                'Copying the entire repository at the top of a Dockerfile feels simple, so every single-line code change busts the dependency-installation cache while streaming .git, local virtualenvs, and .env secrets into the BuildKit context.',
            betterPractice:
                'Add a strict .dockerignore excluding .git, node_modules, .venv, tests/, and .env*; copy only dependency lockfiles first, install dependencies using BuildKit --mount=type=cache, and run COPY . . only afterward.',
        },
        {
            mistake: 'Passing credentials through ARG or ENV, or assuming a later RUN rm deletes secrets from the image.',
            whyItHappens:
                'ARG values remain permanently visible in image config history (docker history --no-trunc), and deleting a token file in a subsequent RUN instruction only writes an OverlayFS whiteout marker while leaving the original bytes intact in the immutable lower layer.',
            betterPractice:
                'Inject build-time tokens strictly via BuildKit RUN --mount=type=secret (or --mount=type=ssh) so credentials live in ephemeral tmpfs for a single command, and supply runtime secrets via /run/secrets or a dedicated secret manager.',
        },
        {
            mistake: 'Using shell form for CMD/ENTRYPOINT and misdiagnosing exit code 137.',
            whyItHappens:
                'Shell form (CMD node server.js) runs /bin/sh -c as PID 1, which fails to forward SIGTERM during docker stop or rolling deploys—triggering SIGKILL (exit 137) after 10 seconds, the exact same exit code produced by a cgroup OOM kill.',
            betterPractice:
                'Always use JSON exec form (ENTRYPOINT ["/app/server"]), trap SIGTERM in application code to drain connections, and run docker inspect --format "{{.State.OOMKilled}} {{.State.ExitCode}}" to distinguish OOM kills from shutdown timeouts.',
        },
        {
            mistake: 'Shipping containers as root with unbounded json-file logs—or reverting to root when non-root bind mounts hit EACCES.',
            whyItHappens:
                'Docker defaults to UID 0, 14 Linux capabilities, a writable rootfs, and unlimited json-file logs that silently fill host disks; when teams switch to a non-root USER, mismatched numeric host UIDs or missing SELinux :Z labels cause permission denied errors.',
            betterPractice:
                'Run as a non-root USER with --read-only, --cap-drop=ALL, no-new-privileges:true, and global log rotation in daemon.json; resolve bind-mount ownership by aligning numeric UID/GID, preferring named volumes, adding :Z on SELinux hosts, or using --userns=keep-id in rootless Podman.',
        },
        {
            mistake: 'Publishing single-architecture images under mutable :latest tags without digest pinning or verification.',
            whyItHappens:
                'Running plain docker build on an Apple Silicon laptop or x86_64 runner produces a single-platform manifest that fails on heterogeneous clusters with exec format error, while floating :latest tags break rollbacks and allow silent base-image drift.',
            betterPractice:
                'Publish multi-architecture OCI Image Indexes (linux/amd64,linux/arm64) using Buildx with --platform=$BUILDPLATFORM cross-compilation, tag every release with Git SHA/SemVer, and verify/deploy immutable @sha256 digests signed with Cosign.',
        },
    ],
};
