import type { TopicExplanation } from '../../../types/explanation';

export const iacConfigExplanation: TopicExplanation = {
    topicId: 'iac-config',
    title: 'Infrastructure as Code: Terraform, OpenTofu & Ansible',
    subtitle:
        'Reconcile cloud infrastructure declaratively via dependency graphs and remote state locks, then converge host OS configuration idempotently over SSH.',
    readingTimeMinutes: 16,
    mentalModel:
        'Separate Infrastructure as Code into two distinct layers. Declarative Provisioning (Terraform / OpenTofu) treats cloud APIs like a target state machine: you declare the desired topology in HCL, the engine builds a Directed Acyclic Graph (DAG), compares desired HCL against its recorded state file and live cloud resources, and computes the exact API creates, updates, or replacements needed. Configuration Management (Ansible) operates one layer up inside the provisioned hosts: it connects agentlessly over SSH and converges packages, config files, and systemd services idempotently so running the same playbook twice produces zero changes on the second run. Provision immutable infrastructure with Terraform/OpenTofu; configure mutable OS internals or hybrid/bare-metal fleets with Ansible.',
    architectureFlow: {
        title: 'End-to-End Provisioning & Configuration Pipeline',
        caption:
            'HCL defines cloud topology through a parallel DAG protected by remote state locks, handing off live inventory to Ansible for agentless SSH host convergence.',
        ascii: `+-----------------+     +--------------------+     +-----------------+
|   Desired HCL   |---->|   Dependency DAG   |---->|  Remote State   |
| (.tf / modules) |     | (Parallel Graph)   |     |  + S3 .tflock   |
+-----------------+     +--------------------+     +--------+--------+
                                                            |
      +-----------------------------------------------------+
      v
+-----------------+     +--------------------+     +-----------------+
|  Provider APIs  |---->|  Ansible Inventory |---->|   Configured    |
| (AWS/GCP/Azure) |     |  & Agentless SSH   |     |  Hosts (OS/App) |
+-----------------+     +--------------------+     +-----------------+`,
    },
    sections: [
        {
            id: 'terraform-lifecycle-graph-state',
            title: 'Terraform Execution Lifecycle: Graph, State & Plan/Apply',
            level: 'beginner',
            summary:
                'How Terraform and OpenTofu parse HCL into a dependency DAG, reconcile live cloud APIs against terraform.tfstate, and apply changes safely.',
            paragraphs: [
                'Unlike imperative bash scripts where you write step-by-step instructions ("create VPC, wait 5 seconds, create subnet"), Terraform and OpenTofu are declarative. You describe what the end state should look like in HashiCorp Configuration Language (HCL), and the engine figures out the execution order automatically by analyzing references between resource blocks. When an aws_subnet references aws_vpc.main.id, Terraform adds a directed edge in its internal Directed Acyclic Graph (DAG), guaranteeing the VPC exists before the subnet is created while creating independent resources concurrently (up to 10 in parallel by default).',
                'State (terraform.tfstate) is the bridge between your abstract HCL names and real-world cloud IDs such as vpc-0a1b2c3d4e5f67890. During terraform plan, the engine performs a three-way reconciliation: it reads your desired HCL, refreshes the current attributes of tracked resources via read-only cloud provider API calls, and compares the refreshed state against your desired config. The resulting execution plan explicitly categorizes every action as create (+), update in-place (~), destroy (-), or replace (-/+).',
                'Treating the plan as an immutable artifact is essential in production workflows. Running terraform plan -out=tfplan serializes the exact graph of API calls and provider versions into a binary plan file. When you subsequently execute terraform apply tfplan, Terraform executes only the reviewed diff without re-evaluating fresh changes that may have landed in the cloud account during code review.',
            ],
            keyTakeaways: [
                'Implicit dependencies (referencing another resource attribute) are preferred over explicit depends_on because they keep the DAG tight and avoid unnecessary plan refreshes.',
                'Resource replacement (-/+) happens when you modify an immutable cloud attribute (such as an EC2 availability zone or RDS identifier); use lifecycle { create_before_destroy = true } for zero-downtime swaps.',
                'Always generate a saved binary plan file (terraform plan -out=tfplan) in CI/CD so terraform apply executes the exact diff reviewed by the team.',
                'OpenTofu (CNCF/Linux Foundation fork of Terraform) maintains full HCL and provider protocol compatibility while adding community features like native client-side state encryption.',
            ],
            diagram: {
                title: 'Three-Way State Reconciliation Loop',
                caption:
                    'Plan never mutates cloud resources; it diffs desired HCL against refreshed state to emit an auditable execution artifact.',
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
                title: 'Implicit DAG Ordering & Zero-Downtime Lifecycle Rule',
                language: 'hcl',
                code: `resource "aws_vpc" "main" {
    cidr_block           = "10.20.0.0/16"
    enable_dns_hostnames = true
    tags                 = { Name = "prod-vpc" }
}

resource "aws_subnet" "app" {
    # Implicit dependency: Terraform waits for aws_vpc.main automatically
    vpc_id            = aws_vpc.main.id
    cidr_block        = "10.20.1.0/24"
    availability_zone = "us-east-1a"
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
                    'Because aws_subnet.app references aws_vpc.main.id, Terraform inserts a DAG edge automatically—no depends_on required. Meanwhile, aws_launch_template.api has no edge to the subnet, so Terraform provisions it in parallel with the VPC, and create_before_destroy ensures a new launch template exists before the old one is removed on immutable changes.',
            },
        },
        {
            id: 'remote-state-locking-team-collaboration',
            title: 'Remote State, Locking & Safe Team Collaboration',
            level: 'beginner',
            summary:
                'Why local state breaks immediately in teams, how Terraform 1.10+ S3 native state locking (use_lockfile = true) replaces DynamoDB, and how to isolate blast radius.',
            paragraphs: [
                'Storing terraform.tfstate on a laptop works only for solo experiments. The moment two engineers run apply against the same cloud account, local state files diverge, causing duplicate resources, orphaned infrastructure, and corrupted state JSON. Worse, state files store every resource attribute in plaintext—including RDS master passwords, TLS private keys, and OAuth client secrets—making committing state to Git a critical security incident.',
                'Production teams store state in an encrypted, versioned remote backend (S3, GCS, Azure Blob Storage, or Terraform Cloud) paired with atomic state locking. Historically on AWS, locking required provisioning a separate DynamoDB table alongside the S3 bucket. Starting in Terraform 1.10+, HashiCorp introduced native S3 state locking via use_lockfile = true, leveraging S3 conditional writes (If-None-Match) to create a transient <key>.tflock object directly inside the versioned state bucket—eliminating DynamoDB cost, IAM complexity, and bootstrap overhead.',
                'Beyond locking, safe collaboration requires controlling blast radius through state isolation. Never put networking, production databases, and ephemeral microservices into one monolithic state file. Split infrastructure into layered root modules (e.g., 01-network, 02-data, 03-compute) per environment using separate backend keys or directories. Keep Terraform workspaces only for identical ephemeral PR environments; use explicit environment directories with pinned provider/module versions for dev, staging, and prod.',
            ],
            keyTakeaways: [
                'Enable Terraform 1.10+ native S3 locking with use_lockfile = true and S3 bucket versioning enabled—no separate DynamoDB table is needed.',
                'Always turn on bucket encryption (KMS), public access blocks, and object versioning so you can roll back a corrupted state snapshot.',
                'Keep state files small and layered (network -> data -> app) so a bad change in an app service can never accidentally plan against the production VPC or RDS cluster.',
                'Run terraform apply from CI/CD (GitHub Actions / Atlantis / Spacelift) with OIDC short-lived credentials rather than static AWS keys on developer laptops.',
            ],
            example: {
                title: 'Terraform 1.10+ S3 Backend with Native Lockfile (No DynamoDB)',
                language: 'hcl',
                code: `terraform {
    required_version = ">= 1.10.0"

    required_providers {
        aws = {
            source  = "hashicorp/aws"
            version = "~> 5.80"
        }
    }

    backend "s3" {
        bucket       = "acme-tfstate-prod-us-east-1"
        key          = "prod/network/terraform.tfstate"
        region       = "us-east-1"
        encrypt      = true
        use_lockfile = true # Native S3 conditional-write .tflock (Terraform 1.10+)
    }
}`,
                walkthrough:
                    'When an engineer or CI job runs plan/apply, Terraform writes prod/network/terraform.tfstate.tflock atomically using S3 conditional puts. If a second run starts simultaneously, S3 rejects the lock acquisition and displays the Lock ID, holder identity, and timestamp instead of corrupting state.',
            },
        },
        {
            id: 'modular-hcl-foreach-refactoring-drift',
            title: 'Modular HCL Design: for_each, Refactoring (moved/import) & Drift',
            level: 'intermediate',
            summary:
                'Eliminate index-shift outages with for_each, perform zero-downtime state refactoring with declarative moved/import/removed blocks, and detect out-of-band cloud drift.',
            paragraphs: [
                'Creating multiple instances of a resource with count indexes them numerically in state (aws_subnet.private[0], [1], [2]). If you remove element [0] from a list variable, every subsequent item shifts left, causing Terraform to destroy and recreate healthy subnets, IAM users, or EBS volumes. Using for_each with a map or set of strings keys each instance by a stable semantic identifier (aws_subnet.private["us-east-1b"]), so removing one entry touches only that exact key.',
                'Refactoring live HCL—renaming a resource, wrapping existing resources inside a reusable module, or migrating from count to for_each—historically required fragile imperative CLI commands (terraform state mv, terraform import) run manually outside code review. Modern Terraform/OpenTofu provides three declarative refactoring blocks right in HCL: moved remaps old state addresses to new ones without recreation, import brings existing ClickOps cloud resources under management (and can even auto-generate HCL via -generate-config-out), and removed cleanly forgets a resource from state when paired with lifecycle { destroy = false }.',
                'Even well-modularized IaC suffers from configuration drift when someone edits a security group or S3 policy manually in the AWS Console during an incident. Schedule daily read-only drift detection jobs running terraform plan -refresh-only -detailed-exitcode (exit code 2 signals drift). Combine drift checks with native terraform test suites (*.tftest.hcl) using mock_provider blocks to unit-test module inputs, validation rules, and resource tags in milliseconds without spending cloud dollars.',
            ],
            keyTakeaways: [
                'Reserve count strictly for boolean feature toggles (count = var.enable_nat ? 1 : 0); use for_each for any collection of named infrastructure objects.',
                'Use declarative moved, import, and removed blocks so state migrations go through Git pull requests and CI plans instead of manual laptop commands.',
                'Keep moved blocks in versioned modules for at least one release cycle so downstream consumers upgrade state cleanly without recreating live resources.',
                'Detect ClickOps drift proactively with scheduled terraform plan -refresh-only -detailed-exitcode jobs in CI, and validate modules locally with terraform test.',
            ],
            example: {
                title: 'Stable for_each Keys & Declarative moved / import / removed Blocks',
                language: 'hcl',
                code: `variable "subnets" {
    type = map(object({ cidr = string, az = string }))
    default = {
        app-a = { cidr = "10.20.1.0/24", az = "us-east-1a" }
        app-b = { cidr = "10.20.2.0/24", az = "us-east-1b" }
    }
}

resource "aws_subnet" "app" {
    for_each          = var.subnets
    vpc_id            = aws_vpc.main.id
    cidr_block        = each.value.cidr
    availability_zone = each.value.az
    tags              = { Name = "prod-\${each.key}" }
}

# Refactoring from count[0] to for_each["app-a"] with zero downtime:
moved {
    from = aws_subnet.app[0]
    to   = aws_subnet.app["app-a"]
}

# Declaratively adopt an existing ClickOps bucket into state:
import {
    to = aws_s3_bucket.audit_logs
    id = "acme-legacy-audit-logs"
}

# Forget a legacy resource from state without deleting it in AWS:
removed {
    from = aws_iam_user.legacy_ci
    lifecycle {
        destroy = false
    }
}`,
                walkthrough:
                    'All three state transitions appear explicitly inside terraform plan output before anything runs. The moved block re-keys index [0] to ["app-a"] in place, import binds the existing S3 bucket by ID, and removed detaches the legacy IAM user from state while leaving it alive in AWS.',
            },
        },
        {
            id: 'ansible-idempotency-roles-handlers-vault',
            title: 'Ansible Idempotency, Roles, Handlers, Vault & When to Use It',
            level: 'intermediate',
            summary:
                'How agentless SSH execution achieves idempotent host convergence using FQCN modules, reusable roles, handlers, Vault encryption, and --check --diff safety.',
            paragraphs: [
                'Ansible solves the configuration management problem: once a Linux VM, bastion host, or bare-metal node exists, how do you guarantee its OS packages, kernel sysctl parameters, Nginx configs, and TLS certificates match a single source of truth? Ansible connects agentlessly from a control node over standard SSH, uploads tiny Python module payloads, executes them, and deletes them—requiring no daemon running on target hosts. Its core invariant is idempotency: running a playbook once converges the host (changed > 0), and running it immediately a second time must report changed=0.',
                'At scale, avoid flat playbooks and organize automation into Roles with standardized directories (defaults/, vars/, tasks/, templates/, handlers/). Always reference Fully Qualified Collection Names (FQCNs) such as ansible.builtin.template or ansible.builtin.systemd_service, and declare state: present or state: started explicitly. When a Jinja2 template modifies /etc/nginx/nginx.conf, attach a notify trigger to a Handler that validates syntax and reloads Nginx—handlers execute only when a task reports changed and are deduplicated at the end of the play so services do not restart five times in a row.',
                'Protect credentials with Ansible Vault (AES-256 encrypted files or inline !vault variables) combined with no_log: true on tasks handling secrets so plaintext tokens never leak into CI logs. Finally, know when NOT to use Ansible: in immutable cloud-native environments (containerized workloads on Kubernetes or Packer-baked golden AMIs), baking dependencies at build time beats mutating running servers over SSH. Reach for Ansible when managing stateful VMs, bare-metal clusters, network switches, OS security patching, or hybrid on-prem fleets.',
            ],
            keyTakeaways: [
                'Follow the "Run Twice" rule: a production-ready playbook must converge on run 1 and report changed=0 on run 2.',
                'Always preview changes against production fleets using --check --diff (and --limit for canary hosts) before applying live.',
                'Use Handlers via notify for service restarts/reloads so daemons bounce only when configuration files actually change.',
                'Encrypt secrets with ansible-vault and set no_log: true on sensitive tasks; prefer immutable images/containers over SSH mutation when running stateless cloud apps.',
            ],
            example: {
                title: 'Idempotent Role Task, Template Validation, Handler & Vault Secret',
                language: 'yaml',
                code: `# roles/nginx/tasks/main.yml
---
- name: Ensure Nginx package is installed
  ansible.builtin.apt:
      name: nginx
      state: present
      update_cache: true
      cache_valid_time: 3600

- name: Render Nginx config and validate syntax before overwriting
  ansible.builtin.template:
      src: nginx.conf.j2
      dest: /etc/nginx/nginx.conf
      owner: root
      group: root
      mode: "0644"
      validate: "/usr/sbin/nginx -t -c %s"
  notify: Reload nginx

- name: Deploy TLS private key from Ansible Vault without logging
  ansible.builtin.copy:
      content: "{{ vault_tls_private_key }}"
      dest: /etc/ssl/private/app.key
      owner: root
      group: www-data
      mode: "0640"
  no_log: true
  notify: Reload nginx

# roles/nginx/handlers/main.yml
---
- name: Reload nginx
  ansible.builtin.systemd_service:
      name: nginx
      state: reloaded
      enabled: true`,
                walkthrough:
                    'The template task renders Jinja2 into a temporary file and runs nginx -t -c %s via validate before touching /etc/nginx/nginx.conf—preventing broken configs from taking down production. Even if both the config and TLS key change, the Reload nginx handler runs exactly once at the end of the play, and no_log: true prevents the decrypted Vault key from appearing in terminal output.',
            },
        },
    ],
    commandCheatsheet: [
        {
            id: 'tf-init',
            command: 'terraform init -backend-config=env/prod.s3.tfbackend',
            category: 'Terraform Core',
            level: 'beginner',
            description:
                'Initialize a working directory by configuring the remote state backend, downloading pinned provider plugins, and installing child modules.',
            flags: [
                {
                    flag: '-backend-config=<file>',
                    meaning: 'Inject environment-specific backend bucket/key settings without hardcoding them in backend.tf.',
                },
                {
                    flag: '-upgrade',
                    meaning: 'Upgrade providers and modules to the newest versions matching constraints and update .terraform.lock.hcl.',
                },
                {
                    flag: '-reconfigure',
                    meaning: 'Ignore any saved local backend state and initialize fresh against the new backend settings.',
                },
            ],
            exampleOutput: `Initializing the backend...
Successfully configured the backend "s3"! Terraform will automatically
use this backend unless the backend configuration changes.
Initializing modules...
- vpc in modules/vpc
Initializing provider plugins...
- Finding hashicorp/aws versions matching "~> 5.80"...
- Installing hashicorp/aws v5.84.0...

Terraform has been successfully initialized!`,
            whenToUse:
                'Run after cloning a repo, switching environments, adding a new provider/module, or updating version constraints.',
        },
        {
            id: 'tf-plan-out',
            command: 'terraform plan -var-file=env/prod.tfvars -out=tfplan',
            category: 'Terraform Core',
            level: 'beginner',
            description:
                'Acquire a state lock, refresh cloud attributes, diff desired HCL against state, and save an immutable binary execution plan.',
            flags: [
                {
                    flag: '-out=<path>',
                    meaning: 'Serialize the exact execution plan to disk so terraform apply executes only what was reviewed.',
                },
                {
                    flag: '-var-file=<file>',
                    meaning: 'Load environment variable values (instance sizes, CIDRs, counts) from a .tfvars file.',
                },
                {
                    flag: '-detailed-exitcode',
                    meaning: 'Return 0 for no diff, 1 for error, or 2 when changes/drift are detected (ideal for CI pipelines).',
                },
            ],
            exampleOutput: `Acquiring state lock. This may take a few moments...
aws_vpc.main: Refreshing state... [id=vpc-0a1b2c3d4e5f]

Terraform will perform the following actions:

  # aws_subnet.app["app-b"] will be created
  + resource "aws_subnet" "app" {
      + availability_zone = "us-east-1b"
      + cidr_block        = "10.20.2.0/24"
      + vpc_id            = "vpc-0a1b2c3d4e5f"
    }

Plan: 1 to add, 0 to change, 0 to destroy.
Saved the plan to: tfplan`,
            whenToUse:
                'Run on every pull request and before every apply to inspect exact creates, updates, and replacements.',
        },
        {
            id: 'tf-apply-plan',
            command: 'terraform apply tfplan',
            category: 'Terraform Core',
            level: 'beginner',
            description:
                'Execute a previously generated binary plan file against cloud provider APIs and commit the updated state file atomically.',
            flags: [
                {
                    flag: '<planfile>',
                    meaning: 'Apply the exact saved plan artifact without prompting or recalculating a fresh diff.',
                },
                {
                    flag: '-parallelism=<n>',
                    meaning: 'Limit concurrent API operations (default 10) to avoid cloud provider rate-limit throttling.',
                },
                {
                    flag: '-lock-timeout=5m',
                    meaning: 'Wait up to 5 minutes for an active remote state lock to clear instead of failing immediately.',
                },
            ],
            exampleOutput: `Acquiring state lock. This may take a few moments...
aws_subnet.app["app-b"]: Creating...
aws_subnet.app["app-b"]: Creation complete after 2s [id=subnet-09f8e7d6c5b4]
Releasing state lock. This may take a few moments...

Apply complete! Resources: 1 added, 0 changed, 0 destroyed.

Outputs:
app_subnet_ids = {
  "app-a" = "subnet-01a2b3c4d5e6"
  "app-b" = "subnet-09f8e7d6c5b4"
}`,
            whenToUse:
                'Use in deployment stages after a teammate or CI gate has approved the output of terraform plan -out=tfplan.',
        },
        {
            id: 'tf-state-inspect',
            command: 'terraform state list && terraform state show \'aws_subnet.app["app-a"]\'',
            category: 'State & Refactoring',
            level: 'beginner',
            description:
                'List all resource addresses tracked in remote state and inspect every recorded attribute of a specific resource instance.',
            flags: [
                {
                    flag: 'state list <filter>',
                    meaning: 'Filter state addresses by module or resource prefix (e.g., module.network).',
                },
                {
                    flag: 'state show <addr>',
                    meaning: 'Print the complete stored attributes, IDs, and ARNs for a single resource in state.',
                },
                {
                    flag: 'force-unlock <LOCK_ID>',
                    meaning: 'Emergency command to clear a stuck lock only after verifying no CI runner or teammate is applying.',
                },
            ],
            exampleOutput: `aws_vpc.main
aws_subnet.app["app-a"]
aws_subnet.app["app-b"]

# aws_subnet.app["app-a"]:
resource "aws_subnet" "app" {
    arn               = "arn:aws:ec2:us-east-1:123456789012:subnet/subnet-01a2b3c4d5e6"
    availability_zone = "us-east-1a"
    cidr_block        = "10.20.1.0/24"
    id                = "subnet-01a2b3c4d5e6"
    vpc_id            = "vpc-0a1b2c3d4e5f"
}`,
            whenToUse:
                'Use when writing moved/removed blocks to verify exact state addresses or debugging unexpected plan diffs.',
        },
        {
            id: 'tf-refresh-only-drift',
            command: 'terraform plan -refresh-only -detailed-exitcode',
            category: 'State & Refactoring',
            level: 'intermediate',
            description:
                'Compare live cloud resources against terraform.tfstate without proposing HCL mutations, surfacing out-of-band console changes (drift).',
            flags: [
                {
                    flag: '-refresh-only',
                    meaning: 'Check only for real-world drift against state without planning resource changes from HCL.',
                },
                {
                    flag: '-detailed-exitcode',
                    meaning: 'Exit 2 if remote infrastructure drifted from state so CI alerts Slack/PagerDuty automatically.',
                },
                {
                    flag: '-generate-config-out=<file>',
                    meaning: 'When paired with import blocks, auto-generate matching HCL resource blocks into a file.',
                },
            ],
            exampleOutput: `aws_security_group.api: Refreshing state... [id=sg-08b7c6d5e4f3]

Note: Objects have changed outside of Terraform

Terraform detected the following changes made outside of Terraform:

  # aws_security_group.api has changed
  ~ resource "aws_security_group" "api" {
      ~ ingress = [
          + { cidr_blocks = ["0.0.0.0/0"], from_port = 22, protocol = "tcp", to_port = 22 },
        ]
    }

This is a refresh-only plan, so Terraform will not take any actions to undo these.`,
            whenToUse:
                'Run on a scheduled cron in CI to detect unauthorized ClickOps changes or safely reconcile state after emergency console hotfixes.',
        },
        {
            id: 'tf-fmt-validate',
            command: 'terraform fmt -check -recursive && terraform validate',
            category: 'Testing & Lint',
            level: 'beginner',
            description:
                'Enforce canonical HCL formatting across all subdirectories and validate syntax, type constraints, and internal reference consistency offline.',
            flags: [
                {
                    flag: '-check',
                    meaning: 'Return a non-zero exit code if any file is not formatted properly without rewriting files.',
                },
                {
                    flag: '-recursive',
                    meaning: 'Check or format .tf and .tfvars files across all nested module directories.',
                },
                {
                    flag: '-json',
                    meaning: 'Emit machine-readable validation diagnostics for CI annotations and pre-commit hooks.',
                },
            ],
            exampleOutput: `Success! The configuration is valid.`,
            whenToUse:
                'Run locally via pre-commit hooks and as the first fast gate in CI before authenticating to cloud accounts.',
        },
        {
            id: 'tf-test',
            command: 'terraform test -verbose',
            category: 'Testing & Lint',
            level: 'intermediate',
            description:
                'Execute native HCL unit and integration test suites (*.tftest.hcl), validating assertions against mock providers or ephemeral cloud sandboxes.',
            flags: [
                {
                    flag: '-verbose',
                    meaning: 'Print full plan/state details for each run block alongside pass/fail assertion results.',
                },
                {
                    flag: '-filter=<file>',
                    meaning: 'Run a single test file (e.g., tests/network.tftest.hcl) during rapid local iteration.',
                },
                {
                    flag: '-test-directory=<dir>',
                    meaning: 'Specify a custom directory containing .tftest.hcl files (defaults to tests/).',
                },
            ],
            exampleOutput: `tests/vpc_unit.tftest.hcl... in progress
  run "creates_expected_subnets"... pass
  run "rejects_invalid_cidr_block"... pass
tests/vpc_unit.tftest.hcl... tearing down
tests/vpc_unit.tftest.hcl... pass

Success! 2 passed, 0 failed.`,
            whenToUse:
                'Run on reusable Terraform/OpenTofu modules in CI to verify variable validation rules, tags, and outputs before publishing module releases.',
        },
        {
            id: 'ansible-playbook-check-diff',
            command: 'ansible-playbook -i inventories/prod/hosts.yml site.yml --check --diff --limit web_canary',
            category: 'Ansible Ops',
            level: 'beginner',
            description:
                'Perform a dry-run playbook execution over SSH with unified file diffs against a canary subset of hosts before applying changes fleet-wide.',
            flags: [
                {
                    flag: '--check',
                    meaning: 'Simulate task execution without mutating target hosts (dry-run mode).',
                },
                {
                    flag: '--diff',
                    meaning: 'Show unified line-by-line diffs (--- / +++) for files and Jinja2 templates that would change.',
                },
                {
                    flag: '--limit <pattern>',
                    meaning: 'Restrict execution to a single host or canary group before rolling out to all servers.',
                },
                {
                    flag: '--tags <tag>',
                    meaning: 'Execute only tasks labeled with a specific tag (e.g., --tags nginx,tls).',
                },
            ],
            exampleOutput: `PLAY [Configure Nginx Web Servers] *********************************************

TASK [Gathering Facts] *********************************************************
ok: [web-canary-01.internal]

TASK [nginx : Render Nginx config] *********************************************
--- before: /etc/nginx/nginx.conf
+++ after: /tmp/ansible-local/nginx.conf.j2
@@ -18,3 +18,5 @@
     include /etc/nginx/mime.types;
+    keepalive_timeout 65;
+    server_tokens off;
changed: [web-canary-01.internal]

PLAY RECAP *********************************************************************
web-canary-01.internal     : ok=2    changed=1    unreachable=0    failed=0`,
            whenToUse:
                'Always run before applying configuration changes to production hosts to verify exact file diffs and zero unintended restarts.',
        },
        {
            id: 'ansible-vault-ops',
            command: 'ansible-vault encrypt_string --vault-password-file ~/.vault_pass --name db_password',
            category: 'Ansible Ops',
            level: 'intermediate',
            description:
                'Encrypt individual secret variables inline with AES-256 so non-sensitive YAML stays readable in Git diffs while credentials remain protected at rest.',
            flags: [
                {
                    flag: 'encrypt_string',
                    meaning: 'Encrypt a single value into an inline !vault YAML block instead of obscuring an entire file.',
                },
                {
                    flag: '--vault-password-file <path>',
                    meaning: 'Read the vault passphrase from a protected file or executable script (e.g., fetching from AWS Secrets Manager).',
                },
                {
                    flag: 'edit / view <file>',
                    meaning: 'Decrypt an encrypted vault file in memory for editing or inspection without writing plaintext to disk.',
                },
            ],
            exampleOutput: `Reading plaintext input from stdin. (end with Ctrl-D)
Encryption successful
db_password: !vault |
          $ANSIBLE_VAULT;1.1;AES256
          3461333966623865313063323739366461663438313537626265393034313763
          6138326535363033313134323938366634373532633064316566333839613062`,
            whenToUse:
                'Use whenever storing database passwords, TLS private keys, or API tokens inside Ansible group_vars or host_vars tracked in Git.',
        },
    ],
    comparisons: [
        {
            title: 'Terraform count vs for_each',
            columns: ['Dimension', 'count', 'for_each'],
            rows: [
                [
                    'State Address Key',
                    'Numeric list index: aws_subnet.app[0], [1], [2]',
                    'Stable map/set key: aws_subnet.app["us-east-1a"]',
                ],
                [
                    'Deleting Middle Item',
                    'Shifts all higher indexes left -> destroys and recreates healthy resources',
                    'Destroys ONLY the removed key; all other instances remain untouched',
                ],
                [
                    'Input Type',
                    'Non-negative integer (e.g., 0, 1, 3)',
                    'Map of objects or set of strings (known keys at plan time)',
                ],
                [
                    'Best Use Case',
                    'Conditional feature toggle: count = var.enable_waf ? 1 : 0',
                    'Subnets, IAM users, S3 buckets, DNS records, or any named collection',
                ],
                [
                    'Migration Path',
                    'Add moved blocks mapping [0] -> ["key"] when upgrading to for_each',
                    'Preferred default for all multi-instance production resources',
                ],
            ],
        },
        {
            title: 'Terraform / OpenTofu vs Ansible',
            columns: ['Dimension', 'Terraform / OpenTofu', 'Ansible'],
            rows: [
                [
                    'Primary Job',
                    'Declarative cloud & SaaS infrastructure provisioning (VPCs, RDS, IAM, EKS)',
                    'Agentless OS, package, file, and service configuration over SSH/WinRM',
                ],
                [
                    'State Tracking',
                    'Explicit remote state file (terraform.tfstate) + lockfile (.tflock)',
                    'Stateless—queries live host facts over SSH on every run',
                ],
                [
                    'Execution Model',
                    'Builds a parallel DAG from HCL references and reconciles via cloud APIs',
                    'Runs YAML tasks top-to-bottom per play across inventory hosts in batches',
                ],
                [
                    'Destruction Lifecycle',
                    'Removing a block from HCL automatically plans resource destruction',
                    'Removing a task leaves host state intact; you must explicitly set state: absent',
                ],
                [
                    'Typical Pairing',
                    'Provisions VMs, load balancers, and outputs dynamic host IPs/tags',
                    'Consumes cloud dynamic inventory to harden OS, patch kernels, or configure apps',
                ],
            ],
        },
    ],
    commonPitfalls: [
        {
            mistake: 'Using count on a list of subnets, IAM users, or EBS volumes',
            whyItHappens:
                'Engineers start with a simple list variable like ["alice", "bob", "charlie"] and loop with count = length(var.users). Because Terraform addresses instances by numeric index ([0], [1], [2]), removing "alice" shifts "bob" to [0] and "charlie" to [1], forcing destructive replacement of unaffected production resources.',
            betterPractice:
                'Use for_each = toset(var.users) or a map keyed by a stable semantic identifier so every instance has a permanent state address. Keep count strictly for 0-or-1 conditional toggles.',
        },
        {
            mistake: 'Committing terraform.tfstate to Git or storing unencrypted local state',
            whyItHappens:
                'During early prototyping, developers forget to configure a remote backend and accidentally run git add .—pushing terraform.tfstate containing plaintext database passwords, private keys, and session tokens into repository history while also creating conflicting state copies across teammates.',
            betterPractice:
                'Add *.tfstate, *.tfstate.*, and .terraform/ to .gitignore immediately, store state in an encrypted versioned S3/GCS bucket with native locking (use_lockfile = true), and rotate any secret that ever touched Git history.',
        },
        {
            mistake: 'Running terraform apply -auto-approve directly in CI without a saved plan artifact',
            whyItHappens:
                'Teams wire main-branch merges directly to terraform apply -auto-approve for speed. Between PR review and merge, another commit, provider update, or console change can alter the real diff—silently triggering an unreviewed database replacement or security group deletion.',
            betterPractice:
                'Split CI into two stages: run terraform plan -out=tfplan on the PR, require human review of the diff, and pass that exact saved artifact to terraform apply tfplan (or use an IaC orchestrator like Atlantis/Spacelift).',
        },
        {
            mistake: 'Overusing Ansible shell and command modules instead of native idempotent modules',
            whyItHappens:
                'Teams migrate legacy bash scripts into Ansible by wrapping every line in ansible.builtin.shell. Shell tasks always report changed=true, break --check dry-run mode, duplicate lines on reruns, and retrigger service restart handlers unnecessarily.',
            betterPractice:
                'Use native FQCN modules (ansible.builtin.apt, template, lineinfile, systemd_service) wherever possible. When a CLI command is truly unavoidable, guard it with creates/removes and explicit changed_when / failed_when conditions.',
        },
    ],
};
