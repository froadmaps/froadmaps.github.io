import type { TopicExplanation } from '../../types/explanation';
import type { RoadmapDefinition, RoadmapTopic } from '../../types/roadmap';
import { cicdGitopsExplanation } from './explanations/cicdGitops';
import { cloudArchitectureExplanation } from './explanations/cloudArchitecture';
import { containersDockerExplanation } from './explanations/containersDocker';
import { databasesStorageExplanation } from './explanations/databasesStorage';
import { devopsFoundationsExplanation } from './explanations/devopsFoundations';
import { gitScriptingExplanation } from './explanations/gitScripting';
import { iacConfigExplanation } from './explanations/iacConfig';
import { kubernetesExplanation } from './explanations/kubernetes';
import { linuxOsExplanation } from './explanations/linuxOs';
import { networkingDnsExplanation } from './explanations/networkingDns';
import { observabilityDevsecopsExplanation } from './explanations/observabilityDevsecops';
import { platformDistributedExplanation } from './explanations/platformDistributed';
import { securityDevsecopsExplanation } from './explanations/securityDevsecops';
import { CAPSTONE_BLUEPRINT, COMPLEXITY_PROGRESSION_MATRIX } from './overview';
import { cicdGitopsTopic } from './topics/cicdGitops';
import { cloudArchitectureTopic } from './topics/cloudArchitecture';
import { containersDockerTopic } from './topics/containersDocker';
import { databasesStorageTopic } from './topics/databasesStorage';
import { devopsFoundationsTopic } from './topics/devopsFoundations';
import { gitScriptingTopic } from './topics/gitScripting';
import { iacConfigTopic } from './topics/iacConfig';
import { kubernetesTopic } from './topics/kubernetes';
import { linuxOsTopic } from './topics/linuxOs';
import { networkingDnsTopic } from './topics/networkingDns';
import { observabilityDevsecopsTopic } from './topics/observabilityDevsecops';
import { platformDistributedTopic } from './topics/platformDistributed';
import { securityDevsecopsTopic } from './topics/securityDevsecops';

const DEVOPS_TOPICS: RoadmapTopic[] = [
    devopsFoundationsTopic,
    linuxOsTopic,
    gitScriptingTopic,
    networkingDnsTopic,
    containersDockerTopic,
    databasesStorageTopic,
    cicdGitopsTopic,
    cloudArchitectureTopic,
    iacConfigTopic,
    kubernetesTopic,
    securityDevsecopsTopic,
    observabilityDevsecopsTopic,
    platformDistributedTopic,
].sort((a, b) => a.order - b.order);

const DEVOPS_EXPLANATIONS: Record<string, TopicExplanation> = {
    'devops-foundations': devopsFoundationsExplanation,
    'linux-os': linuxOsExplanation,
    'git-scripting': gitScriptingExplanation,
    'networking-dns': networkingDnsExplanation,
    'containers-docker': containersDockerExplanation,
    'databases-storage': databasesStorageExplanation,
    'cicd-gitops': cicdGitopsExplanation,
    'cloud-architecture': cloudArchitectureExplanation,
    'iac-config': iacConfigExplanation,
    kubernetes: kubernetesExplanation,
    'security-devsecops': securityDevsecopsExplanation,
    'observability-devsecops': observabilityDevsecopsExplanation,
    'platform-distributed': platformDistributedExplanation,
};

export const devopsRoadmap: RoadmapDefinition = {
    id: 'devops',
    title: 'Complete DevOps Roadmap',
    shortTitle: 'DevOps',
    eyebrow: 'End-to-end DevOps curriculum',
    levelSpan: 'Easy → Complex',
    shortLevelSpan: 'Easy → Complex',
    summary:
        'A progressive 13-chapter curriculum from foundational CLI, Linux, Git, and networking through containers, stateful data, CI/CD, cloud, IaC, Kubernetes, DevSecOps, observability, and platform engineering.',
    description:
        'A comprehensive, practical DevOps curriculum ordered from accessible fundamentals to complex production systems—packed with runnable configs, hands-on labs, troubleshooting playbooks, deep-dive guides, and authoritative references.',
    tags: [
        'Linux',
        'Networking',
        'Docker',
        'Databases',
        'CI/CD',
        'Cloud',
        'Terraform',
        'Kubernetes',
        'DevSecOps',
        'SRE',
        'Platform',
    ],
    phases: [
        'Phase 1 · Foundations',
        'Phase 2 · Containers, Data & Delivery',
        'Phase 3 · Infrastructure, Orchestration & Security',
        'Phase 4 · Observability, Reliability & Platform Scale',
    ],
    levelLabels: {
        beginner: 'Easy',
        intermediate: 'Intermediate',
        advanced: 'Complex',
        beginnerShort: 'Easy',
        intermediateShort: 'Interm',
        advancedShort: 'Complex',
        beginnerColumn: 'Easy · Foundations',
        intermediateColumn: 'Intermediate · Automation',
        advancedColumn: 'Complex · Production Scale',
    },
    quickStarts: [
        {
            kicker: 'Phase 1 · Foundations',
            title: 'CLI, Linux, Git & Networking',
            desc: 'Master terminal workflows, OS internals, defensive scripting, DNS, TLS, and reverse proxies.',
            topicId: 'devops-foundations',
        },
        {
            kicker: 'Phase 2 · Delivery',
            title: 'Containers, Data & CI/CD',
            desc: 'Build hardened OCI images, operate stateful databases and queues, and ship via GitOps pipelines.',
            topicId: 'containers-docker',
        },
        {
            kicker: 'Phase 3 · Infrastructure',
            title: 'Cloud, IaC, K8s & DevSecOps',
            desc: 'Architect multi-AZ clouds, modular Terraform, production Kubernetes, and zero-trust supply chains.',
            topicId: 'cloud-architecture',
        },
        {
            kicker: 'Phase 4 · Scale',
            title: 'Observability, SRE & Platforms',
            desc: 'Implement OpenTelemetry, SLO error budgets, service meshes, chaos GameDays, and multi-region DR.',
            topicId: 'observability-devsecops',
        },
    ],
    matrixHeading: 'Complexity Progression Matrix',
    matrixSubtitle: 'Easy → Intermediate → Complex',
    matrix: COMPLEXITY_PROGRESSION_MATRIX,
    capstone: CAPSTONE_BLUEPRINT,
    topics: DEVOPS_TOPICS,
    explanations: DEVOPS_EXPLANATIONS,
};
