import type { TopicExplanation } from '../../../types/explanation';

export const devopsFoundationsExplanation: TopicExplanation = {
    topicId: 'devops-foundations',
    title: 'DevOps Foundations, CLI & Developer Workflow',
    subtitle:
        'How small-batch delivery habits, composable UNIX streams, secure SSH access, structured config tooling, and reproducible workspaces turn fragile handoffs into reliable software flow.',
    readingTimeMinutes: 22,
    mentalModel:
        'DevOps is best understood as a closed-loop sociotechnical delivery system rather than a job title or a checklist of tools. Every line of code travels through a repeatable value stream — Code, Build, Test, Package, Deploy, and Observe — where telemetry immediately feeds back into the next engineering decision. At the practical workstation and server layer, that entire loop runs on four durable primitives: composable UNIX streams (`stdin`, `stdout`, `stderr`, and exit codes), cryptographic remote access over SSH, machine-readable structured formats (JSON, YAML, TOML, `.env`) inspected deterministically with `jq`, `yq`, and `curl`, and strict separation between immutable build artifacts and environment configuration. When you combine these fundamentals with reproducible workspaces and balanced DORA metrics, deployments stop being stressful calendar events and become routine, reversible operations.',
    architectureFlow: {
        title: 'Closed-Loop DevOps Delivery & Feedback Architecture',
        caption:
            'Immutable artifacts flow left-to-right in small batches while automated tests, logs, and DORA telemetry drive fast right-to-left feedback.',
        ascii: `+------------------------------------------------------------------------------+
|  1. CODE         2. BUILD        3. TEST        4. PACKAGE      5. DEPLOY    |
| +----------+    +----------+    +----------+    +----------+    +----------+ |
| | Trunk /  |--->| Pinned   |--->| Lint /   |--->| Immutable|--->| Release  | |
| | Short PR |    | Makefile |    | Unit /   |    | Artifact |    | Artifact | |
| | + Flags  |    | DevEnv   |    | Contract |    | (SemVer) |    | + EnvCfg | |
| +----------+    +----------+    +----------+    +----------+    +----+-----+ |
|      ^                                                               |       |
|      |           7. FAST FEEDBACK LOOP & CONTINUAL LEARNING          v       |
|      |     +---------------------------------------------------+  +--------+ |
|      +-----|  DORA Metrics  |  Alerts & Traces  |  Postmortems |<-| 6.     | |
|            |  (Speed vs Stability, Value Stream Bottlenecks)   |  | OBSERVE| |
|            +---------------------------------------------------+  +--------+ |
+------------------------------------------------------------------------------+`,
    },
    sections: [
        {
            id: 'devops-calms-feedback-loops',
            title: 'DevOps Culture, CALMS & Continuous Feedback Loops',
            level: 'beginner',
            summary:
                'Why DevOps is a delivery discipline anchored by CALMS and the Three Ways, and how small batch sizes shrink both lead time and outage blast radius.',
            paragraphs: [
                'Traditional software organizations split responsibility across a wall: one group writes features to maximize change while another guards production uptime by resisting change. That structural conflict creates giant, infrequent release batches, multi-week ticket queues, and tense late-night cutovers where dozens of unrelated changes break simultaneously. DevOps removes that artificial wall by uniting build and run around a single shared outcome: delivering reliable value to users safely and repeatedly.',
                'The CALMS model — Culture, Automation, Lean, Measurement, and Sharing — explains why installing CI servers or cloud scripts alone fails to transform delivery. Culture establishes psychological safety and blameless postmortems so teams fix systems instead of blaming individuals. Lean thinking shrinks batch sizes and visualizes work-in-progress queues so defects surface while context is still fresh. Automation eliminates repetitive manual toil, Measurement verifies whether changes actually helped, and Sharing turns tribal runbooks into living documentation and reusable templates.',
                'The Three Ways operationalize CALMS across the software lifecycle. The First Way optimizes left-to-right Flow from idea to production by removing manual handoffs and treating infrastructure as disposable ("cattle") rather than hand-tended servers ("pets"). The Second Way amplifies right-to-left Feedback so a broken migration, slow query, or invalid YAML manifest fails in seconds on a laptop or CI runner instead of pages later in production. The Third Way builds continual learning into daily work through experimentation, chaos drills, and Semantic Versioning (`MAJOR.MINOR.PATCH`) contracts that communicate change impact clearly.',
            ],
            keyTakeaways: [
                'CALMS (Culture, Automation, Lean, Measurement, Sharing) keeps automation aligned with shared reliability outcomes.',
                'Small, frequent batches carry drastically lower blast radius and faster root-cause isolation than monthly mega-releases.',
                'The Three Ways pair fast left-to-right Flow with immediate right-to-left Feedback and blameless Continual Learning.',
                'Treat servers and environments as reproducible, replaceable ("cattle") rather than irreplaceable, hand-patched ("pets").',
            ],
            diagram: {
                title: 'The Three Ways of DevOps Across the Delivery Pipeline',
                caption:
                    'Accelerating flow only works safely when feedback loops shorten in lockstep and learnings feed back into automated guardrails.',
                ascii: `First Way: Fast Left-to-Right Flow (Small Batches, Automated Handoffs)
  [ Plan ] ===> [ Code ] ===> [ Verify ] ===> [ Release ] ===> [ Operate ]
     ^                                                              |
     |   Second Way: Short Right-to-Left Feedback (Tests, Logs,     |
     +================== Alerts, Rollbacks ) =======================+
     |                                                              |
     +--- Third Way: Blameless Postmortems & Automated Guardrails --+`,
            },
            example: {
                title: 'Encoding Release Contracts with Semantic Versioning & Annotated Git Tags',
                language: 'bash',
                code: `# SemVer format: MAJOR.MINOR.PATCH (e.g., 2.4.1)
# MAJOR = breaking API/config change
# MINOR = backward-compatible feature
# PATCH = backward-compatible bug or security fix

# 1. Inspect the latest release tag and commits since that release
git describe --tags --abbrev=0
git log "$(git describe --tags --abbrev=0)..HEAD" --oneline

# 2. Cut an immutable, annotated release tag tied to a verified commit
git tag -a v2.4.1 -m "Release v2.4.1: fix retry backoff on upstream 503"
git push origin v2.4.1`,
                walkthrough:
                    'Annotated tags capture tagger identity, timestamp, and release notes directly in Git history, giving CI pipelines a deterministic, human-readable version identifier that propagates from artifact metadata all the way to runtime `/health` endpoints and incident timelines.',
            },
        },
        {
            id: 'unix-streams-pipes-ssh',
            title: 'UNIX Streams, Pipes, Exit Codes & SSH Access Architecture',
            level: 'beginner',
            summary:
                'How standard file descriptors, pipelines, exit codes, and hardened OpenSSH configurations form the backbone of daily terminal operations.',
            paragraphs: [
                'Every UNIX command-line tool follows a remarkably uniform contract: it reads text or bytes from standard input (`stdin`, FD 0), writes primary output to standard output (`stdout`, FD 1), emits warnings and errors to standard error (`stderr`, FD 2), and exits with an integer status code (`0` for success, `1`–`255` for failure). Because `stdout` and `stderr` stay separate, you can pipe clean data (`|`) from one program into another — such as `curl | jq | sort | uniq -c` — while diagnostic messages remain visible on your terminal without corrupting the downstream stream.',
                'Two subtle shell habits separate brittle one-liners from reliable automation. First, always guard shell scripts with `set -euo pipefail`: `-e` stops on errors, `-u` catches misspelled or unset variables, and `-o pipefail` ensures a failing command on the left side of a pipe is never masked by a succeeding command on the right. Second, wrap long remote diagnostics or deployments inside `tmux` so an unstable VPN or laptop sleep never terminates an active SSH command mid-flight.',
                'When connecting to remote hosts, OpenSSH replaces insecure passwords with asymmetric cryptography — specifically modern `ed25519` keypairs protected by a local passphrase and loaded into `ssh-agent`. Instead of typing long hostnames, ports, and jump flags from memory, declare clean host profiles in `~/.ssh/config` with `IdentitiesOnly yes` (preventing agent key exhaustion), `ProxyJump` (tunneling cleanly through a bastion without exposing your private key to the bastion), and `ControlMaster` multiplexing (reusing one authenticated TCP connection across subsequent `ssh`, `scp`, and `rsync` commands).',
            ],
            keyTakeaways: [
                'Keep machine-readable output on FD 1 (`stdout`) and human diagnostics on FD 2 (`stderr`) so tools compose cleanly over pipes.',
                'Default to `set -euo pipefail` in scripts so mid-pipe failures fail loudly instead of propagating empty data.',
                'Use `ProxyJump` instead of copying private keys onto bastions or enabling global `ForwardAgent yes`.',
                'Combine `ed25519` keys, `0700`/`0600` permissions, `IdentitiesOnly yes`, and `ControlMaster` for fast, secure remote access.',
            ],
            diagram: {
                title: 'UNIX Stream Pipeline & Bastion ProxyJump Tunnel',
                caption:
                    'Pipes wire stdout to stdin while stderr bypasses the pipe; SSH ProxyJump encrypts end-to-end through the bastion without exposing private keys.',
                ascii: `UNIX Stream Plumbing:
  [ cmd1 ] --stdout (FD 1)--> [ cmd2 ] --stdout (FD 1)--> output.tsv
     |                           |
     +--stderr (FD 2)--> Terminal / Error Log <--stderr (FD 2)--+

SSH ProxyJump End-to-End Encryption:
  Workstation (ed25519 key stays local)
     |  Outer SSH tunnel (port 2222)
     v
  [ bastion-prod ]  (forwards raw encrypted stream; never sees private key)
     |  Inner end-to-end SSH tunnel
     v
  [ app-01.prod.internal ]`,
            },
            example: {
                title: 'Safe Stream Redirection, Pipefail Behavior & Multiplexed SSH Tunnels',
                language: 'bash',
                code: `# 1. Inspect how pipefail catches upstream errors that Bash hides by default
bash -c 'false | true; echo "without pipefail: $?"'
bash -c 'set -o pipefail; false | true; echo "with pipefail: $?"' || true

# 2. Separate clean data (stdout) from diagnostics (stderr) while logging with tee
curl -fsSL https://api.example.com/status 2>errors.log | jq -r '.components[].name' | tee components.txt

# 3. Open a local port forward through a bastion without a remote shell
ssh -J ops@bastion.example.com -L 15432:10.20.8.12:5432 -N ops@app-01.prod.internal`,
                walkthrough:
                    'In the second command, `2>errors.log` captures any `curl` failure details without breaking `jq`, while `tee` writes the clean component list to `components.txt` and displays it simultaneously. In the third command, `-J` traverses the bastion cleanly and `-L 15432:10.20.8.12:5432 -N` binds local port 15432 to the internal database safely.',
            },
        },
        {
            id: 'structured-data-http-cli',
            title: 'Structured Data (jq / yq) & HTTP/TLS Request Lifecycle with curl',
            level: 'intermediate',
            summary:
                'How to manipulate JSON, YAML, and TOML deterministically from the terminal and dissect every phase of an HTTP/TLS request with curl.',
            paragraphs: [
                'Modern infrastructure speaks structured data: cloud APIs return JSON, deployment manifests and CI workflows use YAML, application and package configs increasingly favor TOML, and local overrides rely on `.env` files. Attempting to parse JSON or YAML with `grep`, `sed`, or `awk` breaks the moment keys reorder, lines wrap, or values contain escaped quotes. Purpose-built structured processors like `jq` (for JSON) and `yq` (for YAML, TOML, and XML) parse the actual syntax tree, letting you filter, transform, validate, and emit tab-separated tables or valid JSON deterministically.',
                'Each format has distinct trade-offs. JSON offers strict typing and universal parser agreement, but lacks native comments and trailing commas. YAML adds readability, anchors, and comments, yet YAML 1.1 parsers notoriously coerce unquoted values like `NO` to boolean `false`, `3.10` to float `3.1`, and `0755` to octal `493` — making quoting discipline and `yamllint` essential. TOML eliminates indentation ambiguity and type coercion surprises for flat-to-medium configs, while `.env` should stay limited to flat key-value local overrides never checked into source control.',
                'Pair structured parsing with deep HTTP fluency using `curl`. Every `curl https://...` call executes a concrete chain: DNS lookup -> TCP three-way handshake -> TLS handshake with Server Name Indication (SNI) and CA certificate verification -> HTTP request transmission -> upstream processing -> response headers and body. In automation, always use `curl -fsSL` with explicit `--connect-timeout` and `--max-time` so HTTP 4xx/5xx responses exit non-zero instead of silently piping an HTML error page into your parser. During triage, `curl -w` timing variables and `--resolve` let you pinpoint whether slowness lives in DNS, network routing, TLS, proxy rules, or the backend service.',
            ],
            keyTakeaways: [
                'Never scrape JSON or YAML with regex; use `jq` and `yq` with `-e` so missing fields fail cleanly with a non-zero exit code.',
                'Quote ambiguous YAML scalars (`"NO"`, `"on"`, `"3.10"`, `"0755"`) and enforce `yamllint` in CI.',
                'Always pass `-fsSL` plus `--connect-timeout` and `--max-time` to `curl` inside scripts so HTTP errors and hung sockets never hang pipelines.',
                'Use `curl -w` timing metrics and `--resolve host:443:IP` to isolate DNS, TCP, TLS/SNI, and backend TTFB latency.',
            ],
            diagram: {
                title: 'HTTP/TLS Request Lifecycle Mapped to curl Timing Metrics',
                caption:
                    'Measuring each timestamp delta separates network and TLS handshakes from backend application processing.',
                ascii: `Client (curl)                                         Server / Load Balancer
  |--- 1. DNS Lookup --------[time_namelookup]------->| (Resolver -> IP)
  |--- 2. TCP SYN/SYN-ACK ---[time_connect]---------->| (L4 Reachability)
  |--- 3. TLS + SNI + CA ----[time_appconnect]------->| (Cert & Cipher OK)
  |--- 4. HTTP Req Sent -----[time_pretransfer]------>|
  |<-- 5. First Response Byte [time_starttransfer]----| (TTFB = Backend Work)
  |<-- 6. Full Body Received -[time_total]------------| (Bandwidth & Size)`,
            },
            example: {
                title: 'Inspecting HTTP Latency Phases and Reshaping JSON/YAML Safely',
                language: 'bash',
                code: `# 1. Measure DNS, TCP, TLS, TTFB, and total latency against a specific backend IP
curl -sS -o /dev/null \
    --resolve api.example.com:443:10.20.1.50 \
    -w 'dns=%{time_namelookup}s tcp=%{time_connect}s tls=%{time_appconnect}s ttfb=%{time_starttransfer}s total=%{time_total}s status=%{http_code}\n' \
    https://api.example.com/health

# 2. Filter degraded services from JSON and format as aligned columns
curl -fsSL --max-time 5 https://api.example.com/v1/services | jq -r '
    .items[]
    | select(.healthy == false)
    | [.name, .region, (.latency_ms | tostring)]
    | @tsv
'

# 3. Validate and update an image tag in YAML without breaking formatting
yq -e '.spec.image.tag = "2.4.1"' -i deploy/service.yaml`,
                walkthrough:
                    '`--resolve` forces curl to dial `10.20.1.50` while still sending `api.example.com` in both the TLS SNI extension and the HTTP `Host` header — impossible with a raw IP URL. In `jq`, `select` filters only unhealthy entries before `@tsv` outputs clean tab-delimited columns, and `yq -e` fails loudly if the path expression evaluates to null.',
            },
        },
        {
            id: 'twelve-factor-task-automation',
            title: 'Twelve-Factor App Architecture, Environment Parity & Task Runners',
            level: 'intermediate',
            summary:
                'How Twelve-Factor separation of code, build, and runtime config eliminates environment drift while Makefile and just unify developer and CI workflows.',
            paragraphs: [
                'Most "works on my machine" incidents trace back to blurred boundaries between code, build artifacts, and environment state. The Twelve-Factor App codifies twelve portable rules that keep services predictable from local laptops to multi-region production clusters. Four factors deliver immediate operational leverage: Codebase (one repo tracked in version control per deployable app), Dependencies (explicitly declared and isolated via lockfiles), Config (strictly stored in environment variables rather than hardcoded files), and Build/Release/Run (building an immutable artifact once, pairing it with environment config to create a release, and executing stateless processes).',
                'Environment parity means minimizing three classic gaps between development and production: the Time gap (deploying hours after coding rather than weeks), the Personnel gap (the authors who write code participate in releasing and observing it), and the Tools gap (running the same backing service engines, database major versions, and strict TLS/config validation locally as in production). Treat logs as event streams written to `stdout`/`stderr` rather than local rotating files so container runtimes and systemd capture them uniformly.',
                'Even clean repositories suffer friction when build, lint, test, and migration commands live scattered across stale README pages. Wrapping repository operations behind a thin, self-documenting `Makefile` or `justfile` establishes a universal contract: `make help`, `make lint`, `make test`, `make build`, and `make verify`. When CI pipelines invoke those exact same targets (`make verify`), reproducing a CI failure locally becomes a single command instead of translating YAML steps by hand.',
            ],
            keyTakeaways: [
                'Build once into an immutable artifact and promote that exact artifact across dev, staging, and production by changing only config.',
                'Commit `.env.example` as a documented contract, ignore `.env` in Git, and fail fast at startup if required env vars are missing.',
                'Write structured JSON logs to `stdout`/`stderr` and treat databases, caches, and queues as attached resources via URLs.',
                'Run the exact same `Makefile` or `justfile` targets locally and in CI to eliminate pipeline-vs-laptop drift.',
            ],
            fileTree: {
                title: 'Canonical Twelve-Factor Service & Workflow Repository',
                root: 'checkout-service/',
                caption: 'Clear separation between tracked contracts, automation targets, config schemas, and untracked local overrides.',
                nodes: [
                    { name: '.env.example', highlight: true, comment: 'Committed list of required env vars (no secrets)' },
                    { name: '.env', comment: 'Git-ignored local developer overrides' },
                    { name: '.gitattributes', comment: 'Enforces LF line endings across macOS/Linux/Windows' },
                    { name: 'Makefile', highlight: true, comment: 'Shared local & CI entrypoints (lint, test, build, verify)' },
                    {
                        name: 'config',
                        children: [
                            { name: 'schema.json', comment: 'Validates non-secret YAML/JSON service configs' },
                            { name: 'defaults.yaml', comment: 'Structural defaults shared across environments' },
                        ],
                    },
                    {
                        name: 'scripts',
                        children: [
                            { name: 'load-config.sh', comment: 'Validates env precedence without clobbering CI vars' },
                        ],
                    },
                    {
                        name: 'src',
                        defaultCollapsed: true,
                        children: [{ name: 'server.go', comment: 'Stateless process logging JSON to stdout' }],
                    },
                ],
            },
            example: {
                title: 'Modern justfile Alternative to Makefile with Built-In Dotenv Loading',
                language: 'bash',
                code: `# justfile — alternative to GNU Make without tab-indentation gotchas
set shell := ["bash", "-euo", "pipefail", "-c"]
set dotenv-load := true

default:
    @just --list

lint:
    yamllint -s config/
    shellcheck scripts/*.sh

test:
    ./scripts/run-tests.sh

build version="dev":
    @echo "Building immutable artifact version={{version}}"
    ./scripts/build.sh "{{version}}"

verify: lint test
    @echo "Verification gate passed"`,
                walkthrough:
                    'Unlike GNU Make, `just` is purpose-built as a command runner (not a file-timestamp build tool): it accepts spaces or tabs cleanly, supports positional recipe arguments (`just build 2.4.1`), auto-lists documented targets with `just --list`, and loads `.env` natively while respecting already-exported environment variables.',
            },
        },
        {
            id: 'dora-trunk-reproducible-envs',
            title: 'DORA Metrics, Trunk-Based Delivery, Feature Flags & Reproducible Environments',
            level: 'advanced',
            summary:
                'How high-performing teams measure delivery flow with DORA and Value Stream Mapping, ship safely from trunk with feature flags, and eliminate workstation drift with Devcontainers and Nix.',
            paragraphs: [
                'Improving a software delivery system requires measuring outcomes rather than vanity activity like commit counts or lines of code. DORA research identifies four interdependent metrics that reliably distinguish elite delivery teams: Deployment Frequency and Lead Time for Changes measure throughput (how fast value reaches users), while Change Failure Rate and Failed Deployment Recovery Time measure stability (how safely it arrives and how quickly service recovers). Speed and stability are not opposing trade-offs — small batches, strong test automation, and fast rollback capabilities improve both at the same time.',
                'Trunk-Based Development is the branching workflow that powers high DORA performance. Instead of maintaining long-lived `develop` and multi-week feature branches that accumulate painful merge conflicts, contributors integrate small changes into `main` at least daily behind automated CI gates. When a feature takes two weeks to finish, you merge incremental slices behind runtime feature flags or branch-by-abstraction so the code deploys dark to production without exposing unfinished behavior to users — completely decoupling technical deployment from business release.',
                'Even strong teams lose hours to invisible friction: slow onboarding, mismatched CLI versions (`jq`, `terraform`, `python`, `node`), and waiting on manual approvals. Value Stream Mapping exposes these hidden queues by timing active Process Time versus idle Wait Time at every step from commit to production. Meanwhile, declarative environments — `.devcontainer/devcontainer.json` for containerized workspaces and Nix flakes (`flake.nix` + `flake.lock`) with `direnv` for cryptographically pinned native shells — erase toolchain drift permanently so a fresh contributor reaches a passing `make verify` in minutes.',
            ],
            keyTakeaways: [
                'Always evaluate all four DORA metrics together (two throughput, two stability) so optimizing speed never degrades reliability.',
                'Trunk-Based Development + feature flags decouples safe daily code deployment from controlled user-facing feature rollout.',
                'Value Stream Mapping typically reveals that idle Wait Time (reviews, manual tickets, flaky reruns) dwarfs active Process Time.',
                'Pin workspace toolchains declaratively via Devcontainers or Nix flakes + `direnv` so local machines and CI runners share identical binaries.',
            ],
            diagram: {
                title: 'Value Stream Map: Process Time (PT) vs Wait Time (WT)',
                caption:
                    'Most lead time sits in queues (Wait Time) rather than active work (Process Time); Value Stream Mapping directs automation at the real bottleneck.',
                ascii: `Stage:   [ Code & Test ] --> [ PR Review ] --> [ CI & Sec ] --> [ Prod Deploy ]
PT:           3.0h               0.5h              0.2h              0.2h
WT:           0.5h              18.0h (!!)         1.5h              4.0h
%C&A:          95%                85%               70% (flaky)       98%
-------------------------------------------------------------------------------
Total Lead Time: 27.9h  |  Active Process Time: 3.9h  |  Flow Efficiency: 14%
Top Levers: Smaller PRs + fast review SLA (18h WT) & fix flaky CI tests (70%)`,
            },
            example: {
                title: 'Declarative Nix Flake DevShell Paired with direnv Auto-Activation',
                language: 'bash',
                code: `# .envrc (loaded automatically by direnv when entering the repo)
use flake

# Minimal flake.nix excerpt pinning exact CLI tools across Linux & macOS:
# {
#   inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-24.11";
#   outputs = { nixpkgs, ... }:
#     let pkgs = nixpkgs.legacyPackages.x86_64-linux; in {
#       devShells.x86_64-linux.default = pkgs.mkShell {
#         packages = with pkgs; [
#           gnumake jq yq-go curl yamllint shellcheck tmux
#         ];
#       };
#     };
# }

# Verify every pinned binary resolves from the immutable Nix store
direnv allow
which jq yq shellcheck`,
                walkthrough:
                    'When `direnv allow` activates `.envrc`, Nix resolves every CLI binary from `flake.lock` into an isolated shell `PATH`. Switching between two repositories automatically swaps tool versions cleanly with zero global pollution or manual `brew`/`apt` drift.',
            },
        },
    ],
    commandCheatsheet: [
        {
            id: 'cmd-rg-pipes',
            command: 'rg -n --hidden "ERROR|TIMEOUT" logs/ | cut -d: -f1 | sort | uniq -c | sort -nr',
            category: 'Navigation & Pipes',
            level: 'beginner',
            description:
                'Recursively searches logs with ripgrep and counts matching error occurrences per file sorted from highest to lowest.',
            flags: [
                { flag: '-n', meaning: 'Include 1-based line numbers in match output.' },
                { flag: '--hidden', meaning: 'Search dotfiles and hidden directories while still respecting .gitignore.' },
                { flag: 'cut -d: -f1', meaning: 'Extract field 1 (the filename) delimited by colons.' },
                { flag: 'uniq -c', meaning: 'Collapse adjacent identical lines and prefix each with its occurrence count.' },
            ],
            exampleOutput: `    142 logs/payments-api.log
     39 logs/auth-gateway.log
      4 logs/worker-queue.log`,
            whenToUse:
                'Fast first-pass triage across multi-service log directories or source repositories to locate where errors cluster before opening individual files.',
        },
        {
            id: 'cmd-awk-tee',
            command: 'awk \'$9 >= 500 {print $7}\' access.log | sort | uniq -c | sort -nr | tee top-5xx.txt',
            category: 'Navigation & Pipes',
            level: 'beginner',
            description:
                'Extracts request paths returning HTTP 5xx status codes from standard access logs, tallies them, and writes to both stdout and a file.',
            flags: [
                { flag: '$9 >= 500', meaning: 'Filter log lines where whitespace-delimited column 9 (HTTP status) is 500 or higher.' },
                { flag: '{print $7}', meaning: 'Emit column 7 (the requested URL path).' },
                { flag: 'sort -nr', meaning: 'Sort numerically (-n) in descending reverse order (-r).' },
                { flag: 'tee <file>', meaning: 'Duplicate stdout simultaneously to the terminal and to a saved file.' },
            ],
            exampleOutput: `     84 /v1/checkout/confirm
     19 /v1/payments/webhook
      2 /v1/orders/export`,
            whenToUse:
                'Use during API incidents when you need to isolate which exact endpoints are failing and save the summary for an incident channel or postmortem.',
        },
        {
            id: 'cmd-ssh-keygen',
            command: 'ssh-keygen -t ed25519 -a 100 -C "ops@workstation" -f ~/.ssh/id_ed25519_prod',
            category: 'SSH & Remote',
            level: 'beginner',
            description:
                'Generates a modern elliptic-curve ed25519 SSH keypair hardened with strong passphrase key derivation.',
            flags: [
                { flag: '-t ed25519', meaning: 'Select the modern Ed25519 signature algorithm (compact, fast, and secure).' },
                { flag: '-a 100', meaning: 'Use 100 KDF rounds to harden passphrase brute-force resistance on the private key.' },
                { flag: '-C <comment>', meaning: 'Embed an identifying label in the public key for auditability.' },
                { flag: '-f <path>', meaning: 'Write the private and .pub key files to an explicit path.' },
            ],
            exampleOutput: `Generating public/private ed25519 key pair.
Your identification has been saved in /home/ops/.ssh/id_ed25519_prod
Your public key has been saved in /home/ops/.ssh/id_ed25519_prod.pub
The key fingerprint is:
SHA256:9xK2vR4pL8mN3qT7wY1zB6cD5fG8hJ0kM2nP4qR6sT8 ops@workstation`,
            whenToUse:
                'Use whenever provisioning separate SSH identities per environment or Git forge instead of reusing a single legacy RSA key everywhere.',
        },
        {
            id: 'cmd-curl-inspect',
            command: 'curl -fsSIL --connect-timeout 5 https://api.example.com/health',
            category: 'Data & HTTP',
            level: 'beginner',
            description:
                'Sends an HTTP HEAD request following redirects, printing response headers and exiting non-zero on 4xx/5xx failures.',
            flags: [
                { flag: '-f', meaning: 'Fail silently with exit code 22 on HTTP 4xx/5xx server errors.' },
                { flag: '-sS', meaning: 'Silence the progress meter (-s) while still printing network/TLS errors (-S).' },
                { flag: '-I', meaning: 'Fetch HTTP response headers only (HEAD request).' },
                { flag: '-L', meaning: 'Automatically follow HTTP 3xx Location redirects.' },
                { flag: '--connect-timeout 5', meaning: 'Abort if TCP/TLS connection establishment exceeds 5 seconds.' },
            ],
            exampleOutput: `HTTP/2 200
content-type: application/json
cache-control: no-store
x-request-id: 9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d
date: Thu, 18 Jun 2026 14:22:09 GMT`,
            whenToUse:
                'Quickly verify endpoint reachability, redirect chains, TLS validity, caching headers, and status codes in health checks or CI smoke tests.',
        },
        {
            id: 'cmd-tmux-session',
            command: 'tmux new-session -A -s ops-triage',
            category: 'Workflow & Multiplexing',
            level: 'beginner',
            description:
                'Creates a named persistent terminal multiplexer session or reattaches seamlessly if it already exists.',
            flags: [
                { flag: 'new-session', meaning: 'Start a new tmux session.' },
                { flag: '-A', meaning: 'Attach to the named session if it already exists instead of failing.' },
                { flag: '-s <name>', meaning: 'Assign a descriptive session name (e.g., ops-triage, deploy).' },
                { flag: 'Ctrl-b d', meaning: 'Detach safely while keeping all running panes and logs alive in the background.' },
            ],
            exampleOutput: `[attached to session ops-triage: 2 windows (0:logs* 1:shell)]`,
            whenToUse:
                'Always start remote maintenance, database migrations, or live log tailing inside tmux so a dropped SSH connection never kills active work.',
        },
        {
            id: 'cmd-ssh-proxyjump',
            command: 'ssh -J ops@bastion.example.com -L 15432:db.internal:5432 -N ops@app-01.internal',
            category: 'SSH & Remote',
            level: 'intermediate',
            description:
                'Tunnels through a bastion host using ProxyJump and binds a local loopback port to an internal private-network service.',
            flags: [
                { flag: '-J <jump>', meaning: 'ProxyJump through one or more bastion hosts without exposing private keys to them.' },
                { flag: '-L <local>:<dest>:<port>', meaning: 'Forward a local TCP port through the encrypted SSH tunnel to a remote target.' },
                { flag: '-N', meaning: 'Do not execute a remote shell command; keep the connection open purely for port forwarding.' },
                { flag: '-o ExitOnForwardFailure=yes', meaning: 'Exit immediately if the local port is already in use.' },
            ],
            exampleOutput: `(no stdout; local 127.0.0.1:15432 now forwards encrypted traffic to db.internal:5432)`,
            whenToUse:
                'Reach private internal dashboards, staging databases, or metrics endpoints securely without opening public firewall rules.',
        },
        {
            id: 'cmd-jq-filter',
            command: 'jq -r \'.items[] | select(.status == "degraded") | [.name, .region, .latency_ms] | @tsv\' services.json',
            category: 'Data & HTTP',
            level: 'intermediate',
            description:
                'Filters structured JSON arrays by condition and formats selected fields into clean tab-separated columns.',
            flags: [
                { flag: '-r', meaning: 'Raw string output without surrounding JSON quotes.' },
                { flag: '-e', meaning: 'Set exit code 1 if the last output value is false or null (essential for CI checks).' },
                { flag: '--arg k v', meaning: 'Safely inject shell variables into jq filters without quoting bugs.' },
                { flag: '@tsv / @csv', meaning: 'Encode arrays into valid tab- or comma-separated tabular lines.' },
            ],
            exampleOutput: `payments-api	eu-west-1	482
search-indexer	us-east-1	915`,
            whenToUse:
                'Extract structured data from cloud CLI output, REST APIs, or JSON logs cleanly in pipelines and verification scripts.',
        },
        {
            id: 'cmd-yq-yaml',
            command: 'yq -e \'.spec.template.spec.containers[].image\' deployment.yaml',
            category: 'Data & HTTP',
            level: 'intermediate',
            description:
                'Queries, validates, or updates YAML and TOML files deterministically using jq-like path expressions.',
            flags: [
                { flag: '-e', meaning: 'Exit non-zero if the expression matches no value or evaluates to null/false.' },
                { flag: '-i', meaning: 'Update the target YAML file in-place while preserving structure.' },
                { flag: '-o=json', meaning: 'Convert YAML to JSON to inspect parsed types and expose silent YAML coercion bugs.' },
                { flag: '-p=toml', meaning: 'Parse TOML input files using the same expression syntax.' },
            ],
            exampleOutput: `registry.example.com/platform/billing-api:2.4.1
registry.example.com/platform/envoy-sidecar:1.31.2`,
            whenToUse:
                'Inspect or bump versions in Kubernetes manifests, GitHub Actions workflows, Docker Compose files, and TOML configs safely.',
        },
        {
            id: 'cmd-make-dryrun',
            command: 'make -n deploy ENV=staging && make verify',
            category: 'Workflow & Multiplexing',
            level: 'intermediate',
            description:
                'Previews the exact shell commands a Makefile target would execute before running the unified verification workflow.',
            flags: [
                { flag: '-n / --dry-run', meaning: 'Print the commands that would be executed without running them.' },
                { flag: 'VAR=value', meaning: 'Override a Makefile variable from the command line for a single invocation.' },
                { flag: '-j4', meaning: 'Execute up to 4 independent targets concurrently.' },
                { flag: '-C <dir>', meaning: 'Change into the specified directory before reading the Makefile.' },
            ],
            exampleOutput: `echo "Deploying release v2.4.1 to staging"
./scripts/deploy.sh --env staging --tag v2.4.1
Toolchain OK (app=billing-api version=v2.4.1)
All verification checks passed.`,
            whenToUse:
                'Preview unfamiliar or high-impact automation targets safely with `-n` before running standardized local and CI checks.',
        },
        {
            id: 'cmd-xargs-parallel',
            command: 'find services/ -name \'config.yaml\' -print0 | xargs -0 -P 4 -I{} yq -e \'.\' {} >/dev/null',
            category: 'Navigation & Pipes',
            level: 'advanced',
            description:
                'Validates every YAML file across a multi-service monorepo in parallel while safely handling spaces or special characters in paths.',
            flags: [
                { flag: '-print0 / -0', meaning: 'Delimit filenames with NUL bytes so spaces or newlines in paths never break arguments.' },
                { flag: '-P 4', meaning: 'Run up to 4 worker processes concurrently across CPU cores.' },
                { flag: '-I{}', meaning: 'Substitute `{}` with each input filename in the target command.' },
            ],
            exampleOutput: `(exit code 0 when all manifests parse cleanly; prints offending file path on syntax error)`,
            whenToUse:
                'Batch-lint, format, or inspect hundreds of manifests or service directories quickly in pre-commit hooks and CI pipelines.',
        },
        {
            id: 'cmd-curl-timing-resolve',
            command: 'curl -sS -o /dev/null --resolve api.example.com:443:10.0.4.25 -w "dns=%{time_namelookup}s tcp=%{time_connect}s tls=%{time_appconnect}s ttfb=%{time_starttransfer}s total=%{time_total}s code=%{http_code}\\n" https://api.example.com/health',
            category: 'Data & HTTP',
            level: 'advanced',
            description:
                'Targets a specific backend IP while preserving TLS SNI and prints per-phase network, TLS, and backend latency timings.',
            flags: [
                { flag: '--resolve host:port:ip', meaning: 'Pin DNS resolution to a specific IP while preserving SNI certificate validation.' },
                { flag: '-o /dev/null', meaning: 'Discard response body so only formatted timing metrics appear on stdout.' },
                { flag: '-w <fmt>', meaning: 'Emit custom timing and HTTP metadata variables after request completion.' },
                { flag: '--noproxy "*"', meaning: 'Bypass HTTP_PROXY/HTTPS_PROXY environment variables when testing direct routes.' },
            ],
            exampleOutput: `dns=0.001s tcp=0.009s tls=0.028s ttfb=0.142s total=0.144s code=200`,
            whenToUse:
                'Diagnose split-horizon DNS, test a single load-balancer node before cutover, or prove whether latency originates in TLS/network vs slow backend code.',
        },
        {
            id: 'cmd-devcontainer-exec',
            command: 'devcontainer exec --workspace-folder . make ci-check',
            category: 'Workflow & Multiplexing',
            level: 'advanced',
            description:
                'Executes repository verification commands inside the pinned Devcontainer environment from any local terminal or CI runner.',
            flags: [
                { flag: 'exec', meaning: 'Run a command non-interactively inside the running workspace container.' },
                { flag: '--workspace-folder .', meaning: 'Locate `.devcontainer/devcontainer.json` relative to the current repo root.' },
                { flag: 'up', meaning: 'Build and start the Devcontainer plus lifecycle hooks before executing commands.' },
            ],
            exampleOutput: `[devcontainer] Running: make ci-check
Toolchain OK (jq 1.7.1, yq 4.44.3, shellcheck 0.10.0)
All verification checks passed.`,
            whenToUse:
                'Guarantee identical tool versions, OS libraries, and line-ending rules across every contributor machine and CI pipeline.',
        },
    ],
    comparisons: [
        {
            title: 'Mutable ("Pets") vs Immutable ("Cattle") Infrastructure',
            columns: ['Dimension', 'Mutable ("Pets")', 'Immutable ("Cattle")'],
            rows: [
                [
                    'How changes are applied',
                    'SSH in and patch packages, edit config files, and restart services in-place.',
                    'Update code/templates in Git, build a fresh artifact or image, and replace instances.',
                ],
                [
                    'Configuration drift',
                    'High — months of ad-hoc hotfixes make every server subtly unique.',
                    'Near zero — every running instance boots from the same versioned definition.',
                ],
                [
                    'Rollback strategy',
                    'Risky and manual — must reverse package upgrades and edited files by hand.',
                    'Fast and deterministic — re-point traffic to the previous immutable release.',
                ],
                [
                    'Incident recovery',
                    'Carefully nurse the broken host back to health to avoid losing undocumented state.',
                    'Capture diagnostics/logs, terminate the unhealthy unit, and let automation replace it.',
                ],
                [
                    'Scaling & onboarding',
                    'Slow manual cloning and checklists.',
                    'Horizontal auto-scaling from declarative templates in minutes.',
                ],
            ],
        },
        {
            title: 'Structured Configuration Formats: JSON, YAML, TOML & .env',
            columns: ['Format', 'Best Fit & Strengths', 'Watch-Outs & Limitations'],
            rows: [
                [
                    'JSON',
                    'APIs, machine-to-machine contracts, strict JSON Schema validation, and fast parsing (`jq`).',
                    'No native comments or trailing commas; verbose for deeply nested human-edited configs.',
                ],
                [
                    'YAML',
                    'Hierarchical infrastructure manifests (Kubernetes, CI pipelines, Compose) with comments and anchors.',
                    'Whitespace sensitivity and YAML 1.1 type coercion (`NO` -> `false`, `3.10` -> `3.1`, unquoted octal).',
                ],
                [
                    'TOML',
                    'Application configs, package manifests (`pyproject.toml`, `Cargo.toml`), and clear typed scalars.',
                    'Deeply nested lists of objects become verbose compared to YAML or JSON.',
                ],
                [
                    '.env',
                    'Simple local developer overrides injected as process environment variables (paired with `.env.example`).',
                    'Flat key-value only (no nesting or types); parser quoting rules vary; must never be committed with real secrets.',
                ],
            ],
        },
        {
            title: 'Trunk-Based Development vs GitFlow',
            columns: ['Dimension', 'Trunk-Based Development', 'GitFlow'],
            rows: [
                [
                    'Branch lifetime',
                    'Short-lived branches (<1 day) or direct small commits merged continuously into `main`.',
                    'Long-lived `develop`, `feature/*`, `release/*`, and `hotfix/*` branches lasting days or weeks.',
                ],
                [
                    'Integration & merge risk',
                    'Low — tiny incremental diffs resolve conflicts immediately with full context.',
                    'High — delayed merges produce large "merge hell" conflicts and regressions.',
                ],
                [
                    'Handling unfinished work',
                    'Merged safely behind runtime feature flags or branch-by-abstraction.',
                    'Held back on unmerged feature branches until completely finished.',
                ],
                [
                    'DORA delivery profile',
                    'Strongly correlated with high Deployment Frequency and sub-day Lead Time.',
                    'Suited mainly to scheduled, multi-version packaged software with strict release trains.',
                ],
                [
                    'Automated testing need',
                    'Requires fast, trustworthy automated CI checks on every merge to `main`.',
                    'Often relies on manual QA stabilization phases on `release/*` branches.',
                ],
            ],
        },
    ],
    commonPitfalls: [
        {
            mistake: 'Treating DevOps as a separate silo ("the DevOps team") that receives tickets to deploy other teams’ code.',
            whyItHappens:
                'Renaming an operations team without changing handoffs, batch sizes, or shared ownership merely relabels the old wall between development and operations.',
            betterPractice:
                'Organize around shared service ownership and self-service platform templates: developers run the same `Makefile` checks, observe production telemetry, and deploy small batches through automated pipelines.',
        },
        {
            mistake: 'Committing `.env` files with real credentials or hardcoding environment URLs into build artifacts.',
            whyItHappens:
                'Copying a working `.env` quickly feels convenient during early prototypes, and once pushed to Git history those secrets persist even after a later commit deletes the file.',
            betterPractice:
                'Add `.env` to `.gitignore` on day one, commit only a placeholder `.env.example` contract, inject runtime values via environment variables or a secret manager, and validate required keys fail-fast at startup.',
        },
        {
            mistake: 'Parsing JSON or YAML with fragile `grep`, `sed`, and `awk` regexes in deployment scripts.',
            whyItHappens:
                'Quick regexes seem faster to type than learning `jq` or `yq`, until an API reorders keys, adds whitespace, or wraps a string and silently corrupts production automation.',
            betterPractice:
                'Use `jq -e` for JSON and `yq -e` for YAML/TOML, paired with `set -euo pipefail`, so structural queries stay deterministic and missing keys immediately abort the pipeline.',
        },
        {
            mistake: 'Enabling `ForwardAgent yes` globally in `~/.ssh/config` or using unencrypted keys with `0644` permissions.',
            whyItHappens:
                'Global agent forwarding appears to simplify hopping between servers, but any privileged user on an intermediate jump host can hijack the forwarded agent socket to authenticate elsewhere as you.',
            betterPractice:
                'Use `ProxyJump` instead of agent forwarding, enforce `0700`/`0600` permissions, protect `ed25519` keys with passphrases, and set `IdentitiesOnly yes` per host block.',
        },
        {
            mistake: 'Optimizing a single DORA metric in isolation or turning DORA metrics into individual performance targets.',
            whyItHappens:
                'Goodhart’s Law kicks in immediately when management rewards raw deploy counts or punishes failures: teams split trivial commits to inflate frequency or hide incidents to protect failure rates.',
            betterPractice:
                'Measure all four DORA metrics together at the system/team level alongside Value Stream Mapping, using trends strictly to identify and remove delivery bottlenecks.',
        },
    ],
};
