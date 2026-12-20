import type { TopicExplanation } from '../../../types/explanation';

export const cloudArchitectureExplanation: TopicExplanation = {
    topicId: 'cloud-architecture',
    title: 'Cloud Architecture & FinOps Deep Dive',
    subtitle:
        'Identity boundaries, VPC routing, multi-AZ resilience, multi-account landing zones, and cloud unit economics',
    readingTimeMinutes: 20,
    mentalModel:
        'Treat modern cloud architecture as four layered, software-defined boundaries rather than rented virtual machines. First is the Identity Boundary (IAM, STS, OIDC, SCPs, and GCP Org Policies), which turns every API call into an authenticated, least-privilege transaction using short-lived tokens. Second is the Network Isolation Boundary (VPCs, subnets, route tables, chained firewalls, and private endpoints), which controls exact packet paths and keeps compute and databases off the public internet. Third is the Blast-Radius Boundary (Multi-AZ fault domains, Multi-Account/Multi-Project landing zones, and cross-region disaster recovery), which contains failures so an instance crash, account misconfiguration, or Availability Zone outage degrades gracefully. Fourth is the Unit Economics Boundary (FinOps), which treats every NAT Gateway gigabyte, cross-AZ hop, storage class, and compute commitment as an engineering variable tied directly to cost per customer request.',
    architectureFlow: {
        title: 'Production Multi-AZ Cloud VPC & Multi-Account Hub Architecture',
        caption:
            'Edge traffic enters via CDN/WAF and public load balancers; compute and databases stay in private subnets using free Gateway Endpoints, PrivateLink, and a Transit Gateway hub.',
        ascii: `[Internet / Users]
        |
        v
[DNS + CDN + WAF]  (Route 53 + CloudFront  /  Cloud DNS + Cloud Armor + Cloud CDN)
        |
        v
+--------------------------- Workload VPC: 10.20.0.0/16 ---------------------------+
|                                                                                  |
|  Public Edge Subnets (AZ-a / AZ-b)       Route: 0.0.0.0/0 -> [Internet Gateway]  |
|  +------------------------------+      +--------------------------------------+  |
|  | Application Load Balancer    |      | AZ-Local NAT Gateways (1 per AZ)     |  |
|  +---------------+--------------+      +-------------------+------------------+  |
|                  |  (HTTPS/8080 via ALB SG)                ^ (3rd-party egress)  |
|                  v                                         |                     |
|  Private App Subnets (AZ-a / AZ-b)                         |                     |
|  +------------------------------+      +-------------------+------------------+  |
|  | Stateless ASG / EKS / GKE    | <--> | Stateless ASG / EKS / GKE            |  |
|  | Nodes (AZ-a)                 |      | Nodes (AZ-b)                         |  |
|  +------+---------------+-------+      +----------+-----------------+---------+  |
|         |               |                         |                 |            |
|         | (SQL: 5432)   | (Prefix List / Private) |                 |            |
|         v               v                         v                 v            |
|  Isolated Data Tier     [VPC Endpoints / PrivateLink]   [Transit Gateway /       |
|  +------------------+   +---------------------------+    Shared VPC Hub]         |
|  | RDS / Cloud SQL  |   | S3/DDB Gateway ($0/GB)    |         |                  |
|  | Primary <-> Stby |   | ECR/KMS/SSM Interface ENI |         v                  |
|  +------------------+   +---------------------------+   +---------------------+  |
|                                                         | Org Hub Accounts:   |  |
|                                                         | Security / Logs /   |  |
|                                                         | Shared Services     |  |
+---------------------------------------------------------+---------------------+--+`,
    },
    sections: [
        {
            id: 'cloud-foundations-and-iam-boundaries',
            title: 'Cloud Foundations, Shared Responsibility & IAM Evaluation Boundaries',
            level: 'beginner',
            summary:
                'How cloud physical fault domains map to security ownership, and how the IAM policy engine evaluates every authenticated API call across explicit denies and temporary sessions.',
            paragraphs: [
                'Public clouds organize physical infrastructure into Regions (independent geographic deployments chosen for user latency and regulatory data residency) and Availability Zones (physically separate data center clusters inside a region with independent power, cooling, and networking linked by sub-2 ms fiber). Under the Shared Responsibility Model, AWS and GCP secure the physical data centers, hardware, hypervisors, and managed control planes ("security of the cloud"), while engineering teams own identity policies, VPC boundaries, guest OS patching, encryption configuration, and data access controls ("security in the cloud"). Moving to higher-level managed services such as S3, RDS, Cloud SQL, or Fargate shifts more patching burden to the provider without ever transferring IAM or network design responsibility.',
                'Every action in AWS or GCP is an authenticated API request evaluated against a strict default-deny policy engine. In AWS IAM, an explicit Deny in any applicable policy layer terminates evaluation immediately and can never be overridden by an Allow anywhere else. If no explicit Deny matches, AWS checks organization-level ceilings—Service Control Policies (SCPs) for member-account principals and Resource Control Policies (RCPs) for organization resources—followed by Resource-Based Policies (S3 buckets, KMS keys, role trust policies), Identity-Based Policies, Permissions Boundaries, and STS Session Policies. Cross-account access requires an explicit Allow from both the calling account identity policy and the target account resource or trust policy. GCP mirrors this model with hierarchical IAM policies inherited from Organization -> Folders -> Projects -> Resources, constrained by Organization Policies and Deny Policies.',
                'Well-architected environments eliminate static long-lived credentials completely. Human operators authenticate through SSO (AWS IAM Identity Center or Google Cloud Identity) into time-bounded roles; compute workloads fetch auto-rotating credentials through EC2 IMDSv2 (HttpTokens=required), EKS Pod Identity / IRSA, or GKE Workload Identity; and CI/CD pipelines use OpenID Connect (OIDC) federation (`sts:AssumeRoleWithWebIdentity` in AWS or Workload Identity Federation in GCP) tightly constrained by repository and branch claims.',
            ],
            keyTakeaways: [
                'Design across multiple Availability Zones within a region for fault isolation; use multiple Regions only when RTO/RPO, global latency, or data residency demands it.',
                'Default IAM behavior is Implicit Deny; an Explicit Deny in any policy layer overrides every Allow unconditionally.',
                'SCPs, RCPs, Permissions Boundaries, and GCP Organization Policies never grant permissions—they enforce non-bypassable upper ceilings.',
                'Replace static IAM user keys and GCP service account JSON files with SSO, IMDSv2 / Workload Identity, and OIDC federation.',
            ],
            diagram: {
                title: 'AWS IAM Policy Evaluation Order (Same-Account & Guardrails)',
                caption:
                    'Any explicit Deny short-circuits immediately; all active organizational and boundary ceilings must permit the request.',
                ascii: `API Request (Principal + Action + Resource + Context)
   |
   v
[1. Explicit Deny in ANY policy layer?] --YES--> DENY (Immediate)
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
  ALLOW   (*Always subject to step 1 & step 2 guardrails)`,
            },
            example: {
                title: 'Scoped GitHub Actions OIDC Trust Policy (Zero Static Secrets)',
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
                    'Rather than storing long-lived AWS_SECRET_ACCESS_KEY or GCP JSON key files in CI settings, this trust policy exchanges a short-lived GitHub OIDC JWT for temporary STS credentials strictly when workflows run on the main branch of acme/payments-api. Fork PRs and feature branches fail the exact sub claim check automatically.',
            },
        },
        {
            id: 'vpc-networking-cidr-firewalls',
            title: 'VPC Networking: CIDR Planning, Subnets, Route Tables & Packet Firewalls',
            level: 'beginner',
            summary:
                'How virtual networks carve IP address space across availability zones, what actually makes a subnet public or private, and how stateful Security Groups differ from stateless NACLs.',
            paragraphs: [
                'A Virtual Private Cloud (VPC) is an isolated software-defined network carved from private RFC 1918 IPv4 address space (such as 10.20.0.0/16 with 65,536 addresses). Upfront CIDR planning prevents painful re-architecting later: assign non-overlapping CIDRs across every environment, region, and account so future VPC Peering, Transit Gateway hubs, or hybrid VPN connections route cleanly without NAT hacks. AWS VPCs are regional with AZ-scoped subnets, whereas GCP VPCs are global with regional subnets that automatically span every zone in that region.',
                'A common misconception is that a subnet is "public" because of its name or auto-assign IP checkbox. In reality, a subnet is public solely because its attached Route Table has a default route (`0.0.0.0/0`) pointing to an Internet Gateway (IGW) and workloads inside it hold public IP addresses. Public subnets should host only edge infrastructure: Load Balancers and NAT Gateways. Private application subnets have no IGW route; their `0.0.0.0/0` points to an AZ-local NAT Gateway (or GCP Cloud NAT) for outbound-only access. Isolated data subnets (RDS, Cloud SQL, ElastiCache) omit even a NAT route so databases can never initiate or receive public internet traffic.',
                'Packet filtering combines stateful and stateless controls. AWS Security Groups attach to Elastic Network Interfaces (ENIs), support Allow-only rules, track connection state automatically (allowing return traffic without extra rules), and can reference another Security Group ID as a source—enabling dynamic chaining (`ALB SG -> App SG -> DB SG`) that scales automatically as autoscaling replaces IPs. Network ACLs (NACLs) sit at the subnet boundary, evaluate numbered Allow and Deny rules in ascending order, and are stateless, requiring explicit ephemeral return port rules (TCP 1024–65535). GCP VPC Firewall rules operate globally at the VPC level, are stateful, support both prioritized Allow and Deny rules, and target workloads cleanly via Service Account identities or network tags.',
            ],
            keyTakeaways: [
                'Reserve non-overlapping RFC 1918 CIDR blocks per environment and region from day one to keep multi-VPC routing conflict-free.',
                'Route tables—not subnet names—define whether a subnet is public (0.0.0.0/0 -> IGW), private (0.0.0.0/0 -> NAT GW), or isolated (local routes only).',
                'Chain stateful Security Groups by ID (or GCP Service Account firewall targets) instead of static IP lists so rules adapt to autoscaling.',
                'Keep stateless NACLs simple and always preserve ephemeral return ports (1024–65535) when adding custom deny rules.',
            ],
            fileTree: {
                title: 'Standard 3-Tier Multi-AZ VPC CIDR Allocation',
                root: 'vpc-10.20.0.0-16/',
                caption:
                    'Leaves generous unallocated space (10.20.32.0/19+) for future Kubernetes pods, PrivateLink ENIs, or additional tiers.',
                nodes: [
                    {
                        name: 'public-edge/',
                        kind: 'folder',
                        children: [
                            { name: 'subnet-pub-az-a (10.20.0.0/24)', kind: 'file', comment: 'ALB node A + NAT GW A -> 0.0.0.0/0 to IGW' },
                            { name: 'subnet-pub-az-b (10.20.1.0/24)', kind: 'file', comment: 'ALB node B + NAT GW B -> 0.0.0.0/0 to IGW' },
                        ],
                    },
                    {
                        name: 'private-app/',
                        kind: 'folder',
                        children: [
                            { name: 'subnet-app-az-a (10.20.10.0/23)', kind: 'file', comment: '512 IPs for EKS/ASG -> NAT GW A + S3 Gateway EP' },
                            { name: 'subnet-app-az-b (10.20.12.0/23)', kind: 'file', comment: '512 IPs for EKS/ASG -> NAT GW B + S3 Gateway EP' },
                        ],
                    },
                    {
                        name: 'isolated-data/',
                        kind: 'folder',
                        children: [
                            { name: 'subnet-db-az-a (10.20.20.0/24)', kind: 'file', comment: 'RDS/Cloud SQL Primary -> local VPC routes only' },
                            { name: 'subnet-db-az-b (10.20.21.0/24)', kind: 'file', comment: 'RDS/Cloud SQL Standby -> local VPC routes only' },
                        ],
                    },
                ],
            },
            example: {
                title: 'Private App Subnet Route Table (Longest-Prefix Match Order)',
                language: 'text',
                code: `Destination        Target                  Purpose
----------------------------------------------------------------------------
10.20.0.0/16       local                   Intra-VPC traffic (implicit, fixed)
pl-63a5400a (S3)   vpce-0a1b2c3d4e5f67890  Free S3 Gateway Endpoint (backbone)
pl-02cd2c6b (DDB)  vpce-0f9e8d7c6b5a43210  Free DynamoDB Gateway Endpoint
10.0.0.0/8         tgw-0987654321fedcba0   Corporate & shared-services hub
0.0.0.0/0          nat-0abc123def4567890   AZ-local NAT GW for external APIs`,
                walkthrough:
                    'VPC route tables select the most specific matching prefix. S3 requests match the managed prefix list (pl-63a5400a) before 0.0.0.0/0, routing directly over the free AWS internal backbone. Internal corporate CIDRs match 10.0.0.0/8 to the Transit Gateway, leaving only genuine public third-party API calls to traverse the AZ-local NAT Gateway.',
            },
        },
        {
            id: 'multi-az-high-availability-and-data-tiers',
            title: 'Multi-AZ High Availability, Load Balancing & Managed Database Resilience',
            level: 'intermediate',
            summary:
                'Architecting stateless compute tiers and synchronous relational databases that survive instance failures and entire Availability Zone outages cleanly.',
            paragraphs: [
                'High availability starts by treating every individual compute instance and every single Availability Zone as ephemeral. An L7 Load Balancer (AWS ALB or GCP External Application Load Balancer) spans multiple zones, terminates TLS, executes application-level readiness checks (`/healthz/ready`), and drains unhealthy backends automatically. Behind it, an Auto Scaling Group, EKS Managed Node Group, or GCP Managed Instance Group spreads stateless replicas evenly across zones and scales horizontally on latency, request rate, or queue depth. Critically, Multi-AZ survival requires N+1 capacity headroom: in a 2-AZ deployment, keep normal utilization under 50% per zone (or under 66% in a 3-AZ deployment) so surviving zones absorb 100% of traffic instantly without waiting for cold autoscaling.',
                'For relational databases, Amazon RDS Multi-AZ and GCP Cloud SQL High Availability eliminate single-zone database outages via synchronous replication to a warm standby in another zone. Every committed write is persisted to both primary and standby before returning success to the application, keeping RPO near zero. When the primary host, storage volume, or zone fails, the control plane promotes the standby and updates the database DNS record automatically—typically completing within 60–120 seconds for standard RDS Multi-AZ instances (and under 35 seconds for RDS Multi-AZ DB Clusters or Aurora). Read Replicas serve a different goal: they replicate asynchronously to scale read-heavy workloads or stage cross-region disaster recovery.',
                'Resilient infrastructure still drops traffic during failover if application networking is poorly configured. Existing TCP sockets terminate immediately when a database flips zones, so services must disable infinite DNS caching (notably JVM `networkaddress.cache.ttl`), configure connection pool validation and bounded exponential backoff retries, and use connection pooling proxies such as Amazon RDS Proxy, PgBouncer, or Cloud SQL Auth Proxy to multiplex thousands of serverless or microservice connections safely.',
            ],
            keyTakeaways: [
                'Maintain N+1 AZ headroom (<= 50% load in 2 AZs, <= 66% in 3 AZs) so an AZ outage does not trigger cascading overload.',
                'Externalize application sessions to Redis/Memorystore and user uploads to S3/GCS so compute nodes remain strictly stateless.',
                'RDS Multi-AZ / Cloud SQL HA provides synchronous failover (HA); Read Replicas provide asynchronous read scaling and cross-region DR.',
                'Use low DNS TTLs, retry-with-backoff connection pools, and RDS Proxy / PgBouncer to recover smoothly from database failovers.',
            ],
            diagram: {
                title: 'Multi-AZ Stateless Compute & Synchronous Database Failover',
                caption:
                    'Load balancers route around failed compute nodes while synchronous DB replication enables automatic DNS failover.',
                ascii: `                    [DNS / Global Edge]
                     /               \\
           AZ-a (Healthy)          AZ-b (Healthy)
         +----------------+      +----------------+
         | ALB Node (a)   |      | ALB Node (b)   |
         +-------+--------+      +--------+-------+
                 |  (Ready Checks)        |
         +-------v--------+      +--------v-------+
         | ASG / Pods (a) |      | ASG / Pods (b) |
         +-------+--------+      +--------+-------+
                 \\                        /
                  v    [RDS Proxy / Pool] v
                   \\   db.prod.internal  /
                    v  (DNS flips ~60s) v
         +----------------+      +----------------+
         | DB Primary     | ===> | DB Standby     |
         | (AZ-a)         | sync | (AZ-b)         |
         +----------------+      +----------------+`,
            },
            example: {
                title: 'ALB Target Group Readiness & Graceful Deregistration Tuning',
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
                    'Checking a dedicated readiness endpoint (/healthz/ready) every 15 seconds with a threshold of 2 ejects degraded pods within 30 seconds without false-positive flapping. Lowering deregistration_delay from the 300-second default to 30 seconds accelerates rolling deployments while still draining in-flight HTTP requests gracefully.',
            },
        },
        {
            id: 'private-connectivity-zero-egress-cost-hygiene',
            title: 'Private Connectivity, Zero-Egress Patterns & Cloud Cost Hygiene',
            level: 'intermediate',
            summary:
                'Keeping cloud API and operator traffic on the private backbone while eliminating the steepest hidden multipliers in cloud bills: NAT processing, cross-AZ transfer, and storage bloat.',
            paragraphs: [
                'Network data transfer is the most frequently overlooked cost multiplier in cloud infrastructure. Public internet egress starts around $0.09/GB, AWS NAT Gateways charge ~$0.045/GB processed plus ~$33/month per AZ, and cross-AZ transfer between compute nodes or chatty microservices adds $0.01/GB each way ($0.02/GB round-trip). Whenever private-subnet workloads pull container images from ECR or datasets from S3 without VPC Endpoints, every gigabyte detours through a NAT Gateway unnecessarily. Adding free S3 and DynamoDB Gateway Endpoints drops that data processing bill to $0 immediately. For other AWS APIs (ECR, KMS, Secrets Manager, CloudWatch Logs), PrivateLink Interface Endpoints cost ~$0.01/hour per AZ (~$7.20/AZ/month) plus $0.01/GB—breaking even against a NAT Gateway at roughly 205 GB/month per AZ (or whenever compliance mandates zero-internet VPCs). In GCP, enabling Private Google Access on subnets and Private Service Connect achieves the same private backbone routing.',
                'Operator access follows the same zero-public-exposure principle. Public bastion hosts running OpenSSH on port 22 widen the attack surface, demand key management, and complicate audit logging. Modern platforms eliminate public SSH entirely: AWS Systems Manager Session Manager (SSM) establishes outbound-initiated, IAM-authenticated shell and port-forwarding tunnels recorded to CloudTrail and S3, while GCP Identity-Aware Proxy (IAP) TCP forwarding enforces BeyondCorp identity checks before tunneling SSH or database admin ports to private VMs.',
                'Cost hygiene complements private networking through mandatory attribution and continuous waste removal. Enforce standardized cost-allocation tags and labels (`Environment`, `Service`, `Owner`, `CostCenter`) via IaC policies and AWS Organizations Tag Policies so every dollar maps to an owning team. Next, sweep high-ROI hygiene items before touching discount commitments: migrate EBS `gp2` volumes to `gp3` (~20% instant savings plus decoupled 3,000 baseline IOPS), automate deletion of unattached EBS volumes and stale snapshots, configure S3/GCS lifecycle tiering plus `AbortIncompleteMultipartUpload` rules, and right-size over-provisioned instances (shifting compatible workloads to ARM64 Graviton or GCP Axion/Tau VMs for 20–40% better price-performance).',
            ],
            keyTakeaways: [
                'Attach free S3 and DynamoDB Gateway Endpoints in every private route table by default; evaluate Interface Endpoints against the ~205 GB/AZ/month NAT break-even point.',
                'Retire SSH bastions completely in favor of AWS SSM Session Manager or GCP IAP TCP forwarding with full audit logs.',
                'Enforce cost-allocation tags/labels at creation time so Cost Explorer and BigQuery billing exports attribute spend automatically.',
                'Execute hygiene before commitments: EBS gp2 -> gp3, orphaned volume sweeps, S3/GCS lifecycle rules, and ARM64 right-sizing.',
            ],
            fileTree: {
                title: 'Zero-Egress & Cost Hygiene Terraform Stack',
                root: 'platform-baseline/',
                nodes: [
                    { name: 'vpc-endpoints.tf', kind: 'file', highlight: true, comment: 'S3/DDB Gateway Endpoints + scoped PrivateLink ENIs' },
                    { name: 'ssm-iap-access.tf', kind: 'file', comment: 'Zero-bastion operator roles + session audit logging' },
                    { name: 'storage-lifecycle.tf', kind: 'file', comment: 'S3/GCS tiering, noncurrent expiry & multipart abort' },
                    { name: 'tag-enforcement.tf', kind: 'file', comment: 'Default provider tags + Organizations Tag Policy' },
                ],
            },
            example: {
                title: 'Monthly NAT Gateway vs S3 Gateway Endpoint Economics (50 TB/mo)',
                language: 'text',
                code: `Workload: EKS & ETL jobs transfer 50 TB/month with Amazon S3 across 2 AZs

Option A — Routed via 2 NAT Gateways (No S3 Gateway Endpoint):
  NAT hourly fee:  2 AZs x $0.045/hr x 730 hrs  =    $65.70 / month
  Data processed:  50,000 GB x $0.045/GB        = $2,250.00 / month
  Monthly total:                                  $2,315.70 / month

Option B — Free S3 Gateway Endpoint attached to private route tables:
  Endpoint fee:    $0.00                        =      $0.00 / month
  Data processed:  50,000 GB x $0.00/GB         =      $0.00 / month
  Monthly total:                                       $0.00 / month
  Annualized savings:                            $27,788.40 / year`,
                walkthrough:
                    'A single omitted route-table association turns free intra-region S3 and ECR layer transfers into a $27,000+/year NAT processing surcharge. Auditing private route tables and Cost Explorer NatGateway-Bytes is consistently one of the highest-ROI FinOps fixes.',
            },
        },
        {
            id: 'multi-account-cross-region-finops-engineering',
            title: 'Multi-Account Landing Zones, Cross-Region Topologies & FinOps Engineering',
            level: 'advanced',
            summary:
                'Scaling securely across organizations with landing zone guardrails, evaluating cross-region DR tradeoffs, and engineering FinOps portfolios with Savings Plans, Spot orchestration, and unit economics.',
            paragraphs: [
                'Running development, staging, and production inside one shared cloud account creates an unacceptable blast radius: a single noisy load test exhausts API quotas, a leaked deploy role can pivot across environments, and billing attribution degrades into guesswork. Production platforms adopt a Multi-Account (AWS Organizations) or Multi-Project (GCP Folders) Landing Zone separating Management/Billing, Security Audit, Log Archive, Shared Network Hub, and per-workload Dev/Staging/Prod accounts. Preventative guardrails—AWS SCPs/RCPs and GCP Organization Policies—enforce non-bypassable invariants across every workload unit (region allow-lists for GDPR/data residency, immutable audit logs, mandatory IMDSv2, blocked public storage). At network scale, a centralized hub-and-spoke AWS Transit Gateway (with Appliance Mode enabled for stateful firewalls) or GCP Shared VPC replaces unmanageable full-mesh VPC Peering.',
                'Cross-region architecture must be matched deliberately to business Recovery Time Objective (RTO), Recovery Point Objective (RPO), and data residency requirements because every step down in recovery time multiplies complexity and cost. Backup & Restore (cross-region encrypted snapshots/buckets) delivers hours-level RTO at minimal cost; Pilot Light keeps core data asynchronously replicated (Aurora Global Database / Cloud SQL cross-region replica) with compute scaled from zero on failover; Warm Standby runs a scaled-down live stack in the secondary region; and Active-Active serves live reads and writes across multiple regions simultaneously using globally replicated stores (DynamoDB Global Tables / Cloud Spanner) and deterministic DNS/global load balancer routing, requiring careful conflict resolution and split-brain fencing.',
                'At organizational maturity, FinOps shifts from ad-hoc cleanup to continuous engineering grounded in unit economics—measuring infrastructure cost per 1,000 API requests, per active tenant, or per gigabyte processed. Once workloads are right-sized, layer discount commitments systematically: cover 60–75% of predictable baseline compute with flexible 1-year Compute Savings Plans (AWS) or spend-based Committed Use Discounts (GCP CUDs) before adding narrower 3-year or database reservations. Run stateless microservices, CI runners, and batch workloads on Spot Instances / Spot VMs diversified across multiple instance families using `price-capacity-optimized` allocation and automated graceful draining (Karpenter or ASG Capacity Rebalance). Wire Cost Anomaly Detection and weekly CUR / BigQuery billing queries directly to owning product teams so architectural cost regressions are triaged with the same urgency as latency alerts.',
            ],
            keyTakeaways: [
                'Isolate blast radius with dedicated AWS Accounts / GCP Projects per workload and environment, governed by SCPs / Org Policies and hub-and-spoke networking.',
                'Choose DR tiers (Backup, Pilot Light, Warm Standby, Active-Active) explicitly by RTO, RPO, data residency, and total cost multiplier—and rehearse failover game days.',
                'Layer FinOps commitments only after right-sizing: 60–75% baseline on flexible 1-year Savings Plans/CUDs, spikes on On-Demand, interruptible capacity on diversified Spot.',
                'Track cloud unit economics (cost per 1,000 requests or per tenant) alongside automated Cost Anomaly Detection so spend scales sub-linearly with growth.',
            ],
            diagram: {
                title: 'Multi-Account Hub-and-Spoke Landing Zone Topology',
                caption:
                    'Organization guardrails wrap every account while Transit Gateway / Shared VPC centralizes hybrid links and egress inspection.',
                ascii: `[Organization Root + SCPs / GCP Org Policies]
   |
   +---> [Security OU] --------> Log Archive (Immutable S3/GCS) + Audit Account
   |
   +---> [Network Hub Account]   (Transit Gateway / Shared VPC + Direct Connect)
   |          /            |             \\
   |         v             v              v
   +---> [Prod VPC]   [Staging VPC]   [Data/ML VPC]
         10.20.0.0/16  10.30.0.0/16   10.40.0.0/16
         (Region A <-> Region B DR Replication)`,
            },
            fileTree: {
                title: 'Landing Zone & FinOps Governance Repository',
                root: 'cloud-foundation/',
                nodes: [
                    {
                        name: 'org-guardrails/',
                        kind: 'folder',
                        children: [
                            { name: 'scp-region-residency.json', kind: 'file', comment: 'Pins workloads to approved GDPR/compliance regions' },
                            { name: 'scp-security-baseline.json', kind: 'file', comment: 'Protects CloudTrail, GuardDuty & blocks root usage' },
                            { name: 'gcp-org-policies.tf', kind: 'file', comment: 'Equivalent GCP Org Policies for project folders' },
                        ],
                    },
                    {
                        name: 'network-hub/',
                        kind: 'folder',
                        children: [
                            { name: 'transit-gateway.tf', kind: 'file', comment: 'Hub-and-spoke TGW with Appliance Mode inspection' },
                            { name: 'shared-vpc-host.tf', kind: 'file', comment: 'GCP Shared VPC host project & service attachments' },
                        ],
                    },
                    {
                        name: 'finops/',
                        kind: 'folder',
                        children: [
                            { name: 'commitments-portfolio.md', kind: 'file', comment: 'Quarterly Savings Plan / CUD coverage tracking' },
                            { name: 'anomaly-alerts.tf', kind: 'file', highlight: true, comment: 'Cost Anomaly Detection + SNS/Slack routing' },
                        ],
                    },
                ],
            },
            example: {
                title: 'Layered Compute Commitment & Unit-Economics Model',
                language: 'text',
                code: `Baseline Compute Fleet: 100 vCPU average, 180 vCPU daytime peak (Stateless API)

1. Right-Size & Modernize First:
   - Migrate x86 m6i -> ARM64 m7g (Graviton):            -20% baseline cost
   - Tune Kubernetes requests to P95 usage:               -15% wasted cores

2. Layer Purchasing Models on Optimized Fleet:
   - 65% Steady Baseline (65 vCPU): 1-Yr Compute Savings Plan / GCP CUD (~30% off)
   - 25% Elastic Capacity (stateless): Diversified Spot / Preemptible   (~70% off)
   - 10% Burst Headroom: On-Demand fallback                              (0% off)

3. Track Engineering Unit Metric (CUR / BigQuery Billing + Prometheus):
   - Unit Cost = Monthly Service Cloud Spend / (Monthly API Requests / 1,000,000)
   - Target Guardrail: <= $1.40 per 1M API requests (alert if > 15% WoW drift)`,
                walkthrough:
                    'Right-sizing and migrating to Graviton before purchasing commitments prevents locking in waste. Combining a 65% flexible Savings Plan/CUD floor with diversified Spot capacity captures deep discounts without sacrificing availability, while tracking cost per million requests turns raw billing numbers into an actionable engineering SLO.',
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
                'Returns the active AWS Account ID, IAM User/Role ID, and exact assumed-role ARN authenticated in your terminal session.',
            flags: [
                {
                    flag: '--profile <name>',
                    meaning: 'Run using a specific named profile from ~/.aws/config (for example, prod-readonly).',
                },
                {
                    flag: '--output json|table',
                    meaning: 'Switch between machine-parseable JSON and compact table formatting.',
                },
            ],
            exampleOutput: `{
    "UserId": "AROA4EXAMPLE7Q2Z9X1Y2:alice@acme.io",
    "Account": "123456789012",
    "Arn": "arn:aws:sts::123456789012:assumed-role/AWSReservedSSO_PlatformAdmin_9f8e7d6c/alice@acme.io"
}`,
            whenToUse:
                'Run immediately before any Terraform apply, kubectl switch, or CLI mutation to confirm you are targeting the intended AWS account and role.',
        },
        {
            id: 'ec2-describe-route-tables',
            command:
                "aws ec2 describe-route-tables --filters Name=vpc-id,Values=vpc-0a1b2c3d4e5f67890 --query 'RouteTables[*].{RT:RouteTableId,Subnets:Associations[*].SubnetId,Routes:Routes[*].[DestinationCidrBlock||DestinationPrefixListId,GatewayId||NatGatewayId]}' --output table",
            category: 'VPC & Networking',
            level: 'beginner',
            description:
                'Inspects VPC route tables, subnet associations, and active targets (IGW, NAT Gateway, Transit Gateway, and Gateway Endpoints).',
            flags: [
                {
                    flag: '--filters Name=vpc-id,Values=<id>',
                    meaning: 'Scope output strictly to a single VPC.',
                },
                {
                    flag: '--query <jmespath>',
                    meaning: 'Extract route table IDs, attached subnets, and destination-to-target mappings.',
                },
                {
                    flag: '--output table',
                    meaning: 'Render a readable ASCII table for fast route auditing.',
                },
            ],
            exampleOutput: `----------------------------------------------------------
|                   DescribeRouteTables                  |
+------------------------+-------------------------------+
|  RT: rtb-0f123456789ab | Subnets: subnet-0aaa1111      |
|  10.20.0.0/16          | local                         |
|  pl-63a5400a           | vpce-0a1b2c3d4e5f67890        |
|  0.0.0.0/0             | nat-0abc123def4567890         |
+------------------------+-------------------------------+`,
            whenToUse:
                'Verify whether a subnet is truly private, confirm AZ-local NAT routing, and check whether free S3/DynamoDB Gateway Endpoints are attached.',
        },
        {
            id: 'ec2-describe-security-groups',
            command:
                "aws ec2 describe-security-groups --filters Name=ip-permission.cidr,Values=0.0.0.0/0 --query 'SecurityGroups[*].{SG:GroupId,Name:GroupName,OpenPorts:IpPermissions[?IpRanges[?CidrIp==`0.0.0.0/0`]].[FromPort,ToPort,IpProtocol]}' --output table",
            category: 'VPC & Networking',
            level: 'beginner',
            description:
                'Audits Security Groups across the region for ingress rules exposing ports to the public internet (0.0.0.0/0).',
            flags: [
                {
                    flag: '--filters Name=ip-permission.cidr,Values=0.0.0.0/0',
                    meaning: 'Return only Security Groups containing at least one world-open IPv4 rule.',
                },
                {
                    flag: '--group-ids <sg-id>',
                    meaning: 'Inspect a specific Security Group and its SG-to-SG references in full.',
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
                'Run during security reviews or incident triage to confirm only edge ALBs allow public 443 traffic and no SSH (22) or database ports are exposed.',
        },
        {
            id: 'gcloud-compute-subnets-list',
            command:
                'gcloud compute networks subnets list --network=prod-core-vpc --format="table(name,region,ipCidrRange,privateIpGoogleAccess)"',
            category: 'GCP VPC & Networking',
            level: 'beginner',
            description:
                'Lists GCP regional subnets in a VPC along with their IPv4 CIDR ranges and whether Private Google Access is enabled for private VMs.',
            flags: [
                {
                    flag: '--network=<vpc-name>',
                    meaning: 'Filter subnets belonging to a specific GCP VPC network.',
                },
                {
                    flag: '--format="table(...)"',
                    meaning: 'Project selected subnet attributes into a concise tabular view.',
                },
                {
                    flag: '--project=<project-id>',
                    meaning: 'Target a specific GCP workload or Shared VPC host project.',
                },
            ],
            exampleOutput: `NAME              REGION       RANGE           PRIVATE_GOOGLE_ACCESS
prod-app-us-e1    us-east1     10.20.10.0/23   True
prod-data-us-e1   us-east1     10.20.20.0/24   True
prod-app-eu-w1    europe-west1 10.20.40.0/23   True`,
            whenToUse:
                'Verify GCP regional CIDR plans and confirm Private Google Access is enabled so private VMs reach Cloud Storage and Artifact Registry without external IPs.',
        },
        {
            id: 'iam-simulate-principal-policy',
            command:
                'aws iam simulate-principal-policy --policy-source-arn arn:aws:iam::123456789012:role/PaymentsApiRole --action-names s3:GetObject s3:PutObject --resource-arns arn:aws:s3:::acme-prod-ledger/2026/*',
            category: 'IAM & Identity',
            level: 'intermediate',
            description:
                'Dry-runs the AWS IAM policy engine for a role against target actions, resources, and condition keys without mutating live infrastructure.',
            flags: [
                {
                    flag: '--policy-source-arn <arn>',
                    meaning: 'IAM role or user ARN whose attached identity policies and boundaries are evaluated.',
                },
                {
                    flag: '--action-names <actions...>',
                    meaning: 'Space-separated list of IAM actions to test (for example, s3:GetObject kms:Decrypt).',
                },
                {
                    flag: '--resource-arns <arns...>',
                    meaning: 'Resource ARNs to test against policy Resource blocks.',
                },
                {
                    flag: '--context-entries <entries>',
                    meaning: 'Simulate request Condition keys like aws:SourceVpce or aws:PrincipalTag.',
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
                'Debug AccessDenied errors quickly by verifying whether an action fails from an implicit deny, explicit deny, missing condition, or permission boundary.',
        },
        {
            id: 'elbv2-describe-target-health',
            command:
                "aws elbv2 describe-target-health --target-group-arn arn:aws:elasticloadbalancing:us-east-1:123456789012:targetgroup/payments-api-tg/1a2b3c4d5e6f7890 --query 'TargetHealthDescriptions[*].{Target:Target.Id,AZ:Target.AvailabilityZone,State:TargetHealth.State,Reason:TargetHealth.Reason}' --output table",
            category: 'Compute & Load Balancing',
            level: 'intermediate',
            description:
                'Inspects live ALB target registration, Availability Zone distribution, health state, and failure reasons for every backend target.',
            flags: [
                {
                    flag: '--target-group-arn <arn>',
                    meaning: 'ARN of the ALB or NLB Target Group to inspect.',
                },
                {
                    flag: '--targets Id=<ip-or-instance>',
                    meaning: 'Optionally narrow output to a single backend pod IP or EC2 instance.',
                },
            ],
            exampleOutput: `-------------------------------------------------------------------------
|                         DescribeTargetHealth                          |
+--------------+------------------------------+-----------+-------------+
|      AZ      |            Reason            |   State   |   Target    |
+--------------+------------------------------+-----------+-------------+
|  us-east-1a  |  None                        |  healthy  | 10.20.10.42 |
|  us-east-1b  |  None                        |  healthy  | 10.20.12.87 |
|  us-east-1b  |  Target.ResponseCodeMismatch | unhealthy | 10.20.12.91 |
+--------------+------------------------------+-----------+-------------+`,
            whenToUse:
                'Use during 502/503 incidents, stuck rolling deployments, or AZ failover checks to confirm balanced healthy targets across zones.',
        },
        {
            id: 'ec2-describe-volumes-audit',
            command:
                "aws ec2 describe-volumes --filters Name=status,Values=available --query 'Volumes[*].{ID:VolumeId,SizeGB:Size,Type:VolumeType,AZ:AvailabilityZone,Created:CreateTime}' --output table",
            category: 'Storage & FinOps',
            level: 'intermediate',
            description:
                'Finds unattached (available) EBS volumes incurring hourly storage charges despite not being mounted to any EC2 instance.',
            flags: [
                {
                    flag: '--filters Name=status,Values=available',
                    meaning: 'List orphaned volumes detached from all running or stopped instances.',
                },
                {
                    flag: '--filters Name=volume-type,Values=gp2',
                    meaning: 'Swap filter to locate legacy gp2 disks eligible for a ~20% savings migration to gp3.',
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
                'Run in automated weekly FinOps sweeps or after Kubernetes PersistentVolumeClaim churn to snapshot and clean up orphaned volumes.',
        },
        {
            id: 'gcloud-sql-instances-list',
            command:
                'gcloud sql instances list --format="table(name,databaseVersion,region,settings.availabilityType,settings.tier,ipAddresses[0].type,state)"',
            category: 'GCP Managed Databases',
            level: 'intermediate',
            description:
                'Audits GCP Cloud SQL instances to verify regional High Availability (REGIONAL vs ZONAL), instance sizing tier, and private-only IP exposure.',
            flags: [
                {
                    flag: '--format="table(...)"',
                    meaning: 'Extract HA mode, machine tier, and IP type into a security and readiness summary.',
                },
                {
                    flag: '--project=<project-id>',
                    meaning: 'Inspect Cloud SQL databases inside a specific workload project.',
                },
            ],
            exampleOutput: `NAME          DATABASE_VERSION  REGION    AVAILABILITY_TYPE  TIER               TYPE     STATE
prod-orders   POSTGRES_16       us-east1  REGIONAL           db-custom-4-16384  PRIVATE  RUNNABLE
stag-orders   POSTGRES_16       us-east1  ZONAL              db-custom-2-8192   PRIVATE  RUNNABLE`,
            whenToUse:
                'Run during production readiness audits to verify production Cloud SQL instances use REGIONAL HA and PRIVATE networking without public IPv4 exposure.',
        },
        {
            id: 'organizations-list-policies-for-target',
            command:
                'aws organizations list-policies-for-target --target-id ou-ab12-34567890 --filter SERVICE_CONTROL_POLICY --output table',
            category: 'Multi-Account Governance',
            level: 'advanced',
            description:
                'Lists every Service Control Policy attached directly to an Organizational Unit (OU) or member account to inspect preventative guardrails.',
            flags: [
                {
                    flag: '--target-id <ou-or-account-id>',
                    meaning: 'Root ID, OU ID, or 12-digit AWS account ID whose attached policies you are inspecting.',
                },
                {
                    flag: '--filter SERVICE_CONTROL_POLICY|RESOURCE_CONTROL_POLICY|TAG_POLICY',
                    meaning: 'Select whether to inspect SCPs, RCPs, or Organizations Tag Policies.',
                },
            ],
            exampleOutput: `--------------------------------------------------------------------------
|                          ListPoliciesForTarget                         |
+-------------+----------------------------------+-----------------------+
|     Id      |               Name               |         Type          |
+-------------+----------------------------------+-----------------------+
|  p-11aa22bb |  DenyUnapprovedRegions           | SERVICE_CONTROL_POLICY|
|  p-33cc44dd |  ProtectAuditAndRequireImdsV2    | SERVICE_CONTROL_POLICY|
+-------------+----------------------------------+-----------------------+`,
            whenToUse:
                'Audit effective organizational guardrails on a workload OU or troubleshoot unexpected AccessDenied errors caused by an inherited SCP.',
        },
        {
            id: 'ce-get-cost-and-usage',
            command:
                'aws ce get-cost-and-usage --time-period Start=2026-11-01,End=2026-12-01 --granularity MONTHLY --metrics "AmortizedCost" --group-by Type=DIMENSION,Key=USAGE_TYPE',
            category: 'FinOps & Unit Economics',
            level: 'advanced',
            description:
                'Queries AWS Cost Explorer programmatically using amortized commitment pricing grouped by granular usage types such as NatGateway-Bytes or DataTransfer-Regional-Bytes.',
            flags: [
                {
                    flag: '--time-period Start=YYYY-MM-DD,End=YYYY-MM-DD',
                    meaning: 'Inclusive start date and exclusive end date for the billing window.',
                },
                {
                    flag: '--granularity DAILY|MONTHLY',
                    meaning: 'Use DAILY for anomaly spike triage and MONTHLY for executive or unit-cost trends.',
                },
                {
                    flag: '--metrics "UnblendedCost"|"AmortizedCost"',
                    meaning: 'AmortizedCost spreads Savings Plans and RI upfront fees evenly across daily usage for accurate unit economics.',
                },
                {
                    flag: '--group-by Type=DIMENSION,Key=USAGE_TYPE|SERVICE',
                    meaning: 'Drill down to network transfer, NAT processing, or compute family line items.',
                },
            ],
            exampleOutput: `{
    "ResultsByTime": [
        {
            "TimePeriod": { "Start": "2026-11-01", "End": "2026-12-01" },
            "Groups": [
                { "Keys": ["USE1-BoxUsage:m7g.xlarge"], "Metrics": { "AmortizedCost": { "Amount": "9420.10", "Unit": "USD" } } },
                { "Keys": ["USE1-NatGateway-Bytes"], "Metrics": { "AmortizedCost": { "Amount": "2480.55", "Unit": "USD" } } },
                { "Keys": ["USE1-DataTransfer-Regional-Bytes"], "Metrics": { "AmortizedCost": { "Amount": "1315.20", "Unit": "USD" } } }
            ]
        }
    ]
}`,
            whenToUse:
                'Isolate hidden NAT processing and cross-AZ data transfer multipliers or feed automated unit-cost pipelines.',
        },
        {
            id: 'compute-optimizer-ec2-recommendations',
            command:
                "aws compute-optimizer get-ec2-instance-recommendations --filters name=Finding,values=OVER_PROVISIONED --recommendation-preferences cpuVendorArchitectures=AWS_ARM64 --query 'instanceRecommendations[*].{Instance:instanceName,Current:currentInstanceType,Recommended:recommendationOptions[0].instanceType,EstMonthlySavings:recommendationOptions[0].savingsOpportunity.estimatedMonthlySavings.value}' --output table",
            category: 'FinOps & Right-Sizing',
            level: 'advanced',
            description:
                'Retrieves telemetry-driven right-sizing recommendations from AWS Compute Optimizer, including ARM64 Graviton migration savings estimates.',
            flags: [
                {
                    flag: '--filters name=Finding,values=OVER_PROVISIONED',
                    meaning: 'Focus strictly on compute instances wasting spend due to low P95 utilization.',
                },
                {
                    flag: '--recommendation-preferences cpuVendorArchitectures=AWS_ARM64',
                    meaning: 'Evaluate AWS Graviton instance families alongside x86 options.',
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
                'Run before every Savings Plan purchase cycle so you capture right-sizing and Graviton reductions before locking in commitments.',
        },
        {
            id: 'gcloud-org-policies-list',
            command:
                'gcloud org-policies list --organization=123456789012 --format="table(constraint,spec.rules[0].enforce)"',
            category: 'GCP Multi-Project Governance',
            level: 'advanced',
            description:
                'Lists active GCP Organization Policy constraints enforced across folders and projects (such as disabling service account key creation or restricting resource locations).',
            flags: [
                {
                    flag: '--organization=<org-id>',
                    meaning: 'Inspect policies attached at the GCP Organization root (or swap for --folder / --project).',
                },
                {
                    flag: '--show-unset',
                    meaning: 'Display available built-in governance constraints not yet enforced.',
                },
            ],
            exampleOutput: `CONSTRAINT                                            ENFORCE
constraints/iam.disableServiceAccountKeyCreation      True
constraints/compute.vmExternalIpAccess                True
constraints/gcp.resourceLocations                     None`,
            whenToUse:
                'Verify preventative GCP landing-zone guardrails blocking static JSON keys, external VM IPs, and unapproved deployment regions.',
        },
    ],
    comparisons: [
        {
            title: 'Security Groups vs Network ACLs (NACLs)',
            columns: ['Dimension', 'Security Groups (SGs)', 'Network ACLs (NACLs)'],
            rows: [
                [
                    'Attachment Scope',
                    'ENI / instance level (EC2, ALB, RDS, Lambda ENIs, EKS pods).',
                    'Subnet level — automatically applies to every resource inside the subnet.',
                ],
                [
                    'Statefulness',
                    'Stateful: return traffic for an allowed inbound request is permitted automatically.',
                    'Stateless: inbound and outbound rules (including ephemeral ports 1024–65535) are evaluated independently.',
                ],
                [
                    'Rule Types',
                    'Allow rules only (implicit deny for everything not explicitly allowed).',
                    'Both Allow and explicit Deny rules supported (useful for emergency CIDR blocks).',
                ],
                [
                    'Evaluation Order',
                    'All rules across attached Security Groups are aggregated before deciding allow vs deny.',
                    'Evaluated strictly in ascending rule-number order; first matching rule wins.',
                ],
                [
                    'Dynamic Referencing',
                    'Can reference other Security Group IDs (ALB SG -> App SG -> RDS SG).',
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
                    'Private subnet -> Public NAT GW -> Internet Gateway -> Public internet or AWS public endpoints.',
                    'Private subnet -> Cloud internal backbone directly (never traverses the public internet).',
                ],
                [
                    'Supported Services',
                    'Any external destination (GitHub, Stripe, OS repos, third-party APIs) plus public cloud APIs.',
                    'Gateway: Amazon S3 & DynamoDB. Interface (PrivateLink): 100+ AWS services (ECR, STS, KMS, SSM) and private SaaS.',
                ],
                [
                    'Pricing Model (us-east-1)',
                    '~$0.045/hr per AZ (~$33/mo) + ~$0.045/GB processed + internet egress if applicable.',
                    'Gateway: $0/hr and $0/GB (free). Interface: ~$0.01/hr per AZ (~$7.20/mo) + ~$0.01/GB processed.',
                ],
                [
                    'Routing Mechanism',
                    'Default route (0.0.0.0/0) in private route table pointing to the AZ-local NAT Gateway.',
                    'Gateway: managed prefix-list route in route table. Interface: Private DNS + ENIs inside private subnets.',
                ],
                [
                    'Best Use Case',
                    'Outbound calls to third-party APIs and low-volume external package pulls.',
                    'Gateway: mandatory in every private subnet for S3/DynamoDB. Interface: high-volume ECR/KMS/Logs traffic or strict zero-internet VPCs.',
                ],
            ],
        },
        {
            title: 'Compute Purchasing Models: On-Demand vs Savings Plans/CUDs vs Spot/Preemptible',
            columns: ['Purchasing Model', 'Discount & Commitment Mechanics', 'Best-Fit Workloads & Engineering Controls'],
            rows: [
                [
                    'On-Demand (AWS & GCP)',
                    '0% discount; pay strictly per second/hour with zero upfront commitment or lock-in.',
                    'Unpredictable traffic spikes, short-lived experiments, and the top 10–15% elastic burst buffer above committed baselines.',
                ],
                [
                    'Compute Savings Plans (AWS) / Spend-Based CUDs (GCP)',
                    '~25–50% discount for 1-yr or 3-yr hourly spend commitment; applies flexibly across instance families, sizes, OS, and serverless/containers.',
                    'Steady-state 24/7 production baselines (target 60–75% coverage only after right-sizing and ARM64 migration).',
                ],
                [
                    'Reserved Instances (RDS / ElastiCache) / Resource CUDs',
                    '~30–60% discount tied to a specific database engine, instance family, or machine series in a region.',
                    'Long-lived stateful relational databases and caching clusters with predictable sizing over 12+ months.',
                ],
                [
                    'Spot Instances (AWS) / Spot VMs (GCP)',
                    '~60–90% discount off On-Demand; cloud provider can reclaim capacity with a 30-second to 2-minute interruption notice.',
                    'Stateless web/API worker pools, CI runners, and batch/ML jobs using multi-family diversification, price-capacity-optimized allocation, and graceful draining (Karpenter / ASG Capacity Rebalance).',
                ],
            ],
        },
    ],
    commonPitfalls: [
        {
            mistake:
                'Routing Amazon S3, DynamoDB, or heavy ECR container pulls through NAT Gateways.',
            whyItHappens:
                'Private subnets route all non-VPC traffic (`0.0.0.0/0`) to a NAT Gateway by default. Teams omit S3/DynamoDB Gateway Endpoints in VPC modules and overlook ECR pull volume until `NatGateway-Bytes` spikes the monthly bill.',
            betterPractice:
                'Include free S3 and DynamoDB Gateway Endpoints in every private route table inside your standard VPC Terraform module, and monitor `NatGateway-Bytes` to identify when ECR or CloudWatch Interface Endpoints pay for themselves.',
        },
        {
            mistake:
                'Placing databases or application compute instances in public subnets with public IPv4 addresses.',
            whyItHappens:
                'During rapid prototyping, engineers launch EC2 or RDS publicly so they can SSH or connect via a laptop SQL client, then promote the same topology straight to production.',
            betterPractice:
                'Keep compute and databases strictly in private/isolated subnets with `PubliclyAccessible=false`. Expose only Load Balancers or CDNs publicly, and use AWS SSM Session Manager or GCP IAP TCP forwarding for audited operator access.',
        },
        {
            mistake:
                'Using long-lived static IAM user access keys or GCP service account JSON keys in CI/CD pipelines.',
            whyItHappens:
                'Static keys are fast to paste into repository secrets or `.env` files, but they rarely rotate and frequently leak into build logs, developer laptops, or git history.',
            betterPractice:
                'Mandate SSO for humans, OIDC federation (AWS STS `AssumeRoleWithWebIdentity` / GCP Workload Identity Federation) scoped to exact repo/branch claims for CI/CD, and IMDSv2 / Pod Identity for runtime workloads.',
        },
        {
            mistake:
                'Purchasing multi-year Savings Plans or CUDs before right-sizing compute, fixing cross-AZ chatter, and sweeping storage waste.',
            whyItHappens:
                'Finance pressure prompts teams to buy 3-year commitments against peak historical invoices, locking in 2x over-provisioned x86 instances, legacy `gp2` disks, and unoptimized workloads.',
            betterPractice:
                'Follow the FinOps sequence strictly: enforce tagging and cost visibility first, right-size via Compute Optimizer / Active Assist, migrate to Graviton/gp3 and Topology Aware Routing, and only then commit 60–75% of the optimized baseline to 1-year flexible Savings Plans or CUDs.',
        },
        {
            mistake:
                'Sharing one cloud account across environments or routing all private subnets through a single NAT Gateway.',
            whyItHappens:
                'Starting with a single AWS account and one NAT Gateway saves initial setup time and ~$33/month, hiding single-AZ blast radius and cross-account privilege risks until a real outage or security incident occurs.',
            betterPractice:
                'Adopt a multi-account/multi-project landing zone (Security, Log Archive, Network Hub, Dev/Staging/Prod) governed by SCPs or Org Policies, and deploy one NAT Gateway per AZ in production so outbound connectivity stays AZ-local and fault-tolerant.',
        },
    ],
};
