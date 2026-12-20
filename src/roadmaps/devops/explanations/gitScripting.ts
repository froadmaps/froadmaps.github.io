import type { TopicExplanation } from '../../../types/explanation';

export const gitScriptingExplanation: TopicExplanation = {
    topicId: 'git-scripting',
    title: 'Git, Shell & Automation Scripting',
    subtitle:
        'Master Git internals, defensive shell execution, structured CLI pipelines, and when to graduate to idempotent Python or Go automation.',
    readingTimeMinutes: 24,
    mentalModel:
        'Think of modern operational automation as three concentric layers built on immutability and composability. At the core is Git: a content-addressed Directed Acyclic Graph (DAG) where files (blobs), directories (trees), and snapshots (commits) are immutable hash-addressed objects pointed to by movable lightweight refs. Around Git sits the Unix shell: a process-spawning orchestrator that glues small, focused tools (`jq`, `yq`, `awk`, `sed`, `rg`) together through byte streams, file descriptors, and exit codes. Finally, once automation needs typed schemas, structured retries, pagination, bounded concurrency, or shared state reconciliation, you cross the threshold out of Bash into idempotent Python (`uv`, `typer`, `pydantic`, `httpx`, `boto3`) or compiled Go binaries so every run converges safely toward the same desired state.',
    architectureFlow: {
        title: 'From Git DAG to Production Ops Automation',
        caption:
            'Changes move from local files into immutable Git objects and remote refs, while operational glue splits cleanly between defensive Bash pipelines and idempotent Python/Go CLIs.',
        ascii: `+----------------------------------------------------------------------+
|                VERSION CONTROL (LOCAL -> REMOTE)                     |
+----------------------------------------------------------------------+
  Working Tree --(git add)--> Staging Index --(git commit)--> Git DAG
  (disk files)                (.git/index)                (.git/objects)
                                                                |
                git push --force-with-lease --force-if-includes v
                                                    Remote Repo (origin)
                                                                |
+----------------------------------------------------------------------+
|              AUTOMATION LAYER (CI / CRON / RUNBOOKS)                 |
+----------------------------------------------------------------------+
  [Bash + set -Eeuo pipefail]  -->  [jq / yq / awk / sed / rg]
   Glue, traps, flock, env           Structured JSON/YAML/log parsing
             |
             +--> Complex retries, typed schemas, cloud APIs, > ~50 lines?
                  v
    [Python (uv + pydantic + httpx)]  OR  [Go Static Binary (errgroup)]
     Idempotent API orchestration          Concurrent, zero-dep CLIs`,
    },
    sections: [
        {
            id: 'git-internals',
            title: 'Git Internals: Object Graph, Staging Index & Merge vs Rebase',
            level: 'beginner',
            summary:
                'Why Git rarely loses committed work once you understand blobs, trees, commits, the staging index, and lightweight refs.',
            paragraphs: [
                'Git is not a diff-based version control system; it is a content-addressable key-value object store under `.git/objects`. Every time you stage or commit files, Git hashes the content (SHA-1, or SHA-256 in modern repositories) with a header and stores immutable objects: a `blob` holds raw file bytes without a filename, a `tree` maps filenames and POSIX modes (`100644`, `100755`) to blob or sub-tree hashes, and a `commit` binds a root tree hash to parent commit hash(es), author/committer metadata, and a commit message.',
                'Branches, tags, and `HEAD` are nothing more than tiny text files called refs (`.git/refs/heads/main`, `.git/HEAD`) containing a commit hash or symbolic pointer. Between your working directory and the object database sits the Staging Index (`.git/index`), a binary cache of the exact snapshot you are preparing to commit. Because commits are immutable, operations such as `git commit --amend`, `git rebase`, and `git cherry-pick` never mutate old commits—they create brand-new commits with new hashes and move the branch ref to point to them.',
                'Understanding refs clarifies `git merge` versus `git rebase` in trunk-based workflows. A three-way `git merge` preserves exact chronological branching by creating a new commit with two parents; it is non-destructive and safe on shared branches. `git rebase` replays local branch commits one by one onto a newer base commit, producing a clean linear history and streamlined `git bisect` runs, but because it rewrites commit hashes, it should only be used on unshared feature branches before merging via pull request.',
            ],
            keyTakeaways: [
                'Commits point to complete root trees (snapshots), not line-by-line diffs; identical file contents share the same blob hash.',
                'Branches are cheap 40-byte ref pointers; moving or deleting a branch rarely destroys committed data immediately.',
                'Write small, atomic commits using Conventional Commits (`feat:`, `fix:`, `chore:`, `ci:`) to enable automated changelogs and clean reviews.',
                'Use `git merge` (or PR squash-merge) on shared branches and `git rebase` only on unshared local branches.',
            ],
            diagram: {
                title: 'Git Content-Addressed Object Graph',
                caption:
                    'HEAD points to a branch ref, which points to a commit, which points to a root tree and parent commit.',
                ascii: `HEAD --> refs/heads/main --> Commit 9a3f1c (parent: 4e1b08)
                                |
                                v
                             Tree 7c2d9a
                             +-- 100644 blob a19f02  deploy.sh
                             +-- 040000 tree 5b8e11  k8s/
                                               +-- 100644 blob d04c77`,
            },
            example: {
                title: 'Inspecting Raw Git Objects & Safe Branch Hygiene',
                language: 'bash',
                code: `# Inspect what HEAD and its underlying commit and tree objects contain
cat .git/HEAD
git cat-file -p HEAD
git ls-tree -r --abbrev HEAD

# Recommended global defaults for clean trunk-based workflows
git config --global init.defaultBranch main
git config --global pull.rebase true
git config --global fetch.prune true
git config --global rerere.enabled true`,
                walkthrough:
                    '`git cat-file -p HEAD` prints the raw commit object showing its root `tree` and `parent` hashes. Enabling `pull.rebase`, `fetch.prune`, and `rerere.enabled` eliminates noisy local merge commits, prunes stale remote-tracking branches automatically, and remembers recurring conflict resolutions.',
            },
        },
        {
            id: 'bash-execution-model',
            title: 'How Bash Really Executes: Quoting, Strict Mode, Subshells & Traps',
            level: 'beginner',
            summary:
                'Eliminate silent script failures by mastering Bash expansion order, strict mode flags, subshell boundaries, and signal traps.',
            paragraphs: [
                'Most production shell incidents happen because Bash defaults to interactive convenience rather than safety: commands that fail mid-script are ignored, unset variables expand silently to empty strings, and unquoted variables undergo word-splitting (on `$IFS`) and pathname globbing (`*`, `?`, `[...]`). Starting every production script with `set -Eeuo pipefail` flips those defaults: `-e` aborts on non-zero exit codes, `-u` fails on unset variables, `-o pipefail` fails a pipeline if any upstream stage fails (not just the rightmost command), and `-E` ensures `ERR` traps are inherited inside functions and subshells.',
                'Understanding quoting and subshells is equally critical. Double quotes (`"$var"`) preserve spaces and prevent glob expansion while still allowing variable and command substitution; single quotes (`\'literal\'`) disable all expansion. Whenever Bash executes a pipeline (`cmd1 | cmd2`) or command substitution (`$(...)`), it forks a child subshell with a copy of the environment—meaning variables assigned inside `cmd | while read -r line` vanish as soon as the pipeline finishes. Process substitution (`while IFS= read -r line; do ...; done < <(cmd)`) keeps the loop in the parent shell.',
                'Finally, reliable ops scripts clean up after themselves regardless of whether they succeed, fail, or receive `SIGINT`/`SIGTERM`. Pairing `mktemp -d` with `trap cleanup EXIT` guarantees temporary secrets, SSH sockets, or scratch directories are removed on exit, while an `ERR` trap logs the failing line number (`$LINENO`), command (`$BASH_COMMAND`), and exit status for rapid CI debugging. Static analysis with `shellcheck` and formatting with `shfmt` catch these bugs before execution.',
            ],
            keyTakeaways: [
                'Always begin scripts with `#!/usr/bin/env bash` and `set -Eeuo pipefail` (plus `IFS=$\'\\n\\t\'` when parsing line-oriented data).',
                'Quote every variable expansion (`"${var}"` and `"${arr[@]}"`) and pass `--` before path arguments so filenames starting with `-` are never treated as flags.',
                'Avoid `cmd | while read` when mutating shell variables; redirect from process substitution `< <(cmd)` so the loop stays in the parent shell.',
                'Register `trap cleanup EXIT` immediately after creating temporary files or lock descriptors, and enforce `shellcheck` + `shfmt` in CI.',
            ],
            example: {
                title: 'Production-Grade Defensive Bash Boilerplate',
                language: 'bash',
                code: `#!/usr/bin/env bash
set -Eeuo pipefail
IFS=$'\\n\\t'

WORK_DIR="$(mktemp -d)"
readonly WORK_DIR

cleanup() {
    local exit_code=$?
    rm -rf -- "\${WORK_DIR}"
    exit "\${exit_code}"
}

on_err() {
    local line="$1"
    local cmd="$2"
    printf 'ERROR: command "%s" failed on line %s\\n' "\${cmd}" "\${line}" >&2
}

trap cleanup EXIT
trap 'on_err "\${LINENO}" "\${BASH_COMMAND}"' ERR

# Read lines safely in the CURRENT shell (no subshell variable loss)
processed=0
while IFS= read -r svc; do
    [[ -z "\${svc}" ]] && continue
    printf 'Checking %s...\\n' "\${svc}"
    processed=$((processed + 1))
done < <(kubectl get deploy -n prod -o name)

printf 'Verified %d deployments in %s\\n' "\${processed}" "\${WORK_DIR}"`,
                walkthrough:
                    'Notice `WORK_DIR` is assigned before `readonly WORK_DIR` so `mktemp -d` failure is never masked by `readonly` (ShellCheck SC2155), `rm -rf -- "${WORK_DIR}"` guards against hyphenated paths, and `< <(...)` keeps `processed` in the parent shell.',
            },
        },
        {
            id: 'git-history-surgery-and-guardrails',
            title: 'Git History Surgery, Automated Bisect, Worktrees & Pre-Commit Guardrails',
            level: 'intermediate',
            summary:
                'Debug regressions in O(log N) time, recover from destructive commands, juggle parallel hotfixes cleanly, and shift secret/lint enforcement left.',
            paragraphs: [
                'Once you internalize Git\'s immutable DAG and ref logs, scary recovery tasks become routine. Interactive rebase (`git rebase -i --autosquash`) lets you fold fixup commits and clarify commit messages before review; pushing the rewritten branch with `git push --force-with-lease --force-if-includes` guarantees you never clobber a teammate\'s unintegrated commits. When a hard reset or botched rebase drops local commits, `git reflog` reveals every prior `HEAD` hash so you can restore the exact state with `git switch -c recovery <sha>` or `git cherry-pick`.',
                'For production regressions spanning dozens or hundreds of commits, `git bisect run` automates binary search using any test script\'s exit code: exit `0` marks a commit good, exit `1`–`127` (except `125`) marks it bad, and exit `125` instructs Git to skip unbuildable intermediate commits. Meanwhile, `git worktree add` attaches a second checked-out directory to the same `.git` object store, letting you ship an urgent hotfix or run long integration tests without stashing half-finished work. Cryptographic commit signing via SSH keys (`gpg.format = ssh`) adds verifiable authorship.',
                'Because human discipline alone cannot prevent leaked tokens or broken scripts, mature teams codify guardrails into `.pre-commit-config.yaml` (running `gitleaks`, `shellcheck`, `shfmt`, `ruff`, and `conventional-pre-commit`) and mirror those exact hooks in CI—since local hooks can always be bypassed with `--no-verify`. If a secret ever reaches a remote repository, treat it as immediately compromised: revoke and rotate the credential first, then scrub history with `git-filter-repo` rather than adding a futile `git rm` commit.',
            ],
            keyTakeaways: [
                'Use `git bisect run` with exit code `125` for unbuildable commits to pinpoint regressions across 200 commits in ~8 automated steps.',
                'Use `git reflog` to recover orphaned commits after accidental `reset --hard` or deleted local branches.',
                'Prefer `git worktree add` over `git stash` when handling urgent hotfixes alongside in-progress feature work.',
                'Always mirror `.pre-commit-config.yaml` checks (especially `gitleaks` and `shellcheck`) as mandatory CI status checks.',
            ],
            fileTree: {
                title: 'Shift-Left Git Hooks & Testing Structure',
                root: 'infra-automation/',
                caption: 'Standard repository layout combining local hooks, secret rules, and automated CI parity.',
                nodes: [
                    { name: '.pre-commit-config.yaml', kind: 'file', highlight: true, comment: 'Runs gitleaks, shellcheck, shfmt, ruff & commit-msg checks' },
                    { name: '.gitleaks.toml', kind: 'file', comment: 'Repository-specific secret patterns and audited allowlist' },
                    { name: '.shellcheckrc', kind: 'file', comment: 'Enforces bash dialect and follows sourced files' },
                    {
                        name: 'scripts',
                        kind: 'folder',
                        children: [
                            { name: 'bisect-verify.sh', kind: 'file', comment: 'Returns 0 (good), 1 (bad), or 125 (skip)' },
                            { name: 'deploy.sh', kind: 'file' },
                        ],
                    },
                    {
                        name: 'tests',
                        kind: 'folder',
                        children: [
                            { name: 'deploy.bats', kind: 'file', comment: 'BATS shell tests executed locally and in CI' },
                        ],
                    },
                ],
            },
            example: {
                title: 'Automated Regression Bisect, Worktree Hotfix & SSH Commit Signing',
                language: 'bash',
                code: `# 1) Binary-search 200 commits automatically using a test harness
git bisect start HEAD v2.4.0
git bisect run ./scripts/bisect-verify.sh
git bisect reset

# 2) Spin up a clean parallel checkout for an urgent hotfix without stashing
git worktree add -b hotfix/tls-expiry ../repo-hotfix origin/main
# ...fix, test, push from ../repo-hotfix, then remove cleanly:
git worktree remove ../repo-hotfix

# 3) Enable SSH cryptographic commit signing (no GPG keyring complexity)
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519.pub
git config --global commit.gpgsign true`,
                walkthrough:
                    'Combining `git bisect run`, `git worktree`, and SSH commit signing replaces slow manual debugging and fragile stash gymnastics with fast, auditable Git primitives.',
            },
        },
        {
            id: 'structured-data-pipelines',
            title: 'Structured Data & Stream Pipelines with jq, yq, ripgrep, awk & sed',
            level: 'intermediate',
            summary:
                'Stop parsing JSON and YAML with fragile regexes—combine schema-aware AST processors with single-pass streaming text filters.',
            paragraphs: [
                'Classic Unix line tools (`grep`, `sed`, `awk`) excel at line-oriented tabular logs, but break catastrophically on multi-line JSON, YAML indentation, escaped quotes, or reordered object keys. In cloud-native environments—where AWS CLI, `kubectl`, Terraform, GitHub CLI, and Prometheus APIs speak JSON and YAML—`jq` and `mikefarah/yq` (the standalone Go binary) are mandatory. They parse the full syntax tree, letting you filter, reshape, and mutate documents without corrupting quoting or comments.',
                'In `jq`, mastering five primitives covers nearly all daily tasks: traversal (`.items[]`), predicates (`select(.status.phase != "Running")`), projection (`{name: .metadata.name, restarts: ...}`), raw tabular emission (`-er` paired with `@tsv` or `@sh`), and safe parameterization via `--arg` / `--argjson` instead of interpolating shell variables directly into filter strings. For YAML manifests (Kubernetes deployments, Helm values, GitHub Actions workflows), `mikefarah/yq` mirrors `jq` syntax and supports comment-preserving in-place edits (`yq -i`).',
                'When scanning gigabytes of unstructured access logs, Nginx/Envoy traces, or multi-repo source trees, reach for `ripgrep` (`rg`), `awk`, and `sed -E`. `rg` respects `.gitignore`, searches recursively in parallel with SIMD-accelerated regex engines, and emits JSON (`rg --json`) when needed. `awk` remains unmatched for single-pass streaming aggregations—computing latency buckets, grouping HTTP 5xx counts by upstream route, or summing bytes across millions of lines with minimal memory. Always pair `find -print0 | xargs -0` when feeding arbitrary filenames between tools.',
            ],
            keyTakeaways: [
                'Never parse JSON or YAML with `grep`/`sed`; use `jq` for JSON and `mikefarah/yq` for YAML/TOML/XML to handle escaping and key order safely.',
                'Pass shell variables into `jq` with `--arg key "$val"` and into `awk` with `-v key="$val"` to prevent injection and quoting bugs.',
                'Use `jq -er` with `@tsv` so empty or null lookups fail explicitly and tabular output feeds cleanly into `while IFS=$\'\\t\' read -r`.',
                'Combine `rg` for high-speed filtering with `awk` for O(N) streaming counters and `sed -E` for deterministic line edits.',
            ],
            example: {
                title: 'Extracting Failing Pods with jq, Patching YAML with yq, and Aggregating Logs with rg + awk',
                language: 'bash',
                code: `# 1) Find pods with >3 container restarts and emit tab-separated rows
kubectl get pods -A -o json | jq -er --argjson min 3 '
    .items[]
    | .metadata as $m
    | (.status.containerStatuses // [])[]
    | select(.restartCount > $min)
    | [$m.namespace, $m.name, .name, (.restartCount | tostring)]
    | @tsv
'

# 2) Update image tag in-place inside a Kubernetes manifest (preserves comments)
IMAGE_TAG="v2.14.3" yq -i '
    (.spec.template.spec.containers[] | select(.name == "api")).image =
    "ghcr.io/acme/api:" + strenv(IMAGE_TAG)
' k8s/deployment.yaml

# 3) Filter 5xx entries rapidly with ripgrep and count top failing routes with awk
rg ' 50[0-4] ' /var/log/nginx/access.log \\
    | awk '{ counts[$7]++ } END { for (p in counts) printf "%6d  %s\\n", counts[p], p }' \\
    | sort -rn | head -n 10`,
                walkthrough:
                    'In snippet 1, `// []` guards against pods without `containerStatuses` yet, and `--argjson min 3` injects an integer safely. In snippet 2, `strenv(IMAGE_TAG)` avoids quoting traps when updating YAML with `mikefarah/yq`. In snippet 3, `rg` pre-filters lines at gigabytes per second before `awk` aggregates counts in a single O(N) pass.',
            },
        },
        {
            id: 'idempotent-python-go-ops',
            title: 'Graduating Beyond Bash: Idempotent, Typed Python & Concurrent Go CLIs',
            level: 'advanced',
            summary:
                'Recognize the exact complexity threshold where shell scripts become operational liability and engineer idempotent, retry-safe Python or Go CLIs.',
            paragraphs: [
                'Bash shines for 10-to-60-line glue scripts, container entrypoints, and wiring CLI tools together. The moment automation needs nested data structures, strict schema validation, paginated cloud APIs, jittered retries, bounded concurrency, or unit tests, staying in Bash builds brittle technical debt. The practical rule: once you are simulating maps in strings, parsing multi-line API errors, or crossing ~80 lines of control flow, graduate to Python or Go.',
                'Modern Python ops automation has been transformed by `uv` and PEP 723 inline script metadata. A single `.py` file can pin its Python version and dependencies (`typer`, `pydantic`, `httpx`, `boto3`, `structlog`, `tenacity`) right inside a header block, and `uv run --script ./tool.py` resolves and caches an isolated environment in milliseconds—eliminating broken system `pip` environments on CI runners and jump hosts. Validating inputs and API payloads with Pydantic, enforcing explicit connect/read timeouts in `httpx`, using `boto3` paginators with adaptive retry configs, and emitting JSON logs via `structlog` make Python the fastest path to maintainable cloud automation.',
                'Choose Go when shipping tools across developer laptops, heterogeneous CI runners, or minimal scratch/distroless containers as a single static binary (`CGO_ENABLED=0`), or when sub-10ms startup and high-concurrency network probing matter. Structuring Go tools with `cobra`, stdlib `log/slog`, `signal.NotifyContext`, and `errgroup.SetLimit(n)` guarantees bounded concurrency and graceful SIGTERM draining. Regardless of language, production automation must follow a declarative reconciliation model: read full current state, diff against desired state, validate changes in `--dry-run`, apply with bounded jittered retries honoring `Retry-After`, and lock overlapping runs.',
            ],
            keyTakeaways: [
                'Graduate out of Bash once a script needs typed validation, paginated APIs, retries with backoff, concurrency, or exceeds ~60–80 lines.',
                'Use `uv` + PEP 723 inline metadata for self-contained Python ops scripts, paired with `pydantic`, `httpx`, `structlog`, and `respx`/`moto` tests.',
                'Compile Go CLIs with `CGO_ENABLED=0` and `errgroup.SetLimit` for zero-dependency, concurrency-bounded static binaries in minimal containers.',
                'Engineer every mutating tool as an idempotent reconciler: inspect state first, diff, support `--dry-run`, enforce timeouts, and add jittered backoff.',
            ],
            diagram: {
                title: 'Idempotent Reconciliation & Retry Loop',
                caption:
                    'Safe automation reads full paginated state, computes a diff, previews in dry-run mode, and applies changes through bounded jittered retries.',
                ascii: `[Desired Spec] --> (Pydantic / Typed Schema Validation)
                              |
                              v
[Current API]  --> (Paginated Read) --> [Compute Diff]
                                              |
                            +-----------------+-----------------+
                            | (no drift)                        | (drift detected)
                            v                                   v
                      [Log No-Op]                       [--dry-run ?]
                                                        /            \\
                                                   (yes)              (no)
                                                    v                  v
                                            [Print Plan]    [Apply w/ Idempotency-Key]
                                                                       |
                                                               429/503? -> Jittered
                                                               Backoff + Retry-After`,
            },
            fileTree: {
                title: 'Production Python Ops CLI Package Layout',
                root: 'ops-reconciler/',
                caption: 'Clean separation of CLI flags, typed models, retry transport, reconciliation logic, and offline tests.',
                nodes: [
                    { name: 'pyproject.toml', kind: 'file', comment: 'uv dependencies, ruff, mypy --strict & pytest settings' },
                    { name: 'uv.lock', kind: 'file', comment: 'Reproducible locked dependency graph' },
                    {
                        name: 'src',
                        kind: 'folder',
                        children: [
                            {
                                name: 'reconciler',
                                kind: 'folder',
                                children: [
                                    { name: 'cli.py', kind: 'file', highlight: true, comment: 'Typer commands with --dry-run/--apply' },
                                    { name: 'models.py', kind: 'file', comment: 'Pydantic schemas for configs and API payloads' },
                                    { name: 'client.py', kind: 'file', comment: 'httpx wrapper with timeouts & jittered backoff' },
                                    { name: 'diff.py', kind: 'file', comment: 'Pure idempotent diff logic (easy to unit test)' },
                                ],
                            },
                        ],
                    },
                    {
                        name: 'tests',
                        kind: 'folder',
                        children: [
                            { name: 'test_diff.py', kind: 'file' },
                            { name: 'test_client_retries.py', kind: 'file', comment: 'respx mocks for 429 Retry-After & 503' },
                        ],
                    },
                ],
            },
            example: {
                title: 'Self-Contained Idempotent Python Ops Script with uv, Pydantic, httpx & structlog',
                language: 'python',
                code: `#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12"
# dependencies = ["httpx>=0.28", "pydantic>=2.10", "structlog>=24.4", "tenacity>=9.0"]
# ///
import argparse
import sys
import httpx
import structlog
from pydantic import BaseModel, HttpUrl
from tenacity import retry, retry_if_exception_type, stop_after_attempt, wait_exponential_jitter

structlog.configure(processors=[structlog.processors.TimeStamper(fmt="iso", utc=True), structlog.processors.JSONRenderer()])
log = structlog.get_logger()


class WebhookSpec(BaseModel):
    url: HttpUrl


@retry(
    retry=retry_if_exception_type((httpx.TransportError, httpx.HTTPStatusError)),
    stop=stop_after_attempt(4),
    wait=wait_exponential_jitter(initial=0.5, max=10.0),
    reraise=True,
)
def fetch_json(client: httpx.Client, url: str) -> dict:
    resp = client.get(url)
    resp.raise_for_status()
    return resp.json()


def main() -> int:
    parser = argparse.ArgumentParser(description="Idempotently ensure webhook endpoint exists")
    parser.add_argument("--api", required=True)
    parser.add_argument("--target", required=True)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    desired = WebhookSpec(url=args.target)
    with httpx.Client(timeout=httpx.Timeout(5.0, connect=2.0)) as client:
        existing = fetch_json(client, f"{args.api}/webhooks")
        if any(hook["url"] == str(desired.url) for hook in existing.get("items", [])):
            log.info("webhook_converged", url=str(desired.url), action="noop")
            return 0
        if args.dry_run:
            log.info("webhook_plan", url=str(desired.url), action="would_create", dry_run=True)
            return 0
        resp = client.post(
            f"{args.api}/webhooks",
            json={"url": str(desired.url)},
            headers={"Idempotency-Key": f"webhook-{desired.url}"},
        )
        resp.raise_for_status()
        log.info("webhook_created", url=str(desired.url), status_code=resp.status_code)
        return 0


if __name__ == "__main__":
    sys.exit(main())`,
                walkthrough:
                    'Running `./ensure_webhook.py --api https://ops.internal --target https://hooks.internal/deploy --dry-run` validates the URL with Pydantic, enforces connect/read timeouts, retries transient failures with exponential backoff plus jitter, checks existing state before POSTing with an `Idempotency-Key`, and emits JSON telemetry.',
            },
        },
    ],
    commandCheatsheet: [
        {
            id: 'git-switch-log-graph',
            command: 'git switch -c feat/health-probe && git log --oneline --graph --decorate -n 10',
            category: 'Git Fundamentals',
            level: 'beginner',
            description:
                'Create and switch to a short-lived feature branch cleanly, then inspect recent commit topology and branch pointers.',
            flags: [
                { flag: '-c <branch>', meaning: 'Create and check out a new branch from the current HEAD (clearer than legacy git checkout -b)' },
                { flag: '--oneline --graph', meaning: 'Render a compact ASCII DAG of commits and merge history' },
                { flag: '--decorate', meaning: 'Display branch names, tags, and remote refs inline beside commit SHAs' },
            ],
            exampleOutput: `Switched to a new branch 'feat/health-probe'
* 9a3f1c2 (HEAD -> feat/health-probe, origin/main, main) feat(probe): add timeout flag
* 4e1b08d fix(backup): enable pipefail on pg_dump pipeline`,
            whenToUse:
                'At the start of every task in a trunk-based workflow to verify branch position and keep commits short-lived and atomic.',
        },
        {
            id: 'shellcheck-lint',
            command: 'shellcheck -x -S warning scripts/*.sh && shfmt -d -i 4 -ci scripts/',
            category: 'Bash & ShellCheck',
            level: 'beginner',
            description:
                'Statically analyze Bash/POSIX shell scripts for quoting, subshell, and strict-mode bugs, then verify consistent indentation formatting.',
            flags: [
                { flag: '-x', meaning: 'Follow `source` / `.` statements into external helper scripts' },
                { flag: '-S warning', meaning: 'Report errors and warnings (use `-S style` for strictest CI enforcement)' },
                { flag: 'shfmt -d -i 4 -ci', meaning: 'Show formatting diffs using 4-space indentation and indented switch cases' },
            ],
            exampleOutput: `In scripts/deploy.sh line 14:
rm -rf $BUILD_DIR/*
       ^--------^ SC2086 (info): Double quote to prevent globbing and word splitting.`,
            whenToUse:
                'In local pre-commit hooks and every CI workflow containing shell scripts—treat ShellCheck warnings as build breakers.',
        },
        {
            id: 'jq-query-tsv',
            command: "jq -er --arg env prod '.services[] | select(.env == $env) | [.name, .version, .replicas] | @tsv' state.json",
            category: 'Structured Data & Text',
            level: 'beginner',
            description:
                'Filter, project, and format JSON documents cleanly with safe variable binding, non-zero exit on empty results, and shell-ready raw output.',
            flags: [
                { flag: '-r', meaning: 'Output raw strings without surrounding JSON quotes' },
                { flag: '-e', meaning: 'Exit non-zero if the last output is `false`, `null`, or empty (essential in CI checks)' },
                { flag: '--arg k v', meaning: 'Bind string variable `$k` safely without shell-quoting injection' },
            ],
            exampleOutput: `payments-api	v3.8.1	6
auth-gateway	v2.4.0	4`,
            whenToUse:
                'Whenever extracting fields from `aws`, `kubectl`, `gh`, `curl`, or Terraform JSON output inside automation scripts.',
        },
        {
            id: 'rg-awk-log-triage',
            command: "rg ' 50[0-4] ' /var/log/nginx/access.log | awk '{counts[$7]++} END {for (p in counts) printf \"%6d  %s\\n\", counts[p], p}' | sort -rn | head -n 10",
            category: 'Structured Data & Text',
            level: 'beginner',
            description:
                'Pre-filter large access logs at high speed with ripgrep and compute top failing endpoints in a single O(N) awk streaming pass.',
            flags: [
                { flag: 'rg <pattern>', meaning: 'SIMD-accelerated regex search that skips binary and ignored files by default' },
                { flag: 'awk \'{counts[$7]++}\'', meaning: 'Increment an associative array counter keyed by the 7th whitespace-delimited field' },
                { flag: 'sort -rn | head -n 10', meaning: 'Sort descending numerically and display the top 10 offenders' },
            ],
            exampleOutput: `   412  /api/v2/checkout
    89  /api/v2/webhooks
    14  /healthz`,
            whenToUse:
                'During live incident triage when rapidly summarizing error spikes across multi-gigabyte Nginx, Envoy, or syslog files.',
        },
        {
            id: 'git-reflog-recover',
            command: 'git reflog --date=relative -n 10',
            category: 'Git Recovery & History',
            level: 'intermediate',
            description:
                'Inspect the local history of every HEAD and branch ref movement—even after accidental hard resets, botched rebases, or deleted branches.',
            flags: [
                { flag: '--date=relative', meaning: 'Show human-readable timestamps next to each reflog entry' },
                { flag: '-n 10', meaning: 'Limit output to the 10 most recent HEAD movements' },
                { flag: 'git switch -c recover HEAD@{2}', meaning: 'Restore a prior reflog commit safely onto a new branch' },
            ],
            exampleOutput: `9a3f1c2 HEAD@{2 minutes ago}: rebase (finish): returning to refs/heads/feat/auth
4e1b08d HEAD@{4 minutes ago}: rebase (start): checkout origin/main
7d82a10 HEAD@{12 minutes ago}: commit: add token refresh retry`,
            whenToUse:
                'Immediately after an accidental `git reset --hard`, mangled interactive rebase, or deleted local branch to recover lost commits.',
        },
        {
            id: 'git-bisect-run',
            command: 'git bisect start HEAD v2.4.0 && git bisect run ./scripts/bisect-verify.sh',
            category: 'Git Recovery & History',
            level: 'intermediate',
            description:
                'Automatically binary-search commit history using a test script exit code to pinpoint the exact commit that introduced a regression.',
            flags: [
                { flag: 'start <bad> <good>', meaning: 'Initialize bisect bounds between a known-broken commit and an older known-good tag/SHA' },
                { flag: 'run <cmd>', meaning: 'Execute `<cmd>` on each midpoint (0=good, 1=bad, 125=skip unbuildable commit)' },
                { flag: 'git bisect reset', meaning: 'Cleanly exit bisect mode and return HEAD to your original branch' },
            ],
            exampleOutput: `7d82a10f9c12e4b8a is the first bad commit
commit 7d82a10f9c12e4b8a
    fix(health): tighten status code check to == 200`,
            whenToUse:
                'Whenever a production bug or failing test appeared somewhere in the last 20–500 commits and manual inspection would waste hours.',
        },
        {
            id: 'yq-inplace-patch',
            command: "IMAGE_TAG='v2.14.3' yq -i '(.spec.template.spec.containers[] | select(.name == \"api\")).image = \"ghcr.io/acme/api:\" + strenv(IMAGE_TAG)' k8s/deployment.yaml",
            category: 'Structured Data & Text',
            level: 'intermediate',
            description:
                'Query and modify YAML, TOML, or XML manifests in-place with `mikefarah/yq` while preserving comments and formatting.',
            flags: [
                { flag: '-i', meaning: 'Update the target YAML file in-place' },
                { flag: 'strenv(VAR)', meaning: 'Read an environment variable safely as a string without shell-escaping hazards' },
                { flag: '-o=json', meaning: 'Convert YAML cleanly to JSON for downstream tools or schema validators' },
            ],
            exampleOutput: `# k8s/deployment.yaml updated in-place:
# containers[name=api].image -> ghcr.io/acme/api:v2.14.3 (comments preserved)`,
            whenToUse:
                'When updating Kubernetes manifests, Helm values, or GitOps repositories programmatically inside CI pipelines.',
        },
        {
            id: 'flock-cron-lock',
            command: 'flock -n -E 0 /var/lock/db-backup.lock /usr/local/bin/backup.sh',
            category: 'Bash & ShellCheck',
            level: 'intermediate',
            description:
                'Wrap scheduled cron or systemd scripts in a kernel-managed advisory file lock so slow runs never overlap concurrently.',
            flags: [
                { flag: '-n', meaning: 'Non-blocking: exit immediately if another instance already holds the lock' },
                { flag: '-E 0', meaning: 'Exit 0 instead of 1 when skipped due to an active lock (prevents noisy cron alerts)' },
                { flag: '-w 30', meaning: 'Wait up to 30 seconds for the lock to clear before giving up' },
            ],
            exampleOutput: `# Without -E 0 when lock is held:
flock: cannot lock /var/lock/db-backup.lock: Resource temporarily unavailable`,
            whenToUse:
                'Around every periodic cron job (backups, cache warmers, sync loops) whose runtime might exceed its trigger interval.',
        },
        {
            id: 'git-worktree-add',
            command: 'git worktree add -b hotfix/tls-cert ../repo-hotfix origin/main',
            category: 'Git Recovery & History',
            level: 'advanced',
            description:
                'Check out a second branch into a sibling directory linked to the same `.git` object database without disturbing your primary workspace.',
            flags: [
                { flag: '-b <branch>', meaning: 'Create a new branch starting at the specified commit or remote ref' },
                { flag: 'git worktree list', meaning: 'List all active linked worktrees and their checked-out branches' },
                { flag: 'git worktree remove <path>', meaning: 'Cleanly unlink and delete a finished worktree directory' },
            ],
            exampleOutput: `Preparing worktree (new branch 'hotfix/tls-cert')
HEAD is now at 4e1b08d Merge pull request #418 from acme/update-ingress`,
            whenToUse:
                'When an urgent production hotfix, PR review, or long-running test suite interrupts uncommitted feature work and you want to avoid `git stash` chaos.',
        },
        {
            id: 'git-safe-force-push',
            command: 'git push --force-with-lease --force-if-includes origin feat/auth',
            category: 'Git Recovery & History',
            level: 'advanced',
            description:
                'Safely update a remote feature branch after a local rebase while guaranteeing you never overwrite unintegrated commits pushed by teammates.',
            flags: [
                { flag: '--force-with-lease', meaning: 'Abort the push if the remote branch tip moved since your last fetch' },
                { flag: '--force-if-includes', meaning: 'Also verify the fetched remote-tracking tip was actually integrated into your local reflog' },
            ],
            exampleOutput: `Enumerating objects: 9, done.
Counting objects: 100% (9/9), done.
To github.com:acme/platform.git
 + 7d82a10...9a3f1c2 feat/auth -> feat/auth (forced update)`,
            whenToUse:
                'Every time you push a rebased or amended PR branch—never run bare `git push --force`.',
        },
        {
            id: 'uv-run-script',
            command: 'uv run --script scripts/sync_dns.py --dry-run',
            category: 'Python & Go Automation',
            level: 'advanced',
            description:
                'Execute a standalone Python automation CLI declaring PEP 723 inline dependencies inside an isolated, millisecond-cached virtual environment.',
            flags: [
                { flag: '--script', meaning: 'Read inline `# /// script` metadata and isolate dependencies per script' },
                { flag: '--with httpx', meaning: 'Inject a temporary package for an ad-hoc script without modifying project lockfiles' },
                { flag: '--python 3.12', meaning: 'Pin or automatically provision a specific Python interpreter version' },
            ],
            exampleOutput: `Reading inline script metadata from \`scripts/sync_dns.py\`
Installed 6 packages in 14ms
{"timestamp":"2026-12-20T10:15:00Z","event":"dns_plan","record":"api.prod.example.com","dry_run":true}`,
            whenToUse:
                'When running reproducible Python ops CLIs on CI runners or jump hosts without fighting system `pip` or broken virtualenvs.',
        },
        {
            id: 'go-static-build',
            command: 'CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -trimpath -ldflags="-s -w" -o bin/opsctl ./cmd/opsctl',
            category: 'Python & Go Automation',
            level: 'advanced',
            description:
                'Cross-compile a Go automation CLI into a stripped, reproducible, zero-dependency static binary ready for scratch or distroless containers.',
            flags: [
                { flag: 'CGO_ENABLED=0', meaning: 'Disable C bindings so the binary links statically with zero glibc dependency' },
                { flag: '-trimpath', meaning: 'Remove local filesystem paths from binaries for reproducible builds' },
                { flag: '-ldflags="-s -w"', meaning: 'Strip symbol table and DWARF debug metadata to shrink binary size by ~30%' },
            ],
            exampleOutput: `$ file bin/opsctl && ls -lh bin/opsctl
bin/opsctl: ELF 64-bit LSB executable, x86-64, statically linked, stripped
-rwxr-xr-x 1 ops ops 7.4M Dec 20 10:42 bin/opsctl`,
            whenToUse:
                'When distributing internal platform CLIs, initContainer utilities, or high-concurrency fleet probers into minimal Linux images.',
        },
    ],
    comparisons: [
        {
            title: 'git merge vs git rebase',
            columns: ['Dimension', 'git merge', 'git rebase'],
            rows: [
                [
                    'History shape',
                    'Preserves true branching DAG with a two-parent merge commit.',
                    'Produces a flat, linear commit sequence on top of the target branch.',
                ],
                [
                    'Commit hashes',
                    'Non-destructive; existing commit SHAs never change.',
                    'Rewrites replayed commits with brand-new SHAs and committer timestamps.',
                ],
                [
                    'Safe on shared branches?',
                    'Yes — ideal for integrating PRs into `main` or `release/*`.',
                    'No — only rebase unshared feature branches, then push with `--force-with-lease --force-if-includes`.',
                ],
                [
                    'Conflict resolution',
                    'Resolve all conflicts once inside the single merge commit.',
                    'Resolve conflicts incrementally commit-by-commit (use `git rerere` to cache fixes).',
                ],
                [
                    'Debugging with git bisect',
                    'Can require traversing merge parents if branches lived for a long time.',
                    'Cleanest possible binary search because every commit is linear and atomic.',
                ],
            ],
        },
        {
            title: 'grep / sed / awk vs jq / yq for Text & Structured Data',
            columns: ['Dimension', 'grep / rg / sed / awk (Line Streams)', 'jq / yq (AST Processors)'],
            rows: [
                [
                    'Best data formats',
                    'Access logs, syslogs, CSV/TSV columns, plain config lines, and source code search.',
                    'JSON APIs (`aws`, `kubectl`, `gh`), Kubernetes YAML manifests, Helm values, and TOML/XML.',
                ],
                [
                    'Multiline & escaping safety',
                    'Fragile on multiline strings, escaped quotes, or reordered object keys.',
                    'Parses the complete syntax tree; immune to formatting, indentation, or key-order shifts.',
                ],
                [
                    'Throughput on multi-GB files',
                    'Streaming O(N) with tiny memory footprint; `rg` and `awk` process gigabytes per second.',
                    'Higher memory usage on huge payloads unless streaming mode (`jq --stream`) is used.',
                ],
                [
                    'In-place configuration edits',
                    '`sed -i` breaks easily on indented YAML blocks and varies between GNU and BSD macOS.',
                    '`mikefarah/yq -i` updates exact YAML paths cleanly while preserving inline comments.',
                ],
                [
                    'Safe variable passing',
                    'Use `awk -v var="$val"` and `rg -F -- "$pattern"` to avoid regex or quoting injection.',
                    'Use `jq --arg k "$val"` / `--argjson` and `yq` `strenv(VAR)` instead of string interpolation.',
                ],
            ],
        },
        {
            title: 'Bash vs Python vs Go for DevOps Automation',
            columns: ['Bash (Glue & Entrypoints)', 'Python + uv (API & Cloud Ops)', 'Go (Static CLIs & Daemons)'],
            rows: [
                [
                    'Sweet spot: <60 lines orchestrating CLI tools, Docker entrypoints, and simple CI steps.',
                    'Sweet spot: Cloud SDKs (`boto3`), REST APIs (`httpx`), typed schemas (`pydantic`), and runbooks.',
                    'Sweet spot: Internal platform CLIs, Kubernetes controllers, concurrent fleet scanners, and agents.',
                ],
                [
                    'Dependencies: Relies on host binaries (`jq`, `curl`, GNU vs BSD flag differences).',
                    'Dependencies: Isolated cleanly per script via `uv run --script` + PEP 723 or `uv.lock`.',
                    'Dependencies: Compiles to a single static binary (`CGO_ENABLED=0`) with zero runtime deps.',
                ],
                [
                    'Error handling: Exit codes + `set -Eeuo pipefail` + `trap`; awkward for structured retries.',
                    'Error handling: Typed exceptions, Pydantic validation, jittered `tenacity` retries, and `pytest`.',
                    'Error handling: Explicit `error` return values, `context.WithTimeout`, and built-in `go test -race`.',
                ],
                [
                    'Concurrency: Coarse background jobs (`&`, `wait`, `xargs -P`) with minimal IPC.',
                    'Concurrency: `asyncio.Semaphore` or `ThreadPoolExecutor` for I/O-bound API calls.',
                    'Concurrency: First-class goroutines, channels, and `errgroup.SetLimit` with low memory overhead.',
                ],
                [
                    'Startup & portability: Instant startup, but subtle macOS BSD vs Linux GNU flag drift.',
                    'Startup & portability: Fast (~50ms cached via `uv`), consistent across Linux and macOS.',
                    'Startup & portability: Sub-10ms startup; cross-compile for Linux/macOS/ARM64 in one command.',
                ],
            ],
        },
    ],
    commonPitfalls: [
        {
            mistake: 'Leaving Bash variables unquoted (`rm -rf $BUILD_DIR/*` or `for f in $(find ...)`)',
            whyItHappens:
                'Unquoted expansions undergo word-splitting on `$IFS` and filename globbing. If `$BUILD_DIR` is empty without `set -u`, `rm -rf $BUILD_DIR/*` expands to `rm -rf /*`; filenames containing spaces split into broken tokens.',
            betterPractice:
                'Enable `set -Eeuo pipefail`, double-quote every variable (`"${BUILD_DIR:?must be set}"`), pass `--` before path arguments, iterate filenames via `find -print0 | while IFS= read -r -d \'\'`, and gate PRs on `shellcheck`.',
        },
        {
            mistake: 'Modifying shell variables inside a piped `while read` loop (`cmd | while read -r line`)',
            whyItHappens:
                'Bash executes each stage of a pipeline in a separate child subshell by default. Counters, arrays, or failure flags updated inside the `while` loop exist only in that child process and vanish when the pipeline finishes.',
            betterPractice:
                'Feed the loop via process substitution (`while IFS= read -r line; do ...; done < <(cmd)`) or populate an array directly with `mapfile -t items < <(cmd)`.',
        },
        {
            mistake: 'Parsing JSON or YAML with `grep`/`sed`/`awk` regexes or interpolating shell variables inside `jq` strings',
            whyItHappens:
                'Reordered JSON keys, escaped quotes, or multiline YAML blocks silently break line-based regexes, while interpolating `"$var"` directly into a `jq` filter string creates syntax errors and filter injection bugs.',
            betterPractice:
                'Parse JSON with `jq -er --arg key "$val"` and YAML with `mikefarah/yq` using `strenv(VAR)` so structure, escaping, and missing keys are handled safely.',
        },
        {
            mistake: 'Running `git push --force` after rebasing or attempting to erase a leaked secret with `git rm`',
            whyItHappens:
                'Plain `--force` unconditionally overwrites the remote ref and can wipe out teammates\' commits, while a follow-up `git rm` commit leaves the leaked credential permanently readable in earlier commits via `git log -p`.',
            betterPractice:
                'Always push rebased branches with `git push --force-with-lease --force-if-includes`; if a secret is ever pushed, revoke and rotate it immediately, purge history with `git-filter-repo`, and enforce `gitleaks` in `.pre-commit-config.yaml` and CI.',
        },
        {
            mistake: 'Writing non-idempotent automation without locking, timeouts, bounded concurrency, or jittered retries',
            whyItHappens:
                'Scripts that omit timeouts hang CI runners forever, unbounded parallel workers trigger HTTP 429 rate limits or socket exhaustion, and blind `POST` loops duplicate resources when overlapping cron runs or retries execute after a partial failure.',
            betterPractice:
                'Wrap periodic jobs in `flock -n`, fetch full paginated state and diff before mutating (or pass `Idempotency-Key` headers), enforce explicit HTTP timeouts and concurrency caps (`errgroup.SetLimit` / `asyncio.Semaphore`), and retry transient errors with jittered exponential backoff honoring `Retry-After`.',
        },
    ],
};
