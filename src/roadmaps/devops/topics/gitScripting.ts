import type { RoadmapTopic } from '../../../types/roadmap';

export const gitScriptingTopic: RoadmapTopic = {
    id: 'git-scripting',
    order: 3,
    phase: 'Phase 1 · Foundations',
    title: 'Git, Shell & Automation Scripting',
    shortTitle: 'Git & Scripting',
    tagline:
        'Turn repetitive operational toil into versioned, defensive, idempotent automation across Git, Bash, Python, and Go.',
    estimatedWeeks: '3–4 weeks',
    overview:
        'Every reliable engineering platform rests on disciplined source control and rock-solid automation glue. Teams treat infrastructure, pipelines, and runbooks as versioned software using trunk-based Git workflows, cryptographic commit signing, and shift-left pre-commit guardrails. Beyond version control, daily operational work bridges systems across three layers: defensive Bash with jq, yq, awk, and ripgrep handles host and CI orchestration; Python (with uv, typer, pydantic, httpx, boto3, and structlog) powers schema-validated API and cloud automation; and Go delivers fast, zero-dependency concurrent CLIs for minimal containers and fleet operations.',
    foundationalOutcome:
        'Works cleanly in a trunk-based Git workflow with short-lived branches, Conventional Commits, and focused pull requests; writes ShellCheck-clean defensive Bash scripts using strict mode, proper quoting, and EXIT traps; extracts and aggregates structured JSON, YAML, and log streams with jq, yq, awk, sed, and ripgrep.',
    intermediateOutcome:
        'Navigates Git internals confidently to run interactive rebases, recover lost commits via reflog, isolate regressions with automated git bisect, juggle parallel worktrees, and remediate leaked secrets; enforces pre-commit and BATS test guardrails; builds tested, retry-safe Python ops CLIs using uv, typer, httpx, boto3, and structlog.',
    advancedOutcome:
        'Architects idempotent, declarative reconciliation tools with typed Pydantic schemas, bounded concurrency, jittered exponential backoff honoring Retry-After, and structured JSON telemetry; ships cross-compiled, context-aware Go static CLIs for distroless containers and fleet probing; operates Git at scale with signed provenance, sparse checkouts, and automated release pipelines.',
    prerequisites: [
        'Linux CLI navigation, file permissions, exit codes, pipes, and stream redirection',
        'Working familiarity with HTTP status codes, REST APIs, and JSON/YAML syntax',
        'Comfort editing configuration files and running commands in a local terminal',
    ],
    coreTools: [
        'git',
        'git-filter-repo',
        'pre-commit',
        'gitleaks',
        'bash',
        'shellcheck',
        'shfmt',
        'bats',
        'ripgrep',
        'jq',
        'yq',
        'awk',
        'sed',
        'python',
        'uv',
        'typer',
        'pydantic',
        'httpx',
        'boto3',
        'structlog',
        'go',
    ],
    skills: [
        {
            id: 'git-branching-trunk',
            title: 'Git Fundamentals, Trunk-Based Branching & Pull Requests',
            level: 'beginner',
            estimatedHours: 8,
            summary:
                'Adopt high-velocity, low-drift Git practices centered on atomic commits, short-lived branches, Conventional Commits, and disciplined code reviews.',
            keyPoints: [
                'Distinguish clearly between the working tree, the staging index (.git/index), local commits, and remote-tracking refs (origin/main).',
                'Use Trunk-Based Development (short-lived branches merged frequently into main behind feature flags) instead of long-lived branches that accumulate merge conflicts.',
                'Write atomic commits following Conventional Commits (feat:, fix:, chore:, refactor:, ci:) to power automated changelogs and semantic versioning.',
                'Configure global .gitconfig defaults cleanly: pull.rebase = true, fetch.prune = true, init.defaultBranch = main, and rerere.enabled = true.',
                'Keep PRs focused and reviewable, preferring squash-and-merge or fast-forward merges so main history stays linear and easy to audit during incidents.',
            ],
            commandsOrTools: [
                'git switch -c',
                'git add -p',
                'git pull --rebase',
                'git log --oneline --graph',
                'git revert',
            ],
        },
        {
            id: 'defensive-bash-shellcheck',
            title: 'Defensive Bash Scripting, Traps & ShellCheck Discipline',
            level: 'beginner',
            estimatedHours: 10,
            summary:
                'Write fail-fast, POSIX-aware Bash scripts that never silently corrupt state, leak temp files, or break on spaces in filenames.',
            keyPoints: [
                'Start scripts with #!/usr/bin/env bash, set -Eeuo pipefail, and IFS=$\'\\n\\t\' so unset variables, command failures, and broken pipes abort immediately.',
                'Always double-quote expansions ("${var}") and store dynamic argument lists in Bash arrays rather than flat strings to prevent word-splitting and globbing bugs.',
                'Create temporary workspaces via mktemp -d and guarantee cleanup on success, error, or SIGINT/SIGTERM using trap cleanup EXIT.',
                'Know set -e edge cases: commands inside if conditions, || lists, grep returning 1 on no matches, and arithmetic ((count++)) when count is 0 behave unexpectedly unless guarded.',
                'Lint every script with shellcheck and enforce consistent formatting with shfmt in both local editors and CI pipelines.',
            ],
            commandsOrTools: [
                'set -Eeuo pipefail',
                'trap cleanup EXIT',
                'mktemp -d',
                'shellcheck -s bash',
                'shfmt -i 4 -ci',
            ],
        },
        {
            id: 'text-json-yaml-streams',
            title: 'Text Processing & Structured Data Streams (rg, awk, sed, jq, yq)',
            level: 'beginner',
            estimatedHours: 8,
            summary:
                'Search, transform, and aggregate raw logs alongside structured JSON and YAML API payloads safely from the command line.',
            keyPoints: [
                'Never parse JSON or YAML with grep/sed/awk regexes; use jq for JSON and mikefarah/yq for YAML manifests, Helm values, and CI workflows.',
                'Use jq -er (exit-status plus raw output) and the alternative operator (//) so missing fields fail explicitly or fall back cleanly.',
                'Pass shell variables into jq via --arg / --argjson and into awk via -v instead of interpolating untrusted strings inside filter expressions.',
                'Use ripgrep (rg) for fast recursive log/code search, awk associative arrays for single-pass log aggregation, and sed -E for targeted line transforms.',
                'Process arbitrary filenames safely across pipelines using find -print0 | xargs -0 or while IFS= read -r -d \'\' loops.',
            ],
            commandsOrTools: [
                'rg',
                'jq -er',
                'yq -i',
                'awk -v',
                'sed -E',
                'find -print0 | xargs -0',
            ],
        },
        {
            id: 'git-recovery-bisect',
            title: 'Git Internals, Interactive Rebase, Bisect, Reflog & Worktrees',
            level: 'intermediate',
            estimatedHours: 10,
            summary:
                'Master the content-addressed Git object model to perform surgical history cleanup, O(log n) regression hunting, parallel hotfixes, and incident recovery.',
            keyPoints: [
                'Understand Git internals: immutable blobs, trees, and commits stored under .git/objects, addressed by cryptographic hashes and referenced by lightweight pointers.',
                'Use interactive rebase (git rebase -i --autosquash) to curate local commits before review, and git push --force-with-lease --force-if-includes instead of bare --force.',
                'Isolate regressions across hundreds of commits in O(log n) steps using git bisect start/bad/good and fully automated git bisect run ./verify.sh.',
                'Recover orphaned commits or deleted branches after a bad git reset --hard using git reflog and git cherry-pick.',
                'Use git worktree add to inspect a hotfix or run long test suites in a parallel checkout without stashing half-finished work, and sign commits with SSH (gpg.format = ssh) or GPG keys.',
                'Follow the real incident response for a committed secret: revoke and rotate the credential first, then purge history with git-filter-repo rather than a follow-up git rm.',
            ],
            commandsOrTools: [
                'git cat-file -p',
                'git rebase -i --autosquash',
                'git bisect run',
                'git reflog',
                'git worktree',
                'git commit -S',
                'git-filter-repo',
            ],
        },
        {
            id: 'idempotency-testing-hooks',
            title: 'Pre-Commit Guardrails, Shell Testing & Safe Execution',
            level: 'intermediate',
            estimatedHours: 8,
            summary:
                'Catch secrets and syntax bugs before commits leave the laptop, verify shell scripts with automated tests, and protect scheduled jobs from overlapping runs.',
            keyPoints: [
                'Version-control team-wide local checks in .pre-commit-config.yaml (gitleaks, shellcheck, shfmt, ruff, yamllint, conventional-pre-commit) and mirror them as mandatory CI checks since --no-verify can bypass local hooks.',
                'Write automated unit and integration tests for Bash scripts using BATS (Bash Automated Testing System) with mocked binaries on PATH.',
                'Wrap scheduled cron and systemd jobs in kernel advisory locks (flock -n) so slow executions never overlap and corrupt shared state.',
                'Support --dry-run and deterministic exit codes in every operational script so operators can preview side effects before mutating environments.',
                'Separate pure parsing/formatting helpers from side-effecting commands so automation can be verified locally without touching live infrastructure.',
            ],
            commandsOrTools: [
                'pre-commit run --all-files',
                'gitleaks protect --staged',
                'bats',
                'flock -n',
                '--dry-run',
            ],
        },
        {
            id: 'python-ops-automation',
            title: 'Python Automation CLIs with uv, typer, httpx, boto3 & structlog',
            level: 'intermediate',
            estimatedHours: 14,
            summary:
                'Graduate beyond Bash when operational scripts require rich branching, HTTP timeouts, cloud SDK pagination, structured logging, and fast unit tests.',
            keyPoints: [
                'Use uv for reproducible environments, lockfiles (uv.lock), rapid CI setup, and self-contained standalone ops scripts via PEP 723 inline metadata (uv run --script).',
                'Build ergonomic internal CLIs with typer or click exposing typed options, --dry-run/--apply toggles, --json output modes, and clean non-zero exit codes.',
                'Prefer httpx over legacy requests for explicit connect/read timeouts, HTTP/2, connection pooling, and MockTransport testability.',
                'Use boto3 paginators, waiters, and botocore.config.Config(retries={"mode": "adaptive"}) so cloud audits never truncate silently at 1,000 items or crash on API throttling.',
                'Emit machine-parseable JSON logs with structlog and enforce code quality via ruff, mypy/pyright, and pytest.',
            ],
            commandsOrTools: [
                'uv run --script',
                'uv sync --frozen',
                'typer',
                'httpx',
                'boto3',
                'structlog',
                'ruff',
                'pytest',
            ],
        },
        {
            id: 'typed-resilient-python-automation',
            title: 'Idempotent Reconciliation, Typed Schemas & Resilient Retries',
            level: 'advanced',
            estimatedHours: 12,
            summary:
                'Design production-grade Python automation that validates untrusted configs strictly, converges state safely under partial failures, and respects rate limits.',
            keyPoints: [
                'Validate CLI configs, YAML manifests, and external API responses at the boundary with Pydantic models so malformed payloads fail fast with clear diagnostics.',
                'Implement declarative read-diff-apply reconciliation loops and pass API Idempotency-Key headers so re-running an interrupted job converges safely without duplicates.',
                'Handle transient failures (HTTP 429/500/502/503/504, transport resets) with bounded exponential backoff, random jitter to prevent thundering herds, and Retry-After header support.',
                'Bound parallel API fan-out using asyncio.Semaphore or ThreadPoolExecutor worker limits so automation never exhausts rate quotas or file descriptors.',
                'Write deterministic offline tests using respx and moto covering retry exhaustion, partial failure recovery, and idempotent second-run no-ops.',
            ],
            commandsOrTools: [
                'pydantic',
                'tenacity',
                'asyncio.Semaphore',
                'respx',
                'moto',
                'mypy --strict',
            ],
        },
        {
            id: 'go-ops-clis',
            title: 'Production Go Automation CLIs & Concurrent Fleet Tooling',
            level: 'advanced',
            estimatedHours: 14,
            summary:
                'Build statically compiled, context-aware Go operational binaries with bounded concurrency and structured logging for distroless containers and fleet probes.',
            keyPoints: [
                'Recognize when Go outperforms Python: single static binaries with zero runtime drift, sub-10ms startup in CI and initContainers, and low-memory high-concurrency probing.',
                'Structure multi-command tools cleanly with cobra (or stdlib flag for focused utilities) and emit structured JSON logs via stdlib log/slog.',
                'Propagate context.Context with explicit per-request deadlines and signal.NotifyContext so Ctrl-C or pod SIGTERM cancels and drains in-flight work cleanly.',
                'Bound concurrent network or SSH fan-out using golang.org/x/sync/errgroup with SetLimit(n), and always set explicit http.Client timeouts and close response bodies.',
                'Write table-driven tests with net/http/httptest and cross-compile reproducible binaries with CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -trimpath -ldflags="-s -w".',
            ],
            commandsOrTools: [
                'go build',
                'cobra',
                'log/slog',
                'signal.NotifyContext',
                'errgroup.SetLimit',
                'golangci-lint',
            ],
        },
        {
            id: 'git-supply-chain-monorepo-scale',
            title: 'Git at Scale: Signed Provenance, Sparse Checkouts & Repo Automation',
            level: 'advanced',
            estimatedHours: 10,
            summary:
                'Operate Git safely across large repositories and automated release pipelines with cryptographic verification, partial clones, and custom plumbing.',
            keyPoints: [
                'Verify commit and tag provenance locally and in CI using SSH allowedSignersFile, GPG keyrings, or keyless Sigstore gitsign tied to OIDC identities.',
                'Accelerate CI checkouts on large monorepos using blobless partial clones (git clone --filter=blob:none), shallow fetches, and cone-mode git sparse-checkout.',
                'Automate semantic releases, changelogs, and signed tags directly from Conventional Commits without manual version bumps or long-lived release branches.',
                'Use Git plumbing commands (git rev-parse, git merge-base, git diff-tree, git ls-remote) instead of porcelain output in scripts so CI automation never breaks across Git upgrades.',
                'Configure merge queues, CODEOWNERS, and branch rulesets to prevent broken mainlines under high commit concurrency.',
            ],
            commandsOrTools: [
                'git clone --filter=blob:none',
                'git sparse-checkout',
                'git verify-commit',
                'git rev-parse',
                'git merge-base',
                'gitsign',
            ],
        },
    ],
    examples: [
        {
            id: 'defensive-bash-backup',
            title: 'Defensive Bash Backup & Health-Check Script',
            level: 'beginner',
            language: 'bash',
            filename: 'scripts/pg-backup-verify.sh',
            description:
                'A ShellCheck-clean backup script demonstrating strict mode, safe IFS, mktemp isolation, EXIT and signal traps, dependency validation, checksum verification, and structured stderr logging.',
            code: `#!/usr/bin/env bash
set -Eeuo pipefail
IFS=$'\\n\\t'

SCRIPT_NAME="$(basename "\${BASH_SOURCE[0]}")"
readonly SCRIPT_NAME
readonly BACKUP_DIR="\${BACKUP_DIR:-/var/backups/postgres}"
readonly DB_NAME="\${1:?Usage: \${SCRIPT_NAME} <db_name> [health_url]}"
readonly HEALTH_URL="\${2:-}"

WORKDIR="$(mktemp -d)"
readonly WORKDIR

log() {
    printf '%s [%s] %s\\n' "$(date -u +'%Y-%m-%dT%H:%M:%SZ')" "$1" "$2" >&2
}

cleanup() {
    local exit_code=$?
    rm -rf -- "\${WORKDIR}"
    if [[ \${exit_code} -ne 0 ]]; then
        log "ERROR" "Backup aborted (exit=\${exit_code}, line=\${BASH_LINENO[0]})"
    fi
    exit "\${exit_code}"
}
trap cleanup EXIT
trap 'log "WARN" "Interrupted by signal"; exit 130' INT TERM

require_cmds() {
    local cmd
    for cmd in "$@"; do
        command -v "\${cmd}" >/dev/null 2>&1 || {
            log "FATAL" "Missing required command: \${cmd}"
            exit 127
        }
    done
}

main() {
    require_cmds pg_dump gzip sha256sum curl

    local ts archive tmp_archive
    ts="$(date -u +'%Y%m%dT%H%M%SZ')"
    tmp_archive="\${WORKDIR}/\${DB_NAME}-\${ts}.sql.gz"
    archive="\${BACKUP_DIR}/\${DB_NAME}-\${ts}.sql.gz"

    mkdir -p "\${BACKUP_DIR}"
    log "INFO" "Starting dump for database=\${DB_NAME}"

    # pipefail ensures a pg_dump failure is never masked by gzip succeeding
    pg_dump --no-owner --format=plain "\${DB_NAME}" | gzip -9 > "\${tmp_archive}"

    # Verify gzip integrity and write checksum before atomic move
    gzip -t "\${tmp_archive}"
    sha256sum "\${tmp_archive}" > "\${tmp_archive}.sha256"
    mv -- "\${tmp_archive}" "\${archive}"
    mv -- "\${tmp_archive}.sha256" "\${archive}.sha256"

    log "INFO" "Verified backup written to \${archive}"

    if [[ -n "\${HEALTH_URL}" ]]; then
        local -a curl_opts=(--silent --show-error --fail --max-time 10 --retry 3)
        curl "\${curl_opts[@]}" -X POST "\${HEALTH_URL}" >/dev/null
        log "INFO" "Notified heartbeat endpoint"
    fi
}

main "$@"`,
        },
        {
            id: 'jq-curl-ci-audit',
            title: 'GitHub Actions Failure-Rate Audit with curl, jq & awk',
            level: 'beginner',
            language: 'bash',
            filename: 'scripts/ci-audit.sh',
            description:
                'Queries the GitHub Actions REST API with explicit timeouts, extracts completed workflow runs safely via jq @tsv, and summarizes per-workflow failure rates in a single awk pass.',
            code: `#!/usr/bin/env bash
set -Eeuo pipefail
IFS=$'\\n\\t'

: "\${GITHUB_TOKEN:?Set GITHUB_TOKEN with actions:read scope}"
readonly REPO="\${1:?Usage: $0 <owner/repo> [per_page]}"
readonly PER_PAGE="\${2:-50}"

response="$(
    curl --silent --show-error --fail-with-body --max-time 15 \\
        -H "Accept: application/vnd.github+json" \\
        -H "Authorization: Bearer \${GITHUB_TOKEN}" \\
        -H "X-GitHub-Api-Version: 2022-11-28" \\
        "https://api.github.com/repos/\${REPO}/actions/runs?status=completed&per_page=\${PER_PAGE}"
)"

# Emit tab-separated: workflow_name, conclusion, html_url (safe defaults via //)
printf '%s\\n' "\${response}" \\
    | jq -er '
            .workflow_runs[]
            | [(.name // "unknown"), (.conclusion // "unknown"), .html_url]
            | @tsv
        ' \\
    | awk -F'\\t' '
            {
                total[$1]++
                if ($2 == "failure") {
                    failed[$1]++
                    last_fail[$1] = $3
                }
            }
            END {
                printf "%-32s %6s %6s %8s  %s\\n", "WORKFLOW", "RUNS", "FAILS", "FAIL_%", "LAST_FAILURE"
                for (wf in total) {
                    f = failed[wf] + 0
                    pct = (f / total[wf]) * 100
                    printf "%-32s %6d %6d %7.1f%%  %s\\n", wf, total[wf], f, pct, (last_fail[wf] ? last_fail[wf] : "-")
                }
            }
        ' | sort -k4 -rn`,
        },
        {
            id: 'pre-commit-config',
            title: 'Shift-Left Pre-Commit & Git Hooks Repository Layout',
            level: 'intermediate',
            language: 'yaml',
            filename: '.pre-commit-config.yaml',
            description:
                'Blocks leaked secrets, invalid YAML/JSON, ShellCheck warnings, unformatted Bash/Python, and non-conventional commit messages locally and in CI.',
            fileTree: {
                title: 'Ops Repository Guardrail Layout',
                root: 'platform-scripts/',
                caption: 'Local pre-commit hooks paired with matching CI checks and BATS shell tests.',
                nodes: [
                    {
                        name: '.pre-commit-config.yaml',
                        kind: 'file',
                        highlight: true,
                        comment: 'Pinned hook versions for secrets, shell, Python & commit-msg',
                    },
                    {
                        name: '.gitleaks.toml',
                        kind: 'file',
                        comment: 'Custom secret rules and audited allowlist paths',
                    },
                    {
                        name: '.shellcheckrc',
                        kind: 'file',
                        comment: 'Shared ShellCheck defaults (shell=bash, external-sources=true)',
                    },
                    {
                        name: '.github',
                        kind: 'folder',
                        children: [
                            {
                                name: 'workflows',
                                kind: 'folder',
                                children: [
                                    {
                                        name: 'lint-and-test.yml',
                                        kind: 'file',
                                        comment: 'Enforces identical pre-commit + BATS checks on every PR',
                                    },
                                ],
                            },
                        ],
                    },
                    {
                        name: 'scripts',
                        kind: 'folder',
                        children: [
                            { name: 'pg-backup-verify.sh', kind: 'file' },
                            { name: 'ci-audit.sh', kind: 'file' },
                        ],
                    },
                    {
                        name: 'tests',
                        kind: 'folder',
                        children: [
                            {
                                name: 'pg-backup-verify.bats',
                                kind: 'file',
                                comment: 'BATS unit tests with stubbed pg_dump and curl on PATH',
                            },
                        ],
                    },
                ],
            },
            code: `default_install_hook_types: [pre-commit, commit-msg]
fail_fast: false

repos:
    - repo: https://github.com/pre-commit/pre-commit-hooks
      rev: v5.0.0
      hooks:
          - id: check-yaml
            args: [--allow-multiple-documents]
          - id: check-json
          - id: check-merge-conflict
          - id: end-of-file-fixer
          - id: trailing-whitespace
          - id: check-executables-have-shebangs
          - id: detect-private-key

    - repo: https://github.com/gitleaks/gitleaks
      rev: v8.21.2
      hooks:
          - id: gitleaks
            name: Block secrets with Gitleaks

    - repo: https://github.com/shellcheck-py/shellcheck-py
      rev: v0.10.0.1
      hooks:
          - id: shellcheck
            args: [--severity=warning]

    - repo: https://github.com/scop/pre-commit-shfmt
      rev: v3.10.0-1
      hooks:
          - id: shfmt
            args: [-i, "4", -ci, -w]

    - repo: https://github.com/astral-sh/ruff-pre-commit
      rev: v0.8.4
      hooks:
          - id: ruff
            args: [--fix]
          - id: ruff-format

    - repo: https://github.com/compilerla/conventional-pre-commit
      rev: v3.6.0
      hooks:
          - id: conventional-pre-commit
            stages: [commit-msg]
            args: [feat, fix, chore, docs, refactor, ci, test]`,
        },
        {
            id: 'git-bisect-and-worktree-script',
            title: 'Automated git bisect Harness with Exit-125 Skip Handling',
            level: 'intermediate',
            language: 'bash',
            filename: 'scripts/bisect-verify.sh',
            description:
                'A runnable verification script for `git bisect run` that returns exit code 125 for unbuildable intermediate commits so Git skips them automatically without aborting the binary search.',
            code: `#!/usr/bin/env bash
set -Eeuo pipefail

# Usage:
#   git bisect start HEAD v2.4.0
#   git bisect run ./scripts/bisect-verify.sh
#   git bisect reset

readonly TARGET_PKG="./internal/health"
readonly TARGET_TEST="TestStatus204IsHealthy"

# If this historical commit does not even compile, exit 125 to tell git bisect to skip it
if ! go test -c "\${TARGET_PKG}" -o /dev/null >/dev/null 2>&1; then
    printf 'bisect-skip: commit %s failed to compile\\n' "$(git rev-parse --short HEAD)" >&2
    exit 125
fi

# Exit 0 marks the commit GOOD; exit 1 marks it BAD
if go test -count=1 -run "^\${TARGET_TEST}$" "\${TARGET_PKG}" >/dev/null 2>&1; then
    exit 0
fi

exit 1`,
        },
        {
            id: 'python-ops-cli',
            title: 'Typed, Retry-Safe & Idempotent Python Ops CLI',
            level: 'advanced',
            language: 'python',
            filename: 'src/ops_audit/cli.py',
            description:
                'Production-structured Python automation CLI using uv, Typer, Pydantic validation, jittered exponential backoff honoring Retry-After, paginated AWS S3 reconciliation, --dry-run safety, and JSON structlog telemetry.',
            fileTree: {
                title: 'Clean Python Automation CLI Layout',
                root: 'ops-audit/',
                caption: 'Separates typed schemas, retry transport, reconciliation logic, and offline unit tests.',
                nodes: [
                    { name: 'pyproject.toml', kind: 'file', comment: 'Project metadata, uv/ruff/mypy/pytest config' },
                    { name: 'uv.lock', kind: 'file', comment: 'Pinned deterministic dependency graph' },
                    {
                        name: 'src',
                        kind: 'folder',
                        children: [
                            {
                                name: 'ops_audit',
                                kind: 'folder',
                                children: [
                                    { name: '__init__.py', kind: 'file' },
                                    { name: 'cli.py', kind: 'file', highlight: true, comment: 'Typer entrypoints and --dry-run flags' },
                                    { name: 'models.py', kind: 'file', comment: 'Pydantic config and API response schemas' },
                                    { name: 'retry.py', kind: 'file', comment: 'Jittered backoff + Retry-After wrapper' },
                                    { name: 'reconcile.py', kind: 'file', comment: 'Pure diff engine for idempotent state convergence' },
                                ],
                            },
                        ],
                    },
                    {
                        name: 'tests',
                        kind: 'folder',
                        children: [
                            { name: 'test_retry.py', kind: 'file', comment: 'respx tests for 429/503 retries & exhaustion' },
                            { name: 'test_reconcile.py', kind: 'file', comment: 'moto tests verifying idempotent second-run no-op' },
                        ],
                    },
                ],
            },
            code: `#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12"
# dependencies = [
#   "boto3>=1.35,<2",
#   "httpx>=0.28,<1",
#   "pydantic>=2.10,<3",
#   "structlog>=24.4,<26",
#   "typer>=0.15,<1",
# ]
# ///

from __future__ import annotations

import random
import time
from typing import Annotated

import boto3
import httpx
import structlog
import typer
from botocore.config import Config
from pydantic import BaseModel, Field, HttpUrl

structlog.configure(
    processors=[
        structlog.processors.TimeStamper(fmt="iso", utc=True),
        structlog.processors.add_log_level,
        structlog.processors.JSONRenderer(),
    ]
)
log = structlog.get_logger()
app = typer.Typer(help="Idempotent cloud & HTTP operational audit CLI.")

RETRYABLE_STATUS = {429, 500, 502, 503, 504}


class ProbeResult(BaseModel):
    url: HttpUrl
    status_code: int = Field(ge=100, le=599)
    latency_ms: float = Field(ge=0.0)
    ok: bool


def get_with_backoff(
    client: httpx.Client,
    url: str,
    max_attempts: int = 4,
    base_delay: float = 0.5,
) -> httpx.Response:
    for attempt in range(1, max_attempts + 1):
        try:
            resp = client.get(url)
            if resp.status_code not in RETRYABLE_STATUS or attempt == max_attempts:
                return resp

            retry_after = resp.headers.get("Retry-After")
            delay = (
                float(retry_after)
                if retry_after and retry_after.isdigit()
                else base_delay * (2 ** (attempt - 1)) + random.uniform(0, 0.25)
            )
            log.warning(
                "http_retry",
                url=url,
                status_code=resp.status_code,
                attempt=attempt,
                sleep_s=round(delay, 2),
            )
            time.sleep(delay)
        except httpx.TransportError as exc:
            if attempt == max_attempts:
                raise
            delay = base_delay * (2 ** (attempt - 1)) + random.uniform(0, 0.25)
            log.warning("http_transport_retry", url=url, error=str(exc), sleep_s=round(delay, 2))
            time.sleep(delay)

    raise RuntimeError("Unreachable retry loop exit")


@app.command()
def probe(
    urls: Annotated[list[str], typer.Argument(help="Health endpoints to check")],
    timeout: Annotated[float, typer.Option(help="Per-request timeout (seconds)")] = 5.0,
) -> None:
    failures = 0
    with httpx.Client(timeout=httpx.Timeout(timeout, connect=2.0), follow_redirects=True) as client:
        for url in urls:
            try:
                resp = get_with_backoff(client, url)
                result = ProbeResult(
                    url=url,
                    status_code=resp.status_code,
                    latency_ms=round(resp.elapsed.total_seconds() * 1000, 1),
                    ok=200 <= resp.status_code < 300,
                )
                log.info("endpoint_probed", **result.model_dump(mode="json"))
                if not result.ok:
                    failures += 1
            except httpx.HTTPError as exc:
                log.error("endpoint_error", url=url, error=str(exc))
                failures += 1

    if failures:
        raise typer.Exit(code=1)


@app.command("tag-untagged-buckets")
def tag_untagged_buckets(
    owner: Annotated[str, typer.Option(help="Required Owner tag value")],
    dry_run: Annotated[bool, typer.Option("--dry-run/--apply")] = True,
) -> None:
    s3 = boto3.client("s3", config=Config(retries={"max_attempts": 6, "mode": "adaptive"}))
    paginator = s3.get_paginator("list_buckets")

    for page in paginator.paginate():
        for bucket in page.get("Buckets", []):
            name = bucket["Name"]
            try:
                tags = {t["Key"]: t["Value"] for t in s3.get_bucket_tagging(Bucket=name)["TagSet"]}
            except s3.exceptions.ClientError as exc:
                if exc.response["Error"]["Code"] != "NoSuchTagSet":
                    raise
                tags = {}

            if tags.get("Owner") == owner:
                continue

            log.info("bucket_owner_tag_drift", bucket=name, owner=owner, dry_run=dry_run)
            if not dry_run:
                tags["Owner"] = owner
                tag_set = [{"Key": k, "Value": v} for k, v in sorted(tags.items())]
                s3.put_bucket_tagging(Bucket=name, Tagging={"TagSet": tag_set})


if __name__ == "__main__":
    app()`,
        },
        {
            id: 'go-concurrent-fleet-prober',
            title: 'Concurrent, Context-Aware Go Ops Prober CLI',
            level: 'advanced',
            language: 'go',
            filename: 'cmd/fleetprobe/main.go',
            description:
                'A zero-dependency Go CLI using signal.NotifyContext, errgroup.SetLimit, explicit HTTP timeouts, and stdlib log/slog to probe service fleets concurrently with graceful SIGTERM draining.',
            code: `package main

import (
	"context"
	"flag"
	"fmt"
	"io"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"sync/atomic"
	"syscall"
	"time"

	"golang.org/x/sync/errgroup"
)

func probeTarget(ctx context.Context, client *http.Client, target string, logger *slog.Logger) error {
	start := time.Now()
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, target, nil)
	if err != nil {
		return fmt.Errorf("build request %s: %w", target, err)
	}

	resp, err := client.Do(req)
	if err != nil {
		logger.Error("probe_failed", "url", target, "error", err.Error())
		return err
	}
	defer resp.Body.Close()
	_, _ = io.Copy(io.Discard, io.LimitReader(resp.Body, 4096))

	latencyMs := float64(time.Since(start).Microseconds()) / 1000.0
	ok := resp.StatusCode >= 200 && resp.StatusCode < 300
	logger.Info("probe_completed", "url", target, "status", resp.StatusCode, "latency_ms", latencyMs, "ok", ok)

	if !ok {
		return fmt.Errorf("unhealthy status %d from %s", resp.StatusCode, target)
	}
	return nil
}

func main() {
	concurrency := flag.Int("concurrency", 8, "maximum concurrent probes")
	timeout := flag.Duration("timeout", 5*time.Second, "per-request timeout")
	flag.Parse()

	targets := flag.Args()
	if len(targets) == 0 {
		fmt.Fprintln(os.Stderr, "usage: fleetprobe [--concurrency N] [--timeout 5s] <url>...")
		os.Exit(2)
	}

	logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	client := &http.Client{Timeout: *timeout}
	var failures atomic.Int64

	g, gctx := errgroup.WithContext(ctx)
	g.SetLimit(*concurrency)

	for _, target := range targets {
		t := target
		g.Go(func() error {
			reqCtx, cancel := context.WithTimeout(gctx, *timeout)
			defer cancel()
			if err := probeTarget(reqCtx, client, t, logger); err != nil {
				failures.Add(1)
			}
			return nil
		})
	}

	_ = g.Wait()
	if failures.Load() > 0 {
		os.Exit(1)
	}
}`,
        },
    ],
    labs: [
        {
            title: 'Harden a Fragile Bash Script & Build a Structured Log Pipeline',
            level: 'beginner',
            duration: '60 min',
            objective:
                'Eliminate classic shell failure modes (word splitting, silent pipe failures, leaked temp files) and replace fragile regex log scraping with jq and awk.',
            steps: [
                'Initialize a fresh Git repository on main with global pull.rebase=true and create test files containing spaces in their names (e.g., "app log 01.txt", "db dump 02.txt").',
                'Write an intentionally fragile script that loops with `for f in $(ls ...)`, archives via `tar | gzip`, writes to `/tmp/work` without cleanup, and skips variable quoting.',
                'Run `shellcheck -s bash` and `shfmt -d` against the script and inspect every reported SCxxxx warning (SC2045, SC2086, SC2155).',
                'Refactor the script with `set -Eeuo pipefail`, `IFS=$\'\\n\\t\'`, `mktemp -d`, `trap cleanup EXIT`, properly quoted Bash arrays, and zero ShellCheck warnings.',
                'Generate a sample JSON webhook payload and Nginx access log, then build a one-pass `jq -er --arg` and `awk` pipeline that summarizes HTTP 5xx counts per route.',
            ],
            verification:
                'Running `shellcheck -s bash scripts/*.sh` exits 0 with zero warnings, the script handles filenames with spaces cleanly without leaving `/tmp/tmp.*` directories behind, and the `jq`/`awk` pipeline produces deterministic counts.',
        },
        {
            title: 'Git History Surgery, Automated Bisect & Shift-Left Pre-Commit Guardrails',
            level: 'intermediate',
            duration: '75 min',
            objective:
                'Practice isolating regressions automatically with `git bisect run`, recovering dropped commits via `git reflog`, juggling hotfixes with `git worktree`, and blocking secrets locally via pre-commit.',
            steps: [
                'Create a repository with a small health-check test suite and generate 12 commits where commit #7 subtly introduces a regression (treating HTTP 204 as unhealthy) and commit #5 fails to compile.',
                'Write a bisect verifier script returning 0 (good), 1 (bad), or 125 (skip unbuildable), then run `git bisect start HEAD <initial-good-sha>` and `git bisect run ./scripts/bisect-verify.sh` to pinpoint commit #7 automatically.',
                'Practice recovery: create a throwaway branch with 2 commits, run `git reset --hard HEAD~2`, locate the orphaned SHA in `git reflog`, and restore it onto a new branch.',
                'Use `git worktree add -b hotfix/check ../repo-hotfix main` to apply and SSH-sign a fix in parallel without disturbing uncommitted edits in your primary directory.',
                'Add `.pre-commit-config.yaml` with `gitleaks`, `shellcheck-py`, `shfmt`, and `conventional-pre-commit`, install hooks via `pre-commit install`, and confirm committing a dummy AWS key (`AKIAIOSFODNN7EXAMPLE`) is blocked locally.',
            ],
            verification:
                '`git bisect run` identifies commit #7 in <= 4 iterations while skipping commit #5, `git reflog` restores the reset commits cleanly, `git worktree list` shows clean teardown after removal, and `pre-commit run --all-files` passes completely.',
        },
        {
            title: 'Build a Typed, Retry-Safe Python Ops CLI with uv & BATS Shell Tests',
            level: 'intermediate',
            duration: '90 min',
            objective:
                'Graduate a recurring operational workflow into a tested, idempotent `uv` Python CLI with Pydantic validation, jittered backoff, structured JSON logging, and BATS tests for its shell wrapper.',
            steps: [
                'Scaffold a project with `uv init`, `typer`, `pydantic`, `httpx`, `structlog`, `ruff`, `mypy`, and `pytest` + `respx` in `pyproject.toml`.',
                'Implement a CLI command that validates target definitions via Pydantic models, probes endpoints with explicit timeouts, and retries HTTP 429/503 responses using jittered exponential backoff honoring `Retry-After`.',
                'Add a declarative `--dry-run/--apply` reconciliation subcommand that reads existing state first and skips already-converged resources.',
                'Write `pytest` + `respx` tests simulating two HTTP 429 responses followed by 200 OK, permanent 503 exhaustion, and an idempotent second run that performs zero mutating calls.',
                'Write a thin Bash cron wrapper using `flock -n` and add a BATS test file (`tests/wrapper.bats`) that verifies lock contention and exit-code propagation.',
            ],
            verification:
                '`uv run ruff check .`, `uv run mypy src`, `uv run pytest -q`, and `bats tests/` all pass cleanly, and running the CLI outputs valid JSON lines parseable by `jq .`.',
        },
        {
            title: 'Ship a Zero-Dependency Concurrent Go Fleet CLI for Distroless Containers',
            level: 'advanced',
            duration: '120 min',
            objective:
                'Engineer a fast, memory-safe Go operational CLI with bounded concurrency, graceful SIGTERM cancellation, table-driven `httptest` coverage, and reproducible static container builds.',
            fileTree: {
                title: 'Go Fleet CLI Target Layout',
                root: 'fleetprobe/',
                caption: 'Minimal idiomatic layout for a cross-compiled Go operational tool.',
                nodes: [
                    { name: 'go.mod', kind: 'file' },
                    { name: 'go.sum', kind: 'file' },
                    {
                        name: 'cmd',
                        kind: 'folder',
                        children: [
                            {
                                name: 'fleetprobe',
                                kind: 'folder',
                                children: [
                                    { name: 'main.go', kind: 'file', highlight: true },
                                    { name: 'main_test.go', kind: 'file' },
                                ],
                            },
                        ],
                    },
                    { name: 'Dockerfile', kind: 'file', comment: 'Multi-stage build shipping binary into scratch/distroless' },
                ],
            },
            steps: [
                'Initialize a Go module (`go mod init`) and implement `fleetprobe` with flags for `--concurrency`, `--timeout`, and target URLs, emitting structured JSON via `log/slog`.',
                'Use `signal.NotifyContext` for SIGINT/SIGTERM handling and `golang.org/x/sync/errgroup` with `SetLimit(n)` so probing 200 targets never exceeds the configured worker cap.',
                'Ensure every request uses a derived per-request `context.WithTimeout`, drains and closes `resp.Body`, and avoids the default package-level `http.Client`.',
                'Write table-driven tests with `net/http/httptest` covering 200 OK, 503 failure, slow-server timeout cancellation, and bounded concurrency verification.',
                'Cross-compile a static binary (`CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -trimpath -ldflags="-s -w"`) and verify it runs inside a `gcr.io/distroless/static-debian12:nonroot` container.',
            ],
            verification:
                '`go test -race ./...` passes with zero race conditions, `file bin/fleetprobe` reports a statically linked stripped binary, and pressing Ctrl-C mid-run drains cleanly without hanging.',
        },
    ],
    troubleshooting: [
        {
            id: 'bash-silent-pipe-wordsplit',
            title: 'Nightly Backup Exits 0 While Producing Corrupt 20-Byte Archives',
            level: 'beginner',
            symptom:
                'Monitoring reports the nightly database backup cron job succeeded (exit code 0), yet restore drills fail because the `.sql.gz` archive is empty and log cleanup crashes on filenames containing spaces.',
            rootCause:
                'The script omitted `set -o pipefail`, so when `pg_dump` failed due to an expired credential, `gzip` still exited 0 and masked the upstream failure. Additionally, `for f in $(find /var/backups -name "*.gz")` split filenames containing spaces into broken tokens.',
            diagnosticSteps: [
                'Run `bash -x scripts/backup.sh` in a staging environment to observe exact expansions and command exit codes.',
                'Inspect `${PIPESTATUS[@]}` immediately after `pg_dump ... | gzip` to confirm `pg_dump` returned non-zero while `gzip` returned 0.',
                'Run `shellcheck scripts/backup.sh` to flag unquoted expansions (SC2086) and looping over `find` output (SC2044).',
                'Verify archive integrity with `gzip -t` and inspect file sizes (`stat` / `ls -lh`) across recent backups.',
            ],
            resolution:
                'Enable `set -Eeuo pipefail` and `IFS=$\'\\n\\t\'`, validate archives with `gzip -t` and SHA-256 checksums before moving them atomically into place, replace `for f in $(find ...)` with `find ... -print0 | while IFS= read -r -d \'\' f`, and gate all script edits on `shellcheck` in CI.',
        },
        {
            id: 'git-leaked-secret-history',
            title: 'Production API Token Committed & Botched Force-Push Drops Teammate Work',
            level: 'intermediate',
            symptom:
                'A contributor accidentally commits an `.env` file containing a live cloud token, pushes to `main`, deletes the file in a follow-up commit, and later runs `git push --force` after rebasing—overwriting two commits a teammate had just merged.',
            rootCause:
                'Deleting a file in a subsequent commit leaves the secret permanently readable in Git history (`git log -p`), and bare `git push --force` blindly replaced the remote ref without verifying whether remote `main` had advanced.',
            diagnosticSteps: [
                'Check immediately whether the secret reached any remote or fork (`git log --all -S "<token-prefix>" --oneline`) and audit cloud access logs for unauthorized requests.',
                'Inspect `git reflog` on the teammate\'s machine or the Git hosting push audit log to locate the overwritten commit SHAs.',
                'Scan the full repository history with `gitleaks detect --source . --verbose` to verify no older credentials remain exposed.',
            ],
            resolution:
                'Revoke and rotate the leaked token immediately (treat any pushed credential as compromised). Restore the teammate\'s commits from `reflog` or server event refs via `git cherry-pick` or a recovery branch. Purge the file from history with `git-filter-repo --invert-paths --path .env`, enable branch protection disallowing force-pushes on `main`, adopt `git push --force-with-lease --force-if-includes`, and enforce Gitleaks in both `.pre-commit-config.yaml` and CI.',
        },
        {
            id: 'bash-subshell-and-cron-overlap',
            title: 'Cron Sync Script Loses Failure Counters and Corrupts State Under Overlap',
            level: 'intermediate',
            symptom:
                'An every-5-minute Bash synchronization script always logs `0 failures` even when API calls fail inside its loop, and during slow network windows two concurrent cron runs corrupt the local state file.',
            rootCause:
                'The script piped input into `while read` (`curl ... | while read -r item`), running the loop in a child subshell where increments to `failures=$((failures + 1))` vanished when the pipeline ended. Simultaneously, cron started a second run before the first finished because no advisory lock guarded execution.',
            diagnosticSteps: [
                'Trace variable scope by printing `BASHPID` and `failures` inside and immediately after the `while` loop.',
                'Run `shellcheck` to spot subshell modification warnings (SC2030/SC2031) and missing `IFS= read -r`.',
                'Check `ps aux | grep sync.sh` and `journalctl -u cron` during slow runs to observe overlapping instances writing to the same state file.',
            ],
            resolution:
                'Replace the piped loop with process substitution (`while IFS= read -r item; do ...; done < <(fetch_items)`) so mutations persist in the parent shell, write state updates to a temp file followed by atomic `mv`, and wrap the cron invocation in `flock -n -E 0 /var/lock/sync.lock /usr/local/bin/sync.sh`.',
        },
        {
            id: 'flaky-script-429-no-idempotency',
            title: 'Cloud Provisioning Script Fails on HTTP 429 and Duplicates Resources on Retry',
            level: 'advanced',
            symptom:
                'A Python automation script syncing 300 webhook and DNS records aborts halfway with `429 Too Many Requests`; re-running it creates duplicate records for the first 150 entries and still fails before completing.',
            rootCause:
                'The script issued unbounded parallel requests without respecting `Retry-After` or jittered backoff, omitted pagination when reading existing resources, and sent blind `POST` create calls instead of diffing current state or sending idempotency keys.',
            diagnosticSteps: [
                'Inspect structured HTTP logs to capture status codes (`429`/`503`), rate-limit headers (`X-RateLimit-Remaining`, `Retry-After`), and active worker concurrency.',
                'Verify whether the target API supports deterministic `PUT` upserts, `Idempotency-Key` headers, or paginated list endpoints for state reconciliation.',
                'Reproduce locally against a mock server (`respx`) returning intermittent 429s and multi-page lists to confirm retry and duplicate behavior.',
            ],
            resolution:
                'Refactor the script into a declarative reconciler: fetch the complete paginated current state, validate desired definitions with Pydantic, compute a diff, and only create/update drifted items (with a `--dry-run` preview). Add bounded concurrency plus jittered exponential backoff honoring `Retry-After`, and emit structured JSON logs per resource.',
        },
        {
            id: 'go-cli-goroutine-leak-and-hang',
            title: 'Go Fleet Prober Hangs Indefinitely in CI and Exhausts File Descriptors',
            level: 'advanced',
            symptom:
                'A Go CLI probing 500 internal endpoints occasionally stalls until the CI job hits its 30-minute timeout and throws `socket: too many open files` under burst load.',
            rootCause:
                'The tool used `http.DefaultClient` (which has zero timeout by default), launched an unbounded goroutine per URL without a concurrency cap, failed to drain and close `resp.Body` on non-200 responses, and ignored `context.Context` cancellation on SIGTERM.',
            diagnosticSteps: [
                'Send `SIGQUIT` to the stalled process (or inspect `pprof` goroutine dumps) to reveal hundreds of goroutines blocked in `net/http.(*persistConn).roundTrip`.',
                'Check `lsof -p <pid> | wc -l` and `ulimit -n` while running against 500 targets to confirm TCP socket exhaustion.',
                'Run `go test -race ./...` and `golangci-lint run` (`bodyclose`, `noctx`) to pinpoint unclosed response bodies and context-less HTTP calls.',
            ],
            resolution:
                'Construct a dedicated `&http.Client{Timeout: ...}`, attach `context.WithTimeout` derived from `signal.NotifyContext` to every `http.NewRequestWithContext`, bound workers with `errgroup.SetLimit(n)`, and always `defer resp.Body.Close()` while draining small bodies so keep-alive connections are reused cleanly.',
        },
    ],
    interviewQuestions: [
        {
            id: 'q-bash-strict-mode',
            level: 'beginner',
            question:
                'What does `set -euo pipefail` do in a Bash script, and what are two common gotchas when enabling it?',
            answer:
                '`-e` exits immediately when a simple command returns non-zero, `-u` treats referencing an unset variable as an error, and `-o pipefail` makes a pipeline return the exit code of the rightmost failing command rather than only the last stage. Common gotchas include: (1) `grep` returns exit code 1 when zero lines match, aborting the script unless guarded (e.g., `grep pattern file || true`), and (2) arithmetic `((count++))` returns exit code 1 when `count` starts at 0 (use `((++count))` or `count=$((count + 1))`). Also, `-e` is suppressed inside `if` conditions and `||`/`&&` lists.',
            followUp:
                'Why is `-E` (`set -Eeuo pipefail`) added alongside `ERR` traps?',
        },
        {
            id: 'q-git-rebase-vs-merge',
            level: 'beginner',
            question:
                'When should you use `git rebase`, `git merge`, or `git revert`, and why is `git push --force-with-lease` preferred over `--force`?',
            answer:
                'Use `git rebase` to replay a local, unshared feature branch cleanly onto the latest `main` before opening or updating a PR. Use `git merge` (or squash-merge via PR) to integrate reviewed work into shared branches without rewriting shared history. Use `git revert` to safely undo a commit already pushed to `main` by creating a new inverse commit rather than rewriting history. After rebasing your own PR branch, `git push --force-with-lease` refuses to overwrite the remote branch if someone else pushed commits you have not fetched yet, preventing silent data loss.',
            followUp:
                'How would you recover if you accidentally ran `git reset --hard HEAD~3` on local commits?',
        },
        {
            id: 'q-git-internals-bisect-reflog',
            level: 'intermediate',
            question:
                'How does Git\'s object model enable both `git reflog` recovery and O(log n) `git bisect run` debugging?',
            answer:
                'Git stores snapshots as immutable content-addressed objects (blobs, trees, and commits) in `.git/objects`, while branches and `HEAD` are lightweight movable pointers (refs). Because operations like `reset`, `amend`, or `rebase` move refs without immediately deleting old commit objects, `.git/logs` (`git reflog`) records every prior ref position so you can restore "lost" commits until garbage collection expires them. Because commits form a Directed Acyclic Graph (DAG) of parent pointers, `git bisect run` can binary-search across N commits in O(log2 N) steps using a test script\'s exit code (0=good, 1=bad, 125=skip).',
            followUp:
                'Why does deleting a leaked `.env` file in a new commit fail to remediate a secret exposure, and what is the correct procedure?',
        },
        {
            id: 'q-structured-parsing-shell-safety',
            level: 'intermediate',
            question:
                'Why should you avoid parsing JSON or YAML with `grep`/`sed`, and how do you safely pass shell variables into `jq` and loop over command output without losing variable state?',
            answer:
                'JSON and YAML support arbitrary key ordering, multi-line strings, nested structures, and escaped characters that break line-oriented regexes. `jq` and `mikefarah/yq` parse the full AST safely. Pass shell values using `jq --arg key "$val"` (or `--argjson`) instead of interpolating variables directly inside the filter string, which prevents quoting bugs and filter injection. To iterate over output while mutating shell variables, use process substitution (`while IFS= read -r line; do ...; done < <(cmd)`) instead of `cmd | while read`, because pipes execute the loop inside a child subshell whose variable updates vanish on exit.',
            followUp:
                'How do `find -print0 | xargs -0` and `IFS=$\'\\n\\t\'` protect scripts against unusual filenames?',
        },
        {
            id: 'q-bash-python-go-choice',
            level: 'advanced',
            question:
                'How do you decide whether to build an operational automation tool in Bash, Python, or Go?',
            answer:
                'Use Bash for short (<50–80 lines), linear command-orchestration glue where you primarily wire Unix binaries (`tar`, `kubectl`, `jq`, `flock`) and minimal host availability matters. Graduate to Python (with `uv`, `typer`, `pydantic`, `httpx`, `boto3`, `structlog`) once you need structured schemas, retries/backoff, cloud SDK pagination, rich API integration, or fast unit tests—Python maximizes developer velocity and ecosystem coverage. Choose Go when distributing a self-contained CLI across developer machines or minimal/distroless containers (single static binary via `CGO_ENABLED=0`), or when sub-10ms startup and low-memory high-concurrency network operations matter.',
            followUp:
                'How does PEP 723 inline script metadata with `uv run --script` change the operational tradeoff of distributing standalone Python tools in CI?',
        },
        {
            id: 'q-idempotent-resilient-automation',
            level: 'advanced',
            question:
                'An automation tool syncing 2,000 cloud resources fails halfway through due to intermittent HTTP 429/503 responses. How do you redesign it to be production-grade?',
            answer:
                'First, make operations idempotent and declarative: fetch the complete paginated current state, validate desired definitions against typed schemas, compute the diff, and perform check-before-create/upsert calls (or pass API idempotency keys) so re-runs converge safely without duplicates. Second, enforce explicit connect/read timeouts, bounded worker concurrency, and bounded exponential backoff with random jitter honoring `Retry-After` headers. Third, add `--dry-run`, advisory locking for scheduled runs, structured JSON logging per resource (ID, action, status, latency), and deterministic non-zero exit codes so CI or alerting triggers accurately on partial failures.',
            followUp:
                'Why is random jitter essential in backoff loops when multiple CI jobs or cron workers retry against the same throttled API?',
        },
    ],
    resources: [
        {
            title: 'Pro Git (2nd Edition)',
            url: 'https://git-scm.com/book/en/v2',
            type: 'book',
            description:
                'The canonical free Git book covering object internals, branching, interactive rebasing, reflog, bisect, worktrees, hooks, and signing.',
        },
        {
            title: 'Learn Git Branching',
            url: 'https://learngitbranching.js.org/',
            type: 'lab',
            description:
                'Interactive visual sandbox for mastering Git commit graphs, branching, merging, rebasing, cherry-picking, and remote workflows.',
        },
        {
            title: 'Conventional Commits 1.0.0 Specification',
            url: 'https://www.conventionalcommits.org/en/v1.0.0/',
            type: 'spec',
            description:
                'Lightweight commit message convention enabling automated semantic versioning, changelogs, and structured release pipelines.',
        },
        {
            title: 'ShellCheck Wiki',
            url: 'https://www.shellcheck.net/wiki/',
            type: 'docs',
            description:
                'Comprehensive reference for every SCxxxx Bash and POSIX linting rule with clear bad-versus-good examples.',
        },
        {
            title: 'Greg\'s Wiki — BashPitfalls',
            url: 'https://mywiki.wooledge.org/BashPitfalls',
            type: 'docs',
            description:
                'Battle-tested catalog of classic shell scripting bugs (word splitting, subshells, parsing ls, unsafe traps) and their idiomatic fixes.',
        },
        {
            title: 'GNU Awk User\'s Guide',
            url: 'https://www.gnu.org/software/gawk/manual/gawk.html',
            type: 'docs',
            description:
                'Authoritative manual for streaming field processing, associative arrays, and high-speed log aggregations with awk.',
        },
        {
            title: 'Python 3 subprocess & Standard Library Docs',
            url: 'https://docs.python.org/3/library/subprocess.html',
            type: 'docs',
            description:
                'Official Python reference for safely spawning external commands without shell injection, handling exit codes, timeouts, and pipes.',
        },
        {
            title: 'Typer — Modern Python CLI Documentation',
            url: 'https://typer.tiangolo.com/',
            type: 'docs',
            description:
                'Guide to building clean, type-hinted Python operational CLIs with automatic help generation, validation, and testing.',
        },
        {
            title: 'Effective Go',
            url: 'https://go.dev/doc/effective_go',
            type: 'docs',
            description:
                'Official Go guide covering idiomatic error handling, interfaces, concurrency patterns, and building reliable compiled tools.',
        },
    ],
};
