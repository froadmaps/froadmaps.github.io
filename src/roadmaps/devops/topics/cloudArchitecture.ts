import type { RoadmapTopic } from '../../../types/roadmap';

export const cloudArchitectureTopic: RoadmapTopic = {
    id: 'cloud-architecture',
    order: 8,
    phase: 'Phase 3 · Infrastructure, Orchestration & Security',
    title: 'Cloud Architecture & FinOps',
    shortTitle: 'Cloud & FinOps',
    tagline:
        'Design resilient, least-privilege multi-AZ and multi-account cloud platforms while engineering predictable unit economics across compute, storage, and data transfer.',
    estimatedWeeks: '3–4 weeks',
    overview:
        'Cloud architecture combines network isolation, identity governance, fault-tolerant infrastructure design, and disciplined cost engineering (FinOps). Grounded in cloud-agnostic principles with concrete AWS and GCP mappings, this chapter progresses from foundational cloud primitives, VPC subnetting, and keyless IAM roles to multi-AZ high availability, zero-egress private connectivity, and right-sized resource hygiene, and culminates in multi-account landing zones, cross-region disaster recovery topologies, and automated FinOps unit-economics engineering.',
    foundationalOutcome:
        'Explain regions, availability zones, and the shared responsibility model; design a segmented multi-AZ VPC with non-overlapping CIDRs, public/private subnets, route tables, and chained Security Groups; eliminate static credentials using least-privilege IAM roles, STS, and OIDC federation; and deploy stateless workloads behind a managed load balancer with hardened, lifecycle-managed object storage.',
    intermediateOutcome:
        'Engineer fault-tolerant multi-AZ compute and managed database tiers (RDS Multi-AZ / Cloud SQL HA) with graceful failover and connection pooling; eliminate public-internet exposure and NAT Gateway egress waste using VPC Gateway/Interface Endpoints, PrivateLink, Private Google Access, and SSM/IAP; and implement cost allocation tagging, storage lifecycle automation, and telemetry-driven compute right-sizing.',
    advancedOutcome:
        'Architect multi-account and multi-project landing zones using AWS Organizations, SCPs, GCP Folders, Organization Policies, and hub-and-spoke Transit Gateway or Shared VPC networking; design active-passive and active-active cross-region resilience topologies respecting RTO, RPO, and data residency mandates; and operationalize FinOps engineering with layered Savings Plans/CUDs, diversified Spot/Preemptible capacity, unit-cost metrics, and automated anomaly response.',
    prerequisites: [
        'TCP/IP networking, CIDR subnetting, DNS, and TLS fundamentals',
        'Linux system administration and shell scripting',
        'Containers, CI/CD pipelines, and Infrastructure as Code fundamentals',
    ],
    coreTools: [
        'AWS IAM, STS, OIDC & GCP Cloud IAM / Workload Identity Federation',
        'Amazon VPC, PrivateLink, Transit Gateway & GCP VPC / Shared VPC',
        'EC2, ALB, Auto Scaling Groups & GCP Compute Engine / MIGs',
        'Amazon S3, CloudFront & GCP Cloud Storage / Cloud CDN',
        'Amazon RDS Multi-AZ, RDS Proxy & GCP Cloud SQL HA',
        'AWS Organizations, SCPs & GCP Folders / Organization Policies',
        'AWS Cost Explorer, Budgets, Anomaly Detection & GCP Cloud Billing',
        'Karpenter, Compute Optimizer & Infracost',
    ],
    skills: [
        {
            id: 'cloud-foundations-primitives',
            title: 'Regions, Availability Zones, Shared Responsibility & Core Compute/Storage Primitives',
            level: 'beginner',
            estimatedHours: 8,
            summary:
                'Establish the physical and operational mental model of public cloud infrastructure, security ownership boundaries, and core compute and storage building blocks across AWS and GCP.',
            keyPoints: [
                'Distinguish Regions (independent geographic clusters for latency and data residency), Availability Zones (physically isolated fault domains linked by < 2 ms fiber), and Edge Locations (CDN/DNS PoPs).',
                'Apply the Shared Responsibility Model: the cloud provider secures physical facilities, hypervisors, and managed control planes, while you secure IAM, network boundaries, OS patching, encryption configuration, and application data.',
                'Select appropriate compute abstractions: virtual machines (AWS EC2 / GCP Compute Engine), managed containers (ECS, EKS / Cloud Run, GKE), and event-driven serverless functions (Lambda / Cloud Functions).',
                'Match storage semantics to workload access patterns: durable object storage (S3 / Cloud Storage), low-latency block volumes (EBS gp3 / Persistent Disk Hyperdisk), and shared POSIX filesystems (EFS / Filestore).',
                'Enforce baseline object storage security from day one: Block Public Access, default encryption at rest (SSE-KMS / CMEK), TLS-only transport policies, and object versioning.',
            ],
            commandsOrTools: [
                'aws ec2 describe-availability-zones',
                'gcloud compute zones list',
                'aws s3api get-public-access-block',
                'AWS Well-Architected Framework',
                'Google Cloud Architecture Framework',
            ],
        },
        {
            id: 'cloud-vpc-networking-fundamentals',
            title: 'Cloud Networking Fundamentals (VPC, CIDR Planning, Subnets, Route Tables & Security Groups)',
            level: 'beginner',
            estimatedHours: 12,
            summary:
                'Design multi-tier, multi-AZ virtual private networks that keep workloads off the public internet while controlling ingress, egress, and east-west traffic.',
            keyPoints: [
                'Plan non-overlapping RFC 1918 CIDR blocks across environments and regions (for example, 10.10.0.0/16 for dev, 10.20.0.0/16 for prod) so future VPC Peering, Transit Gateway, or VPN links never collide.',
                'Understand what makes a subnet public versus private: a public subnet routes 0.0.0.0/0 to an Internet Gateway (IGW), whereas a private subnet routes 0.0.0.0/0 to a NAT Gateway or has no internet route at all for isolated data tiers.',
                'Compare AWS regional VPCs (AZ-scoped subnets) against GCP global VPCs (regional subnets spanning all zones in a region) and map Security Groups to GCP VPC Firewall rules using service account or network tags.',
                'Chain stateful Security Groups by referencing source Security Group IDs (ALB SG -> App SG -> DB SG) instead of static IP CIDRs so firewall rules survive autoscaling.',
                'Recognize stateless Network ACLs (NACLs) at the subnet boundary, why rule order matters, and why return traffic requires allowing ephemeral ports (1024–65535).',
            ],
            commandsOrTools: [
                'aws ec2 describe-vpcs',
                'aws ec2 describe-route-tables',
                'aws ec2 describe-security-groups',
                'gcloud compute networks subnets list',
                'VPC Flow Logs / Reachability Analyzer',
            ],
        },
        {
            id: 'cloud-iam-fundamentals',
            title: 'IAM Fundamentals (Users vs Roles, Least-Privilege Policies & Temporary Credentials)',
            level: 'beginner',
            estimatedHours: 10,
            summary:
                'Replace static keys with short-lived temporary credentials and author scoped least-privilege policies that survive security audits.',
            keyPoints: [
                'Master IAM policy evaluation: default is Implicit Deny, an Explicit Allow is required across applicable layers, and any Explicit Deny overrides every Allow.',
                'Differentiate long-lived IAM Users (and GCP static service account JSON keys) from IAM Roles / GCP Service Account Impersonation that mint short-lived tokens automatically.',
                'Separate Identity-Based Policies (attached to roles/groups), Resource-Based Policies (S3 buckets, KMS keys, SQS queues), and Role Trust Policies.',
                'Eliminate CI/CD secrets sprawl by federating GitHub Actions or GitLab CI via OpenID Connect (AWS STS AssumeRoleWithWebIdentity / GCP Workload Identity Federation) locked to exact repo and branch claims.',
                'Enforce EC2 IMDSv2 (HttpTokens=required) and use workload identities (ECS Task Roles, EKS Pod Identity / IRSA, GKE Workload Identity) so applications never embed credentials.',
            ],
            commandsOrTools: [
                'aws sts get-caller-identity',
                'aws iam simulate-principal-policy',
                'aws accessanalyzer list-findings',
                'gcloud auth list',
                'GCP Workload Identity Federation',
            ],
        },
        {
            id: 'cloud-multiaz-ha-data-tiers',
            title: 'Multi-AZ High Availability, Load Balancing, Auto Scaling & Managed Data Tiers',
            level: 'intermediate',
            estimatedHours: 12,
            summary:
                'Build stateless compute fleets and synchronous relational database tiers that withstand instance crashes and entire Availability Zone outages without data loss.',
            keyPoints: [
                'Deploy L7 Application Load Balancers (AWS ALB / GCP External Application Load Balancer) across multiple AZs with ACM/managed TLS, deep readiness checks, and tuned deregistration delays for zero-downtime deploys.',
                'Configure Auto Scaling Groups (or GCP Managed Instance Groups) with target tracking on latency, request count, or queue depth, maintaining N+1 AZ headroom so surviving zones absorb failover load immediately.',
                'Distinguish RDS Multi-AZ / Cloud SQL HA (synchronous standby replication for automatic 30–120s failover with near-zero RPO) from Read Replicas (asynchronous replication for read scaling and cross-region DR).',
                'Prevent thundering-herd connection exhaustion during failovers and serverless spikes using connection pool retries, low DNS TTLs, and managed pooling proxies (Amazon RDS Proxy / PgBouncer / Cloud SQL Auth Proxy).',
                'Validate resilience continuously via scheduled backup restore drills, PITR verification, and controlled failover tests (`reboot-db-instance --force-failover`).',
            ],
            commandsOrTools: [
                'aws elbv2 describe-target-health',
                'aws autoscaling describe-auto-scaling-groups',
                'aws rds describe-db-instances',
                'gcloud sql instances list',
                'Amazon RDS Proxy',
            ],
        },
        {
            id: 'cloud-private-connectivity-zero-egress',
            title: 'Private Connectivity & Zero-Egress Patterns (NAT Gateways, VPC Endpoints/PrivateLink, Private Google Access, SSM/IAP)',
            level: 'intermediate',
            estimatedHours: 12,
            summary:
                'Keep cloud API traffic, operator access, and service-to-service communication strictly on the private cloud backbone while cutting NAT Gateway data processing spend.',
            keyPoints: [
                'Deploy one NAT Gateway per Availability Zone in production so private workloads route locally without cross-AZ transfer fees or single-AZ blast radius (or Cloud NAT in GCP).',
                'Attach free AWS Gateway VPC Endpoints for S3 and DynamoDB to every private route table to eliminate $0.045/GB NAT processing charges on object storage and ECR layer traffic.',
                'Use Interface VPC Endpoints (AWS PrivateLink) and GCP Private Service Connect / Private Google Access to consume cloud APIs (ECR, KMS, Secrets Manager, CloudWatch, Artifact Registry) over private IPs.',
                'Calculate the break-even volume between Interface Endpoints (~$7.20/AZ/month + $0.01/GB) and NAT Gateways ($0.045/GB) so security hardening does not accidentally inflate small-account bills.',
                'Retire public SSH bastions and open port 22 completely by routing operator sessions through AWS Systems Manager Session Manager (SSM) or GCP Identity-Aware Proxy (IAP) TCP forwarding.',
            ],
            commandsOrTools: [
                'aws ec2 create-vpc-endpoint',
                'aws ssm start-session',
                'gcloud compute ssh --tunnel-through-iap',
                'AWS PrivateLink',
                'GCP Private Google Access / Private Service Connect',
            ],
        },
        {
            id: 'cloud-cost-visibility-lifecycle-rightsizing',
            title: 'Cloud Cost Visibility, Tagging Strategy, Lifecycle Policies & Compute Right-Sizing',
            level: 'intermediate',
            estimatedHours: 10,
            summary:
                'Establish accurate cost attribution, eliminate idle storage and compute waste, and embed FinOps visibility directly into engineering workflows.',
            keyPoints: [
                'Standardize mandatory cost-allocation tags and labels (Environment, Service, Owner, CostCenter) enforced via IaC validation, AWS Organizations Tag Policies, and GCP label conventions.',
                'Eliminate silent storage bloat: migrate EBS gp2 volumes to gp3 (~20% savings with 3,000 baseline IOPS), automate orphaned volume/snapshot cleanup, and configure S3/GCS lifecycle tiering plus AbortIncompleteMultipartUpload rules.',
                'Right-size over-provisioned VMs, databases, and Kubernetes requests using P95 CPU/memory telemetry from AWS Compute Optimizer, CloudWatch, or GCP Active Assist Recommender.',
                'Adopt ARM64 processors (AWS Graviton / GCP Tau T2A & Axion C4A) for compatible stateless and database workloads to gain 20–40% better price-performance.',
                'Shift cost visibility left by integrating Infracost into pull requests and configuring forecasted budget alerts before end-of-month invoices arrive.',
            ],
            commandsOrTools: [
                'aws ce get-cost-and-usage',
                'aws compute-optimizer get-ec2-instance-recommendations',
                'aws s3api put-bucket-lifecycle-configuration',
                'gcloud billing budgets list',
                'Infracost',
            ],
        },
        {
            id: 'cloud-multi-account-landing-zones',
            title: 'Multi-Account / Multi-Project Landing Zones (AWS Organizations, SCPs, GCP Folders & Transit Gateway/Shared VPC)',
            level: 'advanced',
            estimatedHours: 14,
            summary:
                'Scale cloud platforms safely across dozens of teams using account-level blast-radius isolation, non-bypassable organizational guardrails, and centralized hub-and-spoke networking.',
            keyPoints: [
                'Separate workloads into dedicated AWS Accounts (or GCP Projects) organized into OUs/Folders: Management/Billing, Security & Audit, Log Archive, Shared Network, and isolated Dev/Staging/Prod workload units.',
                'Apply preventative guardrails using AWS Service Control Policies (SCPs), Resource Control Policies (RCPs), and GCP Organization Policies (region allow-lists, blocking public storage, protecting audit logs, denying root usage).',
                'Combine IAM Permission Boundaries with delegated workload roles so product teams can self-serve infrastructure without escalating privileges or bypassing security baselines.',
                'Architect scalable inter-VPC networking: contrast non-transitive VPC Peering with hub-and-spoke AWS Transit Gateway (centralized egress, firewall inspection, Direct Connect/VPN) and GCP Shared VPC (host project networking with service project workloads).',
                'Automate account vending and baseline security controls (CloudTrail/Audit Logs, GuardDuty/SCC, Config/Cloud Asset Inventory) via Control Tower, Account Factory for Terraform (AFT), or GCP Cloud Foundation Fabric.',
            ],
            commandsOrTools: [
                'aws organizations list-policies-for-target',
                'aws ec2 describe-transit-gateways',
                'gcloud org-policies list',
                'AWS Control Tower / AFT',
                'GCP Shared VPC / Cloud Foundation Fabric',
            ],
        },
        {
            id: 'cloud-cross-region-resilience-residency',
            title: 'Cross-Region Resilience, Active-Passive vs Active-Active Topologies & Data Residency',
            level: 'advanced',
            estimatedHours: 14,
            summary:
                'Design disaster recovery and global distribution architectures that balance strict RTO/RPO targets, replication consistency, cost multipliers, and regional data sovereignty laws.',
            keyPoints: [
                'Select the right DR tier based on business RTO/RPO and budget: Backup & Restore (hours), Pilot Light (tens of minutes), Warm Standby (minutes), or Multi-Region Active-Active (seconds, highest cost and complexity).',
                'Understand stateful replication tradeoffs across regions: asynchronous database replication (Aurora Global Database, RDS Cross-Region Replicas, Cloud SQL cross-region replicas) versus globally distributed consensus stores (DynamoDB Global Tables, Cloud Spanner).',
                'Implement deterministic global traffic routing with Route 53 (latency/failover routing + Application Recovery Controller) or GCP Global External Load Balancing with health-checked backend pools.',
                'Avoid split-brain data corruption during regional failover by fencing writes, automating DNS health checks with short TTLs, and rehearsing full regional evacuation game days.',
                'Enforce regional data residency (GDPR, financial regulations) by pinning storage buckets, KMS keys, backups, and telemetry pipelines to approved regions via SCPs/Org Policies and cell-based routing.',
            ],
            commandsOrTools: [
                'Route 53 Application Recovery Controller',
                'Amazon Aurora Global Database',
                'DynamoDB Global Tables / Cloud Spanner',
                'AWS Backup Cross-Region Copy',
                'GCP Global External Load Balancer',
            ],
        },
        {
            id: 'cloud-finops-engineering-unit-economics',
            title: 'FinOps Engineering (Savings Plans/CUDs, Spot/Preemptible Orchestration, Unit Economics & Automated Anomaly Detection)',
            level: 'advanced',
            estimatedHours: 12,
            summary:
                'Treat cloud efficiency as a closed-loop engineering discipline combining commitment portfolios, interruptible capacity orchestration, business unit economics, and automated anomaly response.',
            keyPoints: [
                'Build a layered commitment portfolio after right-sizing: cover 60–75% of steady baseline compute with flexible 1-year Compute Savings Plans (AWS) or spend-based Committed Use Discounts (GCP CUDs) before layering narrower 3-year or database reservations.',
                'Orchestrate Spot Instances (AWS) and Spot/Preemptible VMs (GCP) for stateless services, CI runners, and batch pipelines using multi-family diversification, price-capacity-optimized allocation, and automated interruption draining (Karpenter / Node Termination Handler).',
                'Define and track Cloud Unit Economics (for example, infrastructure cost per 1,000 API requests, cost per active tenant, or cost per GB processed) so growth-driven spend increases are distinguished from architectural regressions.',
                'Operationalize automated Cost Anomaly Detection (AWS Cost Anomaly Detection / GCP Billing Anomaly Detection) routed to owning teams via SNS/Pub/Sub and Slack with runbooks for rapid attribution.',
                'Eliminate hidden distributed-systems spend: enforce Kubernetes Topology Aware Routing to avoid $0.02/GB round-trip cross-AZ chatter, sample high-volume telemetry, and review CUR / BigQuery billing exports weekly.',
            ],
            commandsOrTools: [
                'aws ce get-anomalies',
                'aws savingsplans describe-savings-plans',
                'Karpenter NodePool (Spot + On-Demand)',
                'AWS Cost & Usage Report (CUR) + Athena',
                'GCP Cloud Billing Export to BigQuery',
            ],
        },
    ],
    examples: [
        {
            id: 'cloud-iam-oidc-deploy',
            title: 'Keyless GitHub Actions OIDC Trust & Least-Privilege Deploy Policy',
            level: 'beginner',
            language: 'json',
            filename: 'iam/oidc-ci-deploy.json',
            description:
                'Replaces static cloud access keys in CI/CD with an OIDC trust policy locked to a single repository and main branch, paired with a tag-scoped ECR and ECS deployment permissions policy.',
            fileTree: {
                title: 'IAM Policy Layout',
                root: 'iam/',
                nodes: [
                    {
                        name: 'oidc-ci-deploy.json',
                        kind: 'file',
                        highlight: true,
                        comment: 'OIDC trust policy + least-privilege CI/CD deploy permissions',
                    },
                    {
                        name: 'permission-boundary.json',
                        kind: 'file',
                        comment: 'Upper ceiling preventing privilege escalation by workload roles',
                    },
                    {
                        name: 'workload-task-role.json',
                        kind: 'file',
                        comment: 'Runtime-only S3/KMS/Secrets Manager permissions for app pods',
                    },
                ],
            },
            code: `{
    "TrustPolicy": {
        "Version": "2012-10-17",
        "Statement": [
            {
                "Sid": "AllowGitHubActionsMainBranchOIDC",
                "Effect": "Allow",
                "Principal": {
                    "Federated": "arn:aws:iam::123456789012:oidc-provider/token.actions.githubusercontent.com"
                },
                "Action": "sts:AssumeRoleWithWebIdentity",
                "Condition": {
                    "StringEquals": {
                        "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
                        "token.actions.githubusercontent.com:sub": "repo:acme-corp/payments-api:ref:refs/heads/main"
                    }
                }
            }
        ]
    },
    "PermissionsPolicy": {
        "Version": "2012-10-17",
        "Statement": [
            {
                "Sid": "EcrAuthToken",
                "Effect": "Allow",
                "Action": "ecr:GetAuthorizationToken",
                "Resource": "*"
            },
            {
                "Sid": "PushPaymentsImageOnly",
                "Effect": "Allow",
                "Action": [
                    "ecr:BatchCheckLayerAvailability",
                    "ecr:CompleteLayerUpload",
                    "ecr:InitiateLayerUpload",
                    "ecr:PutImage",
                    "ecr:UploadLayerPart"
                ],
                "Resource": "arn:aws:ecr:us-east-1:123456789012:repository/payments-api"
            },
            {
                "Sid": "DeployPaymentsEcsService",
                "Effect": "Allow",
                "Action": [
                    "ecs:RegisterTaskDefinition",
                    "ecs:UpdateService",
                    "ecs:DescribeServices"
                ],
                "Resource": "*",
                "Condition": {
                    "StringEquals": {
                        "aws:ResourceTag/Service": "payments-api"
                    }
                }
            },
            {
                "Sid": "PassScopedTaskRolesOnly",
                "Effect": "Allow",
                "Action": "iam:PassRole",
                "Resource": [
                    "arn:aws:iam::123456789012:role/payments-api-exec-role",
                    "arn:aws:iam::123456789012:role/payments-api-task-role"
                ],
                "Condition": {
                    "StringEquals": {
                        "iam:PassedToService": "ecs-tasks.amazonaws.com"
                    }
                }
            }
        ]
    }
}`,
        },
        {
            id: 'cloud-vpc-multiaz-cidr-layout',
            title: 'Multi-AZ 3-Tier VPC CIDR Layout & Chained Security Groups',
            level: 'beginner',
            language: 'hcl',
            filename: 'network/vpc-multiaz.tf',
            description:
                'Defines a clean 3-tier, 2-AZ VPC CIDR plan separating public edge subnets, private application subnets, and isolated database subnets with dynamic Security Group chaining (ALB SG -> App SG -> DB SG).',
            fileTree: {
                title: 'Network Module Structure',
                root: 'network/',
                nodes: [
                    {
                        name: 'vpc-multiaz.tf',
                        kind: 'file',
                        highlight: true,
                        comment: 'VPC CIDR, 3-tier subnets, route tables, and chained SGs',
                    },
                    {
                        name: 'endpoints.tf',
                        kind: 'file',
                        comment: 'S3/DynamoDB Gateway Endpoints and PrivateLink interfaces',
                    },
                    {
                        name: 'flow-logs.tf',
                        kind: 'file',
                        comment: 'VPC Flow Logs delivered to S3 in Parquet for Athena queries',
                    },
                ],
            },
            code: `locals {
    vpc_cidr = "10.20.0.0/16"
    azs      = ["us-east-1a", "us-east-1b"]

    public_subnets  = ["10.20.0.0/24", "10.20.1.0/24"]
    private_subnets = ["10.20.10.0/23", "10.20.12.0/23"]
    data_subnets    = ["10.20.20.0/24", "10.20.21.0/24"]
}

resource "aws_vpc" "main" {
    cidr_block           = local.vpc_cidr
    enable_dns_support   = true
    enable_dns_hostnames = true

    tags = {
        Name        = "prod-core-vpc"
        Environment = "prod"
    }
}

resource "aws_security_group" "alb" {
    name        = "prod-alb-sg"
    description = "Public HTTPS ingress to Application Load Balancer"
    vpc_id      = aws_vpc.main.id

    ingress {
        from_port   = 443
        to_port     = 443
        protocol    = "tcp"
        cidr_blocks = ["0.0.0.0/0"]
    }

    egress {
        from_port       = 8080
        to_port         = 8080
        protocol        = "tcp"
        security_groups = [aws_security_group.app.id]
    }
}

resource "aws_security_group" "app" {
    name        = "prod-app-sg"
    description = "Accept HTTP strictly from ALB SG; no SSH or public exposure"
    vpc_id      = aws_vpc.main.id

    ingress {
        from_port       = 8080
        to_port         = 8080
        protocol        = "tcp"
        security_groups = [aws_security_group.alb.id]
    }

    egress {
        from_port   = 443
        to_port     = 443
        protocol    = "tcp"
        cidr_blocks = ["0.0.0.0/0"]
    }
}

resource "aws_security_group" "db" {
    name        = "prod-rds-sg"
    description = "Accept PostgreSQL 5432 strictly from App SG"
    vpc_id      = aws_vpc.main.id

    ingress {
        from_port       = 5432
        to_port         = 5432
        protocol        = "tcp"
        security_groups = [aws_security_group.app.id]
    }
}`,
        },
        {
            id: 'cloud-s3-lifecycle-security',
            title: 'Object Storage TLS/KMS Hardening & Cost-Control Lifecycle Policy',
            level: 'intermediate',
            language: 'json',
            filename: 'storage/s3-lifecycle-and-policy.json',
            description:
                'Enforces encrypted-in-transit and KMS-encrypted object writes while automating tiered archival, noncurrent version expiration, and aborted multipart upload cleanup to prevent silent storage creep.',
            code: `{
    "BucketPolicy": {
        "Version": "2012-10-17",
        "Statement": [
            {
                "Sid": "DenyInsecureTransport",
                "Effect": "Deny",
                "Principal": "*",
                "Action": "s3:*",
                "Resource": [
                    "arn:aws:s3:::acme-prod-app-logs",
                    "arn:aws:s3:::acme-prod-app-logs/*"
                ],
                "Condition": {
                    "Bool": {
                        "aws:SecureTransport": "false"
                    }
                }
            },
            {
                "Sid": "RequireKmsEncryptionOnPut",
                "Effect": "Deny",
                "Principal": "*",
                "Action": "s3:PutObject",
                "Resource": "arn:aws:s3:::acme-prod-app-logs/*",
                "Condition": {
                    "StringNotEquals": {
                        "s3:x-amz-server-side-encryption": "aws:kms"
                    }
                }
            }
        ]
    },
    "LifecycleConfiguration": {
        "Rules": [
            {
                "ID": "tier-and-expire-app-logs",
                "Status": "Enabled",
                "Filter": {
                    "Prefix": "logs/"
                },
                "Transitions": [
                    {
                        "Days": 30,
                        "StorageClass": "STANDARD_IA"
                    },
                    {
                        "Days": 90,
                        "StorageClass": "GLACIER"
                    }
                ],
                "Expiration": {
                    "Days": 365
                },
                "NoncurrentVersionTransitions": [
                    {
                        "NoncurrentDays": 7,
                        "StorageClass": "STANDARD_IA"
                    }
                ],
                "NoncurrentVersionExpiration": {
                    "NoncurrentDays": 30
                }
            },
            {
                "ID": "cleanup-incomplete-multipart-uploads",
                "Status": "Enabled",
                "Filter": {},
                "AbortIncompleteMultipartUpload": {
                    "DaysAfterInitiation": 7
                }
            }
        ]
    }
}`,
        },
        {
            id: 'cloud-vpc-endpoints-privatelink',
            title: 'Zero-Egress Private Connectivity with S3 Gateway & PrivateLink Interface Endpoints',
            level: 'intermediate',
            language: 'hcl',
            filename: 'network/vpc-endpoints.tf',
            description:
                'Routes S3 traffic over the free AWS backbone Gateway Endpoint and keeps ECR image pulls, STS token exchange, and SSM sessions private via Interface Endpoints with Private DNS enabled.',
            fileTree: {
                title: 'Private Connectivity Config',
                root: 'network/',
                nodes: [
                    {
                        name: 'vpc-endpoints.tf',
                        kind: 'file',
                        highlight: true,
                        comment: 'Free S3 Gateway Endpoint + PrivateLink Interface Endpoints',
                    },
                    {
                        name: 'endpoint-policy.json',
                        kind: 'file',
                        comment: 'Restricts S3 endpoint access to organization-owned buckets',
                    },
                ],
            },
            code: `resource "aws_vpc_endpoint" "s3_gateway" {
    vpc_id            = aws_vpc.main.id
    service_name      = "com.amazonaws.\${var.region}.s3"
    vpc_endpoint_type = "Gateway"
    route_table_ids   = aws_route_table.private[*].id

    policy = jsonencode({
        Version = "2012-10-17"
        Statement = [
            {
                Sid       = "AllowOrgBucketsAndAmazonLinuxRepos"
                Effect    = "Allow"
                Principal = "*"
                Action    = ["s3:GetObject", "s3:PutObject", "s3:ListBucket"]
                Resource  = "*"
                Condition = {
                    StringEquals = {
                        "aws:ResourceOrgID" = var.aws_org_id
                    }
                }
            }
        ]
    })
}

resource "aws_security_group" "vpce_https" {
    name        = "prod-vpce-https-sg"
    description = "Allow HTTPS from private VPC subnets to PrivateLink ENIs"
    vpc_id      = aws_vpc.main.id

    ingress {
        from_port   = 443
        to_port     = 443
        protocol    = "tcp"
        cidr_blocks = [aws_vpc.main.cidr_block]
    }
}

locals {
    interface_services = toset([
        "ecr.api",
        "ecr.dkr",
        "sts",
        "ssm",
        "ssmmessages",
        "ec2messages"
    ])
}

resource "aws_vpc_endpoint" "interface" {
    for_each = local.interface_services

    vpc_id              = aws_vpc.main.id
    service_name        = "com.amazonaws.\${var.region}.\${each.value}"
    vpc_endpoint_type   = "Interface"
    private_dns_enabled = true
    subnet_ids          = aws_subnet.private[*].id
    security_group_ids  = [aws_security_group.vpce_https.id]
}`,
        },
        {
            id: 'cloud-organizations-scp-guardrails',
            title: 'Multi-Account AWS Organizations SCP Preventative Guardrails',
            level: 'advanced',
            language: 'json',
            filename: 'landing-zone/scps/workload-guardrails.json',
            description:
                'Non-bypassable organization-level Service Control Policy restricting deployments to approved residency regions, protecting CloudTrail and GuardDuty, blocking root user actions, and requiring IMDSv2 on EC2 launches.',
            fileTree: {
                title: 'Multi-Account Landing Zone Hierarchy',
                root: 'org-root/',
                nodes: [
                    {
                        name: 'security-ou/',
                        kind: 'folder',
                        children: [
                            { name: 'log-archive-account', kind: 'file', comment: 'Immutable CloudTrail & VPC Flow Logs S3 buckets' },
                            { name: 'security-audit-account', kind: 'file', comment: 'Delegated GuardDuty, Security Hub & Access Analyzer' },
                        ],
                    },
                    {
                        name: 'infrastructure-ou/',
                        kind: 'folder',
                        children: [
                            { name: 'network-hub-account', kind: 'file', comment: 'Transit Gateway, central egress & Direct Connect' },
                            { name: 'shared-services-account', kind: 'file', comment: 'Private DNS, golden AMIs & container registries' },
                        ],
                    },
                    {
                        name: 'workloads-ou/',
                        kind: 'folder',
                        children: [
                            { name: 'workload-guardrails.json', kind: 'file', highlight: true, comment: 'Attached SCP enforcing region, audit & IMDSv2 rules' },
                            { name: 'payments-prod-account', kind: 'file', comment: 'Production workload blast-radius boundary' },
                            { name: 'payments-dev-account', kind: 'file', comment: 'Non-prod sandbox with overnight shutdown rules' },
                        ],
                    },
                ],
            },
            code: `{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "DenyUnapprovedRegions",
            "Effect": "Deny",
            "NotAction": [
                "iam:*",
                "organizations:*",
                "route53:*",
                "cloudfront:*",
                "sts:*",
                "support:*"
            ],
            "Resource": "*",
            "Condition": {
                "StringNotEquals": {
                    "aws:RequestedRegion": [
                        "us-east-1",
                        "eu-central-1"
                    ]
                }
            }
        },
        {
            "Sid": "ProtectAuditAndSecurityControls",
            "Effect": "Deny",
            "Action": [
                "cloudtrail:DeleteTrail",
                "cloudtrail:StopLogging",
                "guardduty:DeleteDetector",
                "config:StopConfigurationRecorder",
                "s3:PutAccountPublicAccessBlock"
            ],
            "Resource": "*",
            "Condition": {
                "ArnNotLike": {
                    "aws:PrincipalArn": "arn:aws:iam::*:role/PlatformSecurityBreakGlass"
                }
            }
        },
        {
            "Sid": "DenyRootUserActivity",
            "Effect": "Deny",
            "Action": "*",
            "Resource": "*",
            "Condition": {
                "StringLike": {
                    "aws:PrincipalArn": "arn:aws:iam::*:root"
                }
            }
        },
        {
            "Sid": "RequireEc2ImdsV2",
            "Effect": "Deny",
            "Action": "ec2:RunInstances",
            "Resource": "arn:aws:ec2:*:*:instance/*",
            "Condition": {
                "StringNotEquals": {
                    "ec2:MetadataHttpTokens": "required"
                }
            }
        }
    ]
}`,
        },
        {
            id: 'cloud-finops-spot-anomaly-automation',
            title: 'FinOps Mixed Spot/On-Demand Capacity & Automated Cost Anomaly Detection',
            level: 'advanced',
            language: 'hcl',
            filename: 'finops/spot-and-anomaly.tf',
            description:
                'Pairs a resilient Auto Scaling Group mixing an On-Demand baseline with diversified Graviton Spot capacity alongside AWS Cost Anomaly Detection and forecasted budget alerting.',
            fileTree: {
                title: 'FinOps Automation Module',
                root: 'finops/',
                nodes: [
                    {
                        name: 'spot-and-anomaly.tf',
                        kind: 'file',
                        highlight: true,
                        comment: 'Mixed On-Demand/Spot ASG + Cost Anomaly Monitor & Budget',
                    },
                    {
                        name: 'tag-policy.json',
                        kind: 'file',
                        comment: 'AWS Organizations Tag Policy enforcing Environment & CostCenter',
                    },
                    {
                        name: 'cur-unit-cost.sql',
                        kind: 'file',
                        comment: 'Athena query calculating daily cost per 1M API requests',
                    },
                ],
            },
            code: `resource "aws_autoscaling_group" "workers" {
    name                = "prod-stateless-workers"
    min_size            = 4
    max_size            = 40
    desired_capacity    = 8
    vpc_zone_identifier = aws_subnet.private[*].id
    capacity_rebalance  = true

    mixed_instances_policy {
        instances_distribution {
            on_demand_base_capacity                  = 2
            on_demand_percentage_above_base_capacity = 25
            spot_allocation_strategy                 = "price-capacity-optimized"
        }

        launch_template {
            launch_template_specification {
                launch_template_id = aws_launch_template.worker_arm64.id
                version            = "$Latest"
            }

            override {
                instance_type     = "m7g.xlarge"
                weighted_capacity = "1"
            }
            override {
                instance_type     = "c7g.xlarge"
                weighted_capacity = "1"
            }
            override {
                instance_type     = "m6g.xlarge"
                weighted_capacity = "1"
            }
            override {
                instance_type     = "r7g.xlarge"
                weighted_capacity = "1"
            }
        }
    }
}

resource "aws_ce_anomaly_monitor" "services" {
    name              = "prod-aws-services-monitor"
    monitor_type      = "DIMENSIONAL"
    monitor_dimension = "SERVICE"
}

resource "aws_ce_anomaly_subscription" "finops_alerts" {
    name      = "prod-daily-spend-anomalies"
    frequency = "DAILY"

    monitor_arn_list = [aws_ce_anomaly_monitor.services.arn]

    subscriber {
        type    = "SNS"
        address = aws_sns_topic.finops_alerts.arn
    }

    threshold_expression {
        and {
            dimension {
                key           = "ANOMALY_TOTAL_IMPACT_ABSOLUTE"
                match_options = ["GREATER_THAN_OR_EQUAL"]
                values        = ["150"]
            }
        }
        and {
            dimension {
                key           = "ANOMALY_TOTAL_IMPACT_PERCENTAGE"
                match_options = ["GREATER_THAN_OR_EQUAL"]
                values        = ["20"]
            }
        }
    }
}`,
        },
    ],
    labs: [
        {
            title: 'Deploy a Hardened Multi-AZ Web Architecture with Keyless IAM & Private Subnets',
            level: 'beginner',
            duration: '2–3 hours',
            objective:
                'Provision a fault-tolerant 2-AZ cloud network with strict public/private subnet isolation, chained Security Groups, keyless workload identity, an auto-scaled web tier behind an ALB, and an encrypted object storage bucket.',
            fileTree: {
                title: 'Lab Infrastructure Layout',
                root: 'lab-multiaz-web/',
                nodes: [
                    { name: 'vpc.tf', kind: 'file', comment: '10.20.0.0/16 VPC, 2 public + 2 private subnets, IGW, NAT GW' },
                    { name: 'iam.tf', kind: 'file', comment: 'EC2 Instance Profile with SSM + scoped S3 PutObject policy' },
                    { name: 'compute.tf', kind: 'file', comment: 'IMDSv2 Launch Template, ALB, and 2-AZ Auto Scaling Group' },
                    { name: 'storage.tf', kind: 'file', comment: 'KMS-encrypted S3 bucket with Block Public Access & versioning' },
                ],
            },
            steps: [
                'Create a VPC (`10.20.0.0/16`) with DNS hostnames enabled, two public subnets across AZ-a and AZ-b routing `0.0.0.0/0` to an Internet Gateway, and two private subnets routing `0.0.0.0/0` to NAT Gateways.',
                'Configure chained Security Groups: `alb-sg` allows inbound TCP 80/443 from `0.0.0.0/0`; `app-sg` allows inbound TCP 8080 strictly from `alb-sg` with zero SSH (port 22) rules.',
                'Create an IAM Role and Instance Profile attaching `AmazonSSMManagedInstanceCore` plus a custom policy granting `s3:PutObject` solely to your lab bucket ARN.',
                'Create an EC2 Launch Template enforcing IMDSv2 (`HttpTokens=required`), attaching the Instance Profile, and launching a lightweight HTTP server exposing `/healthz` on port 8080.',
                'Deploy an Application Load Balancer in the public subnets forwarding to an Auto Scaling Group (min 2, desired 2, max 4) spanning both private subnets.',
                'Create an S3 bucket with Block Public Access enabled, default SSE-KMS encryption, versioning enabled, and a lifecycle policy aborting incomplete multipart uploads after 7 days.',
            ],
            verification:
                'Confirm `aws elbv2 describe-target-health` shows healthy targets in both AZs; terminate one EC2 instance and verify HTTP 200 continues uninterrupted while the ASG replaces it; connect to a private instance via `aws ssm start-session` with no bastion or SSH key; and verify `aws s3api get-public-access-block` returns all four flags set to `true`.',
        },
        {
            title: 'Eliminate NAT Gateway Egress Waste with Private VPC Endpoints & Storage Lifecycles',
            level: 'intermediate',
            duration: '2–3 hours',
            objective:
                'Measure private-subnet AWS API traffic traversing a NAT Gateway, re-route S3 and ECR traffic over private VPC Endpoints, and automate object storage tiering to eliminate avoidable network and storage charges.',
            fileTree: {
                title: 'Zero-Egress Networking Lab',
                root: 'lab-zero-egress/',
                nodes: [
                    { name: 'endpoints.tf', kind: 'file', comment: 'S3 Gateway Endpoint + ECR/STS Interface Endpoints' },
                    { name: 'lifecycle.json', kind: 'file', comment: '30d Standard-IA, 90d Glacier, noncurrent cleanup' },
                    { name: 'audit-nat-flow.sql', kind: 'file', comment: 'Athena query identifying top NAT Gateway byte consumers' },
                ],
            },
            steps: [
                'Enable VPC Flow Logs on your private subnets and download a 1 GB test object from S3 plus pull a container image from ECR from inside a private-subnet instance.',
                'Inspect CloudWatch metrics for `AWS/NATGateway` (`BytesOutToDestination` and `BytesInFromSource`) to verify the S3 and ECR traffic inflated billable NAT processing volume.',
                'Attach a free Gateway VPC Endpoint (`com.amazonaws.<region>.s3`) to every private subnet route table and inspect the injected managed prefix list (`pl-*`).',
                'Create PrivateLink Interface Endpoints with `PrivateDnsEnabled=true` for `ecr.api`, `ecr.dkr`, and `sts`, secured by a Security Group allowing TCP 443 only from the VPC CIDR.',
                'Apply a lifecycle rule to your S3 bucket transitioning objects to `STANDARD_IA` at 30 days, `GLACIER` at 90 days, expiring noncurrent versions at 30 days, and aborting incomplete multipart uploads at 7 days.',
                'Repeat the S3 download and ECR image pull and confirm private DNS resolution and near-zero NAT Gateway byte growth.',
            ],
            verification:
                'Verify `aws ec2 describe-route-tables` displays the `pl-*` prefix list route pointing to `vpce-*`; verify `dig +short api.ecr.<region>.amazonaws.com` resolves to a private `10.x.x.x` ENI IP; confirm `AWS/NATGateway` byte counters remain flat during the second S3/ECR test; and validate `aws s3api get-bucket-lifecycle-configuration`.',
        },
        {
            title: 'Operate Multi-AZ Managed Database Failover, Connection Pooling & Cost Tagging',
            level: 'intermediate',
            duration: '3 hours',
            objective:
                'Deploy a Multi-AZ PostgreSQL database in isolated data subnets, test automated failover behavior against a live client loop, and enforce mandatory cost-allocation tagging across all created resources.',
            steps: [
                'Deploy a Multi-AZ Amazon RDS PostgreSQL (or GCP Cloud SQL HA) instance inside isolated data subnets (`PubliclyAccessible=false`) allowing port 5432 solely from your application Security Group.',
                'Provision an Amazon RDS Proxy (or Cloud SQL Auth Proxy / PgBouncer pool) in front of the database and tag all compute, network, and database resources with `Environment`, `Service`, `Owner`, and `CostCenter`.',
                'Run a continuous synthetic probe script from your private application subnet executing `SELECT pg_is_in_recovery(), inet_server_addr()` every second and recording reconnect latency.',
                'Trigger a controlled Multi-AZ failover (`aws rds reboot-db-instance --db-instance-identifier <id> --force-failover`) while observing application connection retries, DNS resolution changes, and total write unavailability.',
                'Activate your custom tags as Cost Allocation Tags in AWS Billing (or verify GCP Billing label grouping) and run an `aws ce get-cost-and-usage` query grouped by `SERVICE` and `TAG`.',
            ],
            verification:
                'Confirm `aws rds describe-db-instances` shows the primary `AvailabilityZone` flipped to the former `SecondaryAvailabilityZone`; confirm the synthetic client recovered automatically without manual restarts and recorded failover duration; and verify `aws rds describe-db-instances` reports `PubliclyAccessible: false`.',
        },
        {
            title: 'Architect a Multi-Account Landing Zone with SCP Guardrails, Spot Capacity & Anomaly Alerts',
            level: 'advanced',
            duration: '3–4 hours',
            objective:
                'Design preventative organization guardrails, simulate IAM policy intersection across SCPs and Permission Boundaries, orchestrate mixed On-Demand/Spot compute, and wire automated FinOps anomaly alerts.',
            fileTree: {
                title: 'Landing Zone & FinOps Lab',
                root: 'lab-landing-zone-finops/',
                nodes: [
                    { name: 'scps/region-and-security.json', kind: 'file', comment: 'Region allow-list + IMDSv2 + CloudTrail protection SCP' },
                    { name: 'iam/dev-permission-boundary.json', kind: 'file', comment: 'Delegated developer role boundary preventing escalation' },
                    { name: 'compute/mixed-spot-asg.tf', kind: 'file', comment: 'Graviton mixed On-Demand + Spot capacity rebalance group' },
                    { name: 'finops/budget-and-anomaly.tf', kind: 'file', comment: 'Forecasted budget + Cost Anomaly Detection SNS alerts' },
                ],
            },
            steps: [
                'Author a Service Control Policy (or GCP Organization Policy) restricting resource creation to two approved regions, blocking CloudTrail/audit log deletion, and requiring IMDSv2 on EC2 launches; validate syntax with IAM Access Analyzer policy checks.',
                'Create an IAM Permission Boundary that allows application resource management (`ec2`, `ecs`, `s3`, `logs`) within tagged namespaces while explicitly denying `iam:DeleteRolePermissionsBoundary` and `organizations:*`.',
                'Test policy evaluation using `aws iam simulate-principal-policy` against both permitted actions and blocked boundary/region actions to verify least-privilege enforcement.',
                'Configure a mixed-instances Auto Scaling Group (or EKS Karpenter NodePool) with an On-Demand base capacity, `price-capacity-optimized` Spot allocation across at least four ARM64/x86 instance families, and `capacity_rebalance = true`.',
                'Create an AWS Cost Anomaly Detection monitor and daily subscription alerting when an anomaly exceeds both $100 and 20% impact, paired with a monthly AWS Budget triggering at 85% forecasted spend.',
            ],
            verification:
                'Confirm `aws iam simulate-principal-policy` returns `allowed` for scoped workload actions and `explicitDeny` or boundary denial for escalation attempts; verify the mixed ASG launches diversified instances across multiple AZs; and confirm `aws ce get-anomaly-monitors` and `aws budgets describe-budgets` report `ACTIVE` status.',
        },
    ],
    troubleshooting: [
        {
            id: 'cloud-ts-private-subnet-timeout',
            title: 'Private-Subnet Workloads Time Out Reaching S3, ECR, and Outbound HTTPS',
            level: 'beginner',
            symptom:
                'Newly launched EC2 instances or container tasks in private subnets fail with `i/o timeout` pulling images from ECR, cannot reach S3 or OS package repositories, and fail to register with AWS Systems Manager.',
            rootCause:
                'The private subnet route table lacks a valid `0.0.0.0/0` route to an available NAT Gateway, the NAT Gateway itself was mistakenly deployed in a private subnet instead of a public subnet with an IGW route, or private subnets rely on Interface VPC Endpoints whose Security Group blocks TCP 443 or lacks `PrivateDnsEnabled`.',
            diagnosticSteps: [
                'Inspect the private subnet route table via `aws ec2 describe-route-tables` to verify `0.0.0.0/0` targets an `available` NAT Gateway or that an S3 Gateway Endpoint prefix list (`pl-*`) exists.',
                'Check the NAT Gateway subnet route table to confirm the NAT Gateway resides in a public subnet with an Elastic IP and a `0.0.0.0/0` route to an Internet Gateway (`igw-*`).',
                'Run VPC Reachability Analyzer between the workload ENI and the NAT Gateway or Interface VPC Endpoint ENI on TCP 443 to uncover restrictive Security Group egress rules.',
                'Confirm VPC attributes `enableDnsSupport` and `enableDnsHostnames` are both `true` when using PrivateLink Interface Endpoints with Private DNS.',
            ],
            resolution:
                'Deploy the NAT Gateway in a public subnet with an IGW route, associate each private subnet route table with its AZ-local NAT Gateway, attach free S3/DynamoDB Gateway Endpoints, and allow TCP 443 from the workload SG to any PrivateLink Interface Endpoint SGs.',
        },
        {
            id: 'cloud-ts-iam-explicit-deny',
            title: 'IAM AccessDenied Despite Permissive Identity Policy or AdministratorAccess',
            level: 'intermediate',
            symptom:
                'A CI/CD deployment role or platform engineer receives `AccessDenied` when provisioning resources or accessing S3/KMS objects, even though their attached identity policy explicitly allows the action.',
            rootCause:
                'Cloud IAM evaluates multiple intersecting layers simultaneously; an API call is rejected if any layer has an explicit Deny or if a mandatory ceiling (Organization SCP/RCP, IAM Permission Boundary, STS Session Policy, VPC Endpoint Policy, or cross-account KMS/S3 Resource Policy) omits the required Allow.',
            diagnosticSteps: [
                'Inspect the exact CloudTrail or CLI error string: messages naming `a service control policy`, `a permissions boundary`, `a resource-based policy`, or `a VPC endpoint policy` isolate the blocking layer immediately.',
                'Decode any obfuscated authorization payload with `aws sts decode-authorization-message --encoded-message <msg>`.',
                'Check the role for an attached Permission Boundary (`aws iam get-role`) and list effective account/OU SCPs (`aws organizations list-policies-for-target`).',
                'For cross-account S3 or KMS access, verify both the caller identity policy AND the target S3 Bucket Policy, KMS Key Policy, and VPC Endpoint Policy permit the principal and required conditions (such as `aws:SecureTransport`).',
            ],
            resolution:
                'Align the missing Allow or condition across the blocking boundary—for example, granting the calling role in the KMS Key Policy, supplying required request tags/TLS headers mandated by SCPs, or updating the scoped Permission Boundary without weakening organization-wide guardrails.',
        },
        {
            id: 'cloud-ts-nat-gateway-bill-spike',
            title: 'Unexpected Monthly NAT Gateway Data-Processing Bill Spike',
            level: 'intermediate',
            symptom:
                'Mid-month Cost Anomaly Detection flags a sudden $3,500 jump in `EC2 - Other` spend driven by `NatGateway-Bytes` ($0.045/GB) and `DataTransfer-Regional-Bytes` shortly after scaling data pipelines and container clusters.',
            rootCause:
                'Private-subnet data workers and Kubernetes nodes are pulling terabytes of Parquet files from S3 and container layers from ECR (which is backed by S3) through NAT Gateways instead of a free S3 Gateway VPC Endpoint, paying both NAT processing fees and avoidable cross-AZ transfer charges.',
            diagnosticSteps: [
                'Slice `EC2 - Other` in AWS Cost Explorer by `Usage Type` to quantify `NatGateway-Bytes`, `NatGateway-Hours`, and `DataTransfer-Regional-Bytes`.',
                'Query VPC Flow Logs (via Athena or CloudWatch Logs Insights) filtered on the NAT Gateway ENI to rank top source IPs (`srcaddr`) and external destination IPs (`dstaddr`) by summed `bytes`.',
                'Cross-reference the top `dstaddr` CIDRs against AWS `ip-ranges.json` to confirm traffic is targeting regional S3, DynamoDB, or ECR endpoints.',
                'Audit private subnet route tables across all AZs to check for missing S3/DynamoDB Gateway Endpoints and verify whether multiple AZs are funneling traffic to a single NAT Gateway.',
            ],
            resolution:
                'Attach free S3 and DynamoDB Gateway VPC Endpoints to every private route table immediately to drop S3/ECR layer NAT fees to $0, deploy AZ-local NAT Gateways for remaining internet egress, and evaluate Interface Endpoints where monthly NAT processing exceeds the ~$7.20/AZ/month endpoint hourly cost.',
        },
        {
            id: 'cloud-ts-cross-az-transfer-explosion',
            title: 'Cross-AZ Latency Spikes and Regional Data-Transfer Cost Explosion in Microservices',
            level: 'advanced',
            symptom:
                'P99 latency degrades across internal gRPC/HTTP calls while `DataTransfer-Regional-Bytes` ($0.01/GB out + $0.01/GB in = $0.02/GB per cross-AZ hop) becomes a top-three line item on the monthly cloud bill.',
            rootCause:
                'High-throughput chatty services, Kafka brokers, Redis caches, or Kubernetes Services are load-balancing requests uniformly across all three Availability Zones—causing roughly 67% of every east-west packet to cross AZ boundaries unnecessarily.',
            diagnosticSteps: [
                'Break down `DataTransfer-Regional-Bytes` in Cost and Usage Reports (CUR) by resource ID and tags (or GCP Cloud Billing network egress SKUs by zone) to isolate the chattiest clusters and brokers.',
                'Inspect VPC Flow Logs joining source and destination ENI Availability Zones (`az-id`) to measure the exact ratio of intra-AZ vs cross-AZ bytes.',
                'Audit Kubernetes Service manifests for missing `trafficDistribution: PreferClose` (or Topology Aware Routing), and check Kafka client configs for missing `client.rack` follower-fetching settings.',
                'Check Application/Network Load Balancer cross-zone load balancing settings and verify whether workloads have uneven pod counts across AZs forcing spillover.',
            ],
            resolution:
                'Enable Kubernetes Topology Aware Routing (`PreferClose`) for balanced high-volume services, configure Kafka `client.rack` and Redis/read-replica AZ-local reads, colocate tightly coupled batch stages in a single AZ when HA is handled at the job level, and compress verbose JSON/telemetry payloads.',
        },
        {
            id: 'cloud-ts-asymmetric-nacl-ephemeral-block',
            title: 'Asymmetric Routing and Stateless NACL Ephemeral Port Blocking After Hardening',
            level: 'advanced',
            symptom:
                'Following a network security hardening change or Transit Gateway firewall insertion, outbound HTTPS connections from private subnets hang during TLS handshake and inbound ALB health checks fail intermittently even though Security Groups look valid.',
            rootCause:
                'A custom stateless Network ACL (NACL) added an explicit Deny or omitted inbound/outbound ephemeral return ports (1024–65535), or a multi-AZ inspection VPC routed request packets through a firewall appliance in AZ-a while return packets traversed AZ-b, causing stateful inspection appliances to drop the asymmetric flow.',
            diagnosticSteps: [
                'Query VPC Flow Logs for `action = REJECT` records on the affected subnet ENIs and inspect both source and destination port numbers to spot blocked ephemeral return ports (typically 32768–60999 on Linux).',
                'Review NACL inbound and outbound rules in ascending numeric order (`aws ec2 describe-network-acls`) to confirm whether a low-numbered rule shadows a higher Allow rule or drops ephemeral return traffic.',
                'For Transit Gateway inspection architectures, verify `ApplianceModeSupport` is enabled on the Transit Gateway VPC attachment (`aws ec2 describe-transit-gateway-vpc-attachments`).',
                'Trace packet hops end-to-end with AWS Network Manager Route Analyzer or VPC Reachability Analyzer across both forward and reverse paths.',
            ],
            resolution:
                'Restore stateless NACL ephemeral port return rules (TCP 1024–65535) while relying on stateful Security Groups for fine-grained service isolation, and enable `appliance-mode-support=enable` on Transit Gateway inspection VPC attachments so bidirectional flows stay pinned to the same AZ firewall appliance.',
        },
    ],
    interviewQuestions: [
        {
            id: 'cloud-iq-sg-vs-nacl',
            level: 'beginner',
            question:
                'What is the difference between AWS Security Groups and Network ACLs (NACLs), how do they map to GCP VPC Firewall rules, and how do you use them in production?',
            answer:
                'Security Groups are stateful firewalls attached at the ENI/instance level supporting Allow-only rules; return traffic for an allowed request is automatically permitted, and rules can dynamically reference other Security Group IDs (ALB SG -> App SG -> DB SG). NACLs are stateless firewalls at the subnet boundary that evaluate numbered Allow and Deny rules in ascending order, requiring explicit rules for both request traffic and ephemeral return ports (1024–65535). GCP VPC Firewall rules are stateful and global at the VPC level, supporting both Allow and Deny priorities targeted via Service Accounts or network tags. In production AWS VPCs, teams rely on chained Security Groups for micro-segmentation and reserve NACLs for coarse subnet guardrails or emergency CIDR blocks.',
            followUp:
                'If someone adds a NACL rule blocking a noisy CIDR at rule #100 and outbound HTTPS requests from that subnet suddenly start timing out, what likely happened?',
        },
        {
            id: 'cloud-iq-iam-roles-oidc',
            level: 'beginner',
            question:
                'Why should production cloud platforms avoid IAM Users and static service account keys, and how do IAM Roles, STS, and OIDC federation replace them?',
            answer:
                'Static IAM access keys (`AKIA...`) and GCP service account JSON keys never expire automatically, are frequently leaked in CI logs or git commits, and require manual rotation. Instead, human operators sign in via SSO (AWS IAM Identity Center / Cloud Identity) to assume time-bound roles; workloads obtain automatically rotated temporary tokens via EC2 IMDSv2, EKS Pod Identity / IRSA, or GKE Workload Identity; and CI/CD pipelines exchange signed short-lived OIDC JWTs (`sts:AssumeRoleWithWebIdentity` or GCP Workload Identity Federation) scoped strictly to a specific repository and protected branch.',
            followUp:
                'Why is trusting `repo:my-org/*` in a GitHub Actions OIDC trust policy a critical security flaw, and how do you tighten it for production deploys?',
        },
        {
            id: 'cloud-iq-rds-multiaz-vs-replica',
            level: 'intermediate',
            question:
                'Compare managed Multi-AZ High Availability (RDS Multi-AZ / Cloud SQL HA) against Read Replicas. What happens to live application traffic during a Multi-AZ failover?',
            answer:
                'Multi-AZ HA uses synchronous replication from the primary writer to a standby in another Availability Zone strictly for durability and automatic failover (near-zero RPO); the standby does not serve reads (except in Multi-AZ DB Clusters / Aurora). Read Replicas use asynchronous replication to offload read-heavy queries or support cross-region disaster recovery, and require manual or orchestrated promotion. During a Multi-AZ failover, the cloud control plane promotes the standby and flips the database DNS CNAME within ~35–120 seconds. Active TCP connections drop immediately, so applications must avoid infinite DNS caching, use connection pool retries with exponential backoff, or sit behind RDS Proxy / PgBouncer to absorb connection storms.',
            followUp:
                'How does Amazon RDS Proxy reduce failover recovery time and protect PostgreSQL during Lambda or microservice scaling bursts?',
        },
        {
            id: 'cloud-iq-nat-vs-endpoints-finops',
            level: 'intermediate',
            question:
                'Your cloud bill suddenly jumps by $4,000/month under networking (`NatGateway-Bytes` and `DataTransfer-Regional-Bytes`). Walk through how you diagnose and fix it permanently.',
            answer:
                'First, break down billing by `UsageType` in Cost Explorer (or GCP Billing SKUs in BigQuery) to separate NAT Gateway processing ($0.045/GB) from cross-AZ transfer ($0.01/GB each way). Second, query VPC Flow Logs for the NAT Gateway ENI in Athena or Logs Insights to find top source ENIs and destination IPs, matching destinations against `ip-ranges.json`. If private compute is pulling data from S3, DynamoDB, or ECR (backed by S3), immediately attach free Gateway VPC Endpoints to all private route tables. For remaining public egress, ensure one NAT Gateway per AZ eliminates cross-AZ hops, and adopt Interface Endpoints (PrivateLink) only where monthly NAT data savings beat the ~$7.20/AZ/month endpoint fee.',
            followUp:
                'Roughly how many gigabytes per month of traffic to a single AWS API across 2 AZs makes a PrivateLink Interface Endpoint cheaper than a NAT Gateway?',
        },
        {
            id: 'cloud-iq-multi-account-landing-zone',
            level: 'advanced',
            question:
                'How do you architect a multi-account AWS (or multi-project GCP) landing zone so product teams deploy autonomously while enforcing hard security and compliance boundaries?',
            answer:
                'Isolate blast radius by giving each workload and lifecycle stage (Dev, Staging, Prod) its own AWS Account or GCP Project grouped under OUs/Folders alongside dedicated Security, Log Archive, and Network Hub accounts. Enforce non-bypassable preventative guardrails at the OU/Folder layer using AWS SCPs/RCPs or GCP Organization Policies (approved regions, immutable audit trails, mandatory encryption, blocking public buckets and root usage). Delegate role creation safely with IAM Permission Boundaries so teams cannot escalate privileges. Connect VPCs cleanly using a centralized hub-and-spoke Transit Gateway (with Appliance Mode for inspection) or GCP Shared VPC, and automate account provisioning through Control Tower / AFT or Cloud Foundation Fabric.',
            followUp:
                'Why do SCPs and IAM Permission Boundaries never grant access on their own, and how does that affect troubleshooting when an admin gets AccessDenied?',
        },
        {
            id: 'cloud-iq-cross-region-finops-strategy',
            level: 'advanced',
            question:
                'When should a platform move from Multi-AZ to Multi-Region Active-Active, and how do you structure a FinOps commitment and Spot strategy so high resilience does not double waste?',
            answer:
                'Most workloads achieve 99.95–99.99% availability with Multi-AZ plus automated cross-region backups (Pilot Light or Warm Standby) at a fraction of the cost. Multi-Region Active-Active is justified only when business RTO/RPO is measured in seconds, global latency requires regional writers, or strict data residency mandates regional cells—because it introduces cross-region replication fees, conflict resolution, and 2x baseline infrastructure. To control spend, always right-size and adopt Graviton/gp3/VPC Endpoints before committing; then cover 60–75% of predictable baseline compute with flexible 1-year Compute Savings Plans or GCP CUDs, run fault-tolerant stateless/batch pools on diversified Spot capacity with Karpenter/ASGs, and monitor cloud unit economics (cost per 1,000 requests) alongside automated anomaly alerts.',
            followUp:
                'Why is locking into a 3-year All-Upfront commitment before right-sizing and migrating to ARM64 a classic FinOps anti-pattern?',
        },
    ],
    resources: [
        {
            title: 'AWS Well-Architected Framework',
            url: 'https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html',
            type: 'docs',
            description:
                'Official AWS architectural guidance across Operational Excellence, Security, Reliability, Performance Efficiency, Cost Optimization, and Sustainability pillars.',
        },
        {
            title: 'Google Cloud Architecture Framework',
            url: 'https://cloud.google.com/architecture/framework',
            type: 'docs',
            description:
                'Comprehensive Google Cloud design best practices covering system design, operational excellence, security, reliability, and FinOps cost optimization.',
        },
        {
            title: 'FinOps Foundation Framework',
            url: 'https://www.finops.org/framework/',
            type: 'spec',
            description:
                'Industry-standard FinOps operating model detailing the Inform, Optimize, and Operate phases, cost allocation, commitment strategy, and unit economics.',
        },
        {
            title: 'Amazon VPC User Guide',
            url: 'https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html',
            type: 'docs',
            description:
                'Authoritative documentation for VPC CIDR design, route tables, NAT Gateways, Security Groups, NACLs, VPC Flow Logs, and PrivateLink/VPC Endpoints.',
        },
        {
            title: 'AWS IAM Security Best Practices',
            url: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html',
            type: 'docs',
            description:
                'Official guidance on least-privilege IAM policies, temporary credentials via STS and OIDC federation, permission boundaries, and Access Analyzer.',
        },
        {
            title: 'Organizing Your AWS Environment Using Multiple Accounts',
            url: 'https://docs.aws.amazon.com/whitepapers/latest/organizing-your-aws-environment/organizing-your-aws-environment.html',
            type: 'docs',
            description:
                'AWS whitepaper detailing multi-account OU structures, Security/Log Archive/Network accounts, Service Control Policies, and landing zone governance.',
        },
        {
            title: 'Google Cloud VPC & Shared VPC Overview',
            url: 'https://cloud.google.com/vpc/docs/shared-vpc',
            type: 'docs',
            description:
                'Official reference on GCP global VPC architecture, Shared VPC host/service project isolation, Private Google Access, and Private Service Connect.',
        },
        {
            title: 'Cloud Design Patterns (Azure Architecture Center)',
            url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/',
            type: 'docs',
            description:
                'Cloud-agnostic catalog of distributed architecture patterns including Bulkhead, Circuit Breaker, Geodes, Deployment Stamps, and Rate Limiting.',
        },
        {
            title: "The Amazon Builders' Library",
            url: 'https://aws.amazon.com/builders-library/',
            type: 'article',
            description:
                'Deep engineering articles from Amazon principal engineers on multi-AZ resilience, static stability, timeouts/retries, and avoiding cascading cloud failures.',
        },
    ],
};
