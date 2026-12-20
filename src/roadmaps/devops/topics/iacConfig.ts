import type { RoadmapTopic } from '../../../types/roadmap';

export const iacConfigTopic: RoadmapTopic = {
    id: 'iac-config',
    order: 7,
    phase: 'Phase 3 · Scale & Reliability',
    title: 'Infrastructure as Code (Terraform & Ansible)',
    shortTitle: 'IaC & Ansible',
    tagline: 'Declare cloud infrastructure cleanly, evolve state without downtime, and automate idempotent OS configuration at scale.',
    estimatedWeeks: '3–4 weeks',
    overview:
        'Infrastructure as Code replaces brittle ClickOps console changes with version-controlled, peer-reviewed, repeatable automation. Modern DevOps teams split this responsibility cleanly: declarative provisioning tools like Terraform (1.10+) and OpenTofu create and reconcile cloud networks, compute, and managed databases via a state graph, while configuration management tools like Ansible enforce idempotent OS hardening, packages, and service configuration on hosts. At the middle level, the craft shifts from writing HCL that works once to managing blast radius, native S3 state locking, zero-downtime state refactoring with moved/import blocks, automated security policy gates, and continuous drift detection.',
    juniorExpectation:
        'Write clean HCL using providers, resources, data sources, and variables; run init/plan/apply safely against a remote S3 backend with native locking; read plan diffs to spot destructive replacements before applying; and author idempotent Ansible playbooks using FQCN modules, handlers, and Ansible Vault.',
    middleExpectation:
        'Design composable, versioned Terraform/OpenTofu modules with strict input validation and per-environment state isolation; execute zero-downtime refactors using moved, import, and removed blocks; embed tflint, trivy/checkov, and terraform test into PR-driven Atlantis or CI workflows; and build continuous drift-detection pipelines.',
    prerequisites: [
        'Linux administration, SSH, systemd, and package management',
        'Core cloud primitives (VPCs, subnets, IAM, compute, object storage, managed databases)',
        'Git branching, pull requests, and CI/CD pipelines',
        'YAML, JSON, and CIDR networking fundamentals',
    ],
    coreTools: [
        'Terraform 1.10+',
        'OpenTofu',
        'Ansible',
        'Ansible Vault',
        'TFLint',
        'Trivy / Checkov',
        'Atlantis',
        'Terragrunt',
    ],
    skills: [
        {
            id: 'iac-hcl-providers',
            title: 'HCL Syntax, Providers, Data Sources & Variables',
            level: 'beginner',
            estimatedHours: 6,
            summary:
                'Master the building blocks of Terraform and OpenTofu configurations: provider version pinning, declarative resource graphs, read-only data sources, typed input variables, locals, and explicit outputs.',
            keyPoints: [
                'Pin both required_version (e.g., >= 1.10.0) and provider versions (~> 5.80) and commit .terraform.lock.hcl so CI and laptops resolve identical provider binaries.',
                'Use data sources to look up existing infrastructure (AMIs, VPCs, caller identity, Secrets Manager metadata) instead of hardcoding account-specific IDs.',
                'Prefer explicit object/map types and validation blocks on input variables, and mark secrets with sensitive = true (or ephemeral/write-only arguments in Terraform 1.10/1.11+) so values never leak to logs or state.',
                'Use locals to centralize naming conventions, default tags, and derived expressions rather than repeating interpolation logic across resources.',
            ],
            commandsOrTools: [
                'terraform fmt -recursive',
                'terraform validate',
                'tofu providers lock',
                '.terraform.lock.hcl',
            ],
        },
        {
            id: 'iac-terraform-lifecycle',
            title: 'Terraform & OpenTofu Lifecycle and Execution Plans',
            level: 'beginner',
            estimatedHours: 6,
            summary:
                'Understand the core init, plan, apply, and destroy workflow, how the DAG resolves implicit vs. explicit dependencies, and how to read plan symbols before touching production.',
            keyPoints: [
                'Always generate a saved binary plan file (terraform plan -out=tfplan) and pass that exact artifact to terraform apply tfplan in CI/CD to prevent TOCTOU surprises.',
                'Read plan diff symbols carefully: + create, ~ update in-place, - destroy, and -/+ destroy and then create (replacement) — inspect every # forces replacement annotation before approving.',
                'Rely on implicit attribute references to build the dependency graph; reserve depends_on for hidden runtime dependencies like IAM policy attachment propagation.',
                'Use lifecycle meta-arguments (create_before_destroy, prevent_destroy, ignore_changes) intentionally, and prefer -replace="resource.addr" over the deprecated terraform taint command.',
            ],
            commandsOrTools: [
                'terraform init -upgrade',
                'terraform plan -out=tfplan',
                'terraform apply tfplan',
                'terraform apply -replace=aws_instance.app',
                'terraform graph',
            ],
        },
        {
            id: 'iac-remote-state-locking',
            title: 'Remote State, Native S3 Locking & Blast-Radius Isolation',
            level: 'beginner',
            estimatedHours: 7,
            summary:
                'Store state securely outside Git, prevent concurrent apply corruption with state locking, and split state files by environment and component to limit blast radius.',
            keyPoints: [
                'Never commit terraform.tfstate to Git: it contains infrastructure metadata and can expose sensitive attributes unless write-only arguments or OpenTofu client-side state encryption are used.',
                'Enable native S3 state locking with use_lockfile = true (introduced in Terraform 1.10; legacy dynamodb_table locking was deprecated in Terraform 1.11) on a versioned, KMS-encrypted S3 bucket.',
                'Bootstrap the remote state bucket in an isolated configuration with prevent_destroy and S3 versioning enabled so a workspace cannot accidentally delete its own state backend.',
                'Separate dev, staging, and prod into distinct state files (and ideally separate cloud accounts) with independent backend keys rather than sharing one monolithic state file.',
            ],
            commandsOrTools: [
                'use_lockfile = true',
                'terraform state list',
                'terraform state show',
                'terraform force-unlock',
                'tofu state encryption',
            ],
        },
        {
            id: 'iac-ansible-config',
            title: 'Ansible Playbooks, Roles, Idempotency & Vault',
            level: 'beginner',
            estimatedHours: 8,
            summary:
                'Automate OS hardening, package management, and service configuration cleanly across Linux fleets using idempotent roles, dynamic cloud inventories, and encrypted secrets.',
            keyPoints: [
                'Always use Fully Qualified Collection Names (e.g., ansible.builtin.template, ansible.builtin.systemd_service) and pin collection versions in requirements.yml.',
                'Enforce the "run twice" idempotency rule: the second playbook run must report changed=0; avoid shell/command modules unless paired with creates, removes, or changed_when.',
                'Organize reusable logic into roles with role-prefixed defaults, Jinja2 templates with config validation (validate:), and notify handlers that only reload services when config actually changes.',
                'Encrypt sensitive variables with ansible-vault, mask secret-bearing tasks with no_log: true, preview live changes via --check --diff, and replace static hosts files with dynamic inventory plugins (e.g., amazon.aws.aws_ec2).',
            ],
            commandsOrTools: [
                'ansible-playbook --check --diff',
                'ansible-vault encrypt',
                'ansible-inventory --graph',
                'ansible-lint',
                'amazon.aws.aws_ec2',
            ],
        },
        {
            id: 'iac-modules-environments',
            title: 'Reusable Terraform Modules & Environment Architecture',
            level: 'intermediate',
            estimatedHours: 9,
            summary:
                'Build composable, opinionated internal modules and structure multi-environment repositories so teams promote tested infrastructure changes safely from dev to prod.',
            keyPoints: [
                'Design modules around cohesive architectural boundaries (e.g., vpc, eks-cluster, rds-postgres) rather than thin 1:1 wrappers around a single cloud resource.',
                'Prefer for_each keyed by stable map keys over count for multi-instance resources so removing one item never shifts numeric indices and destroys unrelated resources.',
                'Pin module sources to immutable Git tags or registry semantic versions (?ref=v2.4.0) per environment so prod upgrades only after staging validation.',
                'Choose explicit directory-based environment layouts (envs/dev, envs/prod) or Terragrunt DRY stacks over Terraform workspaces when environments need different versions, backends, or IAM roles.',
            ],
            commandsOrTools: [
                'for_each vs count',
                'validation blocks',
                'terragrunt run-all plan',
                'terraform-docs',
            ],
        },
        {
            id: 'iac-refactoring-drift',
            title: 'Zero-Downtime Refactoring & Continuous Drift Detection',
            level: 'intermediate',
            estimatedHours: 8,
            summary:
                'Restructure live state declaratively through Git code review and detect out-of-band ClickOps changes before they cause outages or silent regressions.',
            keyPoints: [
                'Use declarative moved blocks to rename resources, migrate count to for_each, or extract resources into child modules without triggering destroy/recreate or manual CLI state surgery.',
                'Adopt legacy ClickOps resources with declarative import blocks (and -generate-config-out) and cleanly detach unmanaged resources with removed { lifecycle { destroy = false } } blocks.',
                'Add check blocks with assert conditions to validate live infrastructure invariants (such as HTTPS endpoint health or certificate validity) continuously without blocking applies.',
                'Run scheduled nightly CI jobs executing terraform plan -detailed-exitcode (exit 0 = clean, exit 2 = drift) to alert Slack/PagerDuty whenever reality diverges from Git.',
            ],
            commandsOrTools: [
                'moved { from / to }',
                'import { to / id }',
                'removed { from }',
                'check { assert }',
                'terraform plan -detailed-exitcode',
            ],
        },
        {
            id: 'iac-testing-policy-ci',
            title: 'IaC Testing, Security Policy Gates & PR Automation',
            level: 'intermediate',
            estimatedHours: 8,
            summary:
                'Shift infrastructure quality and security left by combining native module tests, static linters, policy-as-code scanners, and GitOps-style pull request automation.',
            keyPoints: [
                'Write native *.tftest.hcl test suites run via terraform test (using command = plan with mock_provider for fast unit checks and ephemeral command = apply runs for integration verification).',
                'Layer static analysis in CI: fmt -check + validate for syntax, tflint for provider-specific bugs and deprecated instance types, and trivy config or checkov for CIS/SOC2 security misconfigurations.',
                'Run automated plan-on-PR workflows with Atlantis or GitHub Actions + OIDC (no static AWS keys) so every reviewer inspects the exact diff before merge or atlantis apply.',
                'Enforce branch protection, CODEOWNERS for production directories, and short-lived OIDC roles with read-only permissions on PR plans and apply permissions only on approved main runs.',
            ],
            commandsOrTools: [
                'terraform test',
                'tflint --recursive',
                'trivy config .',
                'checkov -d .',
                'atlantis plan / apply',
            ],
        },
    ],
    examples: [
        {
            id: 'iac-ex-s3-backend-provider',
            title: 'Terraform 1.10+ Remote S3 Backend with Native Locking & Default Tags',
            level: 'beginner',
            language: 'hcl',
            filename: 'envs/prod/providers.tf',
            description:
                'Configures a production S3 backend using native S3 conditional-write lockfiles (use_lockfile = true, replacing deprecated DynamoDB lock tables), strict version pins, and provider-level default_tags for cost attribution.',
            fileTree: {
                title: 'Repository Layout',
                root: 'infra-live/',
                nodes: [
                    {
                        name: 'envs',
                        children: [
                            {
                                name: 'prod',
                                children: [
                                    {
                                        name: 'providers.tf',
                                        highlight: true,
                                        comment: 'S3 backend + native lockfile & default_tags',
                                    },
                                    {
                                        name: 'main.tf',
                                        comment: 'Module instantiations for prod',
                                    },
                                    {
                                        name: 'variables.tf',
                                        comment: 'Environment input declarations',
                                    },
                                    {
                                        name: 'terraform.tfvars',
                                        comment: 'Non-secret prod parameter values',
                                    },
                                ],
                            },
                            {
                                name: 'staging',
                                defaultCollapsed: true,
                                children: [
                                    { name: 'providers.tf' },
                                    { name: 'main.tf' },
                                    { name: 'terraform.tfvars' },
                                ],
                            },
                        ],
                    },
                    {
                        name: 'modules',
                        children: [
                            {
                                name: 'vpc',
                                children: [
                                    { name: 'main.tf', comment: 'Reusable VPC & subnet module' },
                                    { name: 'variables.tf' },
                                    { name: 'outputs.tf' },
                                ],
                            },
                        ],
                    },
                ],
            },
            code: `terraform {
    required_version = ">= 1.10.0, < 2.0.0"

    required_providers {
        aws = {
            source  = "hashicorp/aws"
            version = "~> 5.82"
        }
    }

    backend "s3" {
        bucket       = "acme-prod-tfstate-eu-central-1"
        key          = "platform/network/terraform.tfstate"
        region       = "eu-central-1"
        encrypt      = true
        use_lockfile = true # Native S3 .tflock locking (Terraform 1.10+); no DynamoDB table required
    }
}

provider "aws" {
    region = var.aws_region

    default_tags {
        tags = {
            Environment = var.environment
            ManagedBy   = "terraform"
            Repository  = "github.com/acme/infra-live"
            Owner       = "platform-team"
        }
    }
}`,
        },
        {
            id: 'iac-ex-vpc-module',
            title: 'Reusable VPC & Subnet Module with for_each and Input Validation',
            level: 'intermediate',
            language: 'hcl',
            filename: 'modules/vpc/main.tf',
            description:
                'Demonstrates safe module design using validated CIDR inputs and a map-keyed for_each over Availability Zones so adding or removing a subnet never shifts indices on existing subnets.',
            code: `variable "name" {
    type        = string
    description = "Prefix applied to VPC and subnet resource names."
    validation {
        condition     = can(regex("^[a-z0-9-]{3,32}$", var.name))
        error_message = "name must be 3-32 lowercase alphanumeric characters or hyphens."
    }
}

variable "vpc_cidr" {
    type        = string
    description = "IPv4 CIDR block for the VPC (e.g., 10.20.0.0/16)."
    validation {
        condition     = can(cidrnetmask(var.vpc_cidr)) && tonumber(split("/", var.vpc_cidr)[1]) <= 20
        error_message = "vpc_cidr must be a valid IPv4 CIDR with prefix length /20 or larger."
    }
}

variable "private_subnets" {
    type = map(object({
        az       = string
        newbits  = number
        netnum   = number
    }))
    description = "Map of stable subnet keys to AZ and cidrsubnet offsets."
}

resource "aws_vpc" "this" {
    cidr_block           = var.vpc_cidr
    enable_dns_support   = true
    enable_dns_hostnames = true

    tags = {
        Name = "\${var.name}-vpc"
    }
}

resource "aws_subnet" "private" {
    for_each = var.private_subnets

    vpc_id                  = aws_vpc.this.id
    availability_zone       = each.value.az
    cidr_block              = cidrsubnet(var.vpc_cidr, each.value.newbits, each.value.netnum)
    map_public_ip_on_launch = false

    tags = {
        Name = "\${var.name}-private-\${each.key}"
        Tier = "private"
    }
}

output "private_subnet_ids" {
    description = "Map of subnet key to AWS subnet ID."
    value       = { for k, s in aws_subnet.private : k => s.id }
}`,
        },
        {
            id: 'iac-ex-safe-refactor',
            title: 'Zero-Downtime State Refactoring with moved, import, removed & check',
            level: 'intermediate',
            language: 'hcl',
            filename: 'envs/prod/refactoring.tf',
            description:
                'Performs auditable, Git-reviewed state transitions without manual CLI state surgery: migrates a count-indexed subnet to for_each, adopts a legacy ClickOps S3 bucket, drops a legacy IAM user without destroying it, and asserts live endpoint health.',
            code: `# 1. Safely migrate count[0] / count[1] resources into a for_each module without destroy/recreate
moved {
    from = aws_subnet.private[0]
    to   = module.vpc.aws_subnet.private["eu-central-1a"]
}

moved {
    from = aws_subnet.private[1]
    to   = module.vpc.aws_subnet.private["eu-central-1b"]
}

# 2. Declaratively adopt an existing ClickOps bucket into state during plan/apply
import {
    to = aws_s3_bucket.audit_logs
    id = "acme-legacy-audit-logs-prod"
}

# 3. Stop managing a legacy resource without deleting it in AWS
removed {
    from = aws_iam_user.legacy_ci_bot

    lifecycle {
        destroy = false
    }
}

# 4. Continuous post-apply invariant check (warns on failure without blocking apply)
check "api_health_endpoint" {
    data "http" "health" {
        url = "https://api.acme.example.com/healthz"
    }

    assert {
        condition     = data.http.health.status_code == 200
        error_message = "API health endpoint returned HTTP \${data.http.health.status_code}."
    }
}`,
        },
        {
            id: 'iac-ex-ansible-nginx-hardening',
            title: 'Idempotent Ansible Role for SSH Hardening & Validated Nginx Deployment',
            level: 'beginner',
            language: 'yaml',
            filename: 'roles/nginx_hardened/tasks/main.yml',
            description:
                'Uses FQCN modules, atomic config validation before reload, Vault-protected TLS private keys with no_log: true, and handlers so repeated executions converge with changed=0.',
            code: `---
- name: Install Nginx and UFW packages
  ansible.builtin.apt:
      name:
          - nginx
          - ufw
      state: present
      update_cache: true
      cache_valid_time: 3600

- name: Disable root SSH login and password authentication
  ansible.builtin.copy:
      dest: /etc/ssh/sshd_config.d/99-hardening.conf
      owner: root
      group: root
      mode: "0600"
      content: |
          PermitRootLogin no
          PasswordAuthentication no
          MaxAuthTries 3
      validate: "/usr/sbin/sshd -t -f %s"
  notify: Reload sshd

- name: Deploy TLS private key from Ansible Vault without logging secret
  ansible.builtin.copy:
      content: "{{ vault_nginx_tls_private_key }}"
      dest: /etc/ssl/private/app.key
      owner: root
      group: ssl-cert
      mode: "0640"
  no_log: true
  notify: Reload nginx

- name: Render Nginx reverse-proxy configuration with syntax check
  ansible.builtin.template:
      src: app-site.conf.j2
      dest: /etc/nginx/sites-available/app.conf
      owner: root
      group: root
      mode: "0644"
      validate: "nginx -t -c /etc/nginx/nginx.conf"
  notify: Reload nginx

- name: Ensure Nginx is enabled and running
  ansible.builtin.systemd_service:
      name: nginx
      enabled: true
      state: started`,
        },
    ],
    labs: [
        {
            title: 'Remote S3 Native State Locking + Idempotent Ansible Provisioning',
            level: 'beginner',
            duration: '90 min',
            objective:
                'Bootstrap a versioned S3 state backend with Terraform 1.10+ native locking (use_lockfile = true), provision a hardened VPC and web instance, and configure Nginx idempotently with Ansible.',
            steps: [
                'Create a dedicated bootstrap/ directory to provision an encrypted, versioned S3 bucket (with public access blocked and prevent_destroy = true) for remote state storage.',
                'In envs/dev/, configure backend "s3" with encrypt = true and use_lockfile = true, pin Terraform >= 1.10.0 and aws ~> 5.82, then run terraform init and confirm .terraform.lock.hcl is generated.',
                'Define a VPC, public subnet, security group (ports 22 restricted to your IP, 80/443 open), and Ubuntu EC2 instance using a data "aws_ami" lookup rather than a hardcoded AMI ID.',
                'Run terraform plan -out=tfplan, inspect the diff, and apply with terraform apply tfplan. Verify the .tfstate object exists in S3.',
                'Create an Ansible role roles/nginx_hardened using FQCN modules, a Jinja2 vhost template with validate: "nginx -t", a Reload nginx handler, and a Vault-encrypted secret variable with no_log: true.',
                'Run ansible-playbook -i inventory.yml site.yml --check --diff first, then execute it twice against the provisioned host.',
            ],
            verification:
                'The second Ansible run outputs changed=0 failed=0 across all hosts, curl -I http://<ec2-public-ip> returns HTTP 200 with your custom header, and terraform plan returns "No changes. Your infrastructure matches the configuration."',
        },
        {
            title: 'Zero-Downtime Module Refactor, Native Tests & Automated Drift Pipeline',
            level: 'intermediate',
            duration: '2 hours',
            objective:
                'Refactor flat production-style Terraform resources into a reusable for_each module with zero resource recreation, add terraform test assertions and static security gates, and wire nightly drift detection.',
            steps: [
                'Start with a root module managing 2 subnets via count = 2 and an S3 bucket created outside Terraform (simulating legacy ClickOps).',
                'Extract the networking resources into modules/vpc/ using map-keyed for_each and strict CIDR variable validation blocks.',
                'Add moved blocks mapping each old count index to its new module.vpc.aws_subnet.private["<az>"] address, plus an import block adopting the pre-existing S3 bucket.',
                'Write tests/vpc_validation.tftest.hcl using mock_provider "aws" and command = plan to assert both valid subnet CIDR generation and expected failures on invalid /28 VPC CIDRs; execute terraform test.',
                'Run tflint --recursive and trivy config --severity HIGH,CRITICAL . locally, fixing any findings (such as unencrypted volumes or overly permissive security group egress).',
                'Add a GitHub Actions workflow that runs fmt/validate/tflint/trivy/plan on pull requests and a scheduled cron job running terraform plan -detailed-exitcode that flags exit code 2 as drift.',
            ],
            verification:
                'terraform plan shows 0 to destroy and only move/import actions before apply, terraform test passes 100%, tflint and trivy config exit 0, and manually adding a tag in the cloud console causes the scheduled plan job to exit with code 2.',
        },
    ],
    troubleshooting: [
        {
            id: 'iac-ts-stuck-lock',
            title: 'Stuck Remote State Lock After Crashed CI Runner',
            level: 'beginner',
            symptom:
                'Every terraform plan or apply fails immediately with: "Error acquiring the state lock: ConditionalCheckFailedException / Lock Info: ID: 9c4e1a2b-... Operation: OperationTypeApply Who: runner@ci-worker-14", blocking all infrastructure deploys.',
            rootCause:
                'A previous CI/CD runner was killed mid-apply (OOM, spot preemption, or manual job cancellation with SIGKILL) before Terraform could release the S3 .tflock object (or legacy DynamoDB lock item).',
            diagnosticSteps: [
                'Inspect the Lock Info output (ID, Who, Created timestamp, Operation) to identify which CI pipeline or engineer acquired the lock.',
                'Check your CI/CD system (GitHub Actions, GitLab CI, Atlantis) and cloud audit logs (AWS CloudTrail) to confirm with 100% certainty that no apply process is still actively mutating infrastructure.',
                'Verify the .tflock object timestamp in the S3 state bucket (aws s3 ls s3://<state-bucket>/<key>.tflock) and check recent S3 object versions of the .tfstate file.',
            ],
            resolution:
                'Once you confirm no process is actively applying, release the stale lock with terraform force-unlock <LOCK_ID>. Immediately run terraform plan (never blindly apply) to detect any partially created resources left behind by the crashed job, reconcile them with import or clean apply, and add CI job timeout/cancellation grace periods so Terraform receives SIGINT instead of SIGKILL.',
        },
        {
            id: 'iac-ts-rds-replacement',
            title: 'Accidental Destroy-and-Recreate (-/+) on Production RDS Database',
            level: 'intermediate',
            symptom:
                'A routine pull request plan shows "-/+ destroy and then create replacement" on aws_db_instance.primary with "# forces replacement" — applying it would wipe production data and cause severe downtime.',
            rootCause:
                'Either an immutable database argument was changed (e.g., identifier, availability_zone, storage_encrypted, or kms_key_id), a module refactor changed the resource address without a moved block, or a list item was removed from a count-indexed resource causing every subsequent index to shift.',
            diagnosticSteps: [
                'Inspect the exact attribute marked "# forces replacement" in terraform plan output to distinguish an immutable cloud property change from a state address/index shift.',
                'Run terraform state list and compare the existing state address against the new HCL address to see whether a module rename or count index change caused the replacement.',
                'Check whether lifecycle { prevent_destroy = true } and deletion_protection = true are enabled on the database resource.',
            ],
            resolution:
                'Halt the apply immediately. If caused by refactoring or count-to-for_each migration, add explicit moved blocks until terraform plan shows 0 to destroy. If an immutable RDS property genuinely must change (e.g., enabling encryption or migrating VPCs), execute a controlled migration using RDS Blue/Green Deployments or snapshot-and-restore into a new resource, cut over application traffic, and remove the old instance only after validation. Add deletion_protection = true and lifecycle { prevent_destroy = true } on all stateful databases.',
        },
        {
            id: 'iac-ts-clickops-drift',
            title: 'Production Drift and Broken Hotfix from Manual ClickOps Console Edits',
            level: 'intermediate',
            symptom:
                'An engineer urgently opened a firewall rule or patched an IAM policy in the AWS Console during an incident. Two days later, an unrelated Terraform PR shows unexpected diffs reverting that security group or IAM policy, threatening to re-break production.',
            rootCause:
                'Out-of-band console modifications diverged live cloud state from the Git repository and Terraform state file; without drift visibility, the next apply blindly reconciles reality back to stale HCL.',
            diagnosticSteps: [
                'Run terraform plan -refresh-only to isolate pure external drift from the changes introduced by the current pull request.',
                'Query AWS CloudTrail (LookupEvents) or GCP Audit Logs for the drifted resource ARN to identify who made the manual edit, when, and which incident ticket it belonged to.',
                'Review with the incident owner whether the manual change is still required (and should be codified in HCL) or was a temporary workaround that should be reverted.',
            ],
            resolution:
                'Never blindly apply over unexpected drift. If the hotfix is permanent, codify it in a dedicated PR (using import blocks if new resources were created manually) and apply cleanly; if temporary, verify service impact before letting Terraform revert it. Prevent recurrence by restricting human console access in production to read-only (with break-glass elevation logged to Slack) and scheduling nightly terraform plan -detailed-exitcode drift alerts.',
        },
    ],
    interviewQuestions: [
        {
            id: 'iac-iq-remote-state-locking',
            level: 'beginner',
            question:
                'Why is remote state with locking mandatory for team Terraform workflows, and how has AWS S3 state locking evolved in Terraform 1.10+?',
            answer:
                'Local terraform.tfstate files cannot be shared safely across engineers or CI runners, risk leaking sensitive attributes if pushed to Git, and cause race conditions if two people apply simultaneously. Remote backends (like S3, GCS, or Terraform Cloud) centralize encrypted, versioned state and acquire an exclusive lock during state-mutating operations. Starting in Terraform 1.10, AWS S3 supports native conditional-write locking via use_lockfile = true (creating a .tflock object directly in the S3 bucket), and Terraform 1.11 deprecated the legacy dynamodb_table backend argument—eliminating the extra DynamoDB table and IAM permissions.',
            followUp:
                'How does OpenTofu handle state security differently from Terraform if sensitive values end up in state?',
        },
        {
            id: 'iac-iq-terraform-vs-ansible',
            level: 'beginner',
            question:
                'When should you use Terraform/OpenTofu versus Ansible, and what does idempotency mean in practice for Ansible?',
            answer:
                'Terraform and OpenTofu excel at declarative infrastructure provisioning and lifecycle management—creating, updating, and destroying cloud resources (VPCs, EKS clusters, RDS, IAM) tracked through a state graph. Ansible excels at agentless SSH configuration management and operational orchestration inside servers—installing packages, hardening SSH, rendering config files, and restarting services—without maintaining a state file. Idempotency means running a playbook N times yields the exact same desired system state: the first run applies changes, and running it again immediately afterward produces changed=0 without unnecessary service restarts.',
            followUp:
                'Why do the shell and command modules frequently break idempotency, and how do you fix them when no native module exists?',
        },
        {
            id: 'iac-iq-foreach-vs-count',
            level: 'intermediate',
            question:
                'Why do production Terraform modules prefer for_each over count for multi-instance resources, and how do you migrate an existing count resource to for_each with zero downtime?',
            answer:
                'count indexes resources by integer position ([0], [1], [2]). Removing an element from the middle of the input list shifts every subsequent index, causing Terraform to destroy and recreate healthy resources (like subnets, EBS volumes, or DNS records). for_each keys each instance by a stable string identifier (e.g., ["eu-central-1a"]), so deleting one key affects only that single resource. To migrate live infrastructure without downtime, switch the resource to for_each and add declarative moved blocks mapping each old address (aws_subnet.private[0]) to its new keyed address (aws_subnet.private["eu-central-1a"]), then verify terraform plan shows zero destroys before applying.',
            followUp:
                'What limitation does for_each have with values that are only known after apply, and how do you work around it?',
        },
        {
            id: 'iac-iq-multi-env-ci',
            level: 'intermediate',
            question:
                'How would you structure a multi-environment Terraform repository and CI/CD pipeline to minimize blast radius and catch security issues before apply?',
            answer:
                'Isolate environments and architectural layers into separate state files (e.g., envs/dev/network, envs/prod/network, envs/prod/app) backed by separate AWS accounts and pinned versioned modules, keeping blast radius small and plan times fast. In CI/CD (Atlantis or GitHub Actions using short-lived OIDC roles instead of static keys), every PR triggers fmt -check, validate, tflint, trivy config / checkov security scans, and a saved plan posted as a PR comment. Production applies require CODEOWNERS approval and execute only the reviewed plan artifact, while a nightly scheduled plan -detailed-exitcode job alerts the team on any out-of-band ClickOps drift.',
            followUp:
                'Why do many platform teams avoid Terraform CLI workspaces for separating dev and prod environments?',
        },
    ],
    resources: [
        {
            title: 'Terraform Official Documentation',
            url: 'https://developer.hashicorp.com/terraform/docs',
            type: 'docs',
            description:
                'Authoritative reference for HCL language features, S3 native state locking (use_lockfile), moved/import/removed/check blocks, ephemeral values, and terraform test.',
        },
        {
            title: 'OpenTofu Documentation',
            url: 'https://opentofu.org/docs/',
            type: 'docs',
            description:
                'Linux Foundation open-source IaC engine documentation covering state encryption, provider-defined functions, CLI workflows, and Terraform migration guides.',
        },
        {
            title: 'Terraform Best Practices',
            url: 'https://www.terraform-best-practices.com/',
            type: 'article',
            description:
                'Community-maintained handbook by Anton Babenko covering repository layouts, module composition, naming conventions, and multi-environment scaling patterns.',
        },
        {
            title: 'Ansible Official Documentation',
            url: 'https://docs.ansible.com/ansible/latest/index.html',
            type: 'docs',
            description:
                'Complete guide to Ansible playbooks, roles, FQCN collections, dynamic inventory plugins, Ansible Vault, and idempotent automation patterns.',
        },
        {
            title: 'Terragrunt Documentation (Gruntwork)',
            url: 'https://terragrunt.gruntwork.io/docs/',
            type: 'docs',
            description:
                'Reference for keeping multi-account, multi-environment Terraform/OpenTofu backends and module configurations DRY with dependency-aware run-all orchestration.',
        },
    ],
};
