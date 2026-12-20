import type { TopicExplanation } from '../../../types/explanation';

export const containersDockerExplanation: TopicExplanation = {
    topicId: 'containers-docker',
    title: 'Containers & Docker Deep Dive',
    subtitle:
        'OCI image layers, OverlayFS, containerd/runc runtime internals, BuildKit caching, Compose v2, and production container hardening.',
    readingTimeMinutes: 18,
    mentalModel:
        'A container is NOT a lightweight virtual machine and does not boot a guest kernel. It is an ordinary Linux process on the host kernel that is isolated by kernel namespaces (pid, net, mnt, uts, ipc, user), bounded in CPU/memory/I/O by cgroups v2, and given a private root filesystem assembled by OverlayFS from read-only OCI image layers plus a single thin writable layer.',
    architectureFlow: {
        title: 'Docker Runtime Stack: CLI to Linux Kernel',
        caption:
            'Docker delegates container lifecycle management to containerd and process spawning to the OCI runtime (runc), which configures Linux kernel primitives and immediately exits.',
        ascii: `+-------------------+
|    docker CLI     |  (docker run / build / compose)
+---------+---------+
          | REST API over /var/run/docker.sock
          v
+-------------------+
|     dockerd       |  (API server, networking, volumes, BuildKit)
+---------+---------+
          | gRPC over /run/containerd/containerd.sock
          v
+-------------------+
|    containerd     |  (image pull/unpack, snapshots, lifecycle)
+---------+---------+
          | spawns 1 shim per container (decouples daemon restarts)
          v
+-------------------+
|  containerd-shim  |  (reaps zombies, holds stdio pipes, exit status)
+---------+---------+
          | invokes OCI runtime once, then runc exits
          v
+-------------------+
|       runc        |  (OCI runtime: calls clone(), pivot_root())
+---------+---------+
          | configures kernel primitives for the app process
          v
+----------------------------------------------------------------------+
|                         Linux Kernel                                 |
|  Namespaces (pid, net, mnt, ipc, uts, user)  -> Isolation            |
|  cgroups v2 (cpu, memory, pids, io)          -> Resource Limits      |
|  OverlayFS  (lowerdir RO + upperdir RW)      -> Union RootFS         |
+----------------------------------------------------------------------+`,
    },
    sections: [
        {
            id: 'oci-layers-overlayfs',
            title: 'How Containers Actually Work: OCI Layers & OverlayFS',
            level: 'beginner',
            summary:
                'Understand how an OCI image tarball becomes a running isolated Linux process through namespaces, cgroups v2, and OverlayFS copy-on-write layers.',
            paragraphs: [
                'When you run a container, Docker does not boot a hypervisor or emulate hardware. Instead, containerd unpacks the OCI image layers into content-addressed directories and asks runc to invoke Linux syscalls like clone(), unshare(), and pivot_root(). From the host perspective, your containerized Node.js or Go server is visible in ps aux like any other process—only its view of PIDs, network interfaces, mount points, and hostnames is scoped by namespaces, while cgroups v2 enforce hard memory and CPU ceilings.',
                'An OCI container image is a JSON manifest pointing to a config blob (entrypoint, env vars, user, architecture) and an ordered stack of compressed tar archives called layers. Each filesystem-modifying Dockerfile instruction (FROM, RUN, COPY) produces an immutable layer identified by its SHA-256 digest. Because layers are content-addressed and read-only, ten containers started from the same base image share one copy of those lower layers on disk and in the Linux page cache.',
                'At runtime, OverlayFS merges the read-only image layers (lowerdir) with a single ephemeral writable directory (upperdir) into one unified root filesystem (merged). Reading a file traverses from upperdir down through lowerdir until found. Modifying an existing file from a lower layer triggers copy-on-write (copy-up) into upperdir, and deleting a lower-layer file writes a whiteout marker (a 0/0 character device) in upperdir—which is why deleting a large file in a later Dockerfile RUN layer does not shrink the image.',
            ],
            keyTakeaways: [
                'Namespaces control what a process can see (PIDs, network stack, mounts, users); cgroups v2 control how much it can consume (CPU, memory, PIDs, block I/O).',
                'containerd-shim stays alive per container so upgrading or restarting dockerd or containerd does not kill running workloads.',
                'OverlayFS copy-on-write makes container startup near-instant, but heavy random writes to the container layer hurt performance—use volumes for databases and state.',
                'Deleting files in a subsequent RUN instruction only creates OverlayFS whiteouts; clean up package caches in the same RUN layer or use multi-stage builds.',
            ],
            diagram: {
                title: 'OverlayFS Copy-on-Write Union Mount',
                caption:
                    'Image layers stay immutable in lowerdir; runtime writes, edits, and deletions are isolated inside the container upperdir.',
                ascii: `+------------------------------------------------------------------+
|  Merged View (/ inside container)  <- app reads & writes here    |
+------------------------------------------------------------------+
        ^                                      ^
        | writes go here (copy-on-write)       | reads fall through
+-------+------------------------+  +----------+-------------------+
|  upperdir (RW container layer) |  |  lowerdir (immutable layers) |
|  - /tmp/cache.tmp (new file)   |  |  Layer 3: COPY ./app /app    |
|  - /etc/app.conf  (copied up)  |  |  Layer 2: pip/npm install    |
|  - whiteout char 0/0 (deleted) |  |  Layer 1: base OS rootfs     |
+--------------------------------+  +------------------------------+`,
            },
        },
        {
            id: 'cache-friendly-dockerfiles-compose-v2',
            title: 'Writing Fast, Cache-Friendly Dockerfiles & Docker Compose v2',
            level: 'beginner',
            summary:
                'Order Dockerfile instructions for maximum layer reuse, keep build contexts lean with .dockerignore, and orchestrate local multi-service stacks cleanly with Compose v2.',
            paragraphs: [
                'Docker caches each build step by hashing the instruction string and the checksums of any files copied into the layer. Once any layer changes, every subsequent instruction in that stage is invalidated and re-executed. Structuring a Dockerfile from least-frequently changed to most-frequently changed—OS packages first, then dependency lockfiles (package-lock.json, go.sum, uv.lock), then dependency installation, and finally COPY . . for application source—turns 3-minute rebuilds into 2-second incremental builds.',
                'Equally critical is a strict .dockerignore file. Before building, the CLI streams the build context to BuildKit; omitting node_modules, .git, .env, local build artifacts, and test fixtures avoids transmitting hundreds of megabytes, prevents accidental credential leaks, and stops harmless edits to README.md or Git metadata from invalidating COPY layers.',
                'For local development and integration testing across multiple containers, Docker Compose v2 (invoked as the built-in docker compose plugin rather than the legacy Python docker-compose binary) creates a user-defined bridge network with embedded DNS. Every service resolves peers by service name (for example, postgres://app@db:5432/appdb). Pairing healthcheck definitions with depends_on: condition: service_healthy guarantees your API starts only after Postgres or Redis is actually accepting connections, not merely when its container PID starts.',
            ],
            keyTakeaways: [
                'Copy dependency manifests and install packages before copying application source code so routine code edits hit the layer cache.',
                'Always maintain a .dockerignore excluding .git, node_modules, .env*, dist/, and local volumes to keep context small and cache hits stable.',
                'User-defined bridge networks in Compose v2 provide automatic DNS discovery by service name; avoid deprecated links or hardcoded container IPs.',
                'Use healthcheck with depends_on: condition: service_healthy and docker compose up --wait to eliminate flaky startup race conditions.',
            ],
            example: {
                title: 'Production-Style Local Stack with Compose v2 Healthchecks',
                language: 'yaml',
                code: `services:
    db:
        image: postgres:16-alpine
        environment:
            POSTGRES_USER: app
            POSTGRES_PASSWORD_FILE: /run/secrets/db_password
            POSTGRES_DB: appdb
        volumes:
            - pgdata:/var/lib/postgresql/data
        secrets:
            - db_password
        healthcheck:
            test: ["CMD-SHELL", "pg_isready -U app -d appdb"]
            interval: 5s
            timeout: 3s
            retries: 5
            start_period: 10s

    api:
        build:
            context: .
            target: runtime
        ports:
            - "127.0.0.1:8080:8080"
        depends_on:
            db:
                condition: service_healthy
        environment:
            DATABASE_HOST: db
        restart: unless-stopped

volumes:
    pgdata:

secrets:
    db_password:
        file: ./secrets/db_password.txt`,
                walkthrough:
                    'Compose v2 creates an isolated bridge network where api resolves db automatically via internal DNS. The db service mounts a named volume (pgdata) for persistence and reads its password from a mounted secret file instead of plain env vars. The api container waits until pg_isready passes before starting, and binds host port 8080 strictly to 127.0.0.1.',
            },
        },
        {
            id: 'buildkit-internals-multistage-mounts',
            title: 'BuildKit Internals: Multi-Stage, Cache Mounts & Build Secrets',
            level: 'intermediate',
            summary:
                'Leverage BuildKit DAG parallelism, multi-stage builds, persistent cache mounts, ephemeral secret mounts, and multi-architecture Buildx pipelines.',
            paragraphs: [
                'BuildKit—Docker’s default build engine—compiles Dockerfiles into a Low-Level Build (LLB) Directed Acyclic Graph (DAG) rather than running lines sequentially. Independent stages (such as compiling a Go API and bundling a Vite frontend) execute concurrently, and unreachable stages are skipped entirely. Multi-stage builds let you use full SDK toolchains in a builder stage and COPY --from=builder only the compiled artifact into a minimal runtime stage, routinely shrinking images from 900 MB to under 25 MB.',
                'Classic Dockerfiles suffer from a painful dilemma: installing packages downloads megabytes from registries on every cache miss, yet keeping /root/.cache or /go/pkg/mod bloats the final image. BuildKit solves this with RUN --mount=type=cache,target=... which attaches a persistent host-managed cache directory only during that RUN step. Packages stay cached across rebuilds without ever being committed to any OCI image layer. Similarly, RUN --mount=type=secret,id=...,target=... mounts private tokens or .npmrc files into a tmpfs for a single command, ensuring credentials never leak into layer tarballs or docker history.',
                'For teams deploying across x86_64 servers and ARM64 nodes (AWS Graviton, Apple Silicon), docker buildx with the docker-container driver builds OCI Image Indexes containing manifests for multiple platforms in one command. Combining --platform=$BUILDPLATFORM in compilation stages with cross-compilation avoids slow QEMU emulation, while --cache-from and --cache-to (type=registry or type=gha) share BuildKit cache layers across ephemeral CI runners.',
            ],
            keyTakeaways: [
                'Include # syntax=docker/dockerfile:1 at the top of Dockerfiles to unlock the latest stable BuildKit features like cache, secret, and bind mounts.',
                'Use --mount=type=cache for apt, pip, npm, Cargo, and Go module caches so dependencies persist across builds without adding bytes to final layers.',
                'Use --mount=type=secret (or --mount=type=ssh) instead of ARG/ENV for private registry auth—secrets exist only in memory during the single RUN step.',
                'Export remote BuildKit caches (--cache-to type=registry,mode=max) in CI so fresh ephemeral runners reuse intermediate multi-stage layers.',
            ],
            diagram: {
                title: 'BuildKit Parallel Multi-Stage DAG',
                caption:
                    'BuildKit analyzes stage dependencies and executes independent builder stages concurrently before assembling the final runtime image.',
                ascii: `                  +-------------------------+
                  |  BuildKit LLB Frontend  |
                  +------------+------------+
                               | builds parallel DAG
             +-----------------+-----------------+
             v                                   v
   +-------------------+               +-------------------+
   |  Stage: frontend  |               |  Stage: backend   |
   |  npm ci (cache)   |               |  go build (cache) |
   +---------+---------+               +---------+---------+
             |                                   |
             +-----------------+-----------------+
                               v
                   +-----------------------+
                   |  Stage: runtime       |
                   |  FROM distroless      |
                   |  COPY binaries/assets |
                   +-----------------------+`,
            },
            example: {
                title: 'Multi-Stage Go Dockerfile with Cache Mounts & Build Secrets',
                language: 'dockerfile',
                code: `# syntax=docker/dockerfile:1
FROM --platform=$BUILDPLATFORM golang:1.23-bookworm AS builder
ARG TARGETOS
ARG TARGETARCH
WORKDIR /src

# Download dependencies with persistent Go module cache + private git token
COPY go.mod go.sum ./
RUN --mount=type=cache,target=/go/pkg/mod \
    --mount=type=secret,id=netrc,target=/root/.netrc \
    go mod download

COPY . .
RUN --mount=type=cache,target=/go/pkg/mod \
    --mount=type=cache,target=/root/.cache/go-build \
    CGO_ENABLED=0 GOOS=$TARGETOS GOARCH=$TARGETARCH \
    go build -trimpath -ldflags="-s -w" -o /out/api ./cmd/api

FROM gcr.io/distroless/static-debian12:nonroot AS runtime
COPY --from=builder /out/api /api
EXPOSE 8080
USER nonroot:nonroot
ENTRYPOINT ["/api"]`,
                walkthrough:
                    'Setting --platform=$BUILDPLATFORM runs the Go compiler natively on the CI host while GOOS/GOARCH cross-compiles cleanly for both amd64 and arm64 without QEMU slowdown. Private module credentials are injected via a secret mount (/root/.netrc) that disappears immediately after go mod download. The final stage copies only the static binary into a ~2 MB distroless image running as UID 65532.',
            },
        },
        {
            id: 'hardening-pid1-supply-chain',
            title: 'Container Hardening, PID 1 Signal Handling & Supply-Chain Security',
            level: 'intermediate',
            summary:
                'Eliminate root privileges, handle SIGTERM gracefully as PID 1, enforce read-only root filesystems, and verify image integrity with SBOMs, Trivy, and Cosign.',
            paragraphs: [
                'By default, a container process runs as UID 0 (root) with a subset of Linux capabilities and a writable root filesystem. If an attacker exploits an application vulnerability, root inside a misconfigured container dramatically eases privilege escalation or lateral movement. Defense-in-depth starts at build time by creating a dedicated non-root USER (or using distroless :nonroot) and continues at runtime by passing --cap-drop=ALL, --security-opt=no-new-privileges:true, and --read-only with explicit --tmpfs /tmp mounts for scratch space.',
                'Signal handling is one of the most common production outages during rolling deploys. Inside a container, the entrypoint runs as PID 1, which the Linux kernel treats specially: PID 1 ignores default actions for unhandled signals like SIGTERM and is responsible for reaping orphaned zombie child processes. Always use exec form (ENTRYPOINT ["/app/server"]) so your process receives SIGTERM directly instead of wrapping it in /bin/sh -c, and run with --init (tini) if your runtime does not reap child processes or handle signals cleanly.',
                'Modern container security extends across the entire software supply chain before an image ever reaches Kubernetes or production Docker hosts. Pin base images by immutable SHA-256 digest (not mutable tags like :latest), generate an SPDX or CycloneDX SBOM with Syft, gate CI pipelines on HIGH/CRITICAL fixable CVEs with Trivy, and cryptographically sign the built digest with Sigstore Cosign keyless OIDC so admission controllers can verify provenance before pulling.',
            ],
            keyTakeaways: [
                'Run as a non-root UID, drop all Linux capabilities (--cap-drop=ALL), enable no-new-privileges, and mount the root filesystem read-only.',
                'Always prefer JSON exec form (CMD ["./server"]) over shell form so PID 1 receives SIGTERM immediately for zero-downtime graceful shutdowns.',
                'Pin base images by digest (@sha256:...) and strip shells/package managers with Distroless or Chainguard images to shrink CVE exposure.',
                'Combine Syft (SBOM), Trivy (CVE/secret/IaC scan), and Cosign (cryptographic signing & verification) to enforce end-to-end supply-chain integrity.',
            ],
            example: {
                title: 'Supply-Chain Pipeline: SBOM, Vulnerability Gate & Keyless Signing',
                language: 'bash',
                code: `# 1. Build and capture immutable image digest
IMAGE="ghcr.io/acme/api@sha256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08"

# 2. Generate SPDX Software Bill of Materials (SBOM)
syft "$IMAGE" -o spdx-json=sbom.spdx.json

# 3. Fail CI if any fixable HIGH or CRITICAL vulnerabilities exist
trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 "$IMAGE"

# 4. Sign the immutable digest using Sigstore Cosign keyless OIDC (e.g., GitHub Actions)
cosign sign --yes "$IMAGE"
cosign attest --yes --predicate sbom.spdx.json --type spdxjson "$IMAGE"

# 5. Verify signature and OIDC workflow identity before deployment
cosign verify \
    --certificate-identity "https://github.com/acme/api/.github/workflows/release.yml@refs/tags/v1.4.2" \
    --certificate-issuer "https://token.actions.githubusercontent.com" \
    "$IMAGE"`,
                walkthrough:
                    'Every step operates on the immutable @sha256 digest rather than a mutable tag to prevent time-of-check/time-of-use tag swaps. Syft catalogs all OS and language packages into an SBOM, Trivy blocks vulnerable artifacts, and Cosign records both the image signature and SBOM attestation in the Rekor transparency log for verification at deploy time.',
            },
        },
    ],
    commandCheatsheet: [
        {
            id: 'docker-build-target',
            command: 'docker build --target runtime --progress=plain -t acme/api:1.4.2 .',
            category: 'Build & Buildx',
            level: 'beginner',
            description:
                'Builds a specific stage of a multi-stage Dockerfile using BuildKit with verbose step-by-step logs.',
            flags: [
                { flag: '--target runtime', meaning: 'Stops building once the named stage completes, skipping test or debug stages.' },
                { flag: '--progress=plain', meaning: 'Prints full stdout/stderr of each RUN command instead of collapsing TTY output.' },
                { flag: '-t acme/api:1.4.2', meaning: 'Tags the resulting OCI image with repository name and version.' },
                { flag: '--no-cache', meaning: 'Optional flag to force fresh execution of every layer when diagnosing stale cache issues.' },
            ],
            exampleOutput: `#6 [builder 3/5] COPY go.mod go.sum ./
#6 CACHED
#7 [builder 4/5] RUN --mount=type=cache,target=/go/pkg/mod go mod download
#7 CACHED
#11 [runtime 2/2] COPY --from=builder /out/api /api
#11 DONE 0.1s
#12 exporting to image
#12 naming to docker.io/acme/api:1.4.2 done`,
            whenToUse:
                'Use during local development or CI debugging when you want to verify cache hits and see raw compiler or package-manager output.',
        },
        {
            id: 'docker-buildx-multiarch',
            command:
                'docker buildx build --platform linux/amd64,linux/arm64 --secret id=netrc,src=.netrc --cache-from type=registry,ref=ghcr.io/acme/api:cache --push -t ghcr.io/acme/api:1.4.2 .',
            category: 'Build & Buildx',
            level: 'intermediate',
            description:
                'Builds a multi-architecture OCI image index with BuildKit secret mounts and remote registry caching, pushing directly to a registry.',
            flags: [
                { flag: '--platform linux/amd64,linux/arm64', meaning: 'Produces manifests for both x86_64 and ARM64 architectures.' },
                { flag: '--secret id=netrc,src=.netrc', meaning: 'Supplies a local file to RUN --mount=type=secret without baking it into layers.' },
                { flag: '--cache-from type=registry,ref=...', meaning: 'Pulls BuildKit cache metadata from a remote OCI registry for fast CI runs.' },
                { flag: '--push', meaning: 'Pushes the multi-arch image index straight to the registry (required since local docker load only supports one platform).' },
            ],
            exampleOutput: `[+] Building 19.4s (24/24) FINISHED
 => [linux/amd64 builder 5/5] RUN go build ...       4.2s
 => [linux/arm64 builder 5/5] RUN go build ...       4.5s
 => exporting to image                               6.1s
 => => pushing manifest for ghcr.io/acme/api:1.4.2@sha256:9f86d081...`,
            whenToUse:
                'Use in CI/CD release pipelines that ship to mixed amd64/Graviton fleets or pull private dependencies safely.',
        },
        {
            id: 'docker-run-hardened',
            command:
                'docker run --rm -d --name api -p 127.0.0.1:8080:8080 --memory 512m --cpus 1 --cap-drop ALL --security-opt no-new-privileges:true --read-only --tmpfs /tmp acme/api:1.4.2',
            category: 'Runtime & Inspect',
            level: 'beginner',
            description:
                'Starts a hardened, resource-bounded container with a read-only root filesystem and localhost-only port publishing.',
            flags: [
                { flag: '-p 127.0.0.1:8080:8080', meaning: 'Binds only on loopback so the container port is not exposed to external LAN/WAN interfaces.' },
                { flag: '--memory 512m --cpus 1', meaning: 'Applies cgroups v2 memory and CPU quotas to prevent noisy-neighbor exhaustion.' },
                { flag: '--cap-drop ALL', meaning: 'Strips all Linux kernel capabilities from the container process.' },
                { flag: '--read-only --tmpfs /tmp', meaning: 'Makes the rootfs immutable while granting an in-memory writable /tmp.' },
            ],
            exampleOutput: `e8b41c2f7a093c44b2e19c5308a9f41d2e5f1a87442d1a0491cc9a0c8d20b3f7`,
            whenToUse:
                'Use whenever running standalone containers or verifying that an application behaves cleanly under production security constraints.',
        },
        {
            id: 'docker-stats-snapshot',
            command:
                'docker stats --no-stream --format "table {{.Name}}\\t{{.CPUPerc}}\\t{{.MemUsage}}\\t{{.MemPerc}}\\t{{.PIDs}}"',
            category: 'Runtime & Inspect',
            level: 'beginner',
            description:
                'Prints a clean, one-shot table of real-time cgroup CPU, memory, and process counts for all running containers.',
            flags: [
                { flag: '--no-stream', meaning: 'Outputs a single snapshot and exits instead of refreshing continuously.' },
                { flag: '--format "table ..."', meaning: 'Uses Go templates to print only the columns relevant to resource triage.' },
            ],
            exampleOutput: `NAME      CPU %     MEM USAGE / LIMIT   MEM %     PIDS
api       1.42%     68.4MiB / 512MiB    13.36%    14
db        3.18%     214.2MiB / 1GiB     20.92%    9`,
            whenToUse:
                'Use for rapid resource checks on a Docker host to spot memory leaks, CPU throttling, or runaway thread/process counts.',
        },
        {
            id: 'docker-inspect-state',
            command:
                "docker inspect --format '{{.State.Status}} oom={{.State.OOMKilled}} exit={{.State.ExitCode}} restart={{.RestartCount}}' api",
            category: 'Runtime & Inspect',
            level: 'intermediate',
            description:
                'Queries low-level container state metadata using Go templates to diagnose crashes and OOM kills immediately.',
            flags: [
                { flag: '--format', meaning: 'Extracts exact JSON fields from the container config and runtime state without piping to jq.' },
                { flag: '.State.OOMKilled', meaning: 'Returns true if the Linux kernel OOM killer terminated the container for exceeding its cgroup memory limit.' },
                { flag: '.State.ExitCode', meaning: 'Shows the process exit status (e.g., 137 = SIGKILL/OOM, 143 = SIGTERM, 1 = app error).' },
            ],
            exampleOutput: `exited oom=true exit=137 restart=3`,
            whenToUse:
                'Use first when a container is crash-looping or vanished unexpectedly—distinguishes OOM kills (137) from graceful shutdowns (143) or bad entrypoints (127).',
        },
        {
            id: 'docker-compose-up-wait',
            command: 'docker compose up -d --build --wait --remove-orphans',
            category: 'Compose v2',
            level: 'beginner',
            description:
                'Rebuilds modified images, starts the Compose v2 stack in the background, removes stale containers, and blocks until all healthchecks pass.',
            flags: [
                { flag: '-d', meaning: 'Runs containers in detached mode so your terminal is returned after startup.' },
                { flag: '--build', meaning: 'Rebuilds images for services with a build section before recreating containers.' },
                { flag: '--wait', meaning: 'Blocks until every service reaches running/healthy state, exiting non-zero if a healthcheck fails.' },
                { flag: '--remove-orphans', meaning: 'Deletes containers for services removed from compose.yaml.' },
            ],
            exampleOutput: `[+] Running 3/3
 ✔ Network myapp_default  Created                         0.1s
 ✔ Container myapp-db-1   Healthy                         6.4s
 ✔ Container myapp-api-1  Healthy                         8.2s`,
            whenToUse:
                'Use for deterministic local environment startup and CI integration test jobs where tests must run only after dependencies are healthy.',
        },
        {
            id: 'docker-compose-exec',
            command: 'docker compose exec -T --user postgres db pg_isready -U app -d appdb',
            category: 'Compose v2',
            level: 'intermediate',
            description:
                'Executes a diagnostic or maintenance command inside a running Compose service container without needing its generated container name.',
            flags: [
                { flag: '-T', meaning: 'Disables pseudo-TTY allocation so the command works reliably in CI scripts and pipes.' },
                { flag: '--user postgres', meaning: 'Runs the command as a specific UID/username rather than the container default.' },
                { flag: 'db', meaning: 'Targets the logical service name defined in compose.yaml.' },
            ],
            exampleOutput: `/var/run/postgresql:5432 - accepting connections`,
            whenToUse:
                'Use to run database migrations, check readiness probes, or inspect internal DNS and network connectivity inside a Compose stack.',
        },
        {
            id: 'trivy-image-scan',
            command:
                'trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 ghcr.io/acme/api:1.4.2',
            category: 'Security & Cleanup',
            level: 'intermediate',
            description:
                'Scans an OCI image for OS package and language dependency vulnerabilities as well as leaked secrets, failing non-zero on actionable findings.',
            flags: [
                { flag: '--severity HIGH,CRITICAL', meaning: 'Filters output to severe vulnerabilities to reduce alert fatigue.' },
                { flag: '--ignore-unfixed', meaning: 'Skips CVEs that have no upstream patch yet so CI gates stay actionable.' },
                { flag: '--exit-code 1', meaning: 'Returns exit status 1 when matching vulnerabilities are detected, blocking unsafe merges/releases.' },
            ],
            exampleOutput: `ghcr.io/acme/api:1.4.2 (debian 12.9)
Total: 0 (HIGH: 0, CRITICAL: 0)

api (gobinary)
Total: 0 (HIGH: 0, CRITICAL: 0)`,
            whenToUse:
                'Use in CI pipelines right after building an image and on a nightly schedule to catch newly disclosed CVEs in deployed images.',
        },
        {
            id: 'docker-system-prune-safe',
            command: 'docker system df && docker builder prune --filter "until=168h" -f',
            category: 'Security & Cleanup',
            level: 'intermediate',
            description:
                'Audits Docker disk consumption across images, containers, volumes, and BuildKit cache, then safely evicts build cache older than 7 days.',
            flags: [
                { flag: 'docker system df', meaning: 'Reports total size and reclaimable space by category before deleting anything.' },
                { flag: 'builder prune', meaning: 'Reclaims BuildKit cache without touching running containers or active named volumes.' },
                { flag: '--filter "until=168h"', meaning: 'Retains the past 7 days of warm build layers while purging stale cache.' },
            ],
            exampleOutput: `TYPE            TOTAL     ACTIVE    SIZE      RECLAIMABLE
Images          14        4         3.82GB    2.41GB (63%)
Containers      4         4         12.4MB    0B (0%)
Local Volumes   3         2         1.18GB    420MB (35%)
Build Cache     68        0         6.94GB    6.94GB
Total reclaimed space: 5.12GB`,
            whenToUse:
                'Use on CI runners and developer workstations when disk usage spikes—never blindly run docker system prune --volumes on a host with stateful databases.',
        },
    ],
    comparisons: [
        {
            title: 'Bind Mount vs Named Volume',
            columns: ['Dimension', 'Bind Mount (-v ./src:/app)', 'Named Volume (-v pgdata:/var/lib/data)'],
            rows: [
                [
                    'Storage Location',
                    'Exact host directory path controlled by the user.',
                    'Managed by Docker under /var/lib/docker/volumes/ (or storage driver).',
                ],
                [
                    'Portability & Lifecycle',
                    'Coupled to host directory layout and OS path conventions; persists outside Docker.',
                    'Portable across hosts and Compose files; created/inspected/pruned via docker volume.',
                ],
                [
                    'Permissions & macOS/Win Speed',
                    'Host UID/GID mismatches are common; slower across macOS/Windows VM boundary.',
                    'Docker initializes ownership from image directory on first mount; native Linux VM speed.',
                ],
                [
                    'Best Use Case',
                    'Local live-reload source code, read-only config files (:ro).',
                    'Stateful databases (Postgres, Redis), shared caches, persistent app uploads.',
                ],
            ],
        },
        {
            title: 'Base Images: Debian-Slim vs Alpine vs Distroless',
            columns: ['Base Image Family', 'Footprint, libc & Tooling', 'Production Trade-offs & Best Fit'],
            rows: [
                [
                    'Debian-Slim (debian:bookworm-slim)',
                    '~75 MB; glibc; includes apt, bash, and coreutils.',
                    'Highest compatibility with Python/Node native wheels and C extensions; larger CVE surface than distroless.',
                ],
                [
                    'Alpine Linux (alpine:3.21)',
                    '~7–8 MB; musl libc; includes apk and BusyBox sh.',
                    'Very tiny and popular, but musl DNS quirks and missing prebuilt Python wheels can cause subtle bugs or slow compiles.',
                ],
                [
                    'Distroless (gcr.io/distroless/*)',
                    '~2–20 MB; glibc (or static); no shell, no package manager.',
                    'Minimal attack surface and tiny CVE count; ideal for Go, Rust, Java, and Node production services (debug via ephemeral containers).',
                ],
                [
                    'FROM scratch',
                    '0 MB base; zero libraries, no CA certs or tzdata unless copied.',
                    'Ultimate minimalism for statically linked Go/Rust binaries, but you must manually copy /etc/ssl/certs and non-root /etc/passwd.',
                ],
            ],
        },
    ],
    commonPitfalls: [
        {
            mistake: 'Running COPY . . before installing dependencies in a Dockerfile.',
            whyItHappens:
                'Developers copy the entire repo first for convenience, so editing a single line of application code invalidates the COPY layer and forces npm ci, pip install, or go mod download to run from scratch on every build.',
            betterPractice:
                'Copy only lockfiles (package.json/package-lock.json, go.mod/go.sum, pyproject.toml/uv.lock) first, install dependencies with a BuildKit --mount=type=cache, and run COPY . . only afterward.',
        },
        {
            mistake: 'Passing API keys or private registry tokens via ARG or ENV.',
            whyItHappens:
                'Build arguments feel temporary because they are not runtime ENV vars, yet ARG values are recorded verbatim in the image config history (docker history --no-trunc) and any files written during RUN remain in lower OverlayFS layers even if deleted later.',
            betterPractice:
                'Inject build-time credentials exclusively through BuildKit RUN --mount=type=secret (or --mount=type=ssh) and supply runtime secrets via mounted files (/run/secrets) or a secret manager.',
        },
        {
            mistake: 'Using shell form for CMD or ENTRYPOINT (e.g., CMD node server.js).',
            whyItHappens:
                'Shell form wraps your command in /bin/sh -c "node server.js", making /bin/sh PID 1. When docker stop or Kubernetes sends SIGTERM, /bin/sh does not forward it to the child process, causing connections to drop after the 10-second SIGKILL timeout.',
            betterPractice:
                'Use JSON exec form (CMD ["node", "server.js"]) so the application becomes PID 1 and handles SIGTERM directly, or add --init (tini) when a lightweight init reaper is needed.',
        },
        {
            mistake: 'Shipping containers as root with default capabilities and a writable rootfs.',
            whyItHappens:
                'Docker defaults to UID 0 and grants 14 Linux capabilities unless overridden, so teams forget to drop privileges once an app works locally.',
            betterPractice:
                'Switch to a dedicated non-root USER in the Dockerfile (or use distroless :nonroot), and enforce --cap-drop=ALL, --security-opt=no-new-privileges:true, and --read-only with explicit tmpfs mounts in Compose and Kubernetes.',
        },
    ],
};
