import type { RoadmapTopic } from '../../../types/roadmap';

export const devopsFoundationsTopic: RoadmapTopic = {
    id: 'devops-foundations',
    order: 1,
    phase: 'Phase 1 · Foundations',
    title: 'DevOps Foundations, CLI & Developer Workflow',
    shortTitle: 'DevOps & CLI',
    tagline:
        'Build terminal fluency, secure SSH workflows, structured data pipelines, Twelve-Factor parity, and metrics-driven delivery habits.',
    estimatedWeeks: '2–3 weeks',
    overview:
        'Effective infrastructure and delivery engineering starts long before orchestrating clusters or writing cloud modules. Every build runner, remote server, API gateway, and deployment pipeline speaks through UNIX streams, SSH, structured configuration files, and HTTP. Mastering DevOps foundations means combining the sociotechnical habits of fast feedback loops, small-batch delivery, and environment parity with sharp day-to-day command-line fluency, reproducible developer workspaces, and objective delivery metrics.',
    foundationalOutcome:
        'Explain the CALMS principles and software delivery lifecycle, compose UNIX pipes and text filters reliably, inspect HTTP endpoints with curl, and connect to remote hosts securely using ed25519 keys and ~/.ssh/config.',
    intermediateOutcome:
        'Query and transform JSON, YAML, TOML, and .env configurations safely with jq and yq, debug end-to-end HTTP/TLS requests, enforce Twelve-Factor configuration separation, and standardize local and CI workflows with Makefile or just.',
    advancedOutcome:
        'Instrument DORA delivery metrics alongside Value Stream Mapping to eliminate bottlenecks, operate trunk-based delivery with progressive feature flags, and package deterministic, zero-drift developer environments with Devcontainers and Nix.',
    prerequisites: [
        'Basic comfort opening a terminal emulator on Linux, macOS, or WSL2',
        'Ability to create, edit, and organize text files in a code editor',
        'High-level familiarity with web applications, client-server requests, and source code repositories',
    ],
    coreTools: [
        'bash / zsh',
        'OpenSSH (ssh / scp / ProxyJump)',
        'jq / yq',
        'curl',
        'tmux',
        'GNU Make / just',
        'Devcontainers / direnv / Nix',
        'DORA Metrics & SemVer',
    ],
    skills: [
        {
            id: 'devops-culture-calms-sdlc',
            title: 'DevOps Culture, SDLC, CALMS & Feedback Loops',
            level: 'beginner',
            estimatedHours: 5,
            summary:
                'Understand DevOps as a closed-loop delivery discipline aligning Culture, Automation, Lean flow, Measurement, and Sharing across the full software lifecycle.',
            keyPoints: [
                'Map the end-to-end Software Delivery Lifecycle (Plan -> Code -> Build -> Test -> Package -> Deploy -> Operate -> Observe) and identify where handoffs create queues and rework.',
                'Apply the CALMS pillars (Culture, Automation, Lean, Measurement, Sharing) so tooling reinforces shared reliability ownership rather than automating broken handoffs.',
                'Practice the Three Ways of DevOps: accelerate left-to-right Flow with small batches, amplify right-to-left Feedback from production telemetry, and foster blameless continual learning.',
                'Distinguish mutable, hand-configured servers ("pets") from disposable, declaratively rebuilt instances ("cattle") and tie releases to Semantic Versioning (MAJOR.MINOR.PATCH).',
            ],
            commandsOrTools: ['CALMS', 'Three Ways', 'SDLC', 'SemVer 2.0', 'Blameless Postmortems'],
        },
        {
            id: 'cli-pipes-streams-text',
            title: 'Terminal Fluency, Pipes, Streams & Text Processing',
            level: 'beginner',
            estimatedHours: 8,
            summary:
                'Compose small single-purpose UNIX utilities using standard streams, exit codes, redirection, and fast search/filter pipelines.',
            keyPoints: [
                'Separate standard input (FD 0), standard output (FD 1), and standard error (FD 2), redirecting data streams cleanly (`>`, `2>&1`, `/dev/null`, `tee`) without corrupting machine-readable output.',
                'Chain filters with pipes (`|`) using `rg`/`grep`, `awk`, `sed`, `cut`, `sort`, `uniq -c`, `head`/`tail`, and `wc` to summarize logs and command output in seconds.',
                'Rely on POSIX exit codes (`0` success, non-zero failure), short-circuit operators (`&&`, `||`), and `set -euo pipefail` so silent mid-pipe failures never go unnoticed.',
                'Maintain persistent terminal sessions across dropped connections and long-running tasks using `tmux` sessions, windows, and panes.',
            ],
            commandsOrTools: ['rg / grep', 'awk', 'sed', 'sort / uniq', 'tee', 'xargs', 'tmux'],
        },
        {
            id: 'ssh-keys-config-remote',
            title: 'SSH Keys, ~/.ssh/config & Secure Remote Access',
            level: 'beginner',
            estimatedHours: 6,
            summary:
                'Configure passwordless, key-based SSH authentication, multi-hop bastion routing, port forwarding, and multiplexed connections safely.',
            keyPoints: [
                'Generate modern `ed25519` keypairs protected with passphrases and load them into `ssh-agent` instead of copying private keys across servers.',
                'Enforce strict filesystem permissions (`0700` on `~/.ssh`, `0600` on private keys and `config`, `0644` on `.pub` keys) and verify host fingerprints via `known_hosts`.',
                'Author a clean `~/.ssh/config` using `Host` aliases, `IdentityFile`, `IdentitiesOnly yes`, `ProxyJump` for bastion traversal, and `ControlMaster` connection multiplexing.',
                'Use local (`-L`), remote (`-R`), and dynamic SOCKS (`-D`) SSH tunnels safely while avoiding global `ForwardAgent yes` on untrusted jump hosts.',
            ],
            commandsOrTools: ['ssh', 'ssh-keygen', 'ssh-agent', 'ssh-copy-id', '~/.ssh/config', 'scp / rsync'],
        },
        {
            id: 'structured-data-jq-yq',
            title: 'Structured Data Formats (JSON, YAML, TOML, .env) with jq & yq',
            level: 'intermediate',
            estimatedHours: 8,
            summary:
                'Parse, validate, query, and transform machine-readable configuration and API payloads deterministically without brittle regex hacks.',
            keyPoints: [
                'Choose the right format for the job: JSON for APIs and strict schemas, YAML for hierarchical manifests, TOML for unambiguous app configs, and `.env` strictly for flat local overrides.',
                'Query, filter, reshape, and aggregate JSON streams with `jq` (`select`, `map`, `group_by`, `@tsv`, `@csv`, `--arg`, `-e` exit status).',
                'Inspect, diff, and patch YAML and TOML manifests cleanly with `yq` while preserving structure and catching silent YAML pitfalls (unquoted `NO`/`on`/`off`, octal numbers, tab indentation).',
                'Validate configuration files in CI against JSON Schema or linters (`yamllint`, `taplo`, `jq empty`) before they ever reach deployment pipelines.',
            ],
            commandsOrTools: ['jq', 'yq', 'yamllint', 'taplo', 'JSON Schema', 'dotenv'],
        },
        {
            id: 'http-apis-curl-debugging',
            title: 'HTTP Fundamentals, APIs, Status Codes & curl Debugging',
            level: 'intermediate',
            estimatedHours: 7,
            summary:
                'Inspect HTTP/1.1, HTTP/2, REST payloads, headers, redirects, TLS handshakes, and latency phases directly from the command line.',
            keyPoints: [
                'Interpret HTTP methods (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `HEAD`), idempotency guarantees, caching headers, and status classes (`2xx`, `3xx`, `4xx`, `5xx`).',
                'Use `curl` reliably in scripts (`-fsSL`, `--connect-timeout`, `--max-time`, `--retry`) and interactive debugging (`-v`, `-i`, `-I`, `-H`, `-d`, `--json`).',
                'Break down DNS lookup, TCP connect, TLS handshake, and Time-To-First-Byte (TTFB) with `curl -w` timing variables to separate network lag from slow backend handlers.',
                'Test virtual hosts, split-horizon DNS, SNI certificates, and proxy rules safely using `--resolve`, `--cacert`, and explicit `NO_PROXY` inspection.',
            ],
            commandsOrTools: ['curl', 'httpie', 'openssl s_client', 'HTTP/2', 'TLS / SNI'],
        },
        {
            id: 'twelve-factor-env-task-runners',
            title: 'Twelve-Factor App, Environment Parity & Task Automation (Makefile / just)',
            level: 'intermediate',
            estimatedHours: 8,
            summary:
                'Apply Twelve-Factor design rules to keep dev, staging, and production aligned while wrapping complex commands in a consistent task interface.',
            keyPoints: [
                'Strictly separate Build (immutable artifact), Release (artifact + environment config), and Run (stateless process execution) so the exact same artifact promotes across environments.',
                'Inject configuration via environment variables, validate all required keys at startup (fail fast), treat backing services as attached resources, and stream structured logs to `stdout`/`stderr`.',
                'Eliminate tribal runbooks by exposing canonical `Makefile` or `justfile` targets (`help`, `lint`, `test`, `build`, `run`, `verify`) shared identically by humans and CI pipelines.',
                'Manage environment variable precedence intentionally (process env vs `.env.local` vs defaults) and commit only sanitized `.env.example` templates to Git.',
            ],
            commandsOrTools: ['Twelve-Factor App', 'GNU Make', 'just', '.env.example', 'direnv'],
        },
        {
            id: 'dora-trunk-feature-flags',
            title: 'DORA Metrics, Trunk-Based Development & Feature Flags',
            level: 'advanced',
            estimatedHours: 8,
            summary:
                'Measure software delivery performance objectively with the four DORA metrics and decouple code deployment from feature release.',
            keyPoints: [
                'Track the four DORA metrics together: Deployment Frequency and Lead Time for Changes (throughput) balanced by Change Failure Rate and Failed Deployment Recovery Time (stability).',
                'Adopt Trunk-Based Development with short-lived branches (<1 day), automated pre-merge checks, and small pull requests to avoid long-lived merge conflicts and batch-size risk.',
                'Decouple deployment from user exposure using runtime feature flags, branch-by-abstraction, and dark launches so incomplete work merges safely without blocking releases.',
                'Guard against metric gaming (Goodhart’s Law) by using DORA data at the team and system level to guide bottleneck removal rather than individual performance scoring.',
            ],
            commandsOrTools: ['DORA Four Keys', 'Trunk-Based Dev', 'Feature Flags', 'Branch by Abstraction', 'Canary Rollouts'],
        },
        {
            id: 'reproducible-dev-envs-vsm',
            title: 'Reproducible Developer Environments (Devcontainers / Nix) & Value Stream Mapping',
            level: 'advanced',
            estimatedHours: 10,
            summary:
                'Eliminate workstation drift with declarative, pinned development environments and systematically shorten lead time using Value Stream Mapping.',
            keyPoints: [
                'Pin CLI tools, language runtimes, linters, and IDE extensions declaratively using `.devcontainer/devcontainer.json`, `nix` flakes (`flake.nix` + `flake.lock`), or `mise`/`asdf` tool manifests.',
                'Automate per-directory environment activation with `direnv` (`.envrc`) so switching repositories immediately loads the exact pinned toolchain without polluting global `PATH`.',
                'Run a Value Stream Mapping workshop across commit-to-production steps, measuring Process Time (PT), Wait Time (WT), and % Complete & Accurate (%C&A) to locate the true constraint.',
                'Target high-leverage developer experience (DevEx) bottlenecks—flaky tests, slow feedback loops, manual approvals, and environment setup friction—before scaling headcount or tooling.',
            ],
            commandsOrTools: ['Devcontainers', 'Nix Flakes', 'direnv', 'mise', 'Value Stream Mapping'],
        },
    ],
    examples: [
        {
            id: 'ssh-config-hardened-multiplexed',
            title: 'Hardened ~/.ssh/config with ProxyJump, ed25519 & Multiplexing',
            level: 'beginner',
            language: 'ini',
            filename: '~/.ssh/config',
            description:
                'Production-ready OpenSSH client configuration enforcing strict ed25519 key selection, bastion traversal via ProxyJump, keepalives, and ControlMaster connection reuse.',
            code: `# Permissions required: chmod 700 ~/.ssh && chmod 600 ~/.ssh/config ~/.ssh/id_ed25519_*
# Create ControlMaster socket directory once: mkdir -p ~/.ssh/cm && chmod 700 ~/.ssh/cm

Host bastion-prod
    HostName 203.0.113.10
    User ops
    Port 2222
    IdentityFile ~/.ssh/id_ed25519_prod
    IdentitiesOnly yes
    ForwardAgent no

Host *.prod.internal
    User ops
    ProxyJump bastion-prod
    IdentityFile ~/.ssh/id_ed25519_prod
    IdentitiesOnly yes
    ForwardAgent no

Host app-01.prod.internal
    HostName 10.20.4.15
    # Optional local tunnel to reach internal metrics safely:
    # LocalForward 127.0.0.1:9090 127.0.0.1:9090

Host github.com
    HostName github.com
    User git
    IdentityFile ~/.ssh/id_ed25519_git
    IdentitiesOnly yes

Host *
    AddKeysToAgent yes
    StrictHostKeyChecking accept-new
    HashKnownHosts yes
    ServerAliveInterval 30
    ServerAliveCountMax 3
    Compression no
    ControlMaster auto
    ControlPath ~/.ssh/cm/%r@%h:%p
    ControlPersist 10m`,
        },
        {
            id: 'jq-yq-curl-api-pipeline',
            title: 'Composable curl + jq + yq API & Manifest Drift Check',
            level: 'beginner',
            language: 'bash',
            filename: 'scripts/check-release-drift.sh',
            description:
                'Fetches live release metadata from an HTTP API with curl, extracts structured fields with jq, compares them against a local YAML manifest parsed by yq, and exits non-zero on version drift.',
            code: `#!/usr/bin/env bash
set -euo pipefail

API_URL="\${1:-https://api.example.internal/v1/releases/current}"
MANIFEST="\${2:-deploy/service.yaml}"

# 1. Read desired service name and image tag from YAML deterministically
service_name="$(yq -e '.metadata.name' "$MANIFEST")"
desired_tag="$(yq -e '.spec.image.tag' "$MANIFEST")"

# 2. Fetch live JSON payload with strict HTTP failure handling and bounded timeouts
payload="$(curl -fsSL \
    --connect-timeout 3 \
    --max-time 10 \
    -H 'Accept: application/json' \
    "$API_URL")"

# 3. Extract live version and healthy replica summary via jq
live_tag="$(printf '%s\n' "$payload" | jq -er --arg svc "$service_name" '
    .services[]
    | select(.name == $svc)
    | .version
')"

printf '%s\n' "$payload" | jq -r '
    ["SERVICE", "VERSION", "STATUS", "LATENCY_MS"],
    (.services[] | [.name, .version, .status, (.p95_ms | tostring)])
    | @tsv
' | column -t

if [[ "$live_tag" != "$desired_tag" ]]; then
    printf 'DRIFT DETECTED for %s: desired=%s live=%s\n' \
        "$service_name" "$desired_tag" "$live_tag" >&2
    exit 1
fi

printf 'OK: %s matches desired release %s\n' "$service_name" "$desired_tag"`,
        },
        {
            id: 'makefile-developer-workflow',
            title: 'Self-Documenting Production Makefile Developer Workflow',
            level: 'intermediate',
            language: 'bash',
            filename: 'Makefile',
            description:
                'Canonical task runner interface exposing identical lint, test, build, and verification targets for local terminals and CI runners, complete with an auto-generated help menu.',
            code: `SHELL := /usr/bin/env bash
.SHELLFLAGS := -euo pipefail -c
.DEFAULT_GOAL := help

APP_NAME ?= billing-api
VERSION  ?= $(shell git describe --tags --always --dirty 2>/dev/null || echo "0.0.0-dev")
COMMIT   ?= $(shell git rev-parse --short HEAD 2>/dev/null || echo "unknown")
DIST_DIR := dist

.PHONY: help env-check lint test build verify clean

help: ## Show available targets and descriptions
	@awk 'BEGIN {FS = ":.*##"; printf "Usage: make <target>\n\nTargets:\n"} \
		/^[a-zA-Z0-9_-]+:.*?##/ { printf "  %-14s %s\n", $$1, $$2 }' $(MAKEFILE_LIST)

env-check: ## Verify required local CLI tools and environment templates
	@for bin in git curl jq yq; do \
		command -v "$$bin" >/dev/null 2>&1 || { echo "Missing required tool: $$bin" >&2; exit 1; }; \
	done
	@test -f .env.example || { echo "Missing .env.example contract" >&2; exit 1; }
	@echo "Toolchain OK (app=$(APP_NAME) version=$(VERSION))"

lint: ## Run formatting, YAML, and shell static checks
	@yamllint -s config/ deploy/
	@shellcheck scripts/*.sh

test: ## Run unit and contract test suites
	@./scripts/run-tests.sh --ci

build: env-check ## Build immutable release artifact tagged with Git metadata
	@mkdir -p "$(DIST_DIR)"
	@printf '{"app":"%s","version":"%s","commit":"%s"}\n' \
		"$(APP_NAME)" "$(VERSION)" "$(COMMIT)" > "$(DIST_DIR)/build-manifest.json"
	@echo "Built $(DIST_DIR)/build-manifest.json"

verify: env-check lint test build ## Full pre-push verification gate (same target run in CI)
	@jq -e '.version and .commit' "$(DIST_DIR)/build-manifest.json" >/dev/null
	@echo "All verification checks passed."

clean: ## Remove generated build artifacts
	@rm -rf "$(DIST_DIR)"`,
        },
        {
            id: 'twelve-factor-env-config-layout',
            title: 'Twelve-Factor Configuration Contract & Fail-Fast Loader',
            level: 'intermediate',
            language: 'bash',
            filename: 'scripts/load-config.sh',
            description:
                'Demonstrates Twelve-Factor separation of code and configuration: a committed .env.example contract paired with a fail-fast startup validator that respects process-level environment overrides.',
            fileTree: {
                title: 'Twelve-Factor Service Layout',
                root: 'orders-service/',
                caption: 'Configuration templates and automation live in Git; secrets and local .env overrides stay untracked.',
                nodes: [
                    {
                        name: '.env.example',
                        highlight: true,
                        comment: 'Committed contract of required keys with safe non-secret placeholders',
                    },
                    {
                        name: '.env',
                        comment: 'Local untracked overrides (listed in .gitignore)',
                    },
                    {
                        name: '.gitignore',
                        comment: 'Ignores .env, dist/, and local secret files',
                    },
                    {
                        name: 'Makefile',
                        comment: 'Unified local + CI task entrypoints',
                    },
                    {
                        name: 'scripts',
                        children: [
                            {
                                name: 'load-config.sh',
                                highlight: true,
                                comment: 'Fail-fast environment validation & precedence loader',
                            },
                            {
                                name: 'run-tests.sh',
                                comment: 'Automated test entrypoint',
                            },
                        ],
                    },
                    {
                        name: 'config',
                        children: [
                            {
                                name: 'defaults.yaml',
                                comment: 'Non-secret structural defaults shared across environments',
                            },
                        ],
                    },
                    {
                        name: 'src',
                        defaultCollapsed: true,
                        children: [
                            { name: 'main.py', comment: 'Stateless app reading env vars & logging JSON to stdout' },
                        ],
                    },
                ],
            },
            code: `#!/usr/bin/env bash
set -euo pipefail

# Example .env.example (committed to Git, zero real secrets):
#   APP_ENV=development
#   PORT=8080
#   LOG_LEVEL=info
#   DATABASE_URL=postgres://app:changeme@127.0.0.1:5432/orders?sslmode=disable
#   PAYMENT_API_KEY=replace-with-local-sandbox-key

load_dotenv_without_clobber() {
    local env_file="\${1:-.env}"
    [[ -f "$env_file" ]] || return 0

    while IFS= read -r line || [[ -n "$line" ]]; do
        [[ -z "$line" || "$line" =~ ^[[:space:]]*# ]] && continue
        local key="\${line%%=*}"
        local val="\${line#*=}"
        # Preserve already-injected process environment (CI / container / orchestrator wins)
        if [[ -z "\${!key+x}" ]]; then
            export "$key=$val"
        fi
    done < "$env_file"
}

require_vars() {
    local missing=0
    for var_name in "$@"; do
        if [[ -z "\${!var_name:-}" ]]; then
            printf 'FATAL: required environment variable %s is unset or empty\n' "$var_name" >&2
            missing=1
        fi
    done
    (( missing == 0 )) || exit 78
}

load_dotenv_without_clobber ".env"

export PORT="\${PORT:-8080}"
export LOG_LEVEL="\${LOG_LEVEL:-info}"

require_vars APP_ENV PORT DATABASE_URL PAYMENT_API_KEY

if [[ "$APP_ENV" == "production" && "$DATABASE_URL" == *"sslmode=disable"* ]]; then
    printf 'FATAL: production DATABASE_URL must enforce TLS\n' >&2
    exit 78
fi

printf '{"event":"config_loaded","env":"%s","port":%s,"log_level":"%s"}\n' \
    "$APP_ENV" "$PORT" "$LOG_LEVEL"`,
        },
        {
            id: 'dora-metrics-release-collector',
            title: 'DORA Four-Keys Delivery Scorecard Calculator',
            level: 'advanced',
            language: 'python',
            filename: 'scripts/dora_metrics.py',
            description:
                'Computes Deployment Frequency, median Lead Time for Changes, Change Failure Rate, and median Failed Deployment Recovery Time from structured NDJSON deployment events.',
            code: `#!/usr/bin/env python3
import json
import statistics
import sys
from datetime import datetime, timezone
from pathlib import Path


def parse_iso(ts: str) -> datetime:
    return datetime.fromisoformat(ts.replace("Z", "+00:00")).astimezone(timezone.utc)


def compute_dora(events: list[dict], window_days: int) -> dict:
    if not events or window_days <= 0:
        raise ValueError("Expected non-empty deployment events and positive window_days")

    lead_hours = []
    recovery_hours = []
    failed_count = 0

    for ev in events:
        commit_at = parse_iso(ev["first_commit_at"])
        deployed_at = parse_iso(ev["deployed_at"])
        lead_hours.append((deployed_at - commit_at).total_seconds() / 3600.0)

        if ev.get("caused_incident", False):
            failed_count += 1
            if ev.get("restored_at"):
                restored_at = parse_iso(ev["restored_at"])
                recovery_hours.append((restored_at - deployed_at).total_seconds() / 3600.0)

    total = len(events)
    deploys_per_day = round(total / window_days, 2)
    median_lead_h = round(statistics.median(lead_hours), 2)
    cfr_pct = round((failed_count / total) * 100.0, 2)
    median_recovery_h = round(statistics.median(recovery_hours), 2) if recovery_hours else 0.0

    return {
        "window_days": window_days,
        "deployments": total,
        "deployment_frequency_per_day": deploys_per_day,
        "median_lead_time_hours": median_lead_h,
        "change_failure_rate_pct": cfr_pct,
        "median_recovery_time_hours": median_recovery_h,
    }


def main() -> int:
    path = Path(sys.argv[1])
    window_days = int(sys.argv[2]) if len(sys.argv) > 2 else 30
    events = [json.loads(line) for line in path.read_text().splitlines() if line.strip()]
    report = compute_dora(events, window_days)
    print(json.dumps(report, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())`,
        },
        {
            id: 'reproducible-devcontainer-nix',
            title: 'Reproducible Devcontainer & Declarative Toolchain Workspace',
            level: 'advanced',
            language: 'json',
            filename: '.devcontainer/devcontainer.json',
            description:
                'Pins base container image, non-root execution, CLI tooling, editor extensions, and automatic post-create validation alongside a Nix flake and direnv setup so every contributor and CI runner shares an identical environment.',
            fileTree: {
                title: 'Reproducible Workspace Structure',
                root: 'platform-service/',
                caption: 'Declarative toolchain specs replace multi-page manual onboarding wikis.',
                nodes: [
                    {
                        name: '.devcontainer',
                        children: [
                            {
                                name: 'devcontainer.json',
                                highlight: true,
                                comment: 'Containerized IDE + pinned CLI tools & extensions',
                            },
                            {
                                name: 'Dockerfile',
                                comment: 'Optional pinned base image with corporate CA bundle',
                            },
                        ],
                    },
                    {
                        name: 'flake.nix',
                        highlight: true,
                        comment: 'Declarative Nix devShell pinning exact CLI & runtime versions',
                    },
                    {
                        name: 'flake.lock',
                        comment: 'Cryptographic lockfile guaranteeing bit-for-bit reproducibility',
                    },
                    {
                        name: '.envrc',
                        comment: 'direnv hook (`use flake`) auto-activating tools on `cd`',
                    },
                    {
                        name: 'Makefile',
                        comment: 'Canonical build, lint, test, and verify entrypoints',
                    },
                ],
            },
            code: `{
    "name": "platform-service-dev",
    "image": "mcr.microsoft.com/devcontainers/base:ubuntu-24.04",
    "remoteUser": "vscode",
    "features": {
        "ghcr.io/devcontainers/features/common-utils:2": {
            "configureZshAsDefaultShell": true
        },
        "ghcr.io/devcontainers/features/nix:1": {
            "multiUser": true,
            "extraNixConfig": "experimental-features = nix-command flakes"
        },
        "ghcr.io/devcontainers/features/docker-outside-of-docker:1": {}
    },
    "containerEnv": {
        "APP_ENV": "development",
        "LOG_LEVEL": "debug"
    },
    "forwardPorts": [8080, 5432],
    "postCreateCommand": "make env-check",
    "customizations": {
        "vscode": {
            "settings": {
                "editor.formatOnSave": true,
                "files.eol": "\\n",
                "files.insertFinalNewline": true
            },
            "extensions": [
                "redhat.vscode-yaml",
                "timonwong.shellcheck",
                "mkhl.direnv"
            ]
        }
    }
}`,
        },
    ],
    labs: [
        {
            title: 'Build a Composable CLI Log & API Inspection Pipeline',
            level: 'beginner',
            duration: '30–45 min',
            objective:
                'Practice combining standard streams, exit codes, text filters, curl, and jq to extract actionable reliability signals without writing boilerplate scripts.',
            steps: [
                'Create a sample workspace directory (`mkdir -p ~/cli-lab && cd ~/cli-lab`) and generate a 200-line mock access log mixing `200`, `404`, and `502` responses across several endpoints.',
                'Write a single pipeline using `awk`, `sort`, `uniq -c`, and `sort -nr` that prints the top 5 endpoints returning HTTP `5xx` responses and tees the result to `top-errors.txt` without losing terminal output.',
                'Query a public JSON endpoint (such as `https://api.github.com/repos/jqlang/jq`) with `curl -fsSL` and pipe into `jq` to extract name, default branch, open issues, and latest push timestamp as a clean TSV row.',
                'Run `curl -sS -o /dev/null -w "dns=%{time_namelookup}s tcp=%{time_connect}s tls=%{time_appconnect}s ttfb=%{time_starttransfer}s total=%{time_total}s code=%{http_code}\n" https://api.github.com` and compare cold vs repeated connections.',
                'Demonstrate `set -o pipefail`: run `false | true` with and without `set -o pipefail` and inspect `$?` after each command.',
            ],
            verification:
                '`top-errors.txt` lists endpoints sorted descending by 5xx count, your `jq` command outputs a single tab-separated summary line with exit code 0, and `bash -c "set -o pipefail; false | true"` returns exit code 1.',
        },
        {
            title: 'Configure Key-Based SSH with ed25519, Bastion ProxyJump & Multiplexing',
            level: 'beginner',
            duration: '45–60 min',
            objective:
                'Replace password logins and long ad-hoc SSH flags with a hardened ed25519 keypair, strict permissions, ProxyJump routing, and instant multiplexed reconnects.',
            steps: [
                'Generate a dedicated keypair with passphrase protection: `ssh-keygen -t ed25519 -a 100 -C "lab-ops" -f ~/.ssh/id_ed25519_lab`.',
                'Verify strict directory and key permissions (`chmod 700 ~/.ssh && chmod 600 ~/.ssh/id_ed25519_lab && chmod 644 ~/.ssh/id_ed25519_lab.pub`) and load the key into `ssh-agent` (`eval "$(ssh-agent -s)" && ssh-add ~/.ssh/id_ed25519_lab`).',
                'Create `~/.ssh/cm` (`chmod 700 ~/.ssh/cm`) and configure a host alias in `~/.ssh/config` (pointing to a local container, VM, or `localhost` test sshd) with `IdentitiesOnly yes`, `ForwardAgent no`, `ControlMaster auto`, and `ControlPersist 5m`.',
                'Connect once with `ssh -v lab-target "hostname && id"`, verify key authentication succeeded on the first offered key, and inspect the live socket with `ssh -O check lab-target`.',
                'Measure the connection speed of a second multiplexed command (`time ssh lab-target true`) versus a fresh unmultiplexed connection (`time ssh -S none lab-target true`).',
            ],
            verification:
                '`ssh -G lab-target | grep -E "identitiesonly|controlmaster|forwardagent"` matches your hardened settings, `ssh -O check lab-target` reports `Master running`, and the multiplexed command completes in a fraction of the unmultiplexed handshake time.',
        },
        {
            title: 'Standardize a Twelve-Factor Service Repo with Makefile & Config Validation',
            level: 'intermediate',
            duration: '60 min',
            objective:
                'Eliminate "works on my machine" drift by establishing a `.env.example` contract, fail-fast startup checks, YAML validation, and a unified `Makefile` workflow.',
            fileTree: {
                title: 'Expected Lab Repository Layout',
                root: 'twelve-factor-lab/',
                nodes: [
                    { name: '.env.example', highlight: true, comment: 'Committed variable contract' },
                    { name: '.gitignore', comment: 'Excludes .env and dist/' },
                    { name: 'Makefile', highlight: true, comment: 'help, env-check, lint, test, build, verify' },
                    {
                        name: 'config',
                        children: [{ name: 'service.yaml', comment: 'Validated by yq / yamllint' }],
                    },
                    {
                        name: 'scripts',
                        children: [{ name: 'load-config.sh', comment: 'Fail-fast env loader' }],
                    },
                ],
            },
            steps: [
                'Initialize a new Git repository `twelve-factor-lab`, create `.gitignore` excluding `.env` and `dist/`, and author `.env.example` with `APP_ENV`, `PORT`, `DATABASE_URL`, and `API_TOKEN`.',
                'Create `config/service.yaml` defining metadata, port, and replica settings, deliberately test a broken YAML indentation or unquoted `NO` boolean first, and validate fixes with `yq -e` and `yamllint`.',
                'Implement `scripts/load-config.sh` so `.env` provides local defaults while explicit process environment variables always take precedence, exiting with code 78 if any required variable is missing.',
                'Write a self-documenting `Makefile` with `help`, `env-check`, `lint`, `test`, `build`, and `verify` targets using strict bash shell flags.',
                'Prove environment precedence by running `PORT=9090 ./scripts/load-config.sh` while `.env` sets `PORT=8080`, then run `make verify`.',
            ],
            verification:
                '`git status --ignored` shows `.env` ignored while `.env.example` is tracked, `PORT=9090 ./scripts/load-config.sh` reports port `9090`, unsetting `API_TOKEN` exits with code 78, and `make verify` succeeds cleanly.',
        },
        {
            title: 'Package a Reproducible Devcontainer & Compute a DORA Delivery Scorecard',
            level: 'advanced',
            duration: '75–90 min',
            objective:
                'Deliver a zero-setup containerized developer workspace and build a reproducible script that computes DORA metrics from structured deployment history.',
            steps: [
                'Add `.devcontainer/devcontainer.json` to your service repository with a pinned Ubuntu base image, non-root `remoteUser`, pinned tooling features (`jq`, `yq`, `shellcheck`), `files.eol` set to LF, and `postCreateCommand` running `make env-check`.',
                'Launch the container via the Dev Containers CLI (`devcontainer up --workspace-folder .`) or VS Code Remote Containers and run `devcontainer exec --workspace-folder . make verify`.',
                'Create a realistic 30-day dataset `deployments.ndjson` containing 18 deployment events (timestamps for `first_commit_at`, `deployed_at`, `caused_incident`, and `restored_at`).',
                'Run `scripts/dora_metrics.py deployments.ndjson 30` to output JSON metrics and pipe the output through `jq` to enforce a release-health threshold (e.g., fail if Change Failure Rate > 15%).',
                'Draft a concise 1-page Value Stream Map in `docs/value-stream.md` listing each stage from commit to production with estimated Process Time, Wait Time, and the top two bottlenecks to automate next.',
            ],
            verification:
                '`devcontainer exec --workspace-folder . make verify` exits 0 without installing any tools manually on the host, `python3 scripts/dora_metrics.py deployments.ndjson 30 | jq .` emits valid JSON with all four DORA metrics, and `docs/value-stream.md` quantifies total lead time vs active process time.',
        },
    ],
    troubleshooting: [
        {
            id: 'ssh-permission-denied-publickey',
            title: 'SSH Fails with "Permission denied (publickey)" or "Too many authentication failures"',
            level: 'beginner',
            symptom:
                'Running `ssh ops@server` immediately fails with `Permission denied (publickey)` or disconnects before offering the intended key with `Received disconnect: Too many authentication failures`.',
            rootCause:
                'Common causes include overly permissive local or remote permissions (`~/.ssh`, private key, or remote `~/.ssh/authorized_keys` writable by group/others), an `ssh-agent` loaded with 6+ keys exhausting server `MaxAuthTries` before offering the right key, wrong remote username, or missing public key entry on the host.',
            diagnosticSteps: [
                'Run `ssh -vvv ops@server` and inspect lines starting with `Offering public key:` and `Authentications that can continue:` to see which key was tried.',
                'Check local permissions: `ls -ld ~/.ssh ~/.ssh/config ~/.ssh/id_ed25519*` (must be `700` for directory, `600` for private key and config).',
                'Inspect loaded agent identities: `ssh-add -l` to check whether too many keys are being offered automatically.',
                'On the server (via console or alternate access), inspect `sudo journalctl -u ssh -n 30 --no-pager` for `Authentication refused: bad ownership or modes`.',
            ],
            resolution:
                'Fix permissions locally (`chmod 700 ~/.ssh && chmod 600 ~/.ssh/id_* ~/.ssh/config`) and remotely (`chmod 700 ~/.ssh && chmod 600 ~/.ssh/authorized_keys`). Add `IdentityFile ~/.ssh/id_ed25519_<env>` and `IdentitiesOnly yes` to the host block in `~/.ssh/config` so SSH offers only the designated key.',
        },
        {
            id: 'broken-path-crlf-env-precedence',
            title: 'Scripts Fail with "$\\r: command not found", Missing Tools in CI, or Stale Env Vars',
            level: 'intermediate',
            symptom:
                'A bash script or Makefile target runs locally on one laptop but fails in CI or Linux containers with `/usr/bin/env: bash\\r: No such file or directory`, `command not found`, or wrong configuration values.',
            rootCause:
                'Three frequent workflow traps cause this: (1) Windows CRLF (`\\r\\n`) line endings committed to Git break Linux shebangs, (2) non-interactive shells skip `~/.bashrc` so tools installed only in interactive shell profiles are missing from `PATH`, and (3) a naive `source .env` overwrites environment variables injected by CI or the container runtime.',
            diagnosticSteps: [
                'Inspect line endings with `file scripts/deploy.sh` (look for `CRLF line terminators`) or `LC_ALL=C grep -n $\'\\r\' scripts/deploy.sh`.',
                'Compare interactive vs non-interactive `PATH` with `bash -lc \'echo $PATH\'` versus `env -i PATH=/usr/local/bin:/usr/bin:/bin bash -c \'command -v jq\'`.',
                'Check variable export and precedence with `env | grep -E "APP_ENV|PORT"` and trace script execution with `bash -x scripts/load-config.sh`.',
            ],
            resolution:
                'Enforce LF line endings repository-wide using `.gitattributes` (`* text=auto eol=lf` and `*.sh text eol=lf`), convert existing files with `dos2unix` or `sed -i \'s/\\r$//\'`, never clobber already-set environment variables when loading `.env`, and pin tool versions in a Devcontainer or Nix flake instead of relying on `~/.bashrc`.',
        },
        {
            id: 'yaml-indentation-type-coercion',
            title: 'Silent YAML Type-Coercion Bugs ("NO" -> false, Octal Modes, Float Versions)',
            level: 'intermediate',
            symptom:
                'A deployment manifest parses without syntax errors, yet country code `NO` becomes boolean `false`, version `3.10` becomes `3.1`, file mode `0755` becomes `493`, or an indented key silently attaches to the wrong parent block.',
            rootCause:
                'YAML 1.1 parsers coerce unquoted scalars (`yes`/`no`/`on`/`off` to booleans, leading-zero digits to octal, `3.10` to floats), and mixed tabs or two-space alignment mistakes shift keys into sibling objects without always failing schema-less parsers.',
            diagnosticSteps: [
                'Normalize and inspect the parsed types explicitly by converting YAML to JSON: `yq -o=json deploy/service.yaml | jq .`.',
                'Run `yamllint deploy/` to detect indentation mismatches, duplicate keys, trailing spaces, and truthy unquoted scalars.',
                'Check for hidden tab characters with `grep -Pn "\\t" deploy/service.yaml`.',
            ],
            resolution:
                'Always quote strings that look like booleans, versions, ports, or octal permissions (`country: "NO"`, `version: "3.10"`, `mode: "0755"`). Add `yamllint` with the `truthy` rule and JSON Schema validation into your `Makefile` `lint` target and pre-merge CI gate.',
        },
        {
            id: 'curl-tls-proxy-dns-mismatch',
            title: 'curl Fails with TLS Certificate Errors, Unexpected Proxy Routing, or Split-Horizon DNS',
            level: 'advanced',
            symptom:
                '`curl https://api.internal.example.com/health` works from a browser or one host, but fails from a CLI container or CI runner with `SSL certificate problem: self-signed certificate in certificate chain`, `502 Bad Gateway` from an unintended proxy, or connects to the public IP instead of the private load balancer.',
            rootCause:
                'CLI tools like `curl` rely on `HTTP_PROXY`/`HTTPS_PROXY`/`NO_PROXY` environment variables (where case sensitivity and missing domain suffixes cause internal traffic to hairpin through a corporate proxy), trust the OS CA bundle rather than browser-managed certificates, and require matching DNS + TLS SNI hostnames.',
            diagnosticSteps: [
                'Run `curl -v --trace-time https://api.internal.example.com/health` to inspect the resolved IP, proxy connection (`Uses proxy env variable`), TLS SNI server name, and presented certificate chain.',
                'Check all proxy variables in both upper and lower case: `env | grep -i proxy`.',
                'Test bypassing the proxy (`curl --noproxy "*" -v ...`) and pinning a specific private IP without breaking TLS SNI (`curl -v --resolve api.internal.example.com:443:10.20.1.50 https://api.internal.example.com/health`).',
                'Verify the certificate chain against the custom CA bundle with `openssl s_client -connect 10.20.1.50:443 -servername api.internal.example.com -showcerts`.',
            ],
            resolution:
                'Add internal domains and CIDRs cleanly to both `NO_PROXY` and `no_proxy` (e.g., `.internal.example.com,localhost,127.0.0.1`). Install the internal root CA into the OS trust store (`update-ca-certificates`) or configure `SSL_CERT_FILE` / `CURL_CA_BUNDLE` rather than bypassing security with `curl -k` (`--insecure`).',
        },
    ],
    interviewQuestions: [
        {
            id: 'iq-devops-streams-pipefail',
            level: 'beginner',
            question:
                'How do stdin, stdout, stderr, exit codes, and pipes work together in UNIX CLI workflows, and why is `set -o pipefail` critical in automation?',
            answer:
                'Every UNIX process starts with three standard file descriptors: FD 0 (`stdin`) for input, FD 1 (`stdout`) for normal data output, and FD 2 (`stderr`) for diagnostics and errors. A pipe (`cmd1 | cmd2`) connects `cmd1`’s `stdout` directly to `cmd2`’s `stdin` while keeping `stderr` separate so error messages do not corrupt downstream parsers like `jq`. By default in Bash, a pipeline returns only the exit status of the *last* command—so `curl_that_fails | jq .` can exit `0` if `jq` succeeds on empty input. Enabling `set -euo pipefail` makes the pipeline return the exit status of the rightmost failing command, ensuring CI jobs and scripts fail loudly instead of silently deploying empty or partial data.',
            followUp:
                'When writing a CLI script meant to be piped into `jq`, where should progress logs and warnings be written?',
        },
        {
            id: 'iq-devops-calms-feedback',
            level: 'beginner',
            question:
                'What does the CALMS framework represent in DevOps, and why does adopting new tools alone rarely improve delivery speed or reliability?',
            answer:
                'CALMS stands for Culture, Automation, Lean, Measurement, and Sharing. Automation without the other four pillars simply speeds up broken processes—for instance, automating deployments while keeping manual ticket handoffs, huge infrequent batches, or siloed on-call ownership still produces long queues and brittle releases. Real DevOps pairs automation with Lean small-batch flow, shared accountability between build and run, objective Measurement of delivery and reliability outcomes, and blameless Sharing of postmortems and runbooks.',
            followUp:
                'Give an example of a right-to-left feedback loop that catches a defect in minutes instead of weeks.',
        },
        {
            id: 'iq-devops-twelve-factor',
            level: 'intermediate',
            question:
                'Explain Twelve-Factor Configuration (Factor III) and Build/Release/Run separation (Factor V), and how they eliminate environment drift.',
            answer:
                'Factor III requires storing everything that varies between environments (database URLs, credentials, external endpoints, feature flags) in environment variables rather than hardcoding them in code or checking secrets into Git. Factor V separates the delivery lifecycle into three strict stages: Build compiles code and dependencies into a single immutable artifact, Release combines that immutable artifact with environment-specific configuration, and Run executes stateless processes from that release. Because the exact same built artifact moves from staging to production with only configuration changing, differences discovered in production cannot stem from recompiling different dependencies.',
            followUp:
                'How should an application behave at startup if a required environment variable is missing or malformed?',
        },
        {
            id: 'iq-devops-curl-debugging',
            level: 'intermediate',
            question:
                'When an HTTP API request fails or responds slowly, how do you use `curl` to isolate DNS, TCP, TLS, proxy, and backend application latency?',
            answer:
                'Use `curl -v` together with a `-w` timing format (`time_namelookup`, `time_connect`, `time_appconnect`, `time_starttransfer`, `time_total`, and `http_code`). A high `time_namelookup` points to DNS resolution issues; a gap between `time_namelookup` and `time_connect` indicates TCP routing, firewall drops, or proxy stalls; a slow `time_appconnect` points to TLS handshake or certificate verification latency; and a long gap between `time_appconnect` and `time_starttransfer` (TTFB) isolates slow server-side processing or upstream database queries. You can also use `--resolve host:443:IP` to test a specific backend node while keeping TLS SNI and the `Host` header intact.',
            followUp:
                'Why is passing `-H "Host: example.com"` to an IP URL insufficient when testing HTTPS endpoints with SNI?',
        },
        {
            id: 'iq-devops-dora-balance',
            level: 'advanced',
            question:
                'How do the four DORA metrics balance delivery throughput against operational stability, and what happens if an organization optimizes only one of them?',
            answer:
                'DORA tracks two throughput metrics—Deployment Frequency and Lead Time for Changes—paired with two stability metrics—Change Failure Rate and Failed Deployment Recovery Time (plus rework rate in recent DORA research). They act as natural counterbalances: pushing Deployment Frequency up by skipping tests or reviews drives Change Failure Rate up and swamps teams in incidents; conversely, trying to drive Change Failure Rate to zero with heavy manual change-advisory boards slows Lead Time and creates massive, high-risk release batches. High-performing teams improve both sides simultaneously through small batches, Trunk-Based Development, automated tests, progressive rollouts, and fast rollbacks.',
            followUp:
                'How would you instrument Lead Time for Changes accurately without asking developers to manually fill out spreadsheets?',
        },
        {
            id: 'iq-devops-reproducible-envs',
            level: 'advanced',
            question:
                'Compare ad-hoc workstation setup scripts, Devcontainers, and Nix flakes for keeping local development and CI environments aligned.',
            answer:
                'Ad-hoc setup scripts (`install.sh` running `brew`/`apt` unpinned) are quick to write initially but drift over time as upstream packages change and leave residual state on host machines. Devcontainers package the OS userland, pinned tools, container environment, and IDE extensions inside an OCI image defined in `.devcontainer/devcontainer.json`, giving strong cross-OS isolation (macOS, Linux, Windows/WSL) with minimal learning curve, though they rely on a container runtime. Nix flakes (`flake.nix` + `flake.lock`) provide cryptographic, bit-for-bit reproducible dependency trees natively on Linux and macOS (and inside containers/CI) without container overhead, at the cost of a steeper learning curve. Many mature teams combine them: a `flake.nix` (or pinned tool manifest) consumed both directly via `direnv` and inside a Devcontainer and CI runner.',
            followUp:
                'What role does a unified `Makefile` or `justfile` still play even after a team adopts Devcontainers or Nix?',
        },
    ],
    resources: [
        {
            title: 'The Twelve-Factor App',
            url: 'https://12factor.net/',
            type: 'spec',
            description:
                'Foundational methodology for building portable, stateless, cloud-ready applications with strict build/release/run and config separation.',
        },
        {
            title: 'DORA — Four Keys & DevOps Capabilities Guide',
            url: 'https://dora.dev/guides/dora-metrics-four-keys/',
            type: 'docs',
            description:
                'Official DORA research guide detailing Deployment Frequency, Lead Time for Changes, Change Failure Rate, and Recovery Time.',
        },
        {
            title: 'MIT — The Missing Semester of Your CS Education',
            url: 'https://missing.csail.mit.edu/',
            type: 'course',
            description:
                'Practical MIT lecture series covering shell tools, data wrangling, command-line environments, version control, and debugging workflows.',
        },
        {
            title: 'OpenSSH ssh_config(5) Manual',
            url: 'https://man.openbsd.org/ssh_config',
            type: 'docs',
            description:
                'Authoritative reference for ~/.ssh/config directives including ProxyJump, ControlMaster, IdentitiesOnly, StrictHostKeyChecking, and forwarding options.',
        },
        {
            title: 'jq Official Manual',
            url: 'https://jqlang.org/manual/',
            type: 'docs',
            description:
                'Complete syntax and filter reference for querying, transforming, and formatting JSON streams from the command line.',
        },
        {
            title: 'Everything curl',
            url: 'https://everything.curl.dev/',
            type: 'book',
            description:
                'Comprehensive open book by curl’s creator covering HTTP, TLS, proxies, DNS resolution, timing diagnostics, and scripting flags.',
        },
        {
            title: 'Development Containers Specification',
            url: 'https://containers.dev/implementors/spec/',
            type: 'spec',
            description:
                'Open specification for devcontainer.json, Dev Container Features, lifecycle hooks, and reproducible containerized workspaces.',
        },
        {
            title: 'Semantic Versioning 2.0.0 Specification',
            url: 'https://semver.org/',
            type: 'spec',
            description:
                'Canonical specification defining MAJOR.MINOR.PATCH version increments, pre-release identifiers, and build metadata.',
        },
        {
            title: 'Martin Fowler — Patterns for Managing Source Code Branches',
            url: 'https://martinfowler.com/articles/branching-patterns.html',
            type: 'article',
            description:
                'Deep architectural comparison of Trunk-Based Development, Continuous Integration, Feature Flags, and long-lived branching models like GitFlow.',
        },
    ],
};
