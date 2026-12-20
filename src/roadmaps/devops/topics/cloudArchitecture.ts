import type { RoadmapTopic } from '../../../types/roadmap';

export const cloudArchitectureTopic: RoadmapTopic = {
    id: 'cloud-architecture',
    order: 6,
    phase: 'Phase 2 · Delivery & Cloud',
    title: 'Cloud Architecture & FinOps',
    shortTitle: 'Cloud & FinOps',
    tagline:
        'Design resilient, least-privilege multi-AZ cloud infrastructure and control spend across compute, storage, and data transfer.',
    estimatedWeeks: '3–4 weeks',
    overview:
        'Modern DevOps engineers are accountable not just for keeping cloud workloads online, but for building secure, fault-tolerant, and cost-efficient platforms. Centered on AWS with transferable GCP and Azure patterns, this topic bridges the AWS Well-Architected Framework (Cloud Foundations and Cloud Workloads) with the FinOps Foundation lifecycle (Inform, Optimize, Operate). You will progress from building isolated VPCs, keyless IAM roles, auto-scaled compute, and lifecycle-managed object storage to designing multi-account landing zones, PrivateLink topologies, high-availability databases, and automated cost guardrails.',
    juniorExpectation:
        'Provision a secure multi-AZ VPC with public/private subnets, route tables, and chained Security Groups; configure least-privilege IAM roles and OIDC CI/CD federation without static access keys; deploy stateless apps behind an ALB with Auto Scaling Groups; secure S3 buckets with encryption, versioning, and lifecycle rules; and monitor spend using AWS Budgets and Cost Explorer.',
    middleExpectation:
        'Architect multi-account landing zones using AWS Organizations, SCPs, and permission boundaries; eliminate NAT Gateway and cross-AZ egress waste with Gateway/Interface VPC Endpoints, PrivateLink, and Transit Gateway; operate Multi-AZ RDS failover, read replicas, and RDS Proxy cleanly; and drive FinOps governance through mandatory tagging policies, layered Compute Savings Plans, Spot diversification, and unit-cost anomaly detection.',
    prerequisites: [
        'TCP/IP networking, CIDR subnetting, DNS, and TLS fundamentals',
        'Linux system administration and shell scripting',
        'Containers and CI/CD pipeline fundamentals',
    ],
    coreTools: [
        'AWS IAM & STS / OIDC',
        'Amazon VPC, PrivateLink & Transit Gateway',
        'EC2, ALB & Auto Scaling Groups',
        'Amazon S3 & CloudFront',
        'Amazon RDS (Multi-AZ) & RDS Proxy',
        'AWS Organizations & SCPs',
        'AWS Cost Explorer, Budgets & Anomaly Detection',
        'GCP VPC, Cloud IAM & Cloud SQL (cross-cloud equivalents)',
    ],
    skills: [
        {
            id: 'cloud-iam-sts-oidc',
            title: 'IAM Least Privilege, Roles, STS & OIDC Federation',
            level: 'beginner',
            estimatedHours: 10,
            summary:
                'Eliminate long-lived static credentials by issuing short-lived STS tokens via IAM Roles and OIDC federation, while writing tight least-privilege policies.',
            keyPoints: [
                'Understand IAM evaluation logic: implicit Deny by default, explicit Allow required across applicable layers, and any explicit Deny always wins.',
                'Differentiate identity-based policies (attached to roles/groups) from resource-based policies (S3 buckets, KMS keys, SQS queues) and trust policies.',
                'Replace static IAM user access keys (AKIA...) in CI/CD with OpenID Connect (OIDC) federation (GitHub Actions / GitLab CI) scoped tightly by repository and branch sub claims.',
                'Use EC2 Instance Profiles, ECS Task Roles, and EKS Pod Identity / IRSA so workloads obtain rotating temporary STS credentials automatically.',
                'Audit unused permissions and external resource exposure with IAM Access Analyzer; map equivalents to GCP IAM Service Account Impersonation and Workload Identity Federation.',
            ],
            commandsOrTools: [
                'aws sts get-caller-identity',
                'aws sts assume-role',
                'aws iam simulate-principal-policy',
                'aws accessanalyzer list-findings',
                'GCP Workload Identity Federation',
            ],
        },
        {
            id: 'cloud-vpc-networking',
            title: 'VPC Networking, Subnets & Security Groups vs NACLs',
            level: 'beginner',
            estimatedHours: 12,
            summary:
                'Design multi-tier, multi-AZ virtual networks that isolate workloads in private subnets while controlling ingress, egress, and lateral movement.',
            keyPoints: [
                'Plan non-overlapping CIDR blocks (RFC 1918) across environments to avoid future VPC Peering or Transit Gateway routing conflicts.',
                'Separate public subnets (ALB, NAT Gateway, route 0.0.0.0/0 -> IGW), private app subnets (compute, route 0.0.0.0/0 -> NAT Gateway), and isolated data subnets (RDS/ElastiCache with no internet route).',
                'Chain stateful Security Groups by referencing source Security Group IDs (e.g., App SG allows port 8080 only from ALB SG) rather than wide CIDR ranges.',
                'Know when stateless Network ACLs (NACLs) apply at the subnet boundary and why return traffic requires allowing ephemeral ports (1024–65535).',
                'Enable VPC Flow Logs to S3 or CloudWatch for troubleshooting rejected flows and compare AWS regional VPCs against GCP global VPCs with firewall tags.',
            ],
            commandsOrTools: [
                'aws ec2 describe-vpcs',
                'aws ec2 describe-route-tables',
                'aws ec2 describe-security-groups',
                'VPC Reachability Analyzer',
                'VPC Flow Logs',
            ],
        },
        {
            id: 'cloud-compute-alb-asg',
            title: 'Compute, Application Load Balancers & Auto Scaling',
            level: 'beginner',
            estimatedHours: 10,
            summary:
                'Run stateless, self-healing compute fleets across multiple Availability Zones with zero-downtime rolling updates and automated horizontal scaling.',
            keyPoints: [
                'Choose right-sized EC2 families and evaluate AWS Graviton (ARM64) instances for up to 20–40% better price-performance on compatible workloads.',
                'Enforce IMDSv2 (HttpTokens=required) on Launch Templates to block SSRF credential theft against the 169.254.169.254 metadata service.',
                'Configure Application Load Balancers (L7) with TLS termination (ACM), host/path routing, deep health-check endpoints, and graceful deregistration delays.',
                'Design Auto Scaling Groups with target tracking policies (CPU, ALB RequestCountPerTarget, or SQS backlog), AZ rebalance, and Instance Refresh for immutable rollouts.',
                'Map patterns to GCP Managed Instance Groups (MIGs), Cloud Load Balancing, and Azure Virtual Machine Scale Sets.',
            ],
            commandsOrTools: [
                'aws elbv2 describe-target-health',
                'aws autoscaling describe-auto-scaling-groups',
                'aws autoscaling start-instance-refresh',
                'AWS Systems Manager Session Manager',
                'GCP Managed Instance Groups',
            ],
        },
        {
            id: 'cloud-s3-storage-cdn',
            title: 'Object Storage Security, Lifecycle Policies & CDN',
            level: 'beginner',
            estimatedHours: 8,
            summary:
                'Harden object storage against accidental public exposure, automate tiered archival with lifecycle rules, and serve static/edge assets through a CDN.',
            keyPoints: [
                'Enable S3 Block Public Access at both the account and bucket level, enforce TLS-only requests via bucket policy, and use SSE-KMS with S3 Bucket Keys to cut KMS API costs.',
                'Configure S3 Lifecycle policies to transition objects across Standard -> Standard-IA -> Glacier Instant/Flexible/Deep Archive, or enable S3 Intelligent-Tiering for unpredictable access.',
                'Prevent silent storage bloat on versioned buckets by expiring noncurrent versions and configuring AbortIncompleteMultipartUpload after 7 days.',
                'Place Amazon CloudFront in front of private S3 buckets using Origin Access Control (OAC) instead of public website endpoints to reduce S3 egress and latency.',
                'Understand GCP Cloud Storage Object Lifecycle Management (Standard, Nearline, Coldline, Archive) and Cloud CDN equivalents.',
            ],
            commandsOrTools: [
                'aws s3api get-public-access-block',
                'aws s3api put-bucket-lifecycle-configuration',
                'aws s3api list-multipart-uploads',
                'Amazon CloudFront OAC',
                'S3 Storage Lens',
            ],
        },
        {
            id: 'cloud-managed-databases',
            title: 'Managed Databases: RDS Multi-AZ, Backups & Replicas',
            level: 'intermediate',
            estimatedHours: 12,
            summary:
                'Architect relational databases for high availability, fast failover, read scalability, and verified disaster recovery without sacrificing connection stability.',
            keyPoints: [
                'Distinguish RDS Multi-AZ (synchronous replication to a hot standby in another AZ for HA and automatic 60–120s DNS failover) from Read Replicas (asynchronous replication for read scaling and cross-region DR).',
                'Handle failovers gracefully in applications by configuring connection pool retries, low DNS TTL caching, or placing Amazon RDS Proxy in front of connection-heavy serverless/microservice fleets.',
                'Manage automated backups, Point-in-Time Recovery (PITR) windows, KMS-encrypted cross-region snapshot copies, and regular restore drills to validate RTO and RPO.',
                'Customize engine behavior cleanly with version-controlled DB Parameter Groups (e.g., max_connections, slow query logs, pg_stat_statements) and track static vs dynamic parameters.',
                'Map AWS RDS Multi-AZ and Aurora patterns to GCP Cloud SQL High Availability and Cloud SQL read replicas.',
            ],
            commandsOrTools: [
                'aws rds describe-db-instances',
                'aws rds reboot-db-instance --force-failover',
                'aws rds describe-db-snapshots',
                'Amazon RDS Proxy',
                'Performance Insights',
            ],
        },
        {
            id: 'cloud-multi-account-privatelink',
            title: 'Multi-Account Architecture, VPC Endpoints & PrivateLink',
            level: 'intermediate',
            estimatedHours: 12,
            summary:
                'Isolate blast radius across organizational accounts and keep AWS API and cross-VPC traffic strictly on the private cloud backbone.',
            keyPoints: [
                'Structure multi-account AWS Organizations landing zones separating Management, Security/Audit, Log Archive, Shared Services, and Dev/Staging/Prod workload OUs.',
                'Enforce non-bypassable guardrails with Service Control Policies (SCPs) (e.g., region allow-lists, blocking CloudTrail disablement, denying root usage) and IAM Permission Boundaries.',
                'Deploy free Gateway VPC Endpoints for S3 and DynamoDB in every private route table so traffic never traverses NAT Gateways or the public internet.',
                'Use Interface VPC Endpoints (AWS PrivateLink) for private access to ECR, SSM, Secrets Manager, and KMS, and expose internal cross-account services privately without overlapping CIDR issues.',
                'Choose between VPC Peering (simple, low-cost, non-transitive) and AWS Transit Gateway (hub-and-spoke scale, centralized egress/inspection, hybrid Direct Connect/VPN routing).',
            ],
            commandsOrTools: [
                'aws organizations list-policies --filter SERVICE_CONTROL_POLICY',
                'aws ec2 create-vpc-endpoint',
                'aws ec2 describe-transit-gateways',
                'AWS PrivateLink',
                'AWS Control Tower',
            ],
        },
        {
            id: 'cloud-finops-cost-optimization',
            title: 'Cloud FinOps: Tagging, Commitments, Spot & Egress Control',
            level: 'intermediate',
            estimatedHours: 10,
            summary:
                'Operationalize the FinOps Inform-Optimize-Operate loop to attribute spend accurately, cut compute rates, and eliminate hidden networking and storage waste.',
            keyPoints: [
                'Establish mandatory cost allocation tags (Environment, Owner, Service, CostCenter) enforced via AWS Organizations Tag Policies and grouped with AWS Cost Categories.',
                'Layer rate optimization: cover 60–70% of predictable baseline compute with flexible 1-year Compute Savings Plans (applying across EC2, Fargate, and Lambda) before locking into narrower commitments.',
                'Run fault-tolerant, stateless, and batch workloads (CI runners, EKS worker pools via Karpenter) on Spot Instances diversified across multiple instance families and AZs.',
                'Audit high-leverage hidden costs: NAT Gateway data processing ($0.045/GB), cross-AZ traffic ($0.01/GB each way), unattached EBS volumes, orphaned Elastic IPs, and over-provisioned gp2 volumes (migrate to gp3).',
                'Automate AWS Budgets, Cost Anomaly Detection, and Compute Optimizer rightsizing reviews tied to business unit metrics (e.g., cost per 1,000 API requests).',
            ],
            commandsOrTools: [
                'aws ce get-cost-and-usage',
                'aws ce get-anomalies',
                'aws budgets describe-budgets',
                'AWS Compute Optimizer',
                'Infracost / Karpenter',
            ],
        },
    ],
    examples: [
        {
            id: 'cloud-iam-oidc-deploy',
            title: 'Keyless GitHub Actions OIDC Trust & Least-Privilege Deploy Policy',
            level: 'beginner',
            language: 'json',
            filename: 'iam-oidc-ci-deploy.json',
            description:
                'Replaces static AWS access keys in CI/CD with an OIDC trust policy locked to a single repository and main branch, paired with a scoped ECR and ECS deployment permissions policy.',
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
            id: 'cloud-s3-lifecycle-security',
            title: 'S3 TLS/KMS Bucket Policy & Cost-Optimizing Lifecycle Rules',
            level: 'beginner',
            language: 'json',
            filename: 's3-lifecycle-and-policy.json',
            description:
                'Enforces encrypted-in-transit and KMS-encrypted uploads while automating tiered transitions, noncurrent version cleanup, and aborted multipart upload cleanup.',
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
            id: 'cloud-cli-vpc-health-audit',
            title: 'AWS CLI Production Health, VPC Endpoint & FinOps Waste Audit',
            level: 'intermediate',
            language: 'bash',
            filename: 'aws-vpc-finops-audit.sh',
            description:
                'Operational audit script to spot missing S3 Gateway Endpoints on private route tables, unattached EBS volumes, legacy gp2 disks, unhealthy ALB targets, and top 30-day AWS cost drivers.',
            code: `#!/usr/bin/env bash
set -euo pipefail

REGION="\${AWS_REGION:-us-east-1}"
START_DATE="$(date -u -d '30 days ago' +%Y-%m-%d)"
END_DATE="$(date -u +%Y-%m-%d)"

echo "=== 1. Private Route Tables Routing via NAT Without S3 Gateway Endpoint ==="
aws ec2 describe-route-tables --region "$REGION" \\
    --query 'RouteTables[?Routes[?NatGatewayId!=null] && !Routes[?starts_with(DestinationPrefixListId || \`\`, \`pl-\`)]].{RouteTableId:RouteTableId,VpcId:VpcId}' \\
    --output table

echo "=== 2. Unattached EBS Volumes (Orphaned Spend) ==="
aws ec2 describe-volumes --region "$REGION" \\
    --filters Name=status,Values=available \\
    --query 'Volumes[].{ID:VolumeId,SizeGB:Size,Type:VolumeType,AZ:AvailabilityZone}' \\
    --output table

echo "=== 3. Legacy gp2 Volumes Eligible for gp3 Migration ==="
aws ec2 describe-volumes --region "$REGION" \\
    --filters Name=volume-type,Values=gp2 \\
    --query 'Volumes[].{ID:VolumeId,SizeGB:Size,State:State}' \\
    --output table

echo "=== 4. Unhealthy Targets Across Application Load Balancers ==="
for tg_arn in $(aws elbv2 describe-target-groups --region "$REGION" --query 'TargetGroups[].TargetGroupArn' --output text); do
    aws elbv2 describe-target-health --region "$REGION" --target-group-arn "$tg_arn" \\
        --query "TargetHealthDescriptions[?TargetHealth.State!='healthy'].{TG:'$tg_arn',Target:Target.Id,State:TargetHealth.State,Reason:TargetHealth.Reason}" \\
        --output table
done

echo "=== 5. Top Services by Unblended Cost (Last 30 Days) ==="
aws ce get-cost-and-usage \\
    --time-period "Start=\${START_DATE},End=\${END_DATE}" \\
    --granularity MONTHLY \\
    --metrics UnblendedCost \\
    --group-by Type=DIMENSION,Key=SERVICE \\
    --query 'ResultsByTime[].Groups[?to_number(Metrics.UnblendedCost.Amount) > \`50\`].[Keys[0], Metrics.UnblendedCost.Amount]' \\
    --output table`,
        },
        {
            id: 'cloud-finops-budget-anomaly',
            title: 'FinOps Forecasted Budget Alert & Organizations Tag Policy',
            level: 'intermediate',
            language: 'json',
            filename: 'finops-budget-and-tag-policy.json',
            description:
                'Combines an AWS Budget (alerting at 85% forecasted and 100% actual monthly spend) with an AWS Organizations Tag Policy enforcing standardized cost allocation tags.',
            code: `{
    "AwsBudget": {
        "BudgetName": "prod-platform-monthly-cap",
        "BudgetLimit": {
            "Amount": "15000",
            "Unit": "USD"
        },
        "BudgetType": "COST",
        "TimeUnit": "MONTHLY",
        "CostFilters": {
            "TagKeyValue": [
                "user:Environment$prod"
            ]
        },
        "NotificationsWithSubscribers": [
            {
                "Notification": {
                    "NotificationType": "FORECASTED",
                    "ComparisonOperator": "GREATER_THAN",
                    "Threshold": 85,
                    "ThresholdType": "PERCENTAGE"
                },
                "Subscribers": [
                    {
                        "SubscriptionType": "SNS",
                        "Address": "arn:aws:sns:us-east-1:123456789012:finops-alerts"
                    }
                ]
            },
            {
                "Notification": {
                    "NotificationType": "ACTUAL",
                    "ComparisonOperator": "GREATER_THAN",
                    "Threshold": 100,
                    "ThresholdType": "PERCENTAGE"
                },
                "Subscribers": [
                    {
                        "SubscriptionType": "EMAIL",
                        "Address": "platform-finops@acme.example"
                    }
                ]
            }
        ]
    },
    "OrganizationsTagPolicy": {
        "tags": {
            "Environment": {
                "tag_key": {
                    "@@assign": "Environment"
                },
                "tag_value": {
                    "@@assign": [
                        "dev",
                        "staging",
                        "prod"
                    ]
                },
                "enforced_for": {
                    "@@assign": [
                        "ec2:instance",
                        "ec2:volume",
                        "rds:db",
                        "s3:bucket"
                    ]
                }
            },
            "CostCenter": {
                "tag_key": {
                    "@@assign": "CostCenter"
                },
                "tag_value": {
                    "@@assign": [
                        "CC-*"
                    ]
                },
                "enforced_for": {
                    "@@assign": [
                        "ec2:instance",
                        "rds:db",
                        "s3:bucket"
                    ]
                }
            },
            "Owner": {
                "tag_key": {
                    "@@assign": "Owner"
                }
            }
        }
    }
}`,
        },
    ],
    labs: [
        {
            title: 'Deploy a Hardened Multi-AZ Web Tier with Keyless IAM & S3 Lifecycle',
            level: 'beginner',
            duration: '2–3 hours',
            objective:
                'Build a fault-tolerant 2-AZ AWS architecture with strict network isolation, zero SSH keys or static IAM credentials, an Auto Scaling Group behind an ALB, and a lifecycle-managed encrypted S3 bucket.',
            steps: [
                'Create a VPC (10.20.0.0/16) with DNS hostnames enabled, two public subnets across az-a/az-b (route 0.0.0.0/0 -> Internet Gateway), and two private subnets across az-a/az-b (route 0.0.0.0/0 -> NAT Gateway).',
                'Create chained Security Groups: alb-sg allows inbound 80/443 from 0.0.0.0/0; app-sg allows inbound 8080 ONLY from alb-sg and zero port 22 rules.',
                'Create an IAM Role and Instance Profile attaching AmazonSSMManagedInstanceCore plus a custom least-privilege inline policy granting s3:PutObject only to your lab bucket.',
                'Create an EC2 Launch Template enforcing IMDSv2 (HttpTokens=required), attaching the Instance Profile and user data that starts a lightweight HTTP health endpoint on port 8080.',
                'Deploy an Application Load Balancer in the public subnets forwarding to an Auto Scaling Group (min 2, desired 2, max 4) in the private subnets.',
                'Create an S3 bucket with Block Public Access enabled, default SSE-KMS encryption, versioning enabled, and a lifecycle rule transitioning objects to STANDARD_IA after 30 days and aborting incomplete multipart uploads after 7 days.',
            ],
            verification:
                'Verify ALB targets are healthy across both AZs (`aws elbv2 describe-target-health`), confirm curl to the ALB DNS returns HTTP 200 even after terminating one EC2 instance, connect to a private instance via `aws ssm start-session` without a bastion or SSH key, and verify `aws s3api get-bucket-lifecycle-configuration` and `aws s3api get-public-access-block`.',
        },
        {
            title: 'Eliminate NAT Gateway Egress Costs & Enforce FinOps Guardrails',
            level: 'intermediate',
            duration: '3–4 hours',
            objective:
                'Diagnose private-subnet AWS API traffic flowing through a NAT Gateway, re-route S3 and ECR traffic over private VPC Endpoints, and configure automated FinOps anomaly and budget alerts.',
            steps: [
                'From a private-subnet EC2 instance or container, download a 1 GB test object from S3 and pull a container image from ECR while VPC Flow Logs are enabled.',
                'Inspect CloudWatch metrics for `AWS/NATGateway` (`BytesOutToDestination` and `BytesInFromSource`) and confirm the S3/ECR transfers inflated NAT Gateway data processing volume.',
                'Create a free Gateway VPC Endpoint for `com.amazonaws.<region>.s3` and associate it with every private subnet route table.',
                'Create Interface VPC Endpoints (AWS PrivateLink) with `PrivateDnsEnabled=true` for `ecr.api`, `ecr.dkr`, and `sts`, locked down with a Security Group allowing TCP 443 only from the VPC CIDR.',
                'Configure an AWS Cost Anomaly Detection monitor (AWS Services dimension) and a monthly AWS Budget alerting at 80% forecasted spend via SNS.',
                'Re-run the S3 download and ECR pull from the private subnet and verify traffic now stays entirely on the AWS private backbone with zero NAT Gateway byte increase.',
            ],
            verification:
                'Confirm the S3 prefix list (`pl-*`) appears in private route tables via `aws ec2 describe-route-tables`, verify `dig +short api.ecr.<region>.amazonaws.com` resolves to a private `10.x.x.x` ENI IP inside the VPC, validate `AWS/NATGateway` `BytesOutToDestination` remains near zero during transfers, and check `aws budgets describe-budgets` shows ACTIVE.',
        },
    ],
    troubleshooting: [
        {
            id: 'cloud-ts-private-subnet-timeout',
            title: 'Private-Subnet Workloads Time Out Reaching S3, ECR, and Outbound HTTPS',
            level: 'beginner',
            symptom:
                'Newly launched EC2 instances or EKS/ECS tasks in private subnets fail with `i/o timeout` pulling images from ECR, cannot reach S3 or OS package repositories, and fail to register with AWS Systems Manager.',
            rootCause:
                'Private subnet route tables lack a valid `0.0.0.0/0` route to a NAT Gateway (or the NAT Gateway itself was mistakenly deployed in a private subnet instead of a public subnet with an IGW route), or private subnets rely on Interface VPC Endpoints whose Security Group blocks TCP 443 / lacks `PrivateDnsEnabled`.',
            diagnosticSteps: [
                'Inspect the private subnet route table with `aws ec2 describe-route-tables` to verify `0.0.0.0/0` points to an `available` NAT Gateway or that an S3 Gateway Endpoint prefix list exists.',
                'Check the NAT Gateway subnet route table to ensure the NAT Gateway sits in a PUBLIC subnet whose `0.0.0.0/0` points to an Internet Gateway (`igw-*`).',
                'Run VPC Reachability Analyzer from the workload ENI to the NAT Gateway or Interface VPC Endpoint ENI on TCP 443 to catch restrictive outbound Security Group or NACL rules (including missing ephemeral return ports 1024–65535 on NACLs).',
                'Verify VPC attributes `enableDnsSupport` and `enableDnsHostnames` are true if using PrivateLink Interface Endpoints with Private DNS.',
            ],
            resolution:
                'Recreate or move the NAT Gateway into a public subnet with an Elastic IP and IGW route, point private route tables to their same-AZ NAT Gateway, attach free S3/DynamoDB Gateway Endpoints, and allow TCP 443 from the workload SG to any Interface VPC Endpoint SGs.',
        },
        {
            id: 'cloud-ts-nat-gateway-bill-spike',
            title: 'Unexpected $3,200 Monthly NAT Gateway Data-Processing Bill Spike',
            level: 'intermediate',
            symptom:
                'Mid-month AWS Cost Anomaly Detection alerts that `EC2 - Other` spend jumped by over $3,000, dominated by `NatGateway-Bytes` ($0.045/GB) and `DataTransfer-Regional-Bytes` ($0.01/GB each way) shortly after scaling data pipelines and Kubernetes nodes.',
            rootCause:
                'Private-subnet Spark/Python ETL workers and EKS nodes were pulling terabytes of Parquet datasets from S3 and container layers from ECR (backed by S3) through a single NAT Gateway instead of a free S3 Gateway Endpoint, incurring both NAT per-GB processing fees and cross-AZ data transfer charges.',
            diagnosticSteps: [
                'Break down `EC2 - Other` in AWS Cost Explorer by `Usage Type` to isolate `NatGateway-Bytes`, `NatGateway-Hours`, and `DataTransfer-Regional-Bytes`.',
                'Query VPC Flow Logs (via CloudWatch Logs Insights or Athena) filtered by the NAT Gateway ENI to identify top source IPs (`srcaddr`) and destination IPs (`dstaddr`) by summed `bytes`.',
                'Cross-reference the top external `dstaddr` IPs against AWS `ip-ranges.json` to confirm whether traffic is targeting regional Amazon S3, DynamoDB, or ECR endpoints.',
                'Inspect private subnet route tables across all AZs to check whether multiple AZs share a single NAT Gateway (causing avoidable cross-AZ transfer fees) and whether S3 Gateway Endpoints are missing.',
            ],
            resolution:
                'Attach a free S3 Gateway VPC Endpoint (and DynamoDB Gateway Endpoint if used) to all private route tables immediately, cutting S3/ECR layer NAT processing costs to $0. Deploy per-AZ NAT Gateways for remaining public egress so traffic stays AZ-local, and evaluate Interface Endpoints where monthly NAT processing fees exceed the ~$7.20/AZ/month endpoint hourly charge.',
        },
        {
            id: 'cloud-ts-iam-explicit-deny',
            title: 'IAM AccessDenied Despite Permissive Identity Policy or AdministratorAccess',
            level: 'intermediate',
            symptom:
                'A CI/CD deployment role or engineer receives `AccessDenied` when creating resources or writing to S3/KMS, even though their attached IAM identity policy explicitly allows the action.',
            rootCause:
                'AWS IAM evaluates multiple policy layers simultaneously; an action fails if ANY layer contains an explicit Deny or if a mandatory intersection layer (Organization SCP, IAM Permission Boundary, Session Policy, VPC Endpoint Policy, or cross-account KMS/S3 Resource Policy) omits the Allow.',
            diagnosticSteps: [
                'Read the exact error text in CloudTrail or CLI output: phrases like `with an explicit deny in a service control policy`, `in a permissions boundary`, or `in a resource-based policy` pinpoint the blocking layer immediately.',
                'If the error includes an encoded authorization failure message, decode it with `aws sts decode-authorization-message --encoded-message <msg>`.',
                'Inspect the role for an attached Permission Boundary (`aws iam get-role`) and check the account OU Service Control Policies (`aws organizations list-policies-for-target`).',
                'For S3/KMS operations, verify the S3 Bucket Policy (e.g., `aws:SecureTransport` or KMS header requirements), the KMS Key Policy (cross-account principals require explicit grants in both IAM and the Key Policy), and any VPC Endpoint Policy attached to the S3 Gateway Endpoint.',
            ],
            resolution:
                'Align the missing Allow or condition across the blocking boundary: update the KMS Key Policy or S3 Bucket Policy for cross-account access, include required request tags/TLS headers mandated by SCPs, or request a scoped Permission Boundary update rather than disabling organizational guardrails.',
        },
    ],
    interviewQuestions: [
        {
            id: 'cloud-iq-sg-vs-nacl',
            level: 'beginner',
            question:
                'What is the difference between AWS Security Groups and Network ACLs (NACLs), and how do you use them in a production VPC?',
            answer:
                'Security Groups are stateful firewalls attached at the ENI/instance level that support only Allow rules; return traffic for an allowed request is automatically permitted, and rules can reference other Security Group IDs dynamically. NACLs are stateless firewalls attached at the subnet level that evaluate numbered Allow and Deny rules in order; because they are stateless, you must explicitly allow both inbound traffic and outbound return traffic (including ephemeral ports 1024–65535). In production, teams rely primarily on least-privilege Security Group chaining (ALB SG -> App SG -> DB SG) and reserve NACLs as coarse subnet guardrails or emergency IP-range blocks.',
            followUp:
                'If a teammate adds a NACL rule blocking a noisy IP range at rule #100 and suddenly outbound HTTPS calls from that subnet break, what likely went wrong?',
        },
        {
            id: 'cloud-iq-rds-multiaz-vs-replica',
            level: 'beginner',
            question:
                'Explain the difference between Amazon RDS Multi-AZ and Read Replicas. What happens to live application traffic during a Multi-AZ failover?',
            answer:
                'RDS Multi-AZ uses synchronous replication to a standby instance in another Availability Zone purely for high availability and automatic failover—the standby cannot serve read queries (except in newer Multi-AZ DB Cluster configurations). Read Replicas use asynchronous replication to scale read-heavy workloads or provide cross-region disaster recovery, and can be manually promoted to standalone primaries. During a Multi-AZ failover, RDS automatically updates the database DNS CNAME record to the standby IP within roughly 60–120 seconds; existing TCP connections drop immediately, so applications must use connection pooling with retry/backoff logic and respect short DNS TTLs rather than caching resolved IPs indefinitely.',
            followUp:
                'How does Amazon RDS Proxy change connection handling and failover recovery time for Lambda or high-concurrency microservices?',
        },
        {
            id: 'cloud-iq-nat-vs-endpoints-finops',
            level: 'intermediate',
            question:
                'Your AWS bill unexpectedly jumped by $4,000/month under EC2-Other (NatGateway-Bytes and Regional-Bytes). Walk through how you diagnose the root cause and fix it permanently.',
            answer:
                'First, slice EC2-Other by UsageType in Cost Explorer to confirm whether the spike is NAT Gateway processing ($0.045/GB) or cross-AZ transfer ($0.01/GB each way). Second, query VPC Flow Logs for the NAT Gateway ENI in Athena or CloudWatch Logs Insights to find the top source ENIs and destination IPs, matching destinations against AWS ip-ranges.json. If traffic is going to S3 or DynamoDB (including ECR image layers stored in S3), attach free Gateway VPC Endpoints to every private route table immediately. For remaining cross-AZ NAT traffic, deploy one NAT Gateway per AZ so private subnets route locally, and evaluate PrivateLink Interface Endpoints only where monthly per-GB NAT savings outweigh the ~$7.20/AZ/month Interface Endpoint hourly fee.',
            followUp:
                'At roughly how many gigabytes per month of traffic to a single AWS API (like CloudWatch Logs or Secrets Manager) in 2 AZs does an Interface VPC Endpoint become cheaper than routing through a NAT Gateway?',
        },
        {
            id: 'cloud-iq-multi-account-iam-guardrails',
            level: 'intermediate',
            question:
                'How would you design AWS multi-account structure and IAM governance so engineering teams can deploy autonomously in non-prod without risking production or leaking static credentials?',
            answer:
                'Use AWS Organizations to separate workloads into dedicated accounts per environment and domain (Management, Security/Log Archive, Shared Services, Dev, Staging, Prod) rather than sharing one account with tag-only isolation. Enforce preventative guardrails via Service Control Policies (restrict allowed regions, protect CloudTrail/GuardDuty, block root user actions) and attach IAM Permission Boundaries to delegated developer roles so teams can create workload roles without escalating privileges. Eliminate static IAM user keys completely: use AWS IAM Identity Center (SSO) with short-lived sessions for humans and OIDC federation (GitHub Actions/GitLab) with tightly scoped repo/branch sub conditions for CI/CD deployments.',
            followUp:
                'Why is trusting `repo:org/*` in a GitHub Actions OIDC trust policy dangerous, and how do you lock it down for production deployments?',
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
            title: 'Amazon VPC User Guide',
            url: 'https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html',
            type: 'docs',
            description:
                'Authoritative reference on VPC CIDR design, route tables, NAT Gateways, Security Groups, NACLs, VPC Flow Logs, and PrivateLink/VPC Endpoints.',
        },
        {
            title: 'FinOps Foundation Framework',
            url: 'https://www.finops.org/framework/',
            type: 'spec',
            description:
                'Industry-standard FinOps operating model covering the Inform, Optimize, and Operate phases, tagging allocation, commitment strategy, and unit economics.',
        },
        {
            title: 'Google Cloud Architecture Center',
            url: 'https://cloud.google.com/architecture',
            type: 'docs',
            description:
                'Reference architectures, multi-cloud design patterns, and GCP equivalents for VPC networking, Cloud IAM, Cloud SQL HA, and cost optimization.',
        },
        {
            title: 'AWS IAM Security Best Practices',
            url: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html',
            type: 'docs',
            description:
                'Official best practices for least-privilege permissions, temporary credentials via STS and OIDC, permission boundaries, and IAM Access Analyzer.',
        },
    ],
};
