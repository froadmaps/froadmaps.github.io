import type { RoadmapTopic } from '../../../types/roadmap';

export const containersDockerTopic: RoadmapTopic = {
    id: 'containers-docker',
    order: 5,
    phase: 'Phase 2 · Containers, Data & Delivery',
    title: 'Containers, OCI & Docker',
    shortTitle: 'Containers & OCI',
    tagline:
        'Package, run, and harden reproducible OCI images from foundational Dockerfiles and Compose v2 stacks to BuildKit, multi-arch distribution, and kernel runtime internals.',
    estimatedWeeks: '2–3 weeks',
    overview:
        'Containers standardize how software is built, shipped, and isolated across local workstations, CI pipelines, and Kubernetes clusters. Rather than treating Docker as a black-box virtual machine, practitioners progress from container lifecycle basics, cache-friendly Dockerfiles, and Compose v2 workflows to BuildKit caching and secret mounts, Distroless hardening, supply-chain signing, and low-level OCI internals including containerd, runc, OverlayFS, rootless Podman, and multi-arch Buildx distribution.',
    foundationalOutcome:
        'Run and inspect containers cleanly, write cache-friendly Dockerfiles with strict .dockerignore files and exec-form PID 1 entrypoints, wire containers across user-defined bridge networks with persistent named volumes, and debug common startup, port-binding, and layer-cache issues.',
    intermediateOutcome:
        'Orchestrate multi-service stacks with Docker Compose v2 (healthchecks, internal networks, profiles, Compose Watch), build minimal multi-stage Distroless or Chainguard images with BuildKit cache and secret mounts, enforce runtime hardening (non-root, read-only rootfs, dropped capabilities), and gate CI pipelines with Syft SBOMs, Trivy scans, and Cosign signatures.',
    advancedOutcome:
        'Trace container execution across containerd, containerd-shim, runc, Linux namespaces, cgroups v2, and OverlayFS; publish cross-compiled multi-arch OCI Image Indexes with SLSA provenance; operate rootless Podman and custom seccomp profiles; and diagnose kernel-level OOM, inode, DNS, and architecture failures.',
    prerequisites: [
        'Linux processes, signals (SIGTERM/SIGKILL), UID/GID permissions, and filesystem hierarchy',
        'TCP/UDP networking, ports, DNS resolution, and loopback vs bridge interfaces',
        'Git workflows and basic shell scripting',
    ],
    coreTools: [
        'Docker Engine & CLI',
        'BuildKit & Buildx',
        'Docker Compose v2',
        'containerd & runc',
        'Podman (Rootless)',
        'Distroless / Chainguard',
        'Trivy & Hadolint',
        'Syft & Cosign',
        'Dive & Crane',
    ],
    skills: [
        {
            id: 'container-lifecycle-images',
            title: 'Container Lifecycle, Images & Registry Basics',
            level: 'beginner',
            estimatedHours: 4,
            summary:
                'Manage the full lifecycle of containers and OCI images, distinguish mutable tags from immutable SHA256 digests, and inspect logs, processes, and exit codes.',
            keyPoints: [
                'Differentiate immutable OCI images (templates stored in registries) from mutable container instances (ephemeral processes with a thin writable layer).',
                'Control container lifecycles cleanly with docker run (--rm, -d, --name, -e, --env-file), stop, logs -f, exec, stats, and docker system df.',
                'Understand image reference anatomy (registry/namespace/repository:tag@sha256:digest) and why floating :latest tags break reproducibility.',
                'Interpret container exit codes (0 clean exit, 1 app error, 126/127 entrypoint failure, 137 SIGKILL/OOM, 143 SIGTERM) and reclaim disk space safely.',
            ],
            commandsOrTools: [
                'docker run / stop / rm',
                'docker ps -a',
                'docker logs -f',
                'docker exec -it',
                'docker image ls',
                'docker system df',
            ],
        },
        {
            id: 'clean-dockerfiles-dockerignore',
            title: 'Clean Dockerfiles, Layer Caching & .dockerignore',
            level: 'beginner',
            estimatedHours: 6,
            summary:
                'Author deterministic, fast-building Dockerfiles that maximize layer cache hits, keep the build context lean, and handle OS signals properly as PID 1.',
            keyPoints: [
                'Order instructions from least-frequently changed to most-frequently changed: base image, system packages, dependency manifests (go.mod/package-lock.json/uv.lock), install step, then application source.',
                'Maintain a strict .dockerignore excluding .git, node_modules, build artifacts, test fixtures, and .env files to shrink context transfers and prevent leaking secrets.',
                'Always use JSON exec form for ENTRYPOINT and CMD (["/app/server"]) instead of shell form so the application runs directly as PID 1 and receives SIGTERM cleanly.',
                'Lint Dockerfiles automatically with Hadolint and pin base image versions (and digests in production) for deterministic rebuilds.',
            ],
            commandsOrTools: [
                'docker build --progress=plain',
                '.dockerignore',
                'hadolint',
                'docker history --no-trunc',
                'dive',
            ],
        },
        {
            id: 'docker-networking-volumes',
            title: 'Docker Networking, Service DNS & Persistent Storage',
            level: 'beginner',
            estimatedHours: 5,
            summary:
                'Connect containers securely using user-defined bridge networks and persist stateful data cleanly with named volumes, bind mounts, and tmpfs.',
            keyPoints: [
                'Prefer user-defined bridge networks over the legacy default bridge so containers get automatic embedded DNS resolution by container/service name and traffic isolation.',
                'Distinguish publishing ports to all interfaces (-p 8080:8080) from loopback-only binding (-p 127.0.0.1:8080:8080) and internal-only networks without host exposure.',
                'Choose named volumes for stateful databases (managed by Docker), bind mounts for local source code or read-only configs (:ro), and tmpfs for ephemeral in-memory scratch data.',
                'Handle non-root UID/GID ownership cleanly when mounting host directories or initializing named volumes.',
            ],
            commandsOrTools: [
                'docker network create',
                'docker network inspect',
                'docker volume create',
                'docker run --mount',
            ],
        },
        {
            id: 'docker-compose-v2',
            title: 'Docker Compose v2 Multi-Service Stacks',
            level: 'intermediate',
            estimatedHours: 6,
            summary:
                'Define reproducible multi-container environments with the modern Compose Specification (compose.yaml), healthchecks, dependency conditions, secrets, profiles, and Compose Watch.',
            keyPoints: [
                'Use the canonical compose.yaml filename and omit the obsolete top-level version key per the Compose Specification.',
                'Prevent startup race conditions by defining explicit healthchecks on databases and brokers paired with depends_on: condition: service_healthy and docker compose up --wait.',
                'Isolate backend databases on internal: true networks, inject sensitive credentials via file-based secrets (/run/secrets), and gate optional tooling (Adminer, Mailpit) behind profiles.',
                'Use develop.watch (sync, sync+restart, rebuild) for fast local inner-loop feedback without fragile host bind mounts.',
            ],
            commandsOrTools: [
                'docker compose up -d --wait',
                'docker compose watch',
                'docker compose --profile tools up',
                'docker compose exec -T',
                'docker compose config',
            ],
        },
        {
            id: 'buildkit-multistage-mounts',
            title: 'BuildKit Multi-Stage Builds, Cache & Secret Mounts',
            level: 'intermediate',
            estimatedHours: 8,
            summary:
                'Leverage BuildKit directives (# syntax=docker/dockerfile:1), multi-stage Distroless targets, persistent cache mounts, and ephemeral secret mounts to slash build times and eliminate credential leaks.',
            keyPoints: [
                'Separate compiler/SDK stages from minimal Distroless or Chainguard runtime stages using AS builder and COPY --from=builder so no toolchains, shells, or dev dependencies ship to production.',
                'Use RUN --mount=type=cache (for /go/pkg/mod, /root/.npm, /root/.cache/pip, or /var/cache/apt with sharing=locked) to reuse package caches across builds without baking bytes into image layers.',
                'Use RUN --mount=type=secret and --mount=type=ssh for private registries and private Git modules instead of ARG or ENV, which permanently leak credentials into image metadata and layers.',
                'Accelerate CI pipelines with remote BuildKit cache backends (--cache-from / --cache-to type=gha or type=registry,mode=max).',
            ],
            commandsOrTools: [
                '# syntax=docker/dockerfile:1',
                'docker buildx build --secret',
                '--mount=type=cache',
                '--mount=type=bind',
                '--cache-to / --cache-from',
            ],
        },
        {
            id: 'container-security-supply-chain',
            title: 'Container Hardening & Supply-Chain Security',
            level: 'intermediate',
            estimatedHours: 8,
            summary:
                'Minimize attack surface with non-root runtime constraints, dropped Linux capabilities, read-only root filesystems, SBOM generation, vulnerability gating, and keyless cryptographic signing.',
            keyPoints: [
                'Ship production workloads on Google Distroless (gcr.io/distroless/*) or Chainguard (cgr.dev/chainguard/*) bases pinned by SHA256 digest to eliminate shells, package managers, and OS-level CVEs.',
                'Enforce defense-in-depth at runtime: non-root USER, --read-only root filesystem with scoped noexec tmpfs mounts, --cap-drop=ALL, --security-opt=no-new-privileges:true, and memory/CPU/PID limits.',
                'Generate CycloneDX or SPDX SBOMs with Syft (or BuildKit --sbom=true) and gate CI pipelines using Trivy against fixable HIGH/CRITICAL CVEs, misconfigurations, and leaked secrets.',
                'Sign immutable image digests and SBOM attestations with Sigstore Cosign (OIDC keyless signing) so admission controllers verify provenance before deployment.',
            ],
            commandsOrTools: [
                'trivy image',
                'syft',
                'cosign sign / verify',
                'gcr.io/distroless',
                'cgr.dev/chainguard',
            ],
        },
        {
            id: 'docker-architecture-layers',
            title: 'OCI Runtime Internals: containerd, runc, cgroups v2 & OverlayFS',
            level: 'advanced',
            estimatedHours: 8,
            summary:
                'Trace how high-level container engines delegate to containerd, containerd-shim, and runc to configure Linux namespaces, cgroups v2 controllers, and OverlayFS copy-on-write filesystems.',
            keyPoints: [
                'Map the full execution stack: CLI -> dockerd -> containerd (images, snapshots, lifecycle) -> containerd-shim (decouples daemon restarts, holds stdio, reaps zombies) -> runc (invokes clone(), unshare(), pivot_root(), then exits).',
                'Inspect live container isolation directly on the host via lsns, /proc/<pid>/ns, and /sys/fs/cgroup to verify namespace boundaries and cgroups v2 CPU/memory/PID throttling.',
                'Explain OverlayFS union mounts (lowerdir read-only image layers + upperdir writable container layer + workdir), copy-up latency on large file edits, and why whiteout devices (0/0) mean later RUN rm commands never shrink prior layers.',
                'Read raw OCI Image Manifests, config JSON, and runtime config.json bundles using ctr, runc, and crane.',
            ],
            commandsOrTools: [
                'ctr / crictl',
                'runc spec / list',
                'lsns / nsenter',
                '/sys/fs/cgroup',
                'mount | grep overlay',
                'docker info',
            ],
        },
        {
            id: 'multi-arch-buildx-oci',
            title: 'Multi-Arch Builds (Buildx) & OCI Artifact Distribution',
            level: 'advanced',
            estimatedHours: 6,
            summary:
                'Compile and distribute unified multi-architecture OCI Image Indexes with SLSA provenance attestations across linux/amd64 and linux/arm64 fleets without QEMU bottlenecks.',
            keyPoints: [
                'Configure a docker-container Buildx builder instance to support multi-platform outputs, BuildKit attestations (--sbom=true, --provenance=mode=max), and registry cache exports.',
                'Prefer native cross-compilation via BUILDPLATFORM and TARGETOS/TARGETARCH build args over slow QEMU user-mode emulation whenever toolchains support it (Go, Rust, Zig).',
                'Inspect OCI Image Indexes (manifest lists) and copy or verify images between registries without pulling layers locally using crane and skopeo.',
                'Enforce immutable tagging strategies (Git SHA + SemVer), automated registry garbage-collection policies, and digest pinning across deployment manifests.',
            ],
            commandsOrTools: [
                'docker buildx create --driver docker-container',
                'docker buildx build --platform linux/amd64,linux/arm64',
                'docker buildx imagetools inspect',
                'crane / skopeo',
            ],
        },
        {
            id: 'rootless-podman-runtime-hardening',
            title: 'Rootless Containers, Podman, Seccomp & Sandboxed Runtimes',
            level: 'advanced',
            estimatedHours: 7,
            summary:
                'Eliminate root-daemon risk with rootless Docker or daemonless Podman, author custom seccomp syscall filters, manage rootless systemd Quadlets, and evaluate gVisor/Kata microVM runtimes.',
            keyPoints: [
                'Explain how user namespaces (subuid/subgid mappings) allow rootless Docker and daemonless Podman to map container UID 0 to an unprivileged host UID without a privileged root daemon.',
                'Run OCI-compatible containers with Podman (--userns=keep-id, pods, systemd Quadlets) while keeping full Dockerfile and Compose workflow compatibility.',
                'Restrict kernel attack surface by auditing required Linux capabilities and applying custom seccomp-bpf JSON profiles or AppArmor/SELinux confinement (:Z/:z labels).',
                'Recognize when shared-kernel isolation is insufficient for untrusted multi-tenant workloads and evaluate user-space kernels (gVisor runsc) or lightweight microVMs (Kata Containers).',
            ],
            commandsOrTools: [
                'podman run --userns=keep-id',
                'podman generate / Quadlets',
                '--security-opt seccomp=...',
                'capsh --print',
                'runsc (gVisor) / kata-runtime',
            ],
        },
    ],
    examples: [
        {
            id: 'dockerfile-cache-friendly-starter',
            title: 'Cache-Friendly Python API Dockerfile & .dockerignore',
            level: 'beginner',
            language: 'dockerfile',
            filename: 'Dockerfile',
            description:
                'Demonstrates foundational Dockerfile best practices: pinned slim base image, copying dependency manifests before source code for layer cache reuse, non-root user creation, strict .dockerignore hygiene, and JSON exec-form CMD for clean SIGTERM handling.',
            code: `# Recommended .dockerignore alongside this Dockerfile:
#   .git
#   .venv
#   __pycache__
#   *.pyc
#   .env*
#   tests/
#   README.md

FROM python:3.12-slim-bookworm

ENV PYTHONDONTWRITEBYTECODE=1 \\
    PYTHONUNBUFFERED=1

WORKDIR /app

# 1. Create a dedicated non-root system user before copying app files
RUN groupadd --system --gid 10001 app && \\
    useradd --system --uid 10001 --gid app --home-dir /app --shell /sbin/nologin app

# 2. Copy only dependency manifests first so code edits reuse this cached layer
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# 3. Copy application source with explicit non-root ownership
COPY --chown=app:app app/ ./app/

USER app:app
EXPOSE 8000

# 4. Exec form ensures uvicorn runs as PID 1 and handles SIGTERM gracefully
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]`,
        },
        {
            id: 'hardened-docker-run-flags',
            title: 'Isolated Bridge Network, Named Volume & Hardened Runtime Flags',
            level: 'beginner',
            language: 'bash',
            filename: 'run-hardened.sh',
            description:
                'Creates a user-defined bridge network and named volume, starts a containerized service with loopback-only port publishing, non-root UID/GID, read-only rootfs, dropped capabilities, bounded cgroup limits, and log rotation, then verifies runtime settings.',
            code: `#!/usr/bin/env bash
set -euo pipefail

# 1. Create an isolated user-defined bridge network (automatic DNS by container name)
docker network inspect app-net >/dev/null 2>&1 || docker network create app-net

# 2. Create a Docker-managed named volume for persistent data
docker volume inspect app-state >/dev/null 2>&1 || docker volume create app-state

# 3. Start container with least-privilege runtime flags and log rotation
docker run -d \\
    --name orders-api \\
    --network app-net \\
    --restart unless-stopped \\
    --publish 127.0.0.1:8080:8080 \\
    --mount type=volume,source=app-state,target=/var/lib/orders \\
    --user 65532:65532 \\
    --read-only \\
    --tmpfs /tmp:rw,noexec,nosuid,size=64m \\
    --cap-drop=ALL \\
    --security-opt=no-new-privileges:true \\
    --memory=256m \\
    --memory-swap=256m \\
    --cpus=0.5 \\
    --pids-limit=100 \\
    --log-driver=json-file \\
    --log-opt max-size=10m \\
    --log-opt max-file=3 \\
    ghcr.io/acme/orders-api:v1.4.2

# 4. Verify effective runtime constraints and non-root execution
docker inspect \\
    --format='User={{.Config.User}} ReadOnly={{.HostConfig.ReadonlyRootfs}} CapDrop={{.HostConfig.CapDrop}}' \\
    orders-api`,
        },
        {
            id: 'compose-v2-production-stack',
            title: 'Modern Docker Compose v2 Stack with Healthchecks, Watch & Profiles',
            level: 'intermediate',
            language: 'yaml',
            filename: 'compose.yaml',
            description:
                'Follows the Compose Specification (no legacy version key), prevents database startup races with condition: service_healthy, isolates backend traffic on an internal network, mounts file-based secrets, enforces runtime hardening, supports Compose Watch, and gates Adminer behind a tools profile.',
            fileTree: {
                title: 'Multi-Service Compose v2 Repository Layout',
                root: 'orders-stack/',
                caption: 'Clean separation of Compose definitions, secret files (gitignored), database init scripts, and service source code.',
                nodes: [
                    { name: 'compose.yaml', kind: 'file', highlight: true, comment: 'Canonical Compose Specification stack (no version key)' },
                    { name: '.env.example', kind: 'file', comment: 'Committed non-secret defaults template' },
                    { name: '.dockerignore', kind: 'file', highlight: true, comment: 'Excludes .git, secrets/, and local artifacts from builds' },
                    {
                        name: 'secrets/',
                        kind: 'folder',
                        comment: 'Gitignored local secret files mounted at /run/secrets/',
                        children: [
                            { name: 'postgres_password.txt', kind: 'file', comment: 'Read via POSTGRES_PASSWORD_FILE' },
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
                                    { name: 'Dockerfile', kind: 'file', highlight: true, comment: 'Multi-stage API container build' },
                                    { name: 'cmd/', kind: 'folder', comment: 'Watched by develop.watch for rebuilds' },
                                    { name: 'internal/', kind: 'folder', comment: 'Application domain packages' },
                                    { name: 'go.mod', kind: 'file' },
                                ],
                            },
                        ],
                    },
                    {
                        name: 'db/',
                        kind: 'folder',
                        children: [
                            { name: 'init.sql', kind: 'file', comment: 'Optional read-only bootstrap schema' },
                        ],
                    },
                ],
            },
            code: `services:
    api:
        build:
            context: ./services/api
            dockerfile: Dockerfile
        restart: unless-stopped
        ports:
            - "127.0.0.1:8080:8080"
        environment:
            APP_ENV: development
            POSTGRES_HOST: postgres
            POSTGRES_DB: orders
            POSTGRES_USER: app
            POSTGRES_PASSWORD_FILE: /run/secrets/postgres_password
            REDIS_ADDR: redis:6379
        secrets:
            - postgres_password
        depends_on:
            postgres:
                condition: service_healthy
            redis:
                condition: service_healthy
        networks:
            - edge
            - backend
        read_only: true
        tmpfs:
            - /tmp:rw,noexec,nosuid,size=64m
        security_opt:
            - no-new-privileges:true
        cap_drop:
            - ALL
        deploy:
            resources:
                limits:
                    cpus: "1.0"
                    memory: 256M
        develop:
            watch:
                - action: rebuild
                  path: ./services/api/cmd
                - action: rebuild
                  path: ./services/api/internal
                - action: rebuild
                  path: ./services/api/go.mod

    postgres:
        image: postgres:16-alpine
        restart: unless-stopped
        environment:
            POSTGRES_DB: orders
            POSTGRES_USER: app
            POSTGRES_PASSWORD_FILE: /run/secrets/postgres_password
        secrets:
            - postgres_password
        volumes:
            - pg_data:/var/lib/postgresql/data
        networks:
            - backend
        healthcheck:
            test: ["CMD-SHELL", "pg_isready -U app -d orders"]
            interval: 5s
            timeout: 3s
            retries: 10
            start_period: 10s
        deploy:
            resources:
                limits:
                    cpus: "1.0"
                    memory: 512M

    redis:
        image: redis:7-alpine
        restart: unless-stopped
        command: ["redis-server", "--save", "60", "1", "--loglevel", "warning"]
        volumes:
            - redis_data:/data
        networks:
            - backend
        healthcheck:
            test: ["CMD", "redis-cli", "ping"]
            interval: 5s
            timeout: 3s
            retries: 5

    adminer:
        image: adminer:4
        profiles: ["tools"]
        ports:
            - "127.0.0.1:8081:8080"
        networks:
            - edge
            - backend
        depends_on:
            postgres:
                condition: service_healthy

networks:
    edge:
        driver: bridge
    backend:
        driver: bridge
        internal: true

volumes:
    pg_data:
    redis_data:

secrets:
    postgres_password:
        file: ./secrets/postgres_password.txt`,
        },
        {
            id: 'multistage-buildkit-distroless-dockerfile',
            title: 'Hardened Multi-Stage Distroless Dockerfile with BuildKit Mounts',
            level: 'intermediate',
            language: 'dockerfile',
            filename: 'Dockerfile',
            description:
                'Uses BuildKit syntax v1, native cross-compilation via BUILDPLATFORM/TARGETARCH, persistent Go module and build cache mounts, ephemeral secret mounts for private module access, and a non-root Google Distroless static runtime (~12 MB final image).',
            fileTree: {
                title: 'Hardened Multi-Stage Build Layout',
                root: 'orders-api/',
                caption: 'Minimal build context paired with BuildKit multi-stage compilation and CI supply-chain release scripts.',
                nodes: [
                    { name: 'Dockerfile', kind: 'file', highlight: true, comment: 'BuildKit # syntax=docker/dockerfile:1 multi-stage build' },
                    { name: '.dockerignore', kind: 'file', highlight: true, comment: 'Strips .git, tests, docs, and local binaries' },
                    { name: 'go.mod', kind: 'file', comment: 'Copied early for dependency layer caching' },
                    { name: 'go.sum', kind: 'file', comment: 'Cryptographic dependency checksums' },
                    {
                        name: 'cmd/',
                        kind: 'folder',
                        children: [
                            {
                                name: 'orders-api/',
                                kind: 'folder',
                                children: [
                                    { name: 'main.go', kind: 'file', comment: 'Graceful SIGTERM HTTP server entrypoint' },
                                ],
                            },
                        ],
                    },
                    {
                        name: 'internal/',
                        kind: 'folder',
                        children: [
                            { name: 'handlers/', kind: 'folder', comment: 'HTTP endpoints & /healthz probe' },
                            { name: 'store/', kind: 'folder', comment: 'PostgreSQL repository layer' },
                        ],
                    },
                    {
                        name: 'scripts/',
                        kind: 'folder',
                        children: [
                            { name: 'release-image.sh', kind: 'file', comment: 'Buildx multi-arch, Trivy, Syft, and Cosign pipeline' },
                        ],
                    },
                ],
            },
            code: `# syntax=docker/dockerfile:1

# Stage 1: Cross-compile on native builder architecture (avoids slow QEMU)
FROM --platform=$BUILDPLATFORM golang:1.24-alpine AS builder

ARG TARGETOS=linux
ARG TARGETARCH=amd64

WORKDIR /src

# Download dependencies first with BuildKit cache + ephemeral secret mount
COPY go.mod go.sum ./
RUN --mount=type=cache,target=/go/pkg/mod \\
    --mount=type=secret,id=netrc,target=/root/.netrc \\
    go mod download

# Copy application source and compile a stripped static binary
COPY . .
RUN --mount=type=cache,target=/go/pkg/mod \\
    --mount=type=cache,target=/root/.cache/go-build \\
    CGO_ENABLED=0 GOOS=$TARGETOS GOARCH=$TARGETARCH \\
    go build -trimpath -ldflags="-s -w" -o /out/orders-api ./cmd/orders-api

# Stage 2: Minimal non-root Distroless runtime (no shell, no package manager)
# Pin by immutable digest in production:
# FROM gcr.io/distroless/static-debian12:nonroot@sha256:...
FROM gcr.io/distroless/static-debian12:nonroot AS runtime

WORKDIR /app
COPY --from=builder --chown=nonroot:nonroot /out/orders-api /app/orders-api

EXPOSE 8080
USER nonroot:nonroot

# Exec form ensures orders-api runs as PID 1 and handles SIGTERM gracefully
ENTRYPOINT ["/app/orders-api"]`,
        },
        {
            id: 'buildx-multiarch-trivy-cosign-pipeline',
            title: 'Multi-Arch Buildx OCI Index, Syft SBOM, Trivy Gate & Cosign Sign',
            level: 'advanced',
            language: 'bash',
            filename: 'scripts/release-image.sh',
            description:
                'Builds a multi-arch (amd64 + arm64) OCI Image Index with BuildKit SBOM and SLSA provenance attestations, gates promotion with Trivy vulnerability and secret scanning, exports a CycloneDX SBOM with Syft, and cryptographically signs the immutable digest with Cosign.',
            code: `#!/usr/bin/env bash
set -euo pipefail

IMAGE="ghcr.io/acme/orders-api"
TAG="\${GIT_SHA:-\$(git rev-parse --short HEAD)}"
FULL_REF="\${IMAGE}:\${TAG}"

# 1. Ensure a docker-container Buildx builder exists for multi-arch + attestations
if ! docker buildx inspect multiarch-builder >/dev/null 2>&1; then
    docker buildx create --name multiarch-builder --driver docker-container --use
else
    docker buildx use multiarch-builder
fi

# 2. Build local amd64 image first to run pre-push Trivy CVE + secret scan
docker buildx build \\
    --platform linux/amd64 \\
    --load \\
    -t "\${FULL_REF}-scan" .

trivy image \\
    --severity HIGH,CRITICAL \\
    --ignore-unfixed \\
    --exit-code 1 \\
    --scanners vuln,secret,misconfig \\
    "\${FULL_REF}-scan"

# 3. Export CycloneDX SBOM artifact for compliance auditing
syft "\${FULL_REF}-scan" -o cyclonedx-json > sbom-cyclonedx.json

# 4. Build and push multi-arch OCI image index with BuildKit SBOM + SLSA provenance
docker buildx build \\
    --platform linux/amd64,linux/arm64 \\
    --sbom=true \\
    --provenance=mode=max \\
    --cache-from "type=registry,ref=\${IMAGE}:buildcache" \\
    --cache-to "type=registry,ref=\${IMAGE}:buildcache,mode=max" \\
    --metadata-file metadata.json \\
    --push \\
    -t "\${FULL_REF}" .

# 5. Sign the immutable digest (never the mutable tag) and verify OCI manifest list
DIGEST="\$(jq -r '.["containerimage.digest"]' metadata.json)"
cosign sign --yes "\${IMAGE}@\${DIGEST}"
docker buildx imagetools inspect "\${IMAGE}@\${DIGEST}"

echo "Published, scanned, and signed \${IMAGE}@\${DIGEST}"`,
        },
        {
            id: 'rootless-podman-oci-inspection',
            title: 'Rootless Podman with Custom Seccomp & Low-Level OCI Inspection',
            level: 'advanced',
            language: 'bash',
            filename: 'scripts/inspect-oci-rootless.sh',
            description:
                'Runs an OCI container daemonless and rootless under Podman with user-namespace mapping and a custom seccomp profile, then inspects the host PID namespace, cgroups v2 memory limits, OverlayFS mounts, and remote OCI manifest metadata without pulling layers.',
            code: `#!/usr/bin/env bash
set -euo pipefail

IMAGE="ghcr.io/acme/orders-api:v1.4.2"

# 1. Run completely rootless with Podman (no root daemon, UID mapped via userns)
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

# 2. Inspect mapped Linux namespaces and host PID for the running container
CONTAINER_PID="\$(podman inspect --format '{{.State.Pid}}' orders-rootless)"
lsns -p "\${CONTAINER_PID}"
cat "/proc/\${CONTAINER_PID}/uid_map"

# 3. Inspect cgroups v2 memory ceiling and OverlayFS mount parameters
CGROUP_PATH="/sys/fs/cgroup\$(awk -F: '{print \$3}' "/proc/\${CONTAINER_PID}/cgroup")"
cat "\${CGROUP_PATH}/memory.max"
mount | grep -E "overlay.*merged" | head -n 5

# 4. Inspect OCI Image Index & config JSON directly from registry without pulling layers
crane manifest "\${IMAGE}" | jq '{mediaType, manifests: [.manifests[] | {platform, digest}]}'
crane config "\${IMAGE}" | jq '{architecture, os, user: .config.User, entrypoint: .config.Entrypoint}'`,
        },
    ],
    labs: [
        {
            title: 'Containerize an HTTP API with Cache-Friendly Layers, Networks & Volumes',
            level: 'beginner',
            duration: '60 min',
            objective:
                'Write a clean Dockerfile and .dockerignore for a small HTTP API, verify layer caching behavior, connect it to PostgreSQL on a user-defined bridge network with a named volume, and inspect image layers with dive.',
            steps: [
                'Create a minimal HTTP API (Python, Node.js, or Go) exposing GET /healthz and a counter endpoint backed by PostgreSQL via DATABASE_URL.',
                'Add a strict .dockerignore excluding .git, local virtualenvs or node_modules, logs, and .env files, then write a Dockerfile that copies dependency manifests before application source, creates a non-root USER, and uses exec-form CMD/ENTRYPOINT.',
                'Build the image with docker build --progress=plain -t local/api:0.1 ., edit one line of application code, rebuild, and confirm the dependency installation layer prints CACHED.',
                'Create a user-defined bridge network (docker network create app-net) and named volume (docker volume create pg-data), launch postgres:16-alpine attached to both, and launch local/api:0.1 on app-net publishing only 127.0.0.1:8080:8080.',
                'Write test records through the API, stop and delete the postgres container, start a new postgres container attached to pg-data, and verify records survived.',
                'Inspect local/api:0.1 with dive to confirm image efficiency >95% and zero leaked .git or secret files.',
            ],
            verification:
                'Confirm `docker build --progress=plain .` shows `CACHED` on dependency installation after a source edit, `curl -sf http://127.0.0.1:8080/healthz` succeeds, `docker inspect --format="{{.Config.User}}"` reports a non-root user, and records persist after recreating the Postgres container.',
        },
        {
            title: 'Orchestrate a Multi-Service Stack with Docker Compose v2, Healthchecks & Watch',
            level: 'intermediate',
            duration: '75 min',
            objective:
                'Build a modern Compose Specification stack (compose.yaml) with service healthchecks, isolated frontend/backend networks, file-based secrets, optional profiles, and Compose Watch live rebuilds.',
            fileTree: {
                title: 'Lab Target Workspace',
                root: 'compose-lab/',
                nodes: [
                    { name: 'compose.yaml', kind: 'file', highlight: true },
                    { name: '.dockerignore', kind: 'file' },
                    {
                        name: 'secrets/',
                        kind: 'folder',
                        children: [
                            { name: 'postgres_password.txt', kind: 'file' },
                        ],
                    },
                    {
                        name: 'api/',
                        kind: 'folder',
                        children: [
                            { name: 'Dockerfile', kind: 'file' },
                            { name: 'src/', kind: 'folder' },
                        ],
                    },
                ],
            },
            steps: [
                'Create compose.yaml (omitting the deprecated version field) defining api, postgres, and redis services.',
                'Configure pg_isready and redis-cli ping healthchecks, and wire api with depends_on: condition: service_healthy for both dependencies.',
                'Attach postgres and redis exclusively to a backend network with internal: true, mount the database password through top-level secrets (/run/secrets/postgres_password), and apply read_only: true, cap_drop: [ALL], and resource limits to api.',
                'Add an adminer service gated behind profiles: ["tools"] bound to 127.0.0.1:8081.',
                'Configure develop.watch on api so edits under ./api/src trigger automatic rebuilds or syncs without manual docker compose up cycles.',
                'Start the stack with docker compose up -d --build --wait, verify adminer stays stopped by default, and start it on demand with docker compose --profile tools up -d.',
            ],
            verification:
                'Run `docker compose ps` (confirm api, postgres, and redis are healthy while adminer is absent), `docker compose exec -T api env` (confirm no plaintext DB password env var), and `docker compose --profile tools up -d` (confirm adminer starts cleanly on demand).',
        },
        {
            title: 'Shrink, Harden & Supply-Chain Gate an Image with BuildKit & Distroless',
            level: 'intermediate',
            duration: '90 min',
            objective:
                'Refactor a bloated single-stage root container into a hardened multi-stage Distroless or Chainguard image using BuildKit cache/secret mounts, enforce strict runtime flags, and gate it with Syft and Trivy.',
            steps: [
                'Start with a naive single-stage Dockerfile (e.g., FROM golang:1.24 or FROM node:22 running as root) and record baseline image size (docker image ls) and CVE count (trivy image).',
                'Refactor to a # syntax=docker/dockerfile:1 multi-stage Dockerfile using RUN --mount=type=cache for package downloads and a gcr.io/distroless/static-debian12:nonroot (or cgr.dev/chainguard/*) runtime stage.',
                'Simulate a private registry credential by passing a dummy token file via --secret id=netrc,src=./dummy.netrc and RUN --mount=type=secret,id=netrc,target=/root/.netrc; confirm zero credential traces appear in docker history --no-trunc or dive.',
                'Run the hardened image with --read-only, --tmpfs /tmp:rw,noexec,nosuid,size=64m, --cap-drop=ALL, --security-opt=no-new-privileges:true, and --memory=256m, verifying all endpoints operate without filesystem permission errors.',
                'Export a CycloneDX SBOM using syft and run trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 to confirm the image passes a strict CI security gate.',
            ],
            verification:
                'Confirm >80% image size reduction via `docker image ls`, `trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 <image>` exits 0, `docker inspect --format="{{.HostConfig.ReadonlyRootfs}} {{.HostConfig.CapDrop}}" <container>` outputs `true [ALL]`, and `docker history --no-trunc` contains no secret values.',
        },
        {
            title: 'Multi-Arch Buildx OCI Release, Rootless Podman & Kernel Isolation Audit',
            level: 'advanced',
            duration: '120 min',
            objective:
                'Publish a cross-compiled multi-arch OCI Image Index with SBOM and SLSA provenance attestations, sign the immutable digest with Cosign, execute it rootless in Podman, and inspect namespaces, cgroups v2, and OverlayFS directly on Linux.',
            steps: [
                'Create a docker-container Buildx builder (docker buildx create --name lab-builder --driver docker-container --use) and configure a local OCI registry (registry:2) or GHCR namespace.',
                'Build and push a multi-arch image for linux/amd64,linux/arm64 using --platform=$BUILDPLATFORM cross-compilation along with --sbom=true --provenance=mode=max --metadata-file metadata.json.',
                'Inspect the published OCI Image Index using docker buildx imagetools inspect and crane manifest to verify both architecture digests and attached attestation manifests.',
                'Generate a Cosign keypair (or use OIDC keyless signing in CI), sign the immutable @sha256 digest, and verify the signature with cosign verify.',
                'Run the signed image rootless with Podman (--userns=keep-id, --cap-drop=ALL, --read-only, --memory=256m), then locate its host PID and inspect /proc/<pid>/uid_map, lsns -p <pid>, /sys/fs/cgroup memory.max, and OverlayFS mount layers.',
            ],
            verification:
                'Confirm `docker buildx imagetools inspect <ref>` lists linux/amd64, linux/arm64, and attestation manifests, `cosign verify` exits 0 against the immutable digest, `/proc/<pid>/uid_map` maps container UID 0 to an unprivileged host UID, and `mount | grep overlay` displays lowerdir and upperdir paths.',
        },
    ],
    troubleshooting: [
        {
            id: 'bloated-image-broken-cache',
            title: '1.5 GB Image & 8-Minute Rebuilds on Every Single-Line Commit',
            level: 'beginner',
            symptom:
                'CI builds take 8+ minutes even after editing a single line of application code, registry pulls slow deployments, and the final container image exceeds 1.5 GB.',
            rootCause:
                'The Dockerfile ran COPY . . before installing dependencies, invalidating the package-install layer on every commit. No .dockerignore existed (streaming .git and local node_modules into the build context), and the single-stage SDK base shipped compilers, devDependencies, and package caches into production.',
            diagnosticSteps: [
                'Run `docker history --human --no-trunc <image>` to spot oversized layers and identify which Dockerfile instruction added hundreds of megabytes.',
                'Inspect layer diffs interactively with `dive <image>` to find leaked .git directories, test fixtures, or package caches.',
                'Run `docker build --progress=plain .` after a trivial code edit and check which step first misses `CACHED`.',
                'Check the context transfer line at the top of build output (`transferring context: ... MB`) to catch missing `.dockerignore` entries.',
            ],
            resolution:
                'Add a strict `.dockerignore`, convert to a multi-stage Dockerfile (builder stage + slim or Distroless runtime stage), copy only lockfiles (`package.json`, `package-lock.json`, `go.mod`, `go.sum`) before installing dependencies with BuildKit `--mount=type=cache`, and copy only compiled artifacts into the final stage.',
        },
        {
            id: 'nonroot-bind-mount-permission-denied',
            title: 'EACCES Permission Denied on Bind-Mounted Volume as Non-Root User',
            level: 'intermediate',
            symptom:
                'After hardening a container to run as a non-root user (`USER 10001:10001`), the service crashes on startup with `EACCES: permission denied` when writing uploads, SQLite databases, or cache files to a host bind mount.',
            rootCause:
                'The Linux kernel evaluates file permissions strictly by numeric UID/GID across the host and container boundary. The host directory was owned by root (UID 0) or a CI runner user (UID 1000) with mode 0755, leaving container UID 10001 without write access—or SELinux blocked container labeling on RHEL/Fedora hosts.',
            diagnosticSteps: [
                'Inspect the effective numeric UID/GID inside the container with `docker run --rm --entrypoint id <image>` (or `docker inspect --format="{{.Config.User}}" <image>`).',
                'Check numeric ownership and permissions on the host path with `stat -c "%u:%g %a %n" /path/on/host`.',
                'On SELinux-enforcing hosts, check `ls -Zd /path/on/host` and `ausearch -m avc -ts recent` to see if `:Z` or `:z` volume relabeling is missing.',
            ],
            resolution:
                'Align ownership explicitly: pre-chown the host directory to match the container UID/GID (`chown -R 10001:10001 /srv/app-data`), prefer Docker-managed named volumes initialized from an image directory created with `COPY --chown=10001:10001`, add `:Z` on SELinux hosts when private to one container, or use `--userns=keep-id` in rootless Podman. Never revert to `USER root` or `chmod 777`.',
        },
        {
            id: 'exit-137-oom-or-pid1-sigterm',
            title: 'Exit Code 137: OOMKilled vs PID 1 Ignoring SIGTERM on Shutdown',
            level: 'intermediate',
            symptom:
                'Containers abruptly die with exit code 137 (128 + 9, SIGKILL) either under peak traffic or exactly 10 seconds after `docker stop` or Kubernetes Pod termination, dropping in-flight HTTP requests.',
            rootCause:
                'Exit code 137 has two distinct causes: (1) the container exceeded its cgroup memory limit and was terminated by the Linux OOM killer, or (2) the Dockerfile used shell form (`CMD npm start`) so `/bin/sh -c` ran as PID 1 and failed to forward `SIGTERM` to the child process, causing Docker/containerd to send `SIGKILL` after the 10-second stop grace period.',
            diagnosticSteps: [
                'Run `docker inspect --format="OOMKilled={{.State.OOMKilled}} ExitCode={{.State.ExitCode}} Error={{.State.Error}}" <container>` to immediately separate OOM kills from SIGKILL timeouts.',
                'Check host kernel logs (`dmesg -T | grep -i -E "oom|killed process"`) and `docker stats` to verify memory spikes against cgroup ceilings.',
                'Run `docker top <container>` to inspect whether `/bin/sh -c` or a wrapper script is PID 1 instead of the server binary.',
                'Time `docker stop <container>`: an exact 10.0-second hang followed by exit code 137 confirms ignored `SIGTERM`.',
            ],
            resolution:
                'For OOMKilled: profile heap usage, fix leaks, align runtime memory limits (e.g., `GOMEMLIMIT`, `NODE_OPTIONS=--max-old-space-size`, JVM `-XX:MaxRAMPercentage`), and size cgroup limits appropriately. For ignored SIGTERM: switch `ENTRYPOINT`/`CMD` to JSON exec form (`["/app/server"]`), trap `SIGTERM` in application code to drain connections, or run with `--init` (tini) when a shell wrapper cannot be avoided.',
        },
        {
            id: 'overlayfs-inode-exhaustion-and-disk-bloat',
            title: 'No Space Left on Device Despite Free Disk Space (Inodes, Logs & Build Cache)',
            level: 'advanced',
            symptom:
                'Container starts or builds fail with `ENOSPC: no space left on device` on CI runners or Docker hosts even though `df -h` appears to show plenty of free gigabytes—or `/var/lib/docker` silently fills the root partition.',
            rootCause:
                'Three common operational leaks: (1) Docker defaults to the `json-file` log driver with NO max-size cap, allowing chatty containers to write multi-gigabyte `*-json.log` files; (2) ephemeral CI runners accumulate tens of gigabytes of orphaned BuildKit caches and dangling image layers; or (3) millions of tiny files across OverlayFS upperdirs exhaust filesystem inodes (`df -i` at 100%) before byte capacity runs out.',
            diagnosticSteps: [
                'Run `df -h` AND `df -i` on `/var/lib/docker` (or `~/.local/share/containers` for rootless Podman) to distinguish byte exhaustion from inode exhaustion.',
                'Run `docker system df -v` to break down space consumed by images, writable container layers, local volumes, and BuildKit build cache.',
                'Locate runaway container logs with `du -sh /var/lib/docker/containers/*/*-json.log | sort -hr | head`.',
                'Identify containers writing heavily to OverlayFS upperdir with `docker ps --size` (`SIZE` shows writable layer growth).',
            ],
            resolution:
                'Configure global log rotation in `/etc/docker/daemon.json` (`"log-driver": "json-file"`, `"log-opts": {"max-size": "10m", "max-file": "3"}`), move volatile scratch/cache directories out of the OverlayFS upperdir into `tmpfs` or volumes, and schedule age-filtered cleanup (`docker builder prune --filter "until=168h" -f` and `docker image prune -a --filter "until=168h" -f`) without blindly pruning active named volumes.',
        },
        {
            id: 'multiarch-exec-format-error-and-musl-dns',
            title: 'exec format error on ARM64 Nodes & musl/glibc Failures on Alpine Images',
            level: 'advanced',
            symptom:
                'An image that runs smoothly on a developer laptop crashes immediately in production with `exec /app/server: exec format error`, or a slimmed-down Alpine container suffers intermittent DNS timeouts and missing shared library errors (`Error relocating ... symbol not found`).',
            rootCause:
                'Building with plain `docker build` on an Apple Silicon (arm64) workstation or x86_64 CI runner produces a single-architecture OCI manifest that cannot execute natively on the opposite CPU architecture. Separately, switching from Debian (glibc) to Alpine (musl libc) breaks binaries dynamically linked against glibc, strips prebuilt Python manylinux wheels, and changes stub resolver DNS behavior (such as search-domain handling and TCP fallback).',
            diagnosticSteps: [
                'Compare the node architecture (`uname -m`) against the published image manifests with `docker buildx imagetools inspect <image>` or `crane manifest <image>`.',
                'Check whether a compiled binary is statically linked or expects glibc using `ldd /path/to/binary` or `file /path/to/binary` in the builder stage.',
                'Reproduce DNS lookup failures inside the container against cluster DNS (`/etc/resolv.conf`, `ndots:5`) and compare musl vs glibc resolution latency.',
            ],
            resolution:
                'Always publish multi-architecture OCI Image Indexes (`linux/amd64,linux/arm64`) using `docker buildx build` with `--platform=$BUILDPLATFORM` native cross-compilation for Go/Rust (`CGO_ENABLED=0`) or multi-arch builders. For workloads relying on glibc C extensions (Python data libraries, Node native addons, JVM), prefer `debian:bookworm-slim`, `gcr.io/distroless/cc-debian12`, or Chainguard glibc images over musl-based Alpine.',
        },
    ],
    interviewQuestions: [
        {
            id: 'q-container-vs-vm-internals',
            level: 'beginner',
            question:
                'How does a container differ from a virtual machine, and which Linux kernel primitives actually power a container?',
            answer:
                'A virtual machine virtualizes hardware and boots a full guest OS kernel per instance via a hypervisor, whereas containers share the host Linux kernel and are isolated Linux processes. Linux namespaces (pid, net, mnt, uts, ipc, user, cgroup) isolate what a process can see, cgroups v2 limit how much CPU, memory, I/O, and PIDs it can consume, OverlayFS provides a layered copy-on-write root filesystem, and Linux capabilities plus seccomp/AppArmor/SELinux restrict which syscalls and privileges the process can invoke.',
            followUp:
                'What happens to host memory usage when ten containers start from the same 100 MB base image?',
        },
        {
            id: 'q-cmd-entrypoint-exec-shell',
            level: 'beginner',
            question:
                'What is the difference between ENTRYPOINT and CMD, and why should you prefer JSON exec form over shell form?',
            answer:
                'ENTRYPOINT defines the main executable that always runs when a container starts, while CMD supplies default arguments to ENTRYPOINT (or the default command when ENTRYPOINT is unset) that can be overridden easily at `docker run` time. JSON exec form (`["/app/server", "--port=8080"]`) launches the binary directly as PID 1 without a shell wrapper so `SIGTERM` reaches the process immediately for graceful shutdowns. Shell form (`CMD /app/server`) wraps execution in `/bin/sh -c`, which typically ignores or fails to forward `SIGTERM`, causing a 10-second hang ending in `SIGKILL` (exit code 137).',
            followUp:
                'When is `docker run --init` (tini) still helpful even if you use exec form?',
        },
        {
            id: 'q-buildkit-cache-secret-mounts',
            level: 'intermediate',
            question:
                'Why are BuildKit `--mount=type=cache` and `--mount=type=secret` preferred over traditional `RUN` caching and `ARG`/`ENV` for credentials?',
            answer:
                'In traditional Dockerfiles, downloading packages inside `RUN` either bloats the final image layer or forces you to delete caches in the same layer, destroying reuse on the next build. `--mount=type=cache` attaches a BuildKit-managed cache directory strictly during that `RUN` step so rebuilds stay fast while zero cache bytes enter any image layer. Similarly, `ARG` and `ENV` values persist in image config history (`docker history --no-trunc`) or intermediate layers, whereas `--mount=type=secret` mounts a temporary file under `/run/secrets/` only for that single `RUN` execution and never commits it to any layer or metadata.',
            followUp:
                'How do you persist BuildKit cache across ephemeral CI runners like GitHub Actions or GitLab CI?',
        },
        {
            id: 'q-container-supply-chain-hardening',
            level: 'intermediate',
            question:
                'Walk through how you harden a container from Dockerfile authoring to production runtime.',
            answer:
                'At build time: use multi-stage builds onto minimal Distroless or Chainguard base images pinned by SHA256 digest, set a non-root `USER`, exclude local files via `.dockerignore`, inject build credentials only via BuildKit secret mounts, and attach SBOM and SLSA provenance attestations with Buildx. In CI: generate an SBOM with Syft, gate merges and releases with Trivy for fixable HIGH/CRITICAL CVEs, misconfigurations, and leaked secrets, and sign the immutable `@sha256` digest using Sigstore Cosign keyless OIDC. At runtime: verify signatures before scheduling, enforce `--read-only` rootfs with scoped `noexec` tmpfs mounts, `--cap-drop=ALL`, `no-new-privileges:true`, and explicit CPU, memory, and PID limits.',
            followUp:
                'How do you debug a live Distroless container in production when it contains no shell, `curl`, or package manager?',
        },
        {
            id: 'q-oci-runtime-containerd-shim-overlayfs',
            level: 'advanced',
            question:
                'Trace what happens from `docker run` down to the Linux kernel: why does `containerd-shim` exist, and how does OverlayFS handle edits and deletions across layers?',
            answer:
                '`docker` CLI sends an HTTP request to `dockerd`, which calls `containerd` over gRPC. `containerd` pulls and unpacks OCI layers into read-only snapshots, spawns a dedicated `containerd-shim` process, and invokes `runc` with an OCI runtime bundle (`config.json` + rootfs). `runc` calls Linux syscalls (`clone()`, `unshare()`, `pivot_root()`, cgroups setup, seccomp) to start the container process and immediately exits, leaving `containerd-shim` as the container parent. This shim decouples running containers from `dockerd`/`containerd` restarts, holds stdio pipes, and collects exit codes. On the filesystem side, OverlayFS stacks immutable image layers (`lowerdir`) beneath one writable `upperdir`: editing a lower-layer file triggers copy-on-write (copy-up) into `upperdir`, and deleting a lower-layer file writes a 0/0 character-device whiteout in `upperdir` without modifying the immutable lower layer.',
            followUp:
                'Why can modifying a large 2 GB database file baked into an image layer cause a sudden latency spike on the first write?',
        },
        {
            id: 'q-rootless-seccomp-sandboxed-runtimes',
            level: 'advanced',
            question:
                'How do rootless containers (user namespaces), custom seccomp profiles, and sandboxed OCI runtimes (gVisor/Kata Containers) reduce container breakout risk, and what are their trade-offs?',
            answer:
                'Rootless Docker and daemonless Podman rely on Linux user namespaces (`subuid`/`subgid`) so UID 0 inside a container maps to an unprivileged host UID; even if a process escapes the container, it lacks root privileges on the host, at the cost of some networking/storage setup overhead (e.g., `slirp4netns`/`pasta` and port <1024 restrictions). Custom seccomp-bpf profiles shrink the host kernel syscall attack surface by allowlisting only syscalls the workload genuinely invokes, adding near-zero overhead but requiring careful profiling. When running untrusted multi-tenant code where any shared host kernel vulnerability is unacceptable, gVisor (`runsc`) intercepts syscalls in a Go user-space kernel and Kata Containers runs each pod inside a lightweight hardware-virtualized microVM—trading higher memory footprint, slower cold start, and I/O overhead for a stronger isolation boundary.',
            followUp:
                'How does Podman achieve Docker CLI compatibility without running a privileged background daemon?',
        },
    ],
    resources: [
        {
            title: 'Docker Docs — Building Best Practices',
            url: 'https://docs.docker.com/build/building/best-practices/',
            type: 'docs',
            description:
                'Official Docker guidance on multi-stage builds, layer cache ordering, .dockerignore hygiene, and minimal base images.',
        },
        {
            title: 'Docker BuildKit & Mounts Documentation',
            url: 'https://docs.docker.com/build/buildkit/',
            type: 'docs',
            description:
                'Reference for BuildKit architecture, cache/secret/SSH mounts, remote cache backends, and multi-platform Buildx builds.',
        },
        {
            title: 'Compose Specification',
            url: 'https://compose-spec.io/',
            type: 'spec',
            description:
                'The open specification governing modern compose.yaml stacks, healthchecks, profiles, secrets, networks, and develop.watch.',
        },
        {
            title: 'OCI Image Format Specification',
            url: 'https://github.com/opencontainers/image-spec',
            type: 'spec',
            description:
                'Open Container Initiative standard defining image manifests, multi-arch image indexes, filesystem layers, and image config JSON.',
        },
        {
            title: 'OCI Runtime Specification',
            url: 'https://github.com/opencontainers/runtime-spec',
            type: 'spec',
            description:
                'Open Container Initiative specification defining the runtime bundle format (config.json) and container lifecycle implemented by runc and crun.',
        },
        {
            title: 'GoogleContainerTools Distroless Images',
            url: 'https://github.com/GoogleContainerTools/distroless',
            type: 'docs',
            description:
                'Language-focused minimal container base images containing only application runtime dependencies with no shell or package manager.',
        },
        {
            title: 'Podman Official Documentation',
            url: 'https://docs.podman.io/en/latest/',
            type: 'docs',
            description:
                'Comprehensive documentation for daemonless, rootless OCI container management, pods, user namespaces, and systemd Quadlets.',
        },
        {
            title: 'Aqua Security Trivy Documentation',
            url: 'https://trivy.dev/latest/docs/',
            type: 'docs',
            description:
                'Guide to scanning OCI images, SBOMs, filesystems, and Dockerfiles for vulnerabilities, misconfigurations, and leaked secrets.',
        },
        {
            title: 'Dive — Explore Container Image Layers',
            url: 'https://github.com/wagoodman/dive',
            type: 'lab',
            description:
                'Interactive CLI tool for inspecting every layer of a Docker/OCI image, identifying wasted bytes, and gating image efficiency in CI.',
        },
    ],
};
