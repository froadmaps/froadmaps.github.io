import type { TopicExplanation } from '../../../types/explanation';

export const iacConfigExplanation: TopicExplanation = {
    topicId: 'iac-config',
    title: 'Infrastructure as Code: Terraform, OpenTofu & Ansible',
    subtitle:
        'Reconcile cloud topology declaratively via state graphs and native locks, bake immutable images with Packer, and converge host OS internals idempotently over SSH.',
    readingTimeMinutes: 22,
    mentalModel:
        'Think of Infrastructure as Code as three distinct layers working in concert. Declarative Provisioning (Terraform / OpenTofu) treats cloud APIs like a target state machine: you declare the desired topology in HCL, the engine builds a Directed Acyclic Graph (DAG), compares desired HCL against its remote state file and live cloud APIs, and computes the minimal creates, updates, or replacements needed. Image Baking (Packer) shifts OS packages and security hardening left into build-time golden images. Configuration Management (Ansible) operates inside hosts over agentless SSH to converge packages, templates, and services idempotently so running a playbook twice produces changed=0 on the second pass. Wrapping all three inside Git pull requests, policy-as-code gates, and scheduled drift checks turns infrastructure into an auditable software engineering discipline.',
    architectureFlow: {
        title: 'Git-Driven IaC Delivery, Host Configuration & Drift Pipeline',
        caption:
            'Every infrastructure change flows through automated linting, security policy checks, reviewed binary plans, locked remote state applies, immutable/SSH host convergence, and continuous drift detection.',
        ascii: `+----------------+     +------------------------------+     +-------------------+
|     Git PR     |---->| Lint / Validate / Policy /   |---->|  Human Approval   |
| (HCL / Roles)  |     | Trivy + OPA + Saved tfplan   |     |  (CODEOWNERS)     |
+----------------+     +------------------------------+     +---------+---------+
                                                                      |
       +--------------------------------------------------------------+
       v
+------------------------------+     +------------------------------------------+
|  Apply with Locked State     |---->|        Cloud Provider APIs               |
|  (S3 .tflock + OIDC Role)    |     |  (VPC / EKS / RDS / IAM / Compute)       |
+------------------------------+     +--------------------+---------------------+
                                                          |
                          +-------------------------------+-------------------------------+
                          v                                                               v
         +-----------------------------------+                         +-----------------------------------+
         |  Packer Golden AMIs & Ansible     |                         |  Scheduled Drift Detection Cron   |
         |  (Build-Time Bake / SSH Converge) |                         |  (plan -refresh-only -detailed)   |
         +-----------------------------------+                         +-----------------------------------+`,
    },
    sections: [
        {
            id: 'terraform-lifecycle-graph-state',
            title: 'Declarative Provisioning Lifecycle: HCL, Dependency DAG, State & Plan Artifacts',
            level: 'beginner',
            summary:
                'How Terraform and OpenTofu compile HCL into a parallel dependency DAG, reconcile live cloud APIs against state, and turn reviewed plans into deterministic applies.',
            paragraphs: [
                'Unlike imperative shell scripts that list ordered commands ("create VPC, sleep 5, create subnet"), Terraform and OpenTofu are declarative. You declare the target infrastructure state in HashiCorp Configuration Language (HCL), and the engine derives execution order automatically by inspecting attribute references between blocks. When aws_subnet.app references aws_vpc.main.id, the engine inserts a directed edge into its Directed Acyclic Graph (DAG), guaranteeing the VPC completes first while provisioning unrelated resources concurrently (up to 10 in parallel by default).',
                'The state file (terraform.tfstate) maps abstract HCL addresses to concrete cloud identifiers such as vpc-0a1b2c3d4e5f67890. During terraform plan, the engine performs a three-way comparison: it loads desired HCL, queries read-only cloud provider APIs to refresh live attributes of tracked resources, and computes the exact delta. Every change is labeled explicitly as create (+), update in-place (~), destroy (-), or replace (-/+). Spotting a # forces replacement annotation on a stateful database or VPC during plan review is the primary safeguard against accidental outages.',
                'Production workflows treat the execution plan as an immutable deployment artifact. Running terraform plan -out=tfplan serializes the exact provider versions, refreshed state snapshot, and planned API calls to disk. Passing that exact artifact to terraform apply tfplan eliminates time-of-check to time-of-use (TOCTOU) drift between review and execution. Always commit .terraform.lock.hcl alongside your .tf files so every workstation and CI runner installs byte-identical provider binaries.',
            ],
            keyTakeaways: [
                'Prefer implicit attribute references over explicit depends_on so the DAG stays tight and maximizes safe parallelism.',
                'Inspect every -/+ replacement and # forces replacement marker in plan output; add lifecycle { create_before_destroy = true } for zero-downtime resource swaps.',
                'Save binary plans (terraform plan -out=tfplan) and apply that exact artifact in CI rather than running unreviewed auto-approve commands.',
                'OpenTofu maintains full HCL and provider protocol compatibility with Terraform while adding community-driven capabilities such as native client-side state encryption.',
            ],
            diagram: {
                title: 'Three-Way State Reconciliation Loop',
                caption:
                    'Plan never mutates cloud infrastructure; it reconciles desired HCL against refreshed state to emit an auditable binary artifact.',
                ascii: `  Desired Config (.tf)          Real Cloud APIs (Refresh)
           \\                               /
            v                             v
         +-----------------------------------+
         |  State Graph Reconciliation Diff  |
         |  (terraform.tfstate <-> Desired)  |
         +-----------------+-----------------+
                           |
                           v
              +-------------------------+
              | Saved Plan Artifact     |
              | (+ create ~ mod - del)  |
              +------------+------------+
                           |  terraform apply tfplan
                           v
              +-------------------------+
              | Parallel API Mutations  |
              | -> Commit New State     |
              +-------------------------+`,
            },
            example: {
                title: 'Implicit DAG Ordering, Locals & Zero-Downtime Lifecycle Guard',
                language: 'hcl',
                code: `locals {
    common_tags = {
        Environment = var.environment
        ManagedBy   = "opentofu"
    }
}

resource "aws_vpc" "main" {
    cidr_block           = "10.20.0.0/16"
    enable_dns_hostnames = true
    tags                 = merge(local.common_tags, { Name = "prod-vpc" })
}

resource "aws_subnet" "app" {
    # Implicit dependency: engine waits for aws_vpc.main automatically
    vpc_id            = aws_vpc.main.id
    cidr_block        = "10.20.1.0/24"
    availability_zone = "eu-central-1a"
    tags              = merge(local.common_tags, { Name = "prod-app-a" })
}

resource "aws_launch_template" "api" {
    name_prefix   = "api-lt-"
    image_id      = var.ami_id
    instance_type = "t3.medium"

    lifecycle {
        create_before_destroy = true
    }
}`,
                walkthrough:
                    'Because aws_subnet.app references aws_vpc.main.id, the engine orders VPC creation before subnet creation without needing depends_on. Meanwhile aws_launch_template.api has no dependency edge to the VPC and provisions in parallel, while create_before_destroy guarantees a replacement template exists before the previous version is deleted.',
            },
        },
        {
            id: 'ansible-idempotency-roles-handlers-vault',
            title: 'Configuration Management with Ansible: Agentless SSH, Idempotency, Roles & Vault',
            level: 'beginner',
            summary:
                'How Ansible converges OS packages, configuration files, and services over SSH without target agents, while guaranteeing safe reruns through FQCN modules, handlers, and Vault encryption.',
            paragraphs: [
                'Provisioning a VM or bare-metal server is only half the story: the host still needs hardened SSH settings, kernel sysctl tuning, TLS keys, packages, and systemd services. Ansible handles this configuration management layer agentlessly. From a control node or CI runner, it connects over standard SSH, transfers tiny Python module scripts, executes declarative checks against live host state, and cleans up—leaving no resident management daemon behind.',
                'The defining engineering invariant of Ansible is idempotency—the "run twice" rule. Running a playbook once against a fresh host converges packages and files (changed > 0), and running the exact same playbook immediately afterward must report changed=0 with zero service restarts. Native Fully Qualified Collection Name (FQCN) modules such as ansible.builtin.apt, ansible.builtin.template, and ansible.builtin.systemd_service enforce this automatically. Wrapping arbitrary bash inside ansible.builtin.shell breaks idempotency unless explicitly guarded with creates, removes, or changed_when.',
                'As host fleets grow, organize tasks into reusable Roles with standardized directories (defaults/, tasks/, templates/, handlers/) and replace static host lists with dynamic cloud inventory plugins (such as amazon.aws.aws_ec2) that query live tagged instances. Attach notify triggers on config template tasks to Handlers so services reload only when files actually change—and pair templates with validate commands (such as nginx -t -c %s or sshd -t -f %s) so invalid syntax can never overwrite a live config. Finally, encrypt sensitive variables with ansible-vault and set no_log: true on secret-bearing tasks.',
            ],
            keyTakeaways: [
                'Enforce the run-twice rule: run 1 converges target state, and run 2 must report changed=0 across every host.',
                'Always dry-run production changes with --check --diff and test against a canary slice using --limit before fleet-wide rollout.',
                'Pair ansible.builtin.template with validate: and notify: handlers so broken configs are rejected before disk write and daemons reload at most once per play.',
                'Protect credentials using ansible-vault encrypt_string combined with no_log: true on secret tasks.',
            ],
            fileTree: {
                title: 'Production Ansible Role & Inventory Structure',
                root: 'ansible-config/',
                nodes: [
                    { name: 'ansible.cfg', comment: 'SSH pipelining, host key checking & vault config' },
                    { name: 'requirements.yml', comment: 'Pinned Ansible Galaxy collections' },
                    {
                        name: 'inventories/prod',
                        children: [
                            { name: 'aws_ec2.yml', comment: 'Dynamic EC2 inventory grouped by tags' },
                            { name: 'group_vars/web.yml', comment: 'Role overrides & inline !vault secrets' },
                        ],
                    },
                    {
                        name: 'roles/nginx_hardened',
                        children: [
                            { name: 'defaults/main.yml', comment: 'Role-prefixed default variables' },
                            { name: 'tasks/main.yml', highlight: true, comment: 'Idempotent FQCN tasks' },
                            { name: 'templates/nginx.conf.j2', comment: 'Jinja2 config template' },
                            { name: 'handlers/main.yml', highlight: true, comment: 'Deduplicated reload handlers' },
                        ],
                    },
                ],
            },
            example: {
                title: 'Validated Jinja2 Template, Vault Secret & Deduplicated Reload Handler',
                language: 'yaml',
                code: `# roles/nginx_hardened/tasks/main.yml
---
- name: Render Nginx config and validate syntax before replacing file
  ansible.builtin.template:
      src: nginx.conf.j2
      dest: /etc/nginx/nginx.conf
      owner: root
      group: root
      mode: "0644"
      validate: "/usr/sbin/nginx -t -c %s"
  notify: Reload nginx

- name: Write TLS private key from Ansible Vault without logging plaintext
  ansible.builtin.copy:
      content: "{{ vault_tls_private_key }}"
      dest: /etc/ssl/private/app.key
      owner: root
      group: ssl-cert
      mode: "0640"
  no_log: true
  notify: Reload nginx

# roles/nginx_hardened/handlers/main.yml
---
- name: Reload nginx
  ansible.builtin.systemd_service:
      name: nginx
      state: reloaded
      enabled: true`,
                walkthrough:
                    'Ansible renders nginx.conf.j2 to a temporary path and runs nginx -t -c %s before atomically moving it into place. Even if both the config and TLS key change in the same play, the Reload nginx handler is deduplicated and executes exactly once at the end of the play, while no_log: true suppresses the Vault key from CI logs.',
            },
        },
        {
            id: 'remote-state-locking-blast-radius',
            title: 'Remote State Backends, Native S3 Locking & Blast-Radius Isolation',
            level: 'intermediate',
            summary:
                'Why local state breaks under team concurrency, how Terraform 1.10+ native S3 locking (use_lockfile = true) replaces DynamoDB, and how layered stacks contain blast radius.',
            paragraphs: [
                'Local terraform.tfstate files collapse the moment two engineers or CI jobs target the same cloud account: simultaneous applies race each other, producing duplicate cloud resources and corrupted JSON state. Even worse, state files historically record every resource attribute—making accidental git push of terraform.tfstate a high-severity credential exposure. Production teams always store state in an encrypted, versioned remote backend (S3, GCS, Azure Blob Storage) paired with atomic state locking.',
                'On AWS, state locking previously required provisioning and maintaining a separate DynamoDB table alongside the S3 bucket. Starting in Terraform 1.10 (and with dynamodb_table deprecated in 1.11), the S3 backend supports native conditional-write locking via use_lockfile = true. Whenever a plan or apply starts, Terraform writes a transient <key>.tflock object directly into the S3 bucket using S3 conditional puts (If-None-Match). If another runner already holds the lock, S3 rejects the write cleanly and reports the Lock ID, holder identity, and timestamp—eliminating DynamoDB cost and extra IAM setup.',
                'Locking protects concurrency, while state isolation protects blast radius. Never bundle foundational VPC networking, production databases, and rapidly changing application services into a single monolithic state file. Split environments into separate cloud accounts and layered root stacks (01-network, 02-data, 03-compute) with distinct backend keys. Use directory-per-environment layouts (or Terragrunt DRY stacks) so dev, staging, and prod can pin independent module versions and IAM roles rather than sharing one workspace configuration.',
            ],
            keyTakeaways: [
                'Enable Terraform 1.10+ native S3 state locking with use_lockfile = true on a KMS-encrypted, versioned bucket with public access blocked.',
                'Bootstrap the state bucket in its own isolated stack protected by lifecycle { prevent_destroy = true } so workloads cannot erase their own backend.',
                'Layer state files by change cadence and risk (network -> data -> platform -> app) to keep plans fast and limit blast radius.',
                'Authenticate CI pipelines with short-lived OIDC federation roles (read-only for PR plans, scoped write only for approved applies) instead of static keys.',
            ],
            fileTree: {
                title: 'Layered Blast-Radius-Isolated Repository Layout',
                root: 'infra-live/',
                nodes: [
                    { name: 'bootstrap/state-backend/', comment: 'Isolated KMS versioned S3 state bucket' },
                    {
                        name: 'envs',
                        children: [
                            {
                                name: 'dev',
                                defaultCollapsed: true,
                                children: [
                                    { name: '01-network/' },
                                    { name: '02-data/' },
                                    { name: '03-compute/' },
                                ],
                            },
                            {
                                name: 'prod',
                                children: [
                                    { name: '01-network/backend.tf', highlight: true, comment: 'Key: prod/network/terraform.tfstate' },
                                    { name: '02-data/backend.tf', comment: 'Key: prod/data/terraform.tfstate' },
                                    { name: '03-compute/backend.tf', comment: 'Key: prod/compute/terraform.tfstate' },
                                ],
                            },
                        ],
                    },
                    { name: 'modules/', comment: 'Versioned reusable modules in separate or tagged repo' },
                ],
            },
            example: {
                title: 'Terraform 1.10+ S3 Backend with Native Conditional-Write Lockfile',
                language: 'hcl',
                code: `terraform {
    required_version = ">= 1.10.0, < 2.0.0"

    required_providers {
        aws = {
            source  = "hashicorp/aws"
            version = "~> 5.90"
        }
    }

    backend "s3" {
        bucket       = "acme-tfstate-prod-eu-central-1"
        key          = "prod/network/terraform.tfstate"
        region       = "eu-central-1"
        encrypt      = true
        use_lockfile = true # Native S3 .tflock conditional write (no DynamoDB needed)
    }
}`,
                walkthrough:
                    'When CI starts a plan or apply, Terraform atomically writes prod/network/terraform.tfstate.tflock using S3 conditional puts. Concurrent runs immediately abort with the holder identity instead of racing on state mutations, and S3 object versioning enables point-in-time recovery if state is ever damaged.',
            },
        },
        {
            id: 'modules-foreach-ephemeral-packer',
            title: 'Composable Modules, for_each, Ephemeral Values & Packer Golden Images',
            level: 'intermediate',
            summary:
                'Build resilient internal modules with map-keyed for_each, fail-fast preconditions, zero-state-leakage ephemeral secrets, and immutable Packer images.',
            paragraphs: [
                'Multi-instance resources built with count are indexed numerically in state (aws_subnet.private[0], [1], [2]). Removing a non-final item from the list shifts every higher index down by one, tricking Terraform into destroying and recreating healthy subnets, EBS volumes, or DNS records. Switching to for_each keyed by a stable string identifier (aws_subnet.private["eu-central-1b"]) binds each cloud object to a permanent semantic address so deleting one key affects only that single resource.',
                'Well-engineered internal modules encapsulate cohesive architectural capabilities (such as vpc or rds-postgres) rather than thin 1:1 wrappers around individual cloud resources. Pair input variable validation blocks with resource lifecycle precondition and postcondition assertions so invalid CIDRs, missing KMS keys, or non-compliant settings fail fast during plan. For secrets, leverage Terraform 1.10/1.11+ ephemeral resources combined with write-only arguments (such as secret_string_wo) or OpenTofu client-side state encryption so generated passwords never land in plaintext state files.',
                'Finally, know where immutable image baking beats runtime SSH mutation. Instead of booting stock cloud images and waiting minutes for Ansible or cloud-init to install packages over SSH on every autoscaling event, combine Packer with your existing Ansible roles in CI to bake pre-hardened golden AMIs/images at build time. Terraform then references the immutable AMI ID directly, delivering fast, deterministic scale-outs while reserving live Ansible runs for stateful VMs, bare-metal hosts, or hybrid fleets.',
            ],
            keyTakeaways: [
                'Reserve count strictly for 0-or-1 feature flags; use map-keyed for_each for every named collection of resources.',
                'Enforce module invariants early with variable validation blocks and lifecycle precondition/postcondition guards.',
                'Keep secrets out of terraform.tfstate using ephemeral resources + write-only attributes (Terraform 1.10/1.11+) or OpenTofu client-side state encryption.',
                'Bake shared Ansible hardening roles into golden AMIs with Packer so autoscaling groups boot pre-configured immutable instances in seconds.',
            ],
            diagram: {
                title: 'Immutable Golden Image vs Mutable SSH Convergence',
                caption:
                    'Packer shifts Ansible convergence from runtime instance boot to CI build time, producing versioned immutable images consumed by Terraform/OpenTofu.',
                ascii: `  [Ansible Roles + CIS Hardening]
                 |
                 v
  +-----------------------------+       +-------------------------------+
  |  Packer Build Pipeline (CI) |------>|  Versioned Golden AMI / Image |
  |  (amazon-ebs + ansible)     |       |  (ami-0a1b2c3d, encrypted)    |
  +-----------------------------+       +---------------+---------------+
                                                        |
                                                        v
                                        +-------------------------------+
                                        | Terraform / OpenTofu ASG      |
                                        | Boots Hardened Nodes in <30s  |
                                        +-------------------------------+`,
            },
            example: {
                title: 'Map-Keyed for_each Module with Precondition & Ephemeral Write-Only Secret',
                language: 'hcl',
                code: `ephemeral "random_password" "db_admin" {
    length  = 32
    special = true
}

resource "aws_secretsmanager_secret_version" "db_admin" {
    secret_id                = aws_secretsmanager_secret.db_admin.id
    secret_string_wo         = ephemeral.random_password.db_admin.result
    secret_string_wo_version = var.password_rotation_version

    lifecycle {
        precondition {
            condition     = var.password_rotation_version >= 1
            error_message = "password_rotation_version must be a positive integer."
        }
    }
}

resource "aws_subnet" "private" {
    for_each          = var.private_subnets
    vpc_id            = aws_vpc.this.id
    cidr_block        = each.value.cidr
    availability_zone = each.value.az
    tags              = { Name = "\${var.name}-private-\${each.key}" }
}`,
                walkthrough:
                    'ephemeral "random_password" generates a 32-character secret in memory and feeds it to secret_string_wo without writing the password to terraform.tfstate or plan files. Bumping password_rotation_version triggers clean rotation, while map-keyed for_each gives every subnet a permanent state key.',
            },
        },
        {
            id: 'refactoring-testing-policy-controlplane',
            title: 'Zero-Downtime Refactoring, Policy-as-Code Testing, Drift & Control-Plane IaC',
            level: 'advanced',
            summary:
                'Restructure live production state cleanly via HCL refactoring blocks, automate native tests and OPA plan gates in CI, monitor drift continuously, and evaluate multi-region and Crossplane/Pulumi architectures.',
            paragraphs: [
                'Historically, renaming resources, moving flat resources into modules, or migrating count to for_each required fragile imperative CLI commands (terraform state mv, terraform import) run manually outside code review. Modern Terraform and OpenTofu express these transitions declaratively in Git: moved blocks remap state addresses in place with zero recreation, import blocks bind legacy ClickOps resources (and can emit starter HCL via -generate-config-out), removed blocks with lifecycle { destroy = false } detach resources safely without deleting cloud objects, and check blocks assert post-apply live invariants as non-blocking warnings.',
                'At organizational scale, human code review alone cannot catch every misconfiguration. Mature CI pipelines layer four automated gates on every PR: fast static checks (fmt -check, validate, tflint), native module unit/integration tests via terraform test / tofu test (*.tftest.hcl with mock_provider), security misconfiguration scanners (Trivy / Checkov), and custom OPA Conftest Rego policies evaluated against terraform show -json tfplan. Pair PR automation (Atlantis or GitHub Actions with OIDC) with nightly cron jobs running terraform plan -refresh-only -detailed-exitcode (exit 2 = drift) to alert owners whenever out-of-band console edits occur.',
                'Finally, scaling across dozens of accounts and regions raises architectural trade-offs beyond single-stack HCL. Teams coordinate multi-region topologies using region-isolated root stacks wired via Terragrunt dependency DAGs or explicit SSM/output contracts rather than monolithic global state files. Where teams need general-purpose programming abstractions and native language test suites, SDK-driven IaC (Pulumi) offers a compelling alternative; where Kubernetes-centric platform teams want continuous self-healing reconciliation and developer self-service APIs via Custom Resources, control-plane IaC (Crossplane Compositions) complements or replaces static CI-triggered applies.',
            ],
            keyTakeaways: [
                'Keep state transitions auditable in Git using declarative moved, import, and removed blocks—never run unreviewed laptop state surgery against production.',
                'Combine fast offline mock_provider tests (terraform/tofu test) with Trivy/Checkov and OPA Conftest policies against tfplan.json to block insecure plans automatically.',
                'Run scheduled plan -refresh-only -detailed-exitcode jobs in CI so out-of-band ClickOps drift surfaces within hours instead of surprising the next unrelated PR.',
                'Choose the right orchestration paradigm: Terraform/OpenTofu for auditable PR-reviewed cloud provisioning, Pulumi for SDK-heavy teams, and Crossplane for continuous Kubernetes control-plane reconciliation.',
            ],
            diagram: {
                title: 'Static PR-Driven IaC vs Continuous Control-Plane IaC',
                caption:
                    'Terraform/OpenTofu reconciles on CI triggers and scheduled drift checks; Crossplane reconciles continuously inside a Kubernetes control plane.',
                ascii: `  PR-Driven IaC (Terraform / OpenTofu)       Control-Plane IaC (Crossplane)
  ------------------------------------       ------------------------------
  Git PR -> Plan + OPA -> Apply (CI)         GitOps -> K8s CRD (XR / Claim)
                 |                                          |
                 v                                          v
       Cloud APIs (Point-in-Time)               Continuous Reconcile Loop (Every ~1m)
                 |                                          |
       Nightly Drift Cron (Alerts)               Auto-Heals Out-of-Band Drift`,
            },
            example: {
                title: 'Declarative Zero-Downtime Refactor + Native Mock Test Assertion',
                language: 'hcl',
                code: `# envs/prod/refactoring.tf
moved {
    from = aws_subnet.private[0]
    to   = module.vpc.aws_subnet.private["eu-central-1a"]
}

import {
    to = aws_s3_bucket.audit_logs
    id = "acme-legacy-audit-logs-prod"
}

removed {
    from = aws_iam_user.legacy_ci
    lifecycle {
        destroy = false
    }
}

# tests/vpc_unit.tftest.hcl
mock_provider "aws" {}

run "enforces_private_subnet_no_public_ip" {
    command = plan

    assert {
        condition     = aws_subnet.private["eu-central-1a"].map_public_ip_on_launch == false
        error_message = "Private subnets must disable map_public_ip_on_launch."
    }
}`,
                walkthrough:
                    'Every state transition appears transparently in terraform plan output during pull request review—zero destroys on the subnet move, explicit adoption of the legacy S3 bucket, and safe detachment of the legacy IAM user. Meanwhile, mock_provider lets terraform test verify module invariants offline in milliseconds.',
            },
        },
    ],
    commandCheatsheet: [
        {
            id: 'tf-init',
            command: 'terraform init -backend-config=env/prod.s3.tfbackend',
            category: 'Terraform / OpenTofu',
            level: 'beginner',
            description:
                'Initialize the working directory by configuring the remote state backend, installing child modules, and downloading pinned provider plugins.',
            flags: [
                {
                    flag: '-backend-config=<file>',
                    meaning: 'Inject environment-specific bucket/key backend settings without duplicating backend blocks.',
                },
                {
                    flag: '-upgrade',
                    meaning: 'Upgrade providers and modules within version constraints and refresh .terraform.lock.hcl.',
                },
                {
                    flag: '-reconfigure',
                    meaning: 'Reinitialize the backend cleanly without migrating previous local backend metadata.',
                },
            ],
            exampleOutput: `Initializing the backend...
Successfully configured the backend "s3"!
Initializing modules...
- vpc in modules/vpc
Initializing provider plugins...
- Finding hashicorp/aws versions matching "~> 5.90"...
- Installing hashicorp/aws v5.92.0...

Terraform has been successfully initialized!`,
            whenToUse:
                'Run after cloning a repository, switching backend environments, adding modules, or updating provider constraints.',
        },
        {
            id: 'tf-plan-out',
            command: 'terraform plan -var-file=env/prod.tfvars -out=tfplan',
            category: 'Terraform / OpenTofu',
            level: 'beginner',
            description:
                'Acquire the state lock, refresh live resource attributes, diff desired HCL against state, and serialize an immutable binary execution plan.',
            flags: [
                {
                    flag: '-out=<path>',
                    meaning: 'Save the exact planned graph to a binary file so apply executes only reviewed changes.',
                },
                {
                    flag: '-var-file=<file>',
                    meaning: 'Load environment-specific non-secret variables from a .tfvars file.',
                },
                {
                    flag: '-replace=<addr>',
                    meaning: 'Force controlled replacement of a single corrupted resource without deprecated terraform taint.',
                },
            ],
            exampleOutput: `Acquiring state lock. This may take a few moments...
aws_vpc.main: Refreshing state... [id=vpc-0a1b2c3d4e5f]

Terraform will perform the following actions:

  # aws_subnet.app["eu-central-1b"] will be created
  + resource "aws_subnet" "app" {
      + availability_zone = "eu-central-1b"
      + cidr_block        = "10.20.2.0/24"
      + vpc_id            = "vpc-0a1b2c3d4e5f"
    }

Plan: 1 to add, 0 to change, 0 to destroy.
Saved the plan to: tfplan`,
            whenToUse:
                'Run on every pull request and before every apply to inspect creates, updates, and destructive replacements.',
        },
        {
            id: 'tf-apply-plan',
            command: 'terraform apply tfplan',
            category: 'Terraform / OpenTofu',
            level: 'beginner',
            description:
                'Execute a previously reviewed binary plan file against cloud APIs and atomically commit the updated remote state.',
            flags: [
                {
                    flag: '<planfile>',
                    meaning: 'Apply the exact saved artifact without recalculating a new diff or prompting interactively.',
                },
                {
                    flag: '-parallelism=<n>',
                    meaning: 'Tune concurrent API calls (default 10) to avoid cloud rate-limit throttling.',
                },
                {
                    flag: '-lock-timeout=5m',
                    meaning: 'Wait up to 5 minutes for an active remote lock to clear instead of failing immediately.',
                },
            ],
            exampleOutput: `Acquiring state lock. This may take a few moments...
aws_subnet.app["eu-central-1b"]: Creating...
aws_subnet.app["eu-central-1b"]: Creation complete after 2s [id=subnet-09f8e7d6c5b4]
Releasing state lock. This may take a few moments...

Apply complete! Resources: 1 added, 0 changed, 0 destroyed.`,
            whenToUse:
                'Run in the deployment stage only after peer review and policy checks approve the saved tfplan artifact.',
        },
        {
            id: 'ansible-playbook-check-diff',
            command: 'ansible-playbook -i inventories/prod/aws_ec2.yml site.yml --check --diff --limit web_canary',
            category: 'Ansible',
            level: 'beginner',
            description:
                'Dry-run an Ansible playbook over SSH against a canary group while printing unified line-by-line file diffs.',
            flags: [
                {
                    flag: '--check',
                    meaning: 'Simulate tasks without mutating target hosts (dry-run mode).',
                },
                {
                    flag: '--diff',
                    meaning: 'Display before/after diffs for templates and managed configuration files.',
                },
                {
                    flag: '--limit <pattern>',
                    meaning: 'Restrict execution to a canary host or subset before converging the full fleet.',
                },
                {
                    flag: '--tags <tag>',
                    meaning: 'Run only tasks tagged with the specified labels (e.g., --tags nginx,tls).',
                },
            ],
            exampleOutput: `TASK [nginx_hardened : Render Nginx config] ************************************
--- before: /etc/nginx/nginx.conf
+++ after: /tmp/ansible-local/nginx.conf.j2
@@ -18,2 +18,4 @@
     include /etc/nginx/mime.types;
+    keepalive_timeout 65;
+    server_tokens off;
changed: [web-canary-01.internal]

PLAY RECAP *********************************************************************
web-canary-01.internal     : ok=5    changed=1    unreachable=0    failed=0`,
            whenToUse:
                'Run before every production host convergence to verify exact diffs and confirm zero surprise service restarts.',
        },
        {
            id: 'tf-state-inspect',
            command: 'terraform state list && terraform state show \'aws_subnet.app["eu-central-1a"]\'',
            category: 'Terraform / OpenTofu',
            level: 'intermediate',
            description:
                'Enumerate all tracked resource addresses in remote state and inspect every stored attribute for a specific instance.',
            flags: [
                {
                    flag: 'state list <filter>',
                    meaning: 'Filter state addresses by module path or resource type prefix.',
                },
                {
                    flag: 'state show <addr>',
                    meaning: 'Display recorded IDs, ARNs, and attributes for a single tracked instance.',
                },
                {
                    flag: 'force-unlock <LOCK_ID>',
                    meaning: 'Emergency lock release used strictly after verifying zero active CI applies.',
                },
            ],
            exampleOutput: `aws_vpc.main
aws_subnet.app["eu-central-1a"]
aws_subnet.app["eu-central-1b"]

# aws_subnet.app["eu-central-1a"]:
resource "aws_subnet" "app" {
    arn               = "arn:aws:ec2:eu-central-1:123456789012:subnet/subnet-01a2b3c4d5e6"
    availability_zone = "eu-central-1a"
    cidr_block        = "10.20.1.0/24"
    id                = "subnet-01a2b3c4d5e6"
}`,
            whenToUse:
                'Use when authoring moved or removed refactoring blocks to verify exact resource addresses and attributes.',
        },
        {
            id: 'tf-fmt-validate-tflint',
            command: 'terraform fmt -check -recursive && terraform validate && tflint --recursive',
            category: 'Terraform / OpenTofu',
            level: 'intermediate',
            description:
                'Run fast offline hygiene checks: canonical HCL formatting, syntax/type validation, and provider-aware static linting.',
            flags: [
                {
                    flag: 'fmt -check -recursive',
                    meaning: 'Fail non-zero if any .tf or .tfvars file in nested modules is unformatted.',
                },
                {
                    flag: 'validate -json',
                    meaning: 'Emit machine-readable syntax and reference diagnostics for CI annotations.',
                },
                {
                    flag: 'tflint --recursive',
                    meaning: 'Flag invalid instance types, deprecated syntax, and unused declarations across child modules.',
                },
            ],
            exampleOutput: `Success! The configuration is valid.
0 issue(s) found.`,
            whenToUse:
                'Run locally via pre-commit hooks and as the first fast stage of every CI pull request before cloud auth.',
        },
        {
            id: 'ansible-vault-ops',
            command: 'ansible-vault encrypt_string --vault-password-file ~/.vault_pass --name vault_db_password',
            category: 'Ansible',
            level: 'intermediate',
            description:
                'Encrypt individual secret values inline using AES-256 so surrounding YAML remains human-diffable in Git pull requests.',
            flags: [
                {
                    flag: 'encrypt_string',
                    meaning: 'Produce an inline !vault YAML block for a single variable instead of encrypting the entire file.',
                },
                {
                    flag: '--vault-password-file <path>',
                    meaning: 'Read the vault passphrase from a local file or executable script pulling from a secret manager.',
                },
                {
                    flag: 'edit / view <file>',
                    meaning: 'Inspect or modify a full-file Vault asset in memory without leaving plaintext on disk.',
                },
            ],
            exampleOutput: `Reading plaintext input from stdin. (end with Ctrl-D)
Encryption successful
vault_db_password: !vault |
          $ANSIBLE_VAULT;1.1;AES256
          3461333966623865313063323739366461663438313537626265393034313763`,
            whenToUse:
                'Use whenever storing TLS keys, database credentials, or API tokens inside Ansible group_vars or host_vars.',
        },
        {
            id: 'packer-validate-build',
            command: 'packer init . && packer validate . && packer build -var "git_sha=$(git rev-parse HEAD)" .',
            category: 'Packer',
            level: 'intermediate',
            description:
                'Install required Packer plugins, validate HCL2 image templates, and bake a versioned golden machine image via cloud builders and Ansible.',
            flags: [
                {
                    flag: 'init',
                    meaning: 'Download required cloud and provisioner plugins declared in required_plugins.',
                },
                {
                    flag: 'validate',
                    meaning: 'Verify HCL2 syntax, variable types, and builder/provisioner configuration before launching VMs.',
                },
                {
                    flag: '-var <key=value>',
                    meaning: 'Pass dynamic build metadata such as Git commit SHA or release tag into AMI tags.',
                },
            ],
            exampleOutput: `==> golden-web-ami.amazon-ebs.ubuntu_web: Launching a source AWS instance...
==> golden-web-ami.amazon-ebs.ubuntu_web: Provisioning with Ansible...
==> golden-web-ami.amazon-ebs.ubuntu_web: Creating AMI acme-ubuntu24-nginx-20250501-a1b2c3d
Build 'golden-web-ami.amazon-ebs.ubuntu_web' finished after 4 minutes 12 seconds.

==> Artifacts of successful builds are:
--> golden-web-ami.amazon-ebs.ubuntu_web: AMIs were created:
eu-central-1: ami-09a8b7c6d5e4f3210`,
            whenToUse:
                'Run in CI on base-image or Ansible role updates to publish immutable golden AMIs consumed by Terraform autoscaling groups.',
        },
        {
            id: 'tofu-refresh-only-drift',
            command: 'tofu plan -refresh-only -detailed-exitcode',
            category: 'Terraform / OpenTofu',
            level: 'advanced',
            description:
                'Refresh live cloud attributes against state without proposing HCL mutations, emitting exit code 2 whenever out-of-band drift is detected.',
            flags: [
                {
                    flag: '-refresh-only',
                    meaning: 'Surface external cloud modifications against state without applying HCL changes.',
                },
                {
                    flag: '-detailed-exitcode',
                    meaning: 'Return 0 (clean), 1 (error), or 2 (drift detected) for automated CI alerting.',
                },
                {
                    flag: '-generate-config-out=<file>',
                    meaning: 'Pair with declarative import blocks to auto-generate matching HCL resource blocks.',
                },
            ],
            exampleOutput: `Note: Objects have changed outside of OpenTofu

  # aws_security_group.api has changed
  ~ resource "aws_security_group" "api" {
      ~ ingress = [
          + { cidr_blocks = ["0.0.0.0/0"], from_port = 22, protocol = "tcp", to_port = 22 },
        ]
    }

This is a refresh-only plan, so OpenTofu will not take any actions to undo these.`,
            whenToUse:
                'Schedule in nightly CI cron workflows to alert Slack/PagerDuty on unauthorized ClickOps changes or inspect drift before reconciling an incident hotfix.',
        },
        {
            id: 'tf-test-verbose',
            command: 'terraform test -verbose',
            category: 'Terraform / OpenTofu',
            level: 'advanced',
            description:
                'Execute native *.tftest.hcl test suites using mock providers for millisecond unit checks or ephemeral cloud sandboxes for integration verification.',
            flags: [
                {
                    flag: '-verbose',
                    meaning: 'Print full planned/applied state context alongside each assertion result.',
                },
                {
                    flag: '-filter=<file>',
                    meaning: 'Target a single test suite file during rapid local module iteration.',
                },
                {
                    flag: '-test-directory=<dir>',
                    meaning: 'Override the default tests/ directory where .tftest.hcl suites reside.',
                },
            ],
            exampleOutput: `tests/vpc_unit.tftest.hcl... in progress
  run "creates_private_subnets_without_public_ips"... pass
  run "rejects_undersized_vpc_cidr"... pass
tests/vpc_unit.tftest.hcl... tearing down
tests/vpc_unit.tftest.hcl... pass

Success! 2 passed, 0 failed.`,
            whenToUse:
                'Run on every module PR in CI to verify variable validation rules, resource naming, encryption defaults, and outputs prior to tagging a release.',
        },
        {
            id: 'trivy-checkov-iac-scan',
            command: 'trivy config --severity HIGH,CRITICAL --exit-code 1 .',
            category: 'Policy & Security',
            level: 'advanced',
            description:
                'Statically scan Terraform, OpenTofu, Packer, and Kubernetes manifests for CIS benchmark violations and cloud security misconfigurations.',
            flags: [
                {
                    flag: '--severity <levels>',
                    meaning: 'Filter findings to actionable severity thresholds (e.g., HIGH,CRITICAL) to avoid alert fatigue.',
                },
                {
                    flag: '--exit-code 1',
                    meaning: 'Fail the CI pipeline whenever any matching misconfiguration is detected.',
                },
                {
                    flag: '--format sarif',
                    meaning: 'Export SARIF results directly into GitHub Code Scanning / Security tab annotations.',
                },
            ],
            exampleOutput: `envs/prod/main.tf (terraform)
=============================
Tests: 24 (SUCCESSES: 23, FAILURES: 1)
Failures: 1 (HIGH: 1, CRITICAL: 0)

HIGH: Security group rule allows ingress from public internet on port 22 (AVD-AWS-0107)
  envs/prod/main.tf:42-48`,
            whenToUse:
                'Run on every IaC pull request (optionally alongside checkov -d .) to prevent unencrypted disks, public S3 buckets, and open SSH rules from merging.',
        },
        {
            id: 'opa-conftest-plan',
            command: 'terraform show -json tfplan > tfplan.json && conftest test tfplan.json -p policy/',
            category: 'Policy & Security',
            level: 'advanced',
            description:
                'Convert a binary execution plan into structured JSON and evaluate custom organization-specific OPA Rego guardrails before apply.',
            flags: [
                {
                    flag: 'show -json <plan>',
                    meaning: 'Export the full planned resource_changes graph (including resolved module values and counts) as JSON.',
                },
                {
                    flag: '-p <dir>',
                    meaning: 'Load Rego policy files from the specified policy directory.',
                },
                {
                    flag: '--all-namespaces',
                    meaning: 'Evaluate policies across every Rego package namespace rather than only package main.',
                },
            ],
            exampleOutput: `FAIL - tfplan.json - main - Disallowed public SSH ingress on module.edge.aws_security_group_rule.ssh

4 tests, 3 passed, 0 warnings, 1 failure, 0 exceptions`,
            whenToUse:
                'Run in CI after terraform plan -out=tfplan to enforce org-wide policies (allowed regions, mandatory cost-center tags, max instance sizes, deletion protection) that static HCL linters cannot evaluate.',
        },
    ],
    comparisons: [
        {
            title: 'Declarative Provisioning (Terraform / OpenTofu) vs Configuration Management (Ansible)',
            columns: ['Dimension', 'Terraform / OpenTofu', 'Ansible'],
            rows: [
                [
                    'Primary Job',
                    'Declarative cloud & SaaS resource provisioning (VPCs, EKS, RDS, IAM)',
                    'Agentless OS packages, config files, hardening, and systemd services over SSH',
                ],
                [
                    'State Tracking',
                    'Explicit remote state file (terraform.tfstate) + native lockfile (.tflock)',
                    'Stateless—queries live host facts over SSH on every execution',
                ],
                [
                    'Execution Model',
                    'Builds a parallel dependency DAG from HCL references and calls cloud APIs',
                    'Executes YAML tasks sequentially per play across inventory host batches',
                ],
                [
                    'Destruction Lifecycle',
                    'Removing an HCL block automatically plans resource destruction',
                    'Deleting a task leaves host state intact; requires explicit state: absent',
                ],
                [
                    'Modern Pairing',
                    'Provisions cloud topology and launches Packer-baked golden AMIs',
                    'Runs inside Packer at build time or converges stateful VMs and bare metal via dynamic inventory',
                ],
            ],
        },
        {
            title: 'Terraform / OpenTofu count vs for_each',
            columns: ['Dimension', 'count', 'for_each'],
            rows: [
                [
                    'State Address Key',
                    'Integer list index: aws_subnet.app[0], [1], [2]',
                    'Stable semantic map/set key: aws_subnet.app["eu-central-1a"]',
                ],
                [
                    'Deleting a Non-Final Item',
                    'Shifts all subsequent indices left -> destroys and recreates healthy resources',
                    'Destroys ONLY the removed key; every other instance remains untouched',
                ],
                [
                    'Input Type',
                    'Non-negative integer (0, 1, 3)',
                    'Map of objects or set of strings with keys known at plan time',
                ],
                [
                    'Best Use Case',
                    'Simple 0-or-1 conditional toggle: count = var.enable_waf ? 1 : 0',
                    'Subnets, IAM principals, S3 buckets, DNS records, or any named collection',
                ],
                [
                    'Zero-Downtime Migration',
                    'Add moved blocks mapping [0] -> ["key"] when upgrading to for_each',
                    'Default pattern for all multi-instance production resources',
                ],
            ],
        },
        {
            title: 'CLI Workspaces vs Directory-Per-Environment Isolation',
            columns: ['Dimension', 'CLI Workspaces', 'Directory-Per-Environment (or Terragrunt)'],
            rows: [
                [
                    'Code & Version Parity',
                    'All workspaces share identical HCL, provider pins, and module versions',
                    'Each environment pins its own module release (?ref=v2.4.0 vs v2.5.0) for staged promotion',
                ],
                [
                    'Backend & IAM Isolation',
                    'Shares one backend bucket/role by default; higher risk of cross-env mistakes',
                    'Distinct backend keys, KMS keys, and cloud account OIDC roles per environment',
                ],
                [
                    'Operator Ergonomics',
                    'Easy to forget which workspace is active before running plan/apply',
                    'Explicit filesystem path (envs/prod/01-network) makes target environment unmistakable in Git PRs',
                ],
                [
                    'Blast Radius',
                    'Shared code changes impact all environments simultaneously once merged',
                    'Isolated per environment and architectural layer (network, data, compute)',
                ],
                [
                    'Best Fit',
                    'Short-lived identical PR preview or sandbox environments',
                    'Long-lived dev, staging, and production infrastructure estates',
                ],
            ],
        },
    ],
    commonPitfalls: [
        {
            mistake: 'Using count on ordered lists of stateful resources (subnets, volumes, IAM users)',
            whyItHappens:
                'Teams start with a list variable like ["alice", "bob", "charlie"] and set count = length(var.users). Because state indexes instances numerically ([0], [1], [2]), deleting "alice" shifts "bob" to [0] and "charlie" to [1], forcing destructive replacement of healthy production infrastructure.',
            betterPractice:
                'Use for_each = toset(var.users) or a map keyed by stable identifiers so every resource owns a permanent state address. Reserve count strictly for boolean 0-or-1 toggles.',
        },
        {
            mistake: 'Committing terraform.tfstate to Git or operating without remote state locking',
            whyItHappens:
                'During early setup, engineers leave the default local backend and run git add ., pushing plaintext state metadata and sensitive attributes into Git history while exposing the team to concurrent apply race conditions.',
            betterPractice:
                'Ignore *.tfstate, *.tfstate.*, and .terraform/ in .gitignore from day one, store state in an encrypted versioned S3/GCS bucket with native locking (use_lockfile = true), and rotate any credential that ever touched Git.',
        },
        {
            mistake: 'Running terraform apply -auto-approve directly in CI without a saved binary plan',
            whyItHappens:
                'Teams wire main-branch merges straight to terraform apply -auto-approve for speed. Between PR review and merge, another commit, upstream data source update, or manual console edit can alter the real diff—silently triggering an unreviewed database replacement.',
            betterPractice:
                'Generate terraform plan -out=tfplan on the PR, gate it with Trivy/OPA policy checks and human approval, and pass that exact saved artifact to terraform apply tfplan (or use Atlantis/Spacelift).',
        },
        {
            mistake: 'Overusing Ansible shell and command modules instead of native idempotent modules',
            whyItHappens:
                'Engineers port legacy bash scripts into Ansible by wrapping commands in ansible.builtin.shell. Shell tasks report changed=true on every run, break --check dry-run mode, duplicate config entries, and trigger unnecessary daemon restarts.',
            betterPractice:
                'Use native FQCN modules (ansible.builtin.apt, template, lineinfile, systemd_service) by default. When a shell command is genuinely unavoidable, guard it with creates/removes plus explicit changed_when and failed_when rules.',
        },
        {
            mistake: 'Relying solely on sensitive = true and allowing secrets to persist in terraform.tfstate',
            whyItHappens:
                'Engineers assume marking a variable or output sensitive = true encrypts or removes it from state. In reality, sensitive = true only masks terminal output while standard resource attributes remain stored inside state JSON.',
            betterPractice:
                'Use Terraform 1.10/1.11+ ephemeral resources paired with write-only attributes (e.g., secret_string_wo) or OpenTofu client-side state encryption, restrict state bucket IAM strictly to CI OIDC roles, and keep application runtime secrets in dedicated secret managers.',
        },
    ],
};
