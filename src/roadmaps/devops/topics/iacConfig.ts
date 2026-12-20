import type { RoadmapTopic } from '../../../types/roadmap';

export const iacConfigTopic: RoadmapTopic = {
    id: 'iac-config',
    order: 9,
    phase: 'Phase 3 · Infrastructure, Orchestration & Security',
    title: 'Infrastructure as Code (Terraform, OpenTofu & Ansible)',
    shortTitle: 'IaC & Ansible',
    tagline:
        'Declare cloud infrastructure cleanly, evolve live state without downtime, and automate idempotent host configuration at scale.',
    estimatedWeeks: '3–4 weeks',
    overview:
        'Infrastructure as Code replaces brittle console ClickOps with version-controlled, peer-reviewed, repeatable automation. Production teams split this craft into complementary layers: declarative provisioning engines such as Terraform (1.10+) and OpenTofu manage cloud networks, compute, IAM, and data stores via a state graph, Packer bakes hardened golden machine images, and Ansible converges OS packages, configuration files, and services idempotently over SSH. Mastery progresses from writing clean HCL and idempotent playbooks, to isolating remote state with native locking and versioned modules, and finally to executing zero-downtime state refactors, automated module tests, OPA policy gates, continuous drift detection, and multi-region orchestration.',
    foundationalOutcome:
        'Author clean, formatted HCL with pinned providers, data sources, variables, locals, and outputs; inspect execution plans safely to spot destructive replacements; avoid count index-shift bugs with for_each; and write idempotent Ansible playbooks using FQCN modules, templates, and handlers.',
    intermediateOutcome:
        'Architect blast-radius-isolated remote state backends with native S3 locking (use_lockfile = true), design versioned reusable modules with strict validation blocks, preconditions, and ephemeral values, and combine Ansible roles, dynamic inventories, Vault secrets, and Packer golden images.',
    advancedOutcome:
        'Execute zero-downtime live state refactors with moved, import, and removed blocks, build automated CI pipelines running terraform/tofu test, Trivy/Checkov, and OPA Conftest policy gates over OIDC, operate scheduled drift-detection loops, and evaluate multi-region orchestration and control-plane IaC (Crossplane, Pulumi).',
    prerequisites: [
        'Linux administration, SSH key authentication, systemd services, and package management',
        'Core cloud primitives (VPCs, subnets, IAM roles, compute instances, object storage, managed databases)',
        'Git branching, pull requests, semantic versioning, and CI/CD pipelines',
        'YAML, JSON, and IPv4 CIDR networking fundamentals',
    ],
    coreTools: [
        'Terraform 1.10+',
        'OpenTofu',
        'Ansible',
        'Ansible Vault',
        'Packer',
        'TFLint',
        'Trivy / Checkov',
        'OPA Conftest',
        'Atlantis',
        'Terragrunt',
        'Crossplane',
    ],
    skills: [
        {
            id: 'iac-hcl-workflow',
            title: 'Declarative IaC Workflow & HCL Fundamentals',
            level: 'beginner',
            estimatedHours: 6,
            summary:
                'Build a disciplined init, plan, apply, and destroy workflow using declarative HCL blocks, pinned providers, data sources, typed variables, locals, and explicit outputs.',
            keyPoints: [
                'Pin required_version (e.g., >= 1.10.0) and provider constraints (~> 5.82) and commit .terraform.lock.hcl so local runs and CI runners download identical provider binaries.',
                'Use read-only data sources (aws_ami, aws_caller_identity, aws_vpc) instead of hardcoding environment-specific resource IDs.',
                'Centralize naming conventions, default tags, and derived expressions inside locals blocks while exposing clean contracts through typed variables and outputs.',
                'Generate saved binary plans with terraform plan -out=tfplan and apply only that artifact (terraform apply tfplan), checking every +, ~, -, and -/+ replacement marker before approving.',
            ],
            commandsOrTools: [
                'terraform init',
                'terraform plan -out=tfplan',
                'terraform apply tfplan',
                'terraform fmt -recursive',
                'terraform validate',
                '.terraform.lock.hcl',
            ],
        },
        {
            id: 'iac-state-dependencies-foreach',
            title: 'State Fundamentals, Resource Dependencies & for_each vs count',
            level: 'beginner',
            estimatedHours: 6,
            summary:
                'Understand how the state graph maps HCL addresses to cloud resource IDs, how the DAG orders parallel operations, and why map-keyed for_each prevents catastrophic index-shift outages.',
            keyPoints: [
                'Treat terraform.tfstate as the source of mapping between abstract HCL names and real cloud IDs; never commit state files to Git because they contain sensitive resource metadata.',
                'Prefer implicit attribute references (aws_vpc.main.id) over explicit depends_on so the dependency DAG stays minimal and maximizes safe concurrency.',
                'Reserve count for simple 0-or-1 conditional feature toggles; use for_each with stable map or set keys for collections so deleting a non-final item never shifts indices and destroys healthy neighbors.',
                'Apply lifecycle meta-arguments (create_before_destroy, prevent_destroy, ignore_changes) deliberately on stateful and zero-downtime resources.',
            ],
            commandsOrTools: [
                'for_each vs count',
                'terraform state list',
                'terraform state show',
                'terraform graph',
                'lifecycle blocks',
            ],
        },
        {
            id: 'iac-ansible-basics',
            title: 'Configuration Management Basics with Ansible',
            level: 'beginner',
            estimatedHours: 7,
            summary:
                'Automate Linux package installation, configuration templating, and service management agentlessly over SSH while maintaining strict idempotency.',
            keyPoints: [
                'Use Fully Qualified Collection Names (ansible.builtin.apt, ansible.builtin.template, ansible.builtin.systemd_service) and pin collections in requirements.yml.',
                'Enforce the run-twice idempotency invariant: the first execution converges the host and an immediate second run reports changed=0 with no service restarts.',
                'Render configuration files with Jinja2 templates paired with validate commands (e.g., nginx -t, sshd -t) and trigger reloads via notify handlers rather than unconditional restarts.',
                'Preview changes safely using --check --diff and restrict rollout scope with --limit before converging an entire production inventory.',
            ],
            commandsOrTools: [
                'ansible-playbook --check --diff',
                'ansible-inventory --graph',
                'ansible-lint',
                'Jinja2 templates',
                'handlers & notify',
            ],
        },
        {
            id: 'iac-remote-state-isolation',
            title: 'Remote State Backends, Native Locking & Blast-Radius Isolation',
            level: 'intermediate',
            estimatedHours: 8,
            summary:
                'Eliminate local state collisions with encrypted versioned backends, native S3 conditional-write locking, and layered environment boundaries.',
            keyPoints: [
                'Enable Terraform 1.10+ native S3 state locking with use_lockfile = true (replacing deprecated DynamoDB lock tables) on a KMS-encrypted, versioned S3 bucket with public access blocked.',
                'Bootstrap the state backend bucket in a separate root stack protected by prevent_destroy so an application stack can never erase its own state store.',
                'Split large estates into layered root stacks (network, data, platform, app) and separate cloud accounts per environment to limit blast radius and keep plans fast.',
                'Weigh directory-per-environment layouts and Terragrunt DRY stacks against CLI workspaces: reserve workspaces for ephemeral identical previews rather than diverging dev/prod topologies.',
            ],
            commandsOrTools: [
                'use_lockfile = true',
                'terraform force-unlock',
                'terragrunt run-all plan',
                'tofu state encryption',
            ],
        },
        {
            id: 'iac-modules-validation-ephemeral',
            title: 'Reusable Versioned Modules, Validation Blocks, Preconditions & Ephemeral Values',
            level: 'intermediate',
            estimatedHours: 8,
            summary:
                'Author cohesive internal modules with fail-fast contracts, semantic versioning, and zero-state-leakage secret handling.',
            keyPoints: [
                'Scope modules to cohesive architectural capabilities (vpc, rds-postgres, eks-cluster) instead of thin 1:1 wrappers around individual provider resources.',
                'Enforce contracts early with variable validation blocks and resource lifecycle precondition/postcondition checks so misconfigurations fail during plan instead of mid-apply.',
                'Use ephemeral resources and write-only resource arguments (Terraform 1.10/1.11+) or OpenTofu client-side state encryption so database passwords and temporary tokens never persist in state.',
                'Pin module references to immutable Git tags or registry versions (?ref=v2.4.0) per environment so changes promote cleanly from dev to staging to prod.',
            ],
            commandsOrTools: [
                'validation blocks',
                'precondition / postcondition',
                'ephemeral resources',
                'terraform-docs',
            ],
        },
        {
            id: 'iac-ansible-roles-packer',
            title: 'Ansible Roles, Dynamic Inventories, Ansible Vault & Golden Images with Packer',
            level: 'intermediate',
            estimatedHours: 8,
            summary:
                'Scale host automation beyond ad-hoc playbooks using modular Ansible roles, tag-driven dynamic cloud inventories, encrypted secrets, and immutable Packer images.',
            keyPoints: [
                'Structure reusable automation into roles with defaults/, vars/, tasks/, templates/, and handlers/, keeping variable precedence predictable with role-prefixed variable names.',
                'Replace brittle static host files with cloud dynamic inventory plugins (such as amazon.aws.aws_ec2 or google.cloud.gcp_compute) that discover hosts by tags and regions automatically.',
                'Protect credentials with ansible-vault (preferring inline encrypt_string blocks for readable diffs) and always set no_log: true on secret-handling tasks.',
                'Bake OS hardening, base packages, and observability agents into immutable golden AMIs/images at build time using Packer + the Ansible provisioner, shrinking autoscaling boot time and runtime drift.',
            ],
            commandsOrTools: [
                'packer build',
                'amazon.aws.aws_ec2',
                'ansible-vault encrypt_string',
                'ansible-galaxy collection install',
            ],
        },
        {
            id: 'iac-refactoring-drift',
            title: 'Zero-Downtime State Refactoring & Drift Detection Pipelines',
            level: 'advanced',
            estimatedHours: 8,
            summary:
                'Evolve live production state declaratively through Git code review and surface out-of-band console modifications automatically before they cause outages.',
            keyPoints: [
                'Use declarative moved blocks to rename resources, migrate count indices to for_each keys, or extract resources into child modules without destroy/recreate or manual CLI state commands.',
                'Adopt pre-existing ClickOps infrastructure with declarative import blocks (paired with -generate-config-out) and cleanly release unmanaged resources with removed { lifecycle { destroy = false } }.',
                'Embed continuous check blocks with assert conditions to verify live post-apply invariants (TLS validity, health endpoints) as non-blocking warnings.',
                'Schedule read-only CI drift jobs executing terraform plan -refresh-only -detailed-exitcode (exit 0 = clean, exit 2 = drift) routed to Slack/PagerDuty with CloudTrail attribution.',
            ],
            commandsOrTools: [
                'moved { from / to }',
                'import { to / id }',
                'removed { from }',
                'check { assert }',
                'terraform plan -refresh-only -detailed-exitcode',
            ],
        },
        {
            id: 'iac-testing-policy-ci',
            title: 'Automated IaC Testing, Policy-as-Code & PR Plan Automation',
            level: 'advanced',
            estimatedHours: 9,
            summary:
                'Shift infrastructure correctness and security compliance left with native HCL test suites, static scanners, OPA Rego plan policies, and OIDC-backed PR workflows.',
            keyPoints: [
                'Write native *.tftest.hcl suites executed via terraform test / tofu test using mock_provider and command = plan for millisecond unit checks alongside ephemeral command = apply integration runs.',
                'Layer automated CI gates: fmt -check and validate for syntax, tflint for provider bugs, Trivy/Checkov for CIS misconfigurations, and OPA Conftest against terraform show -json tfplan for org-specific guardrails.',
                'Orchestrate plan-on-PR and apply-on-approval via Atlantis or GitHub Actions with short-lived OIDC federation (read-only role on PR plans, scoped apply role on protected branches).',
                'Enforce CODEOWNERS on production stacks, lock PRs during active applies to prevent concurrent race conditions, and archive plan JSON artifacts for auditability.',
            ],
            commandsOrTools: [
                'terraform test / tofu test',
                'tflint --recursive',
                'trivy config .',
                'checkov -d .',
                'conftest test tfplan.json',
                'atlantis plan / apply',
            ],
        },
        {
            id: 'iac-multiregion-controlplane',
            title: 'Multi-Region Composition, Cross-Stack Orchestration & Control-Plane IaC',
            level: 'advanced',
            estimatedHours: 9,
            summary:
                'Coordinate dependencies across regions and accounts cleanly, and evaluate when general-purpose IaC (Pulumi) or continuous Kubernetes control planes (Crossplane) outperform static HCL.',
            keyPoints: [
                'Compose multi-region deployments using aliased providers or region-isolated root stacks coordinated through dependency DAGs (Terragrunt dependencies or explicit SSM/remote output contracts) rather than fragile giant monoliths.',
                'Pass cross-stack outputs through dedicated read-only parameter stores (AWS SSM Parameter Store, remote state data sources with strict IAM scoping) to decouple stack lifecycles.',
                'Understand provider plugin internals (Terraform Plugin Framework over gRPC) and when writing a custom provider beats shelling out via local-exec.',
                'Compare static CLI IaC (Terraform/OpenTofu) against SDK-driven IaC (Pulumi/CDKTF) and continuous reconciliation control planes (Crossplane Compositions in Kubernetes) based on team language fluency, drift self-healing needs, and platform self-service goals.',
            ],
            commandsOrTools: [
                'provider aliases',
                'terragrunt dependency blocks',
                'Crossplane XRD / Composition',
                'Pulumi Automation API',
                'Terraform Plugin Framework',
            ],
        },
    ],
    examples: [
        {
            id: 'iac-ex-hcl-vpc-s3-validation',
            title: 'Clean HCL VPC & Encrypted S3 Configuration with Locals, Data Sources & Validation',
            level: 'beginner',
            language: 'hcl',
            filename: 'envs/dev/main.tf',
            description:
                'Demonstrates foundational HCL best practices: validated input variables, centralized locals for consistent naming and tags, dynamic Availability Zone lookup via a data source, map-keyed for_each subnets, and a private KMS-encrypted S3 bucket.',
            fileTree: {
                title: 'Starter Root Stack Layout',
                root: 'infra-dev/',
                nodes: [
                    { name: 'versions.tf', comment: 'Terraform & provider version pins' },
                    { name: 'variables.tf', comment: 'Typed inputs with validation rules' },
                    { name: 'main.tf', highlight: true, comment: 'Locals, data sources, VPC & S3 resources' },
                    { name: 'outputs.tf', comment: 'Exported VPC, subnet, and bucket IDs' },
                    { name: 'terraform.tfvars', comment: 'Non-secret dev parameter values' },
                    { name: '.terraform.lock.hcl', comment: 'Committed provider checksum lockfile' },
                ],
            },
            code: `variable "project" {
    type        = string
    description = "Short lowercase project identifier used in resource names."
    validation {
        condition     = can(regex("^[a-z0-9-]{3,24}$", var.project))
        error_message = "project must be 3-24 lowercase alphanumeric characters or hyphens."
    }
}

variable "vpc_cidr" {
    type        = string
    default     = "10.30.0.0/16"
    description = "IPv4 CIDR block for the development VPC."
    validation {
        condition     = can(cidrnetmask(var.vpc_cidr)) && tonumber(split("/", var.vpc_cidr)[1]) <= 20
        error_message = "vpc_cidr must be a valid IPv4 CIDR with prefix /20 or larger."
    }
}

data "aws_availability_zones" "available" {
    state = "available"
}

data "aws_caller_identity" "current" {}

locals {
    azs = slice(data.aws_availability_zones.available.names, 0, 2)
    private_subnets = {
        for idx, az in local.azs : az => {
            az   = az
            cidr = cidrsubnet(var.vpc_cidr, 8, idx + 10)
        }
    }
    common_tags = {
        Project     = var.project
        Environment = "dev"
        ManagedBy   = "opentofu"
    }
}

resource "aws_vpc" "this" {
    cidr_block           = var.vpc_cidr
    enable_dns_support   = true
    enable_dns_hostnames = true

    tags = merge(local.common_tags, {
        Name = "\${var.project}-dev-vpc"
    })
}

resource "aws_subnet" "private" {
    for_each = local.private_subnets

    vpc_id                  = aws_vpc.this.id
    availability_zone       = each.value.az
    cidr_block              = each.value.cidr
    map_public_ip_on_launch = false

    tags = merge(local.common_tags, {
        Name = "\${var.project}-private-\${each.key}"
        Tier = "private"
    })
}

resource "aws_s3_bucket" "artifacts" {
    bucket = "\${var.project}-artifacts-\${data.aws_caller_identity.current.account_id}"
    tags   = local.common_tags
}

resource "aws_s3_bucket_public_access_block" "artifacts" {
    bucket                  = aws_s3_bucket.artifacts.id
    block_public_acls       = true
    block_public_policy     = true
    ignore_public_acls      = true
    restrict_public_buckets = true
}

resource "aws_s3_bucket_server_side_encryption_configuration" "artifacts" {
    bucket = aws_s3_bucket.artifacts.id

    rule {
        apply_server_side_encryption_by_default {
            sse_algorithm = "AES256"
        }
    }
}

output "private_subnet_ids" {
    description = "Map of Availability Zone name to private subnet ID."
    value       = { for az, subnet in aws_subnet.private : az => subnet.id }
}`,
        },
        {
            id: 'iac-ex-ansible-hardening-playbook',
            title: 'Idempotent Ansible SSH Hardening & Validated Nginx Playbook with Handlers',
            level: 'beginner',
            language: 'yaml',
            filename: 'playbooks/web_hardening.yml',
            description:
                'Uses FQCN modules, atomic sshd/nginx configuration validation before overwriting files, Vault-encrypted TLS secrets masked with no_log: true, and deduplicated handlers so reruns converge with changed=0.',
            fileTree: {
                title: 'Ansible Playbook & Role Structure',
                root: 'ansible-fleet/',
                nodes: [
                    { name: 'ansible.cfg', comment: 'SSH pipelining, inventory & vault defaults' },
                    { name: 'requirements.yml', comment: 'Pinned Galaxy collection versions' },
                    {
                        name: 'inventories',
                        children: [
                            {
                                name: 'prod',
                                children: [
                                    { name: 'aws_ec2.yml', comment: 'Dynamic EC2 inventory plugin' },
                                    { name: 'group_vars/web.yml', comment: 'Encrypted Vault secrets & web defaults' },
                                ],
                            },
                        ],
                    },
                    {
                        name: 'playbooks',
                        children: [
                            { name: 'web_hardening.yml', highlight: true, comment: 'Idempotent SSH + Nginx convergence play' },
                        ],
                    },
                    {
                        name: 'templates',
                        children: [
                            { name: 'app-site.conf.j2', comment: 'Jinja2 Nginx reverse-proxy template' },
                        ],
                    },
                ],
            },
            code: `---
- name: Harden Linux web hosts and configure Nginx idempotently
  hosts: web_servers
  become: true
  gather_facts: true

  vars:
      nginx_worker_connections: 2048
      ssh_max_auth_tries: 3

  tasks:
      - name: Install Nginx and UFW packages
        ansible.builtin.apt:
            name:
                - nginx
                - ufw
            state: present
            update_cache: true
            cache_valid_time: 3600

      - name: Enforce hardened SSH daemon drop-in configuration
        ansible.builtin.copy:
            dest: /etc/ssh/sshd_config.d/99-hardening.conf
            owner: root
            group: root
            mode: "0600"
            content: |
                PermitRootLogin no
                PasswordAuthentication no
                KbdInteractiveAuthentication no
                MaxAuthTries {{ ssh_max_auth_tries }}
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

      - name: Render Nginx site configuration with syntax validation
        ansible.builtin.template:
            src: ../templates/app-site.conf.j2
            dest: /etc/nginx/sites-available/app.conf
            owner: root
            group: root
            mode: "0644"
            validate: "/usr/sbin/nginx -t -c /etc/nginx/nginx.conf"
        notify: Reload nginx

      - name: Ensure Nginx service is enabled and running
        ansible.builtin.systemd_service:
            name: nginx
            enabled: true
            state: started

  handlers:
      - name: Reload sshd
        ansible.builtin.systemd_service:
            name: ssh
            state: reloaded

      - name: Reload nginx
        ansible.builtin.systemd_service:
            name: nginx
            state: reloaded`,
        },
        {
            id: 'iac-ex-s3-backend-versioned-module',
            title: 'Native S3 Locking Backend, Versioned Module, Preconditions & Ephemeral Secrets',
            level: 'intermediate',
            language: 'hcl',
            filename: 'envs/prod/main.tf',
            description:
                'Combines Terraform 1.10+ native S3 state locking (use_lockfile = true, no DynamoDB table), an immutable Git-tagged module reference, an ephemeral password resource that never enters state, and a lifecycle precondition guard.',
            fileTree: {
                title: 'Multi-Environment Repository Layout',
                root: 'infra-live/',
                nodes: [
                    {
                        name: 'envs',
                        children: [
                            {
                                name: 'prod',
                                children: [
                                    { name: 'main.tf', highlight: true, comment: 'S3 native lockfile backend & pinned module call' },
                                    { name: 'variables.tf' },
                                    { name: 'terraform.tfvars' },
                                ],
                            },
                            {
                                name: 'staging',
                                defaultCollapsed: true,
                                children: [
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
                                name: 'rds-postgres',
                                children: [
                                    { name: 'main.tf', comment: 'Cohesive RDS module with preconditions' },
                                    { name: 'variables.tf' },
                                    { name: 'outputs.tf' },
                                ],
                            },
                        ],
                    },
                ],
            },
            code: `terraform {
    required_version = ">= 1.11.0, < 2.0.0"

    required_providers {
        aws = {
            source  = "hashicorp/aws"
            version = "~> 5.90"
        }
        random = {
            source  = "hashicorp/random"
            version = "~> 3.7"
        }
    }

    backend "s3" {
        bucket       = "acme-prod-tfstate-eu-central-1"
        key          = "platform/data/terraform.tfstate"
        region       = "eu-central-1"
        encrypt      = true
        use_lockfile = true # Native S3 conditional-write .tflock (Terraform 1.10+); no DynamoDB table
    }
}

provider "aws" {
    region = var.aws_region

    default_tags {
        tags = {
            Environment = "prod"
            ManagedBy   = "terraform"
            Repository  = "github.com/acme/infra-live"
            Owner       = "platform-team"
        }
    }
}

# Ephemeral resource exists only during plan/apply and is never persisted to terraform.tfstate
ephemeral "random_password" "db_master" {
    length           = 32
    special          = true
    override_special = "!#$%&*()-_=+[]"
}

resource "aws_secretsmanager_secret" "db_master" {
    name                    = "prod/orders-db/master-password"
    recovery_window_in_days = 30
}

resource "aws_secretsmanager_secret_version" "db_master" {
    secret_id                = aws_secretsmanager_secret.db_master.id
    secret_string_wo         = ephemeral.random_password.db_master.result
    secret_string_wo_version = 1

    lifecycle {
        precondition {
            condition     = var.environment == "prod" && var.kms_key_arn != ""
            error_message = "Production database secrets require an explicit customer-managed KMS key ARN."
        }
    }
}

module "orders_db" {
    source = "git::https://github.com/acme/terraform-modules.git//modules/rds-postgres?ref=v2.4.0"

    identifier          = "orders-prod"
    engine_version      = "16.6"
    instance_class      = "db.r7g.large"
    multi_az            = true
    deletion_protection = true
    kms_key_arn         = var.kms_key_arn
    subnet_ids          = var.private_data_subnet_ids
    master_secret_arn   = aws_secretsmanager_secret.db_master.arn
}`,
        },
        {
            id: 'iac-ex-packer-ansible-golden-image',
            title: 'Immutable Golden AMI Pipeline with Packer & Ansible Provisioner',
            level: 'intermediate',
            language: 'hcl',
            filename: 'packer/ubuntu-nginx.pkr.hcl',
            description:
                'Builds a pre-hardened, KMS-encrypted Ubuntu 24.04 AMI by running the exact same idempotent Ansible role at build time, eliminating slow cloud-init bootstrapping and runtime SSH drift on autoscaling instances.',
            fileTree: {
                title: 'Golden Image Pipeline Layout',
                root: 'golden-images/',
                nodes: [
                    {
                        name: 'packer',
                        children: [
                            { name: 'ubuntu-nginx.pkr.hcl', highlight: true, comment: 'Packer HCL2 source & Ansible build pipeline' },
                            { name: 'variables.pkrvars.hcl', comment: 'Region, subnet, and KMS key inputs' },
                        ],
                    },
                    {
                        name: 'ansible',
                        children: [
                            { name: 'bake-web.yml', comment: 'Entrypoint playbook for AMI baking' },
                            { name: 'roles/cis_hardening', comment: 'Shared CIS benchmark role' },
                            { name: 'roles/nginx_hardened', comment: 'Shared Nginx & OpenTelemetry agent role' },
                        ],
                    },
                ],
            },
            code: `packer {
    required_version = ">= 1.11.0"

    required_plugins {
        amazon = {
            version = "~> 1.3"
            source  = "github.com/hashicorp/amazon"
        }
        ansible = {
            version = "~> 1.1"
            source  = "github.com/hashicorp/ansible"
        }
    }
}

variable "aws_region" {
    type    = string
    default = "eu-central-1"
}

variable "git_sha" {
    type    = string
    default = "local"
}

locals {
    build_timestamp = formatdate("YYYYMMDD-hhmm", timestamp())
}

source "amazon-ebs" "ubuntu_web" {
    region        = var.aws_region
    instance_type = "t3.medium"
    ssh_username  = "ubuntu"
    ami_name      = "acme-ubuntu24-nginx-\${local.build_timestamp}-\${substr(var.git_sha, 0, 7)}"
    encrypt_boot  = true

    source_ami_filter {
        filters = {
            name                = "ubuntu/images/hvm-ssd-gp3/ubuntu-noble-24.04-amd64-server-*"
            root-device-type    = "ebs"
            virtualization-type = "hvm"
        }
        most_recent = true
        owners      = ["099720109477"]
    }

    tags = {
        Name      = "acme-ubuntu24-nginx"
        GitCommit = var.git_sha
        BuiltBy   = "packer"
    }
}

build {
    name    = "golden-web-ami"
    sources = ["source.amazon-ebs.ubuntu_web"]

    provisioner "ansible" {
        playbook_file = "../ansible/bake-web.yml"
        extra_arguments = [
            "--extra-vars", "image_build=true",
            "--scp-extra-args", "'-O'"
        ]
    }

    provisioner "shell" {
        inline = [
            "sudo nginx -t",
            "sudo cloud-init clean --logs",
            "sudo rm -f /home/ubuntu/.ssh/authorized_keys"
        ]
    }

    post-processor "manifest" {
        output     = "packer-manifest.json"
        strip_path = true
    }
}`,
        },
        {
            id: 'iac-ex-safe-refactor',
            title: 'Zero-Downtime State Refactoring with moved, import, removed & check Blocks',
            level: 'advanced',
            language: 'hcl',
            filename: 'envs/prod/refactoring.tf',
            description:
                'Executes auditable, Git-reviewed state transitions without manual CLI state surgery: migrates count-indexed subnets into a for_each module, adopts a legacy ClickOps S3 bucket, detaches a legacy IAM user safely, and validates live endpoint invariants.',
            code: `# 1. Migrate count[0] / count[1] resources into a for_each module with zero destroy/recreate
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

# 3. Stop managing a legacy resource without deleting it in the cloud account
removed {
    from = aws_iam_user.legacy_ci_bot

    lifecycle {
        destroy = false
    }
}

# 4. Continuous post-apply invariant check (emits warnings without blocking apply)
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
            id: 'iac-ex-testing-opa-gate',
            title: 'Native Module Unit Tests (.tftest.hcl) + OPA Conftest Plan Policy Gate',
            level: 'advanced',
            language: 'hcl',
            filename: 'tests/vpc_unit.tftest.hcl',
            description:
                'Pairs fast offline mock_provider unit tests (executed via terraform test or tofu test) with an OPA Rego policy evaluated against terraform show -json tfplan in CI to block unencrypted storage or open SSH security groups before merge.',
            fileTree: {
                title: 'IaC Testing & Policy Gate Layout',
                root: 'terraform-modules-vpc/',
                nodes: [
                    { name: 'main.tf', comment: 'VPC & subnet module implementation' },
                    { name: 'variables.tf', comment: 'Validated CIDR & naming inputs' },
                    {
                        name: 'tests',
                        children: [
                            { name: 'vpc_unit.tftest.hcl', highlight: true, comment: 'Offline mock_provider plan assertions' },
                        ],
                    },
                    {
                        name: 'policy',
                        children: [
                            { name: 'network_guardrails.rego', comment: 'OPA Conftest rules against tfplan.json' },
                        ],
                    },
                    {
                        name: '.github/workflows',
                        children: [
                            { name: 'iac-pr-gate.yml', comment: 'Runs fmt, validate, test, trivy, conftest & plan' },
                        ],
                    },
                ],
            },
            code: `# tests/vpc_unit.tftest.hcl — executed with: terraform test -verbose (or tofu test)
mock_provider "aws" {}

variables {
    name     = "payments-prod"
    vpc_cidr = "10.40.0.0/16"
    private_subnets = {
        "eu-central-1a" = { az = "eu-central-1a", newbits = 8, netnum = 10 }
        "eu-central-1b" = { az = "eu-central-1b", newbits = 8, netnum = 11 }
    }
}

run "creates_private_subnets_without_public_ips" {
    command = plan

    assert {
        condition     = aws_vpc.this.cidr_block == "10.40.0.0/16"
        error_message = "VPC CIDR block did not match requested 10.40.0.0/16."
    }

    assert {
        condition     = aws_subnet.private["eu-central-1a"].map_public_ip_on_launch == false
        error_message = "Private subnets must never auto-assign public IPv4 addresses."
    }

    assert {
        condition     = aws_subnet.private["eu-central-1b"].cidr_block == "10.40.11.0/24"
        error_message = "Expected deterministic cidrsubnet calculation 10.40.11.0/24."
    }
}

run "rejects_undersized_vpc_cidr" {
    command = plan

    variables {
        vpc_cidr = "10.40.0.0/26"
    }

    expect_failures = [
        var.vpc_cidr,
    ]
}

# Companion OPA Rego policy (policy/network_guardrails.rego) checked via:
# terraform show -json tfplan > tfplan.json && conftest test tfplan.json -p policy/
#
# package main
#
# deny[msg] {
#     rc := input.resource_changes[_]
#     rc.type == "aws_security_group_rule"
#     rc.change.after.type == "ingress"
#     rc.change.after.from_port <= 22
#     rc.change.after.to_port >= 22
#     rc.change.after.cidr_blocks[_] == "0.0.0.0/0"
#     msg := sprintf("Disallowed public SSH ingress on %s", [rc.address])
# }`,
        },
    ],
    labs: [
        {
            title: 'Declarative Cloud Provisioning & Idempotent Ansible Host Configuration',
            level: 'beginner',
            duration: '90 min',
            objective:
                'Provision a VPC, private/public subnets using for_each, and an Ubuntu compute instance with pinned HCL, then harden SSH and deploy Nginx idempotently with Ansible.',
            fileTree: {
                title: 'Lab Workspace',
                root: 'lab-iac-basics/',
                nodes: [
                    {
                        name: 'terraform',
                        children: [
                            { name: 'versions.tf' },
                            { name: 'main.tf' },
                            { name: 'variables.tf' },
                            { name: 'outputs.tf' },
                        ],
                    },
                    {
                        name: 'ansible',
                        children: [
                            { name: 'inventory.yml' },
                            { name: 'site.yml' },
                            { name: 'templates/nginx-site.conf.j2' },
                        ],
                    },
                ],
            },
            steps: [
                'Initialize a Terraform or OpenTofu working directory with pinned required_version (>= 1.10.0) and aws ~> 5.82, then verify .terraform.lock.hcl is created.',
                'Define a VPC, two subnets keyed via for_each by Availability Zone, a security group restricting SSH to your workstation IP, and an Ubuntu VM discovered via data "aws_ami".',
                'Run terraform fmt -check, terraform validate, and terraform plan -out=tfplan; inspect every + action before executing terraform apply tfplan.',
                'Write an Ansible playbook using FQCN modules (apt, copy, template, systemd_service), config validation (sshd -t and nginx -t), and Reload handlers.',
                'Execute ansible-playbook -i inventory.yml site.yml --check --diff first, inspect the diff, then run the playbook twice without --check.',
            ],
            verification:
                'The second Ansible run prints changed=0 failed=0, curl -I http://<public-ip> returns HTTP 200 with server_tokens off, and terraform plan reports "No changes. Your infrastructure matches the configuration."',
        },
        {
            title: 'Remote S3 Native State Locking, Versioned Modules & Environment Isolation',
            level: 'intermediate',
            duration: '2 hours',
            objective:
                'Bootstrap an encrypted, versioned remote state bucket using native S3 lockfiles (use_lockfile = true), publish a validated VPC module, and isolate dev and staging stacks with independent state files.',
            fileTree: {
                title: 'Isolated Multi-Env Layout',
                root: 'lab-remote-modules/',
                nodes: [
                    { name: 'bootstrap/main.tf', comment: 'Versioned KMS S3 state bucket with prevent_destroy' },
                    {
                        name: 'modules/vpc',
                        children: [
                            { name: 'main.tf' },
                            { name: 'variables.tf' },
                            { name: 'outputs.tf' },
                        ],
                    },
                    { name: 'envs/dev/main.tf', comment: 'Independent dev state key' },
                    { name: 'envs/staging/main.tf', comment: 'Independent staging state key' },
                ],
            },
            steps: [
                'Create bootstrap/ to provision an S3 state bucket with KMS encryption, versioning enabled, public access blocked, and lifecycle { prevent_destroy = true }.',
                'Build modules/vpc with variable validation blocks for CIDR size and naming patterns plus a precondition guaranteeing at least 2 Availability Zones in non-dev environments.',
                'Configure envs/dev/ and envs/staging/ with distinct S3 backend keys and use_lockfile = true, referencing the module cleanly.',
                'Start a long-running apply or hold a test lock in one terminal while running terraform plan in a second terminal to observe native S3 .tflock contention firsthand.',
                'Upgrade a module tag or output in envs/dev/ first, verify envs/staging/ remains untouched, then promote the change cleanly to staging.',
            ],
            verification:
                'Both state objects exist under separate S3 keys with versioning enabled, concurrent plan fails cleanly with a Lock Info error citing the .tflock holder, and invalid CIDR inputs fail immediately during plan.',
        },
        {
            title: 'Golden Machine Images with Packer, Ansible Roles & Vault Secrets',
            level: 'intermediate',
            duration: '90 min',
            objective:
                'Refactor flat Ansible tasks into a reusable role with Vault-encrypted variables, bake an immutable golden AMI with Packer, and deploy it via Terraform without post-boot SSH configuration.',
            steps: [
                'Convert your hardening and Nginx tasks into roles/web_baseline with defaults/main.yml, tasks/main.yml, templates/, and handlers/main.yml.',
                'Encrypt a TLS private key or monitoring API token using ansible-vault encrypt_string and reference it inside a task protected with no_log: true.',
                'Author ubuntu-nginx.pkr.hcl using the amazon-ebs source (with encrypt_boot = true) and the ansible provisioner targeting your role, followed by a shell cleanup step removing temporary SSH keys and cloud-init logs.',
                'Run packer init ., packer validate ., and packer build . to produce a versioned AMI and packer-manifest.json.',
                'Update your Terraform compute stack to query the newly baked AMI via data "aws_ami" filtered by tags and confirm the instance serves HTTP 200 within seconds of boot with zero runtime Ansible execution.',
            ],
            verification:
                'packer build exits 0 and emits packer-manifest.json, ansible-lint passes with zero errors, no secret strings appear in Packer or Ansible stdout logs, and the newly launched EC2 instance passes health checks immediately after boot.',
        },
        {
            title: 'Zero-Downtime State Refactoring, Automated Testing, OPA Policy Gates & Drift Detection',
            level: 'advanced',
            duration: '2.5 hours',
            objective:
                'Migrate live count-indexed resources into a for_each module with zero recreation, adopt a ClickOps bucket via import blocks, enforce terraform test + Trivy + OPA Conftest gates in CI, and wire scheduled drift detection.',
            steps: [
                'Provision a baseline stack containing 2 subnets created with count = 2 alongside an out-of-band S3 bucket created via AWS CLI (simulating ClickOps).',
                'Refactor the subnets into modules/vpc using map-keyed for_each, adding moved blocks from old numeric indices to keyed module addresses and an import block for the legacy S3 bucket.',
                'Run terraform plan and confirm 0 to destroy before applying the refactor cleanly.',
                'Write tests/vpc_unit.tftest.hcl using mock_provider "aws" (covering both happy-path assertions and expect_failures) and run terraform test -verbose.',
                'Write an OPA Rego policy in policy/ denying 0.0.0.0/0 SSH ingress and unencrypted S3 buckets; export terraform show -json tfplan > tfplan.json and verify conftest test tfplan.json -p policy/ plus trivy config . catch intentional violations.',
                'Add a GitHub Actions workflow using OIDC credentials that runs PR validation/policy/plan and a scheduled cron job executing terraform plan -refresh-only -detailed-exitcode that raises an alert when exit code 2 occurs.',
            ],
            verification:
                'Refactor plan reports 0 to destroy, terraform test passes 100%, introducing a 0.0.0.0/0 port 22 rule fails both conftest and trivy config in CI, and adding a manual tag in the console triggers exit code 2 in the drift-detection job.',
        },
    ],
    troubleshooting: [
        {
            id: 'iac-ts-stuck-lock',
            title: 'Stuck Remote State Lock After Crashed CI Runner',
            level: 'beginner',
            symptom:
                'Every terraform plan or apply fails immediately with "Error acquiring the state lock: ConditionalCheckFailedException / Lock Info: ID: 9c4e1a2b-... Operation: OperationTypeApply Who: runner@ci-worker-14", halting all infrastructure updates.',
            rootCause:
                'A previous CI runner was terminated mid-apply (OOM kill, spot preemption, or SIGKILL cancellation) before Terraform could delete the S3 .tflock lockfile.',
            diagnosticSteps: [
                'Read the Lock Info fields (ID, Who, Created timestamp, Operation) to identify which pipeline job or engineer created the lock.',
                'Check the CI/CD orchestrator (GitHub Actions, GitLab CI, Atlantis) and AWS CloudTrail recent mutating events to confirm with 100% certainty that no apply process is still running.',
                'Inspect the S3 state bucket for the .tflock object timestamp and recent version history of the .tfstate object.',
            ],
            resolution:
                'After confirming zero active apply processes exist, clear the stale lock with terraform force-unlock <LOCK_ID>. Immediately execute terraform plan (never blindly apply) to detect any partially provisioned resources left behind by the crashed run, reconcile them cleanly, and configure CI cancellation grace periods so Terraform receives SIGINT rather than SIGKILL.',
        },
        {
            id: 'iac-ts-count-index-shift',
            title: 'count Index Shift Planning Mass Destruction After Removing a Non-Final List Item',
            level: 'intermediate',
            symptom:
                'Deleting a single departed engineer or retired subnet from an input list causes terraform plan to propose destroying and recreating every subsequent resource in the list (e.g., 4 destroys, 3 creates instead of 1 destroy).',
            rootCause:
                'The resource uses count = length(var.items), indexing state addresses by integer position ([0], [1], [2]). Removing item [1] shifts [2] -> [1] and [3] -> [2], causing Terraform to interpret every shifted index as a replacement or mutation of the wrong cloud resource.',
            diagnosticSteps: [
                'Inspect terraform plan output and confirm that unchanged entries after the deleted element show attribute swaps or "# forces replacement" diffs.',
                'Run terraform state list to inspect the current numeric indices ([0], [1], [2], [3]) mapped to real cloud resource IDs.',
                'Check downstream outputs or modules referencing numeric index positions before altering resource addressing.',
            ],
            resolution:
                'Abort the apply immediately. Convert the resource from count to for_each keyed by a stable semantic identifier (such as username or Availability Zone), add explicit moved blocks mapping every surviving numeric index (resource.item[2]) to its new stable string key (resource.item["charlie"]), and verify terraform plan reports only 1 destroy (the intended entry) and 0 unintended replacements.',
        },
        {
            id: 'iac-ts-provider-constraint-conflict',
            title: 'Provider & Module Version Constraint Conflict Breaking CI Initialization',
            level: 'intermediate',
            symptom:
                'terraform init fails in CI with "Failed to query available provider packages: no available releases match the given constraints >= 5.80.0, < 5.75.0" or "Inconsistent dependency lock file" right after a module upgrade.',
            rootCause:
                'A child module pinned a tight upper bound on a provider version that conflicts with the root stack constraint, or an engineer upgraded a provider locally on macOS (darwin_arm64) without recording linux_amd64 hashes in .terraform.lock.hcl.',
            diagnosticSteps: [
                'Run terraform providers to inspect the exact version constraint tree demanded by the root module and every child module.',
                'Inspect .terraform.lock.hcl to verify whether h1 and zh hashes exist for the CI runner platform (linux_amd64 / linux_arm64).',
                'Check whether a child module accidentally declared a provider configuration block instead of inheriting required_providers from the caller.',
            ],
            resolution:
                'Align required_providers constraints across root and child modules (using >= minimum bounds inside reusable modules and pessimistic ~> pins only in root stacks). Regenerate cross-platform hashes with terraform providers lock -platform=linux_amd64 -platform=darwin_arm64 and commit the updated .terraform.lock.hcl.',
        },
        {
            id: 'iac-ts-clickops-drift',
            title: 'Silent Out-of-Band ClickOps Drift Threatening to Revert an Incident Hotfix',
            level: 'advanced',
            symptom:
                'During an incident, an on-call responder added a security group rule or widened an IAM policy in the cloud console. Days later, an unrelated IaC pull request displays unexpected removals of those exact production rules.',
            rootCause:
                'Manual console edits diverged live infrastructure from Git and remote state; without continuous drift visibility, the next standard plan attempts to reconcile live cloud settings back to stale HCL.',
            diagnosticSteps: [
                'Run terraform plan -refresh-only to isolate pure external cloud drift from the intended changes in the current pull request.',
                'Query CloudTrail or GCP Audit Logs for the drifted resource ARN to identify who made the out-of-band edit and which incident ticket justified it.',
                'Confirm with the service owner whether the hotfix must become permanent IaC or was a temporary mitigation ready for controlled rollback.',
            ],
            resolution:
                'Hold the unrelated PR immediately. If the emergency fix is permanent, codify it in a dedicated PR (using import blocks for newly clicked resources) and apply cleanly; if temporary, schedule rollback with service monitoring. Prevent recurrence by restricting human console roles in production to read-only (with logged break-glass elevation) and running nightly terraform plan -refresh-only -detailed-exitcode drift alerts.',
        },
        {
            id: 'iac-ts-circular-dep-and-replace',
            title: 'Circular Dependency Error & Broken Resource Recovery (-replace vs Deprecated taint)',
            level: 'advanced',
            symptom:
                'Adding mutual security group references triggers "Error: Cycle: aws_security_group.app, aws_security_group.db", or a VM enters a corrupted boot state requiring targeted recreation without tearing down the entire stack.',
            rootCause:
                'Inline ingress/egress blocks inside both aws_security_group resources reference each other’s IDs simultaneously, forming a cycle in the DAG. Separately, teams attempting targeted recovery sometimes rely on the deprecated terraform taint command, which mutates remote state immediately before review.',
            diagnosticSteps: [
                'Run terraform graph | dot -Tsvg (or inspect the Cycle error list) to pinpoint the exact pair of resource blocks referencing each other.',
                'Verify whether the resource is using inline rule attributes (which tie rule lifecycle to the parent security group) instead of standalone rule resources.',
                'For a corrupted single instance, inspect its exact address via terraform state list and check downstream dependencies before scheduling replacement.',
            ],
            resolution:
                'Break security group cycles by extracting inline rules into standalone aws_vpc_security_group_ingress_rule and aws_vpc_security_group_egress_rule resources referencing both group IDs after both groups exist. For targeted replacement of a broken instance, avoid deprecated terraform taint; instead run terraform plan -replace="aws_instance.worker[\"b\"]" -out=tfplan so reviewers see the exact replacement impact before applying.',
        },
    ],
    interviewQuestions: [
        {
            id: 'iac-iq-terraform-vs-ansible',
            level: 'beginner',
            question:
                'How do Terraform/OpenTofu and Ansible divide responsibilities in a modern stack, and what does idempotency mean in practice for Ansible?',
            answer:
                'Terraform and OpenTofu handle declarative infrastructure provisioning and full resource lifecycle—creating, updating, and destroying cloud networks, compute, IAM, and managed databases via a dependency DAG and state graph. Ansible handles agentless SSH configuration management inside hosts—installing OS packages, templating configs, hardening sshd, and managing systemd daemons—without tracking a state file. Idempotency in Ansible means executing a playbook repeatedly yields the exact same desired host state: run 1 converges changes, and an immediate run 2 produces changed=0 without unnecessary service restarts.',
            followUp:
                'Why do ansible.builtin.shell and command tasks frequently break idempotency, and how do you guard them when no native module exists?',
        },
        {
            id: 'iac-iq-remote-state-locking',
            level: 'beginner',
            question:
                'Why is remote state with locking essential for team IaC workflows, and how does Terraform 1.10+ simplify AWS S3 state locking?',
            answer:
                'Local terraform.tfstate files cause race conditions when multiple engineers or CI runners apply concurrently, risk exposing plaintext secrets if pushed to Git, and quickly go out of sync across machines. Remote backends (S3, GCS, Azure Blob) centralize versioned, KMS-encrypted state and acquire an exclusive lock during state-mutating operations. Since Terraform 1.10, AWS S3 supports native conditional-write locking via use_lockfile = true (writing a transient .tflock object directly into the S3 bucket), eliminating the legacy DynamoDB lock table that Terraform 1.11 deprecated.',
            followUp:
                'What steps must you verify before running terraform force-unlock on a stuck lock?',
        },
        {
            id: 'iac-iq-foreach-vs-count',
            level: 'intermediate',
            question:
                'Why do production modules prefer for_each over count for multi-instance resources, and how do you migrate a live count resource to for_each without downtime?',
            answer:
                'count keys state instances by integer position ([0], [1], [2]). Deleting a non-final item from the input list shifts every subsequent index left, causing Terraform to destroy and recreate healthy subnets, volumes, or IAM principals. for_each keys each instance by a stable string identifier (e.g., ["eu-central-1a"]), so deleting one entry affects only that single resource. To migrate live infrastructure with zero downtime, switch the resource to for_each, add declarative moved blocks mapping each old numeric index (aws_subnet.private[0]) to its new keyed address (aws_subnet.private["eu-central-1a"]), and verify terraform plan reports zero destroys before applying.',
            followUp:
                'Why does for_each fail when keys depend on values only known after apply, and how do you design inputs to avoid that error?',
        },
        {
            id: 'iac-iq-env-isolation',
            level: 'intermediate',
            question:
                'When separating dev, staging, and production infrastructure, why do many platform teams choose separate directories or Terragrunt stacks instead of Terraform CLI workspaces?',
            answer:
                'Terraform CLI workspaces share one codebase, one backend configuration, and typically one set of provider credentials, making it dangerously easy to apply a dev-oriented module upgrade straight to production or run against the wrong workspace by accident. Directory-per-environment layouts (or Terragrunt stacks) isolate each environment with its own backend key, separate cloud account IAM role, independent module version pins (?ref=v2.4.0 vs v2.5.0), and tailored variable sets—allowing controlled promotion from dev to staging to prod while keeping blast radius small.',
            followUp:
                'Where are Terraform CLI workspaces still a clean fit in production workflows?',
        },
        {
            id: 'iac-iq-secret-hygiene-state',
            level: 'advanced',
            question:
                'Marking a variable as sensitive = true hides it from CLI output, yet secrets can still leak into terraform.tfstate. How do modern Terraform and OpenTofu solve state secret exposure?',
            answer:
                'sensitive = true only redacts console logs and plan output; standard resource attributes are still serialized in plaintext inside terraform.tfstate. Modern stacks mitigate this in three layers: first, Terraform 1.10/1.11+ introduces ephemeral resources (like ephemeral "random_password") paired with write-only resource arguments (e.g., secret_string_wo) that send secrets to cloud APIs during apply without ever persisting them to state or plan files; second, OpenTofu supports native client-side state encryption using KMS/PBKDF2 keys before state reaches storage; third, teams restrict S3 bucket IAM policies strictly to CI OIDC roles and avoid passing application runtime secrets through IaC altogether when external secret managers can generate them out of band.',
            followUp:
                'How does secret_string_wo_version trigger secret rotation when the secret value itself is not stored in state?',
        },
        {
            id: 'iac-iq-scale-iac-controlplane',
            level: 'advanced',
            question:
                'How do you architect IaC delivery, policy enforcement, and drift handling across dozens of teams, and when would you evaluate Crossplane or Pulumi instead of Terraform/OpenTofu?',
            answer:
                'At multi-team scale, split infrastructure into layered, domain-owned root stacks backed by versioned internal modules and executed exclusively via CI/CD (Atlantis or GitHub Actions with short-lived OIDC roles). Every pull request runs fmt, validate, tflint, native terraform/tofu test suites, Trivy/Checkov scans, and OPA Conftest policies against tfplan.json before saving the reviewed plan artifact; nightly plan -refresh-only -detailed-exitcode jobs catch out-of-band drift. Evaluate Pulumi when application-heavy teams genuinely need general-purpose language abstractions, loops, and unit test frameworks in TypeScript/Go/Python; evaluate Crossplane when you already operate Kubernetes and want continuous control-plane reconciliation (auto-healing drift every few minutes) plus self-service developer APIs exposed as Kubernetes Custom Resources.',
            followUp:
                'What operational trade-offs does continuous reconciliation in Crossplane introduce compared to human-reviewed PR plans in Terraform?',
        },
    ],
    resources: [
        {
            title: 'Terraform Official Documentation',
            url: 'https://developer.hashicorp.com/terraform/docs',
            type: 'docs',
            description:
                'Authoritative reference for HCL language design, S3 native state locking (use_lockfile), moved/import/removed/check blocks, ephemeral values, and terraform test.',
        },
        {
            title: 'OpenTofu Documentation',
            url: 'https://opentofu.org/docs/',
            type: 'docs',
            description:
                'Linux Foundation open-source IaC engine documentation covering native client-side state encryption, provider-defined functions, tofu test, and migration guides.',
        },
        {
            title: 'Ansible Official Documentation',
            url: 'https://docs.ansible.com/ansible/latest/index.html',
            type: 'docs',
            description:
                'Comprehensive reference for playbooks, roles, FQCN collections, dynamic cloud inventory plugins, Ansible Vault, and idempotent host automation.',
        },
        {
            title: 'HashiCorp Packer Documentation',
            url: 'https://developer.hashicorp.com/packer/docs',
            type: 'docs',
            description:
                'Official guide to HCL2 machine image templates, cloud builders, Ansible provisioners, and immutable golden image pipelines.',
        },
        {
            title: 'Terraform: Up & Running (3rd Edition)',
            url: 'https://www.terraformupandrunning.com/',
            type: 'book',
            description:
                'Yevgeniy Brikman’s practical engineering book covering state management, reusable module architecture, zero-downtime deployments, and automated IaC testing.',
        },
        {
            title: 'Terragrunt Documentation (Gruntwork)',
            url: 'https://terragrunt.gruntwork.io/docs/',
            type: 'docs',
            description:
                'Reference for keeping multi-account, multi-region Terraform/OpenTofu backends and cross-stack dependencies DRY with run-all DAG orchestration.',
        },
        {
            title: 'Trivy & Checkov IaC Security Documentation',
            url: 'https://trivy.dev/latest/docs/target/misconfiguration/',
            type: 'docs',
            description:
                'Guides for scanning Terraform, OpenTofu, Packer, and cloud templates for CIS benchmarks and security misconfigurations inside CI pipelines.',
        },
        {
            title: 'Crossplane Documentation',
            url: 'https://docs.crossplane.io/',
            type: 'docs',
            description:
                'Kubernetes-native control-plane IaC documentation covering Providers, Composite Resource Definitions (XRDs), Compositions, and continuous reconciliation.',
        },
        {
            title: 'OPA Conftest Documentation',
            url: 'https://www.conftest.dev/',
            type: 'docs',
            description:
                'Official guide to writing Open Policy Agent Rego rules and validating structured Terraform JSON execution plans and configuration files in CI.',
        },
    ],
};
