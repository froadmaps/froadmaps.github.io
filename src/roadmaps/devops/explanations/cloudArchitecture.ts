import type { TopicExplanation } from '../../../types/explanation';

export const cloudArchitectureExplanation: TopicExplanation = {
    topicId: 'cloud-architecture',
    title: 'Cloud Architecture & FinOps Deep Dive',
    subtitle:
        'IAM policy evaluation, VPC routing, Multi-AZ high availability, and cloud unit economics',
    readingTimeMinutes: 16,
    mentalModel:
        'Think of modern cloud architecture as four layered, software-defined boundaries rather than rented virtual machines. First is the Identity Boundary (IAM, STS, SCPs, and RCPs), which turns every API call into an authenticated, least-privilege transaction with short-lived credentials. Second is the Network Isolation Boundary (VPCs, subnets, route tables, security groups, and private endpoints), which defines exact packet paths and keeps compute and databases off the public internet. Third is the Blast-Radius Boundary (multi-account isolation and Multi-AZ fault domains), which ensures a single instance crash, deployment mistake, or Availability Zone outage degrades gracefully instead of causing downtime. Fourth is the Unit Economics Boundary (FinOps), which treats every NAT Gateway gigabyte, cross-AZ hop, unattached EBS volume, and compute family choice as an engineering variable tied directly to cost per customer request.',
    architectureFlow: {
        title: 'Production Multi-AZ VPC Reference Architecture',
        caption:
            'Public entrypoints stay in public subnets; application compute and databases live in private subnets with free S3 Gateway Endpoint routing.',
        ascii: `[Internet]
    |
    v
[Route 53 + CloudFront]  (TLS edge, WAF, static caching)
    |
    v
+------------------------ VPC: 10.0.0.0/16 ------------------------+
|                                                                  |
|  Public Subnets (AZ-a / AZ-b)  --> Route: 0.0.0.0/0 -> [IGW]     |
|  +---------------------------+  +-----------------------------+  |
|  | Application Load Balancer |  | NAT Gateway (1 per AZ)      |  |
|  +-------------+-------------+  +--------------+--------------+  |
|                |                               ^                 |
|                v (HTTP/HTTPS from ALB SG)      | (Outbound API)  |
|  Private App Subnets (AZ-a / AZ-b)             |                 |
|  +---------------------------+  +--------------+--------------+  |
|  | ASG / EKS Nodes (AZ-a)    |  | ASG / EKS Nodes (AZ-b)      |  |
|  +-------------+-------------+  +--------------+--------------+  |
|                |                               |                 |
|                +---------------+---------------+                 |
|                | (SQL: 5432)   | (Prefix List: pl-s3)            |
|                v               v                                 |
|  Private DB Subnets            [S3 Gateway Endpoint]             |
|  +---------------------------+ (Free: $0/hr, $0/GB over          |
|  | RDS Primary <-> Standby   |  AWS internal backbone)           |
|  | (AZ-a)  sync  (AZ-b)      |                                   |
|  +---------------------------+                                   |
+------------------------------------------------------------------+`,
    },
    sections: [
        {
            id: 'iam-evaluation-and-boundaries',
            title: 'IAM Evaluation Order, Roles, STS & Least-Privilege Boundaries',
            level: 'beginner',
            summary:
                'How AWS evaluates every API request across explicit denies, organization guardrails, boundaries, and short-lived STS sessions.',
            paragraphs: [
                'Every action in AWS—whether launched from the CLI, Terraform, an EKS pod, or a Lambda function—is an HTTP API call signed with SigV4 and evaluated against a strict default-deny policy engine. An explicit Deny in any applicable policy terminates evaluation immediately and can never be overridden by an Allow anywhere else. If no explicit Deny matches, AWS checks organization-level guardrails: Service Control Policies (SCPs), which cap what member-account principals can do, and Resource Control Policies (RCPs), which cap what actions can target resources inside your organization. Neither SCPs nor RCPs grant permissions on their own; they only establish an upper ceiling.',
                'Below organization guardrails, AWS evaluates Resource-Based Policies (such as S3 bucket policies, KMS key policies, and IAM role trust policies), Identity-Based Policies attached to the calling role or user, Permissions Boundaries, and dynamic STS Session Policies. Within a single account, an explicit Allow from either an identity policy or a resource policy can permit an action—unless constrained by an SCP, RCP, Permissions Boundary, or Session Policy, in which case the effective permission is the intersection of all ceilings. Across two different AWS accounts, both the caller identity policy and the target resource policy (or assumed role trust policy) must explicitly allow the request.',
                'Production environments avoid long-lived IAM users and static access keys altogether. Human engineers authenticate via IAM Identity Center (SSO) into scoped roles, CI/CD pipelines federate via OIDC (for example, GitHub Actions exchanging a signed JWT for temporary credentials via sts:AssumeRoleWithWebIdentity), and workloads obtain short-lived tokens through EC2 Instance Metadata Service v2 (IMDSv2) or EKS Pod Identity / IRSA. When delegating role creation to application teams, platform teams attach a Permissions Boundary so developers can create service roles without ever escalating privileges to admin or disabling security controls.',
            ],
            keyTakeaways: [
                'Default is Implicit Deny; an Explicit Deny in any policy layer wins unconditionally.',
                'SCPs, RCPs, Permissions Boundaries, and Session Policies never grant access—they filter the maximum allowed intersection.',
                'Cross-account access requires an explicit Allow on both sides: the caller account identity policy and the target resource or trust policy.',
                'Prefer temporary STS credentials (SSO, OIDC federation, IMDSv2, EKS Pod Identity) over static IAM user access keys.',
            ],
            diagram: {
                title: 'AWS IAM Policy Evaluation Logic (Within Account)',
                caption:
                    'Any explicit Deny short-circuits immediately; all active guardrails and boundaries must permit the request.',
                ascii: `Request (Principal + Action + Resource + Context)
   |
   v
[1. Explicit Deny across ALL policies?] --YES--> DENY (Immediate)
   | NO
   v
[2. Org SCP & RCP allow?] ----------------NO---> IMPLICIT DENY
   | YES
   v
[3. Resource-based policy allows?] --YES (same-acct)--> ALLOW*
   | NO (or cross-account)
   v
[4. Identity policy allows?] -------------NO---> IMPLICIT DENY
   | YES
   v
[5. Permissions Boundary & Session Policy allow?] --NO--> DENY
   | YES
   v
  ALLOW   (*Still subject to SCP/RCP & explicit deny checks)`,
            },
            example: {
                title: 'Scoped GitHub Actions OIDC Trust Policy with Condition Guardrails',
                language: 'json',
                code: `{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "AllowGitHubMainBranchDeploy",
            "Effect": "Allow",
            "Principal": {
                "Federated": "arn:aws:iam::123456789012:oidc-provider/token.actions.githubusercontent.com"
            },
            "Action": "sts:AssumeRoleWithWebIdentity",
            "Condition": {
                "StringEquals": {
                    "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
                    "token.actions.githubusercontent.com:sub": "repo:acme/payments-api:ref:refs/heads/main"
                }
            }
        }
    ]
}`,
                walkthrough:
                    'Instead of storing long-lived AWS_SECRET_ACCESS_KEY secrets in CI, this role trust policy accepts only short-lived OIDC tokens minted for the exact main branch of acme/payments-api. Even if a fork or feature branch triggers a workflow, the sub claim mismatch causes STS to reject the AssumeRoleWithWebIdentity call.',
            },
        },
        {
            id: 'vpc-networking-routing-endpoints',
            title: 'VPC Networking: Subnets, Route Tables, NAT vs VPC Endpoints',
            level: 'beginner',
            summary:
                'How packets actually traverse a VPC, what makes a subnet public or private, and how VPC Endpoints bypass costly NAT Gateways.',
            paragraphs: [
                'A Virtual Private Cloud (VPC) is a logically isolated software-defined network defined by a CIDR block such as 10.0.0.0/16 (65,536 IPv4 addresses) that spans all Availability Zones in a region. Subnets carve that CIDR into AZ-scoped ranges. Crucially, a subnet is not "public" or "private" because of a checkbox or naming convention—it is determined purely by its attached Route Table. A public subnet has a default route (0.0.0.0/0) pointing to an Internet Gateway (IGW) and hosts edge components that need public IPs, such as Application Load Balancers and NAT Gateways. A private subnet has no route to an IGW; its default route points either to a NAT Gateway (for outbound-only internet access) or nowhere at all (for strictly isolated database subnets).',
                'Security at the packet layer combines two complementary mechanisms: Security Groups (SGs) and Network ACLs (NACLs). Security Groups attach to Elastic Network Interfaces (ENIs), support allow-only rules, and are stateful—meaning return traffic for an allowed inbound connection is automatically permitted regardless of outbound rules. Even better, SGs can reference another SG ID as a source (for example, allowing port 5432 on the RDS SG solely from the App SG) so firewall rules survive IP churn during autoscaling. NACLs operate at the subnet boundary, evaluate numbered allow and deny rules in order, and are stateless—requiring explicit inbound and outbound ephemeral port (1024-65535) rules.',
                'A critical architectural distinction is how private subnets reach AWS services like S3, DynamoDB, ECR, Secrets Manager, and SSM. Without VPC Endpoints, those API calls leave the private subnet, hit a NAT Gateway, and incur ~$0.045/GB in NAT data processing charges plus hourly gateway fees. Gateway Endpoints (available for Amazon S3 and DynamoDB) inject a prefix-list route directly into your private route table and route traffic over the AWS backbone for $0/hour and $0/GB. Interface Endpoints (powered by AWS PrivateLink) drop ENIs with private IPs into your subnets for dozens of other AWS services (such as ECR, STS, KMS, and CloudWatch Logs) at roughly $0.01/hour per AZ plus ~$0.01/GB—often cheaper and far more secure than NAT for high-throughput internal traffic.',
            ],
            keyTakeaways: [
                'A subnet is public only if its route table has a 0.0.0.0/0 route to an Internet Gateway (IGW) and instances receive public IPs.',
                'Chain Security Groups by ID (ALB SG -> App SG -> RDS SG) instead of hardcoding CIDR ranges so rules scale cleanly.',
                'Always attach free VPC Gateway Endpoints for S3 and DynamoDB in private route tables to keep traffic private and eliminate NAT fees.',
                'Evaluate Interface Endpoints (PrivateLink) by volume: ~$0.01/GB beats NAT Gateway ~$0.045/GB at scale, but dozens of idle endpoints add up in hourly fees.',
            ],
            example: {
                title: 'Private App Subnet Route Table (Longest-Prefix Match Order)',
                language: 'text',
                code: `Destination        Target                  Purpose
----------------------------------------------------------------------------
10.0.0.0/16        local                   Intra-VPC traffic (cannot delete)
pl-63a5400a (S3)   vpce-0a1b2c3d4e5f67890  Free S3 Gateway Endpoint (AWS backbone)
pl-02cd2c6b (DDB)  vpce-0f9e8d7c6b5a43210  Free DynamoDB Gateway Endpoint
0.0.0.0/0          nat-0abc123def4567890   AZ-local NAT GW for external APIs`,
                walkthrough:
                    'VPC route tables use longest-prefix match. When an app pod in 10.0.10.42 uploads an artifact to S3, the S3 managed prefix list (pl-63a5400a) is more specific than 0.0.0.0/0, so packets go straight to the free Gateway Endpoint instead of paying $0.045/GB through the NAT Gateway. Pointing each AZ private route table to its own AZ-local NAT Gateway also avoids cross-AZ data transfer fees and removes single-AZ blast radius.',
            },
        },
        {
            id: 'multi-az-high-availability',
            title: 'High Availability Architecture: Multi-AZ Compute, ALB & RDS',
            level: 'intermediate',
            summary:
                'Designing stateless compute tiers and synchronous relational databases that survive instance crashes and full Availability Zone failures.',
            paragraphs: [
                'Availability Zones (AZs) within an AWS Region are physically separate data centers with independent power, cooling, and networking, linked by low-latency redundant fiber (typically < 2 ms RTT). High availability starts by treating every single compute node and every single AZ as disposable. An Application Load Balancer (ALB) spans at least two public subnets across distinct AZs, terminates TLS, executes HTTP health checks against backend targets, and automatically stops routing to unhealthy nodes. Behind the ALB, an Auto Scaling Group (ASG) or EKS Managed Node Group spreads stateless replicas evenly across AZs, replacing failed instances automatically and scaling horizontally on request latency, queue depth, or CPU utilization.',
                'For stateful relational databases, Amazon RDS Multi-AZ deployments provide automatic failover without requiring manual intervention. RDS provisions a primary DB instance in AZ-a and a warm standby in AZ-b, replicating every committed write synchronously to both instances before acknowledging the transaction to the client (ensuring RPO approaches zero). If the primary instance, its underlying storage, or the entire AZ fails, RDS detects the outage, promotes the standby in AZ-b to primary, and updates the DNS CNAME record for the database endpoint. Typical failover takes 60 to 120 seconds for Multi-AZ DB instances (and under 35 seconds for Multi-AZ DB Clusters with readable standbys or Aurora).',
                'High availability on paper still fails in production if connection handling, NAT redundancy, or capacity headroom are overlooked. Applications must use low DNS TTL caching (never caching resolved RDS IPs forever in the JVM or connection pool) and implement exponential backoff with jitter on transient connection resets during failover. Likewise, a single NAT Gateway in AZ-a becomes a silent single point of failure for outbound APIs if AZ-a goes down; production VPCs deploy one NAT Gateway per AZ and keep enough spare compute headroom (the N+1 rule across AZs—for example, running at <= 50% capacity per AZ in a 2-AZ setup or <= 66% in a 3-AZ setup) so surviving zones absorb the full load immediately.',
            ],
            keyTakeaways: [
                'Deploy ALBs, NAT Gateways, and stateless compute across at least two (ideally three) Availability Zones with N+1 headroom.',
                'RDS Multi-AZ uses synchronous replication for durability and flips the endpoint CNAME on failover (~60-120s); configure pools to reconnect cleanly.',
                'Keep application tiers stateless by externalizing sessions to ElastiCache/Redis and files to S3 so any node can be terminated safely.',
                'Avoid pinning all private subnets to a single NAT Gateway; an AZ failure will blackhole outbound traffic for healthy workloads in other AZs.',
            ],
            diagram: {
                title: 'Multi-AZ Traffic Distribution & RDS Synchronous Failover',
                caption:
                    'ALB balances requests across AZs while RDS replicates writes synchronously to a warm standby in another AZ.',
                ascii: `                  [Route 53 / ALB DNS]
                   /                \\
         AZ-a (Healthy)          AZ-b (Healthy)
       +----------------+      +----------------+
       | ALB Node (a)   |      | ALB Node (b)   |
       +-------+--------+      +--------+-------+
               |  (Cross-Zone LB)       |
       +-------v--------+      +--------v-------+
       | ASG / Pods (a) |      | ASG / Pods (b) |
       +-------+--------+      +--------+-------+
               \\                        /
                \\  db.prod.internal    /
                 v (CNAME flips ~60s) v
       +----------------+      +----------------+
       | RDS Primary    | ===> | RDS Standby    |
       | (AZ-a)         | sync | (AZ-b)         |
       +----------------+      +----------------+`,
            },
            example: {
                title: 'Terraform Target Group Health Check & Deregistration Tuning',
                language: 'hcl',
                code: `resource "aws_lb_target_group" "api" {
    name                 = "payments-api-tg"
    port                 = 8080
    protocol             = "HTTP"
    vpc_id               = aws_vpc.main.id
    target_type          = "ip"
    deregistration_delay = 30

    health_check {
        path                = "/healthz/ready"
        matcher             = "200"
        interval            = 15
        timeout             = 5
        healthy_threshold   = 2
        unhealthy_threshold = 2
    }
}`,
                walkthrough:
                    'Using a dedicated readiness endpoint (/healthz/ready) with a 15-second interval and threshold of 2 removes failing tasks within ~30 seconds without flapping. Setting deregistration_delay to 30 seconds (down from the 300-second default) speeds up rolling deployments while still giving in-flight HTTP requests time to drain gracefully.',
            },
        },
        {
            id: 'cloud-finops-cost-levers',
            title: 'Cloud FinOps: Data Egress Traps, Right-Sizing & Commitment Models',
            level: 'intermediate',
            summary:
                'Controlling the four biggest cloud bill multipliers: hidden network transfer fees, compute over-provisioning, storage sprawl, and discount commitments.',
            paragraphs: [
                'Cloud bills rarely explode from a single obvious line item; they grow through compounding architectural defaults. Network data transfer is the most notorious hidden multiplier. Internet egress from AWS costs ~$0.09/GB after free tiers, NAT Gateways charge ~$0.045/GB processed plus ~$33/month per AZ, and cross-AZ data transfer between EC2/EKS nodes or chatty microservices costs $0.01/GB each way ($0.02/GB round-trip). Serving static assets through CloudFront (which includes generous free egress and lower per-GB tiers), using S3/DynamoDB Gateway Endpoints, enabling Kubernetes Topology Aware Routing for chatty services, and compressing telemetry logs before ingestion frequently cuts network spend by 40% to 70%.',
                'The second major FinOps lever is compute and storage hygiene. Teams routinely over-provision EC2 instances and RDS classes by 2x to 4x based on peak guesses rather than P95 telemetry. Migrating compatible workloads from x86 (m6i/c6i) to ARM-based AWS Graviton (m7g/c7g/r7g) delivers ~20% lower unit cost and higher price-performance. On the storage side, migrating legacy EBS gp2 volumes to gp3 saves ~20% immediately while decoupling baseline 3,000 IOPS from disk size, and adding S3 Lifecycle policies (Intelligent-Tiering or Glacier Instant Retrieval) plus automated cleanup of unattached EBS volumes and stale snapshots prevents silent month-over-month storage creep.',
                'Once workloads are right-sized and tagged (env, service, owner, cost-center), layer purchasing commitments onto the predictable baseline. Compute Savings Plans cover EC2, Fargate, and Lambda across instance families and regions with 1-year or 3-year discounts (typically 25% to 66% off On-Demand) while preserving architectural agility. Reserve RDS and ElastiCache steady-state nodes with Reserved Instances, and run fault-tolerant batch jobs, CI runners, or stateless workers on Spot Instances (up to 70% to 90% discount) backed by multi-instance-family diversification and interruption handlers. The golden FinOps rule: optimize architecture and right-size first, then commit—never buy a 3-year Savings Plan to lock in waste.',
            ],
            keyTakeaways: [
                'Audit Data Transfer costs first: S3 Gateway Endpoints, CloudFront caching, and AZ-local routing eliminate the steepest silent surcharges.',
                'Right-size before committing: use AWS Compute Optimizer, migrate EBS gp2 -> gp3, and adopt Graviton instances before purchasing Savings Plans.',
                'Match pricing models to workload shape: Savings Plans for steady baseline, On-Demand for unpredictable spikes, Spot for interruptible batch/CI.',
                'Enforce mandatory cost-allocation tags (env, team, service) in IaC and set AWS Budgets anomaly alerts so spend regressions surface within 24 hours.',
            ],
            example: {
                title: 'Monthly NAT Gateway vs S3 Gateway Endpoint Cost Comparison (50 TB/mo)',
                language: 'text',
                code: `Scenario: EKS cluster pulls/pushes 50 TB/month to S3 across 2 AZs

Option A — Traffic routed via 2 NAT Gateways (No S3 Gateway Endpoint):
  Hourly fee:     2 AZs x $0.045/hr x 730 hrs  =    $65.70 / month
  Data processed: 50,000 GB x $0.045/GB        = $2,250.00 / month
  Total:                                         $2,315.70 / month

Option B — Free S3 Gateway Endpoint attached to private route tables:
  Hourly fee:     $0.00                        =      $0.00 / month
  Data processed: 50,000 GB x $0.00/GB         =      $0.00 / month
  Total:                                              $0.00 / month
  Savings:                                       $27,788.40 / year`,
                walkthrough:
                    'A single missing route table association for an S3 Gateway Endpoint turns free intra-region S3 traffic into a $27,000+/year NAT processing bill. Checking VPC route tables and AWS Cost Explorer for NatGateway-Bytes is one of the fastest high-ROI FinOps audits you can run.',
            },
        },
    ],
    commandCheatsheet: [
        {
            id: 'sts-get-caller-identity',
            command: 'aws sts get-caller-identity',
            category: 'IAM & Identity',
            level: 'beginner',
            description:
                'Returns the active AWS Account ID, IAM User/Role ID, and exact ARN currently authenticated by your CLI session.',
            flags: [
                {
                    flag: '--profile <name>',
                    meaning: 'Run using a specific named profile from ~/.aws/config (e.g., prod-readonly).',
                },
                {
                    flag: '--output json|table',
                    meaning: 'Control formatting for scripts or quick human inspection.',
                },
            ],
            exampleOutput: `{
    "UserId": "AROA4EXAMPLE7Q2Z9X1Y2:alice@acme.io",
    "Account": "123456789012",
    "Arn": "arn:aws:sts::123456789012:assumed-role/AWSReservedSSO_PlatformAdmin_9f8e7d6c/alice@acme.io"
}`,
            whenToUse:
                'Run immediately before any Terraform apply, kubectl switch, or CLI mutation to confirm you are targeting the right AWS account and assumed role.',
        },
        {
            id: 'iam-simulate-principal-policy',
            command:
                'aws iam simulate-principal-policy --policy-source-arn arn:aws:iam::123456789012:role/PaymentsApiRole --action-names s3:GetObject s3:PutObject --resource-arns arn:aws:s3:::acme-prod-ledger/2026/*',
            category: 'IAM & Identity',
            level: 'intermediate',
            description:
                'Dry-runs the AWS IAM policy engine for a role or user against specific actions, resources, and optional context keys without mutating live resources.',
            flags: [
                {
                    flag: '--policy-source-arn <arn>',
                    meaning: 'IAM role or user ARN whose attached identity policies and boundaries are evaluated.',
                },
                {
                    flag: '--action-names <actions...>',
                    meaning: 'Space-separated list of IAM actions to test (e.g., s3:GetObject kms:Decrypt).',
                },
                {
                    flag: '--resource-arns <arns...>',
                    meaning: 'Target resource ARNs to evaluate against policy Resource blocks.',
                },
                {
                    flag: '--context-entries <entries>',
                    meaning: 'Simulate Condition keys like aws:SourceVpce, aws:MultiFactorAuthPresent, or aws:PrincipalTag.',
                },
            ],
            exampleOutput: `{
    "EvaluationResults": [
        {
            "EvalActionName": "s3:GetObject",
            "EvalResourceName": "arn:aws:s3:::acme-prod-ledger/2026/*",
            "EvalDecision": "allowed",
            "MatchedStatements": [
                { "SourcePolicyId": "PaymentsLedgerReadOnly" }
            ]
        },
        {
            "EvalActionName": "s3:PutObject",
            "EvalResourceName": "arn:aws:s3:::acme-prod-ledger/2026/*",
            "EvalDecision": "explicitDeny",
            "PermissionsBoundaryDecisionDetail": {
                "AllowedByPermissionsBoundary": false
            }
        }
    ]
}`,
            whenToUse:
                'Use when debugging AccessDenied errors to pinpoint whether an action failed due to an implicit deny, explicit deny, missing condition, or permissions boundary.',
        },
        {
            id: 'ec2-describe-route-tables',
            command:
                "aws ec2 describe-route-tables --filters Name=vpc-id,Values=vpc-0a1b2c3d4e5f67890 --query 'RouteTables[*].{RT:RouteTableId,Subnets:Associations[*].SubnetId,Routes:Routes[*].[DestinationCidrBlock||DestinationPrefixListId,GatewayId||NatGatewayId]}' --output table",
            category: 'VPC & Compute',
            level: 'beginner',
            description:
                'Inspects VPC route tables, associated subnets, and active routes (IGW, NAT Gateway, Transit Gateway, and Gateway Endpoints).',
            flags: [
                {
                    flag: '--filters Name=vpc-id,Values=<id>',
                    meaning: 'Restrict output to a single VPC.',
                },
                {
                    flag: '--query <jmespath>',
                    meaning: 'Project only route table IDs, subnet associations, and route targets.',
                },
                {
                    flag: '--output table',
                    meaning: 'Render a readable ASCII table for quick route verification.',
                },
            ],
            exampleOutput: `----------------------------------------------------------
|                   DescribeRouteTables                  |
+------------------------+-------------------------------+
|  RT: rtb-0f123456789ab | Subnets: subnet-0aaa1111      |
|  10.0.0.0/16           | local                         |
|  pl-63a5400a           | vpce-0a1b2c3d4e5f67890        |
|  0.0.0.0/0             | nat-0abc123def4567890         |
+------------------------+-------------------------------+`,
            whenToUse:
                'Use to verify whether a subnet is truly private, confirm AZ-local NAT Gateway routing, or check whether free S3/DynamoDB Gateway Endpoints are attached.',
        },
        {
            id: 'ec2-describe-security-groups',
            command:
                "aws ec2 describe-security-groups --filters Name=ip-permission.cidr,Values=0.0.0.0/0 --query 'SecurityGroups[*].{SG:GroupId,Name:GroupName,OpenPorts:IpPermissions[?IpRanges[?CidrIp==`0.0.0.0/0`]].[FromPort,ToPort,IpProtocol]}' --output table",
            category: 'VPC & Compute',
            level: 'beginner',
            description:
                'Audits Security Groups across the region, filtering for rules that allow inbound traffic from 0.0.0.0/0.',
            flags: [
                {
                    flag: '--filters Name=ip-permission.cidr,Values=0.0.0.0/0',
                    meaning: 'Match any Security Group with at least one world-open IPv4 ingress rule.',
                },
                {
                    flag: '--group-ids <sg-id>',
                    meaning: 'Inspect a specific Security Group in full detail.',
                },
            ],
            exampleOutput: `----------------------------------------------------
|              DescribeSecurityGroups              |
+-----------------------+--------------------------+
|  SG                   |  Name                    |
+-----------------------+--------------------------+
|  sg-0123456789abcdef0 |  prod-public-alb-sg      |
|    OpenPorts: [443, 443, "tcp"]                  |
+-----------------------+--------------------------+`,
            whenToUse:
                'Run during security reviews or incident triage to confirm that only edge ALBs expose port 443 to the internet and no SSH (22) or DB (5432/3306) ports are open.',
        },
        {
            id: 'elbv2-describe-target-health',
            command:
                "aws elbv2 describe-target-health --target-group-arn arn:aws:elasticloadbalancing:us-east-1:123456789012:targetgroup/payments-api-tg/1a2b3c4d5e6f7890 --query 'TargetHealthDescriptions[*].{Target:Target.Id,AZ:Target.AvailabilityZone,State:TargetHealth.State,Reason:TargetHealth.Reason}' --output table",
            category: 'VPC & Compute',
            level: 'intermediate',
            description:
                'Shows real-time ALB target registration, AZ placement, health check state, and failure reasons for every backend IP or EC2 instance.',
            flags: [
                {
                    flag: '--target-group-arn <arn>',
                    meaning: 'ARN of the ALB/NLB Target Group to inspect.',
                },
                {
                    flag: '--targets Id=<ip-or-id>',
                    meaning: 'Optional filter to check a single backend target.',
                },
            ],
            exampleOutput: `-------------------------------------------------------------------------
|                         DescribeTargetHealth                          |
+--------------+-------------+-----------+------------------------------+
|      AZ      |   Reason    |   State   |            Target            |
+--------------+-------------+-----------+------------------------------+
|  us-east-1a  |  None       |  healthy  |  10.0.10.42                  |
|  us-east-1b  |  None       |  healthy  |  10.0.20.87                  |
|  us-east-1b  |  Target.ResponseCodeMismatch | unhealthy | 10.0.20.91 |
+--------------+-------------+-----------+------------------------------+`,
            whenToUse:
                'Use when debugging 502/503 ALB errors, stuck rolling deployments, or verifying balanced healthy targets across AZs.',
        },
        {
            id: 'rds-describe-db-instances',
            command:
                "aws rds describe-db-instances --query 'DBInstances[*].{ID:DBInstanceIdentifier,Engine:Engine,Class:DBInstanceClass,MultiAZ:MultiAZ,AZ:AvailabilityZone,StandbyAZ:SecondaryAvailabilityZone,Public:PubliclyAccessible}' --output table",
            category: 'Storage & RDS',
            level: 'beginner',
            description:
                'Lists RDS database instances along with their Multi-AZ failover configuration, primary/standby AZs, instance sizing, and public accessibility flag.',
            flags: [
                {
                    flag: '--db-instance-identifier <id>',
                    meaning: 'Limit output to a single RDS instance.',
                },
                {
                    flag: '--query <jmespath>',
                    meaning: 'Extract HA, security, and sizing fields into a concise summary table.',
                },
            ],
            exampleOutput: `---------------------------------------------------------------------------------------
|                                 DescribeDBInstances                                 |
+--------------+------------------+----------+---------+---------+---------+----------+
|      AZ      |      Class       |  Engine  |   ID    | MultiAZ | Public  | StandbyAZ|
+--------------+------------------+----------+---------+---------+---------+----------+
|  us-east-1a  |  db.r7g.xlarge   | postgres | prod-db |  True   |  False  | us-east-1b|
|  us-east-1a  |  db.t4g.medium   | postgres | stag-db |  False  |  False  | None     |
+--------------+------------------+----------+---------+---------+---------+----------+`,
            whenToUse:
                'Run during readiness reviews and failover drills to verify MultiAZ is True, PubliclyAccessible is False, and which AZ currently holds the primary writer.',
        },
        {
            id: 'ec2-describe-volumes-audit',
            command:
                "aws ec2 describe-volumes --filters Name=status,Values=available --query 'Volumes[*].{ID:VolumeId,SizeGB:Size,Type:VolumeType,AZ:AvailabilityZone,Created:CreateTime}' --output table",
            category: 'Storage & RDS',
            level: 'beginner',
            description:
                'Finds unattached (available) EBS volumes that are still billed every hour despite not being mounted to any EC2 instance.',
            flags: [
                {
                    flag: '--filters Name=status,Values=available',
                    meaning: 'Return only orphaned volumes not attached to any running or stopped instance.',
                },
                {
                    flag: '--filters Name=volume-type,Values=gp2',
                    meaning: 'Swap filter to locate legacy gp2 volumes eligible for a ~20% savings migration to gp3.',
                },
            ],
            exampleOutput: `---------------------------------------------------------------------------
|                             DescribeVolumes                             |
+--------------+---------------------------+----------------------+-------+
|      AZ      |          Created          |          ID          |SizeGB |
+--------------+---------------------------+----------------------+-------+
|  us-east-1a  |  2026-07-14T11:22:09Z     |  vol-0a1b2c3d4e5f001 |  500  |
|  us-east-1b  |  2026-08-03T04:10:44Z     |  vol-0a1b2c3d4e5f002 |  200  |
+--------------+---------------------------+----------------------+-------+`,
            whenToUse:
                'Use in monthly FinOps sweeps or after Kubernetes node/PVC churn to snapshot and delete orphaned EBS volumes.',
        },
        {
            id: 'ce-get-cost-and-usage',
            command:
                'aws ce get-cost-and-usage --time-period Start=2026-11-01,End=2026-12-01 --granularity MONTHLY --metrics "UnblendedCost" --group-by Type=DIMENSION,Key=SERVICE',
            category: 'FinOps & Audit',
            level: 'intermediate',
            description:
                'Queries AWS Cost Explorer programmatically to aggregate spend by service, usage type, linked account, or cost-allocation tag.',
            flags: [
                {
                    flag: '--time-period Start=YYYY-MM-DD,End=YYYY-MM-DD',
                    meaning: 'Inclusive start date and exclusive end date for the billing query.',
                },
                {
                    flag: '--granularity DAILY|MONTHLY',
                    meaning: 'Bucket spend by day (great for spike triage) or month.',
                },
                {
                    flag: '--metrics "UnblendedCost"|"AmortizedCost"',
                    meaning: 'Unblended shows raw cash billing; Amortized spreads upfront Savings Plans/RIs evenly.',
                },
                {
                    flag: '--group-by Type=DIMENSION,Key=USAGE_TYPE',
                    meaning: 'Drill into granular lines like USE1-NatGateway-Bytes or DataTransfer-Regional-Bytes.',
                },
            ],
            exampleOutput: `{
    "ResultsByTime": [
        {
            "TimePeriod": { "Start": "2026-11-01", "End": "2026-12-01" },
            "Groups": [
                { "Keys": ["Amazon Elastic Compute Cloud - Compute"], "Metrics": { "UnblendedCost": { "Amount": "14820.40", "Unit": "USD" } } },
                { "Keys": ["Amazon Relational Database Service"], "Metrics": { "UnblendedCost": { "Amount": "6410.15", "Unit": "USD" } } },
                { "Keys": ["Amazon Virtual Private Cloud"], "Metrics": { "UnblendedCost": { "Amount": "2890.75", "Unit": "USD" } } }
            ]
        }
    ]
}`,
            whenToUse:
                'Use in FinOps reviews or automated Slack reports to isolate top cost drivers and detect sudden VPC/NAT or data transfer spikes.',
        },
        {
            id: 'compute-optimizer-ec2-recommendations',
            command:
                "aws compute-optimizer get-ec2-instance-recommendations --filters name=Finding,values=OVER_PROVISIONED --query 'instanceRecommendations[*].{Instance:instanceName,Current:currentInstanceType,Recommended:recommendationOptions[0].instanceType,EstMonthlySavings:recommendationOptions[0].savingsOpportunity.estimatedMonthlySavings.value}' --output table",
            category: 'FinOps & Audit',
            level: 'intermediate',
            description:
                'Retrieves ML-backed right-sizing recommendations from AWS Compute Optimizer based on CloudWatch CPU, memory, and network utilization.',
            flags: [
                {
                    flag: '--filters name=Finding,values=OVER_PROVISIONED',
                    meaning: 'Focus strictly on instances wasting money due to low utilization.',
                },
                {
                    flag: '--recommendation-preferences cpuVendorArchitectures=AWS_ARM64',
                    meaning: 'Include AWS Graviton migration options for additional price-performance savings.',
                },
            ],
            exampleOutput: `--------------------------------------------------------------------------
|                     GetEC2InstanceRecommendations                      |
+------------+-------------------+-----------------+---------------------+
|  Current   | EstMonthlySavings |    Instance     |     Recommended     |
+------------+-------------------+-----------------+---------------------+
| m6i.2xlarge|      142.35       | billing-worker  | m7g.xlarge          |
| c6i.4xlarge|      298.80       | pdf-renderer-01 | c7g.2xlarge         |
+------------+-------------------+-----------------+---------------------+`,
            whenToUse:
                'Run prior to purchasing Savings Plans so you right-size over-provisioned instances and capture Graviton savings before locking in a commitment.',
        },
    ],
    comparisons: [
        {
            title: 'Security Groups vs Network ACLs (NACLs)',
            columns: ['Dimension', 'Security Groups (SGs)', 'Network ACLs (NACLs)'],
            rows: [
                [
                    'Attachment Scope',
                    'Instance / ENI level (EC2, ALB, RDS, Lambda ENI, EKS pods).',
                    'Subnet level — automatically applies to every resource inside the subnet.',
                ],
                [
                    'Statefulness',
                    'Stateful: return traffic for an allowed inbound request is automatically permitted.',
                    'Stateless: inbound and outbound rules (including ephemeral ports 1024-65535) are evaluated separately.',
                ],
                [
                    'Rule Types',
                    'Allow rules only (default implicit deny for everything not allowed).',
                    'Both Allow and explicit Deny rules supported (useful for blocking an abusive IP CIDR).',
                ],
                [
                    'Evaluation Order',
                    'All attached SG rules are aggregated before deciding allow vs deny.',
                    'Evaluated strictly in ascending rule-number order; first matching rule wins.',
                ],
                [
                    'Dynamic Referencing',
                    'Can reference other Security Group IDs (e.g., RDS SG allows App SG).',
                    'CIDR/IP ranges only; cannot reference Security Group IDs.',
                ],
            ],
        },
        {
            title: 'NAT Gateway vs VPC Gateway & Interface Endpoints',
            columns: ['Dimension', 'NAT Gateway', 'VPC Endpoints (Gateway / Interface)'],
            rows: [
                [
                    'Traffic Path',
                    'Private subnet -> Public subnet NAT GW -> Internet Gateway -> Public internet or AWS public endpoints.',
                    'Private subnet -> AWS internal backbone directly (traffic never touches the public internet).',
                ],
                [
                    'Supported Services',
                    'Any external internet destination (GitHub, Stripe, apt/npm, third-party APIs) plus AWS APIs.',
                    'Gateway: Amazon S3 & DynamoDB only. Interface (PrivateLink): 100+ AWS services (ECR, STS, KMS, SSM, Secrets Manager) and SaaS.',
                ],
                [
                    'Pricing Model (us-east-1)',
                    '~$0.045/hr per AZ (~$33/mo) + ~$0.045/GB processed + internet egress if applicable.',
                    'Gateway: $0/hr and $0/GB (completely free). Interface: ~$0.01/hr per AZ (~$7.20/mo) + ~$0.01/GB processed.',
                ],
                [
                    'Routing Mechanism',
                    'Default route (0.0.0.0/0) in private route table pointing to the AZ-local NAT Gateway.',
                    'Gateway: managed prefix-list route in route table. Interface: private DNS + ENI inside your subnets.',
                ],
                [
                    'Best Use Case',
                    'Outbound internet calls to third-party APIs and low-volume external package pulls.',
                    'Gateway: mandatory in every private subnet for S3/DynamoDB. Interface: high-volume ECR/CloudWatch/KMS traffic or strict zero-internet VPCs.',
                ],
            ],
        },
    ],
    commonPitfalls: [
        {
            mistake:
                'Routing Amazon S3, DynamoDB, or heavy ECR image pulls through NAT Gateways.',
            whyItHappens:
                'Private subnets default all non-VPC traffic (0.0.0.0/0) to a NAT Gateway. Teams forget to add S3/DynamoDB Gateway Endpoints or ignore ECR pull volume until the monthly VPC bill arrives.',
            betterPractice:
                'Provision free S3 and DynamoDB Gateway Endpoints in every private route table by default in your VPC Terraform module, and measure NAT bytes (NatGateway-Bytes) to decide when ECR/CloudWatch Interface Endpoints pay for themselves.',
        },
        {
            mistake:
                'Placing RDS databases or application compute instances in public subnets with public IPs.',
            whyItHappens:
                'During quick prototypes, developers launch EC2 or RDS in public subnets so they can SSH or connect with pgAdmin directly from their laptop, then promote the same topology to production.',
            betterPractice:
                'Keep application instances and databases strictly in private subnets with PubliclyAccessible=false. Expose only ALBs or CloudFront publicly, and use AWS Systems Manager Session Manager (SSM) or a private VPN/Zero-Trust proxy for operator access.',
        },
        {
            mistake:
                'Creating long-lived IAM users with static access keys for engineers and CI pipelines.',
            whyItHappens:
                'Static AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY pairs are easy to paste into .env files or CI settings, but they rarely get rotated and frequently leak into git history or logs.',
            betterPractice:
                'Enforce IAM Identity Center (SSO) for humans, OIDC role federation (sts:AssumeRoleWithWebIdentity) for GitHub/GitLab CI, and IAM Roles (IMDSv2 / EKS Pod Identity) for workloads so every credential expires automatically.',
        },
        {
            mistake:
                'Leaving unattached EBS volumes, orphaned snapshots, legacy gp2 disks, and idle NAT Gateways running in non-prod accounts.',
            whyItHappens:
                'Terminating EC2 instances or deleting Kubernetes PersistentVolumeClaims often leaves behind detached EBS volumes and snapshots, while dev/staging environments replicate full 3-AZ NAT Gateways 24/7 even when nobody is working.',
            betterPractice:
                'Automate EBS gp2-to-gp3 upgrades, run weekly cleanup alerts for available EBS volumes and aged snapshots, schedule non-prod compute shutdowns overnight, and use a single NAT Gateway (or NAT instance) in non-critical dev VPCs.',
        },
    ],
};
