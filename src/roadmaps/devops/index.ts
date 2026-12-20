import type { TopicExplanation } from '../../types/explanation';
import type { RoadmapDefinition, RoadmapTopic } from '../../types/roadmap';
import { cicdGitopsExplanation } from './explanations/cicdGitops';
import { cloudArchitectureExplanation } from './explanations/cloudArchitecture';
import { containersDockerExplanation } from './explanations/containersDocker';
import { gitScriptingExplanation } from './explanations/gitScripting';
import { iacConfigExplanation } from './explanations/iacConfig';
import { kubernetesExplanation } from './explanations/kubernetes';
import { linuxOsExplanation } from './explanations/linuxOs';
import { networkingDnsExplanation } from './explanations/networkingDns';
import { observabilityDevsecopsExplanation } from './explanations/observabilityDevsecops';
import { CAPSTONE_BLUEPRINT, JUNIOR_VS_MIDDLE_MATRIX } from './overview';
import { cicdGitopsTopic } from './topics/cicdGitops';
import { cloudArchitectureTopic } from './topics/cloudArchitecture';
import { containersDockerTopic } from './topics/containersDocker';
import { gitScriptingTopic } from './topics/gitScripting';
import { iacConfigTopic } from './topics/iacConfig';
import { kubernetesTopic } from './topics/kubernetes';
import { linuxOsTopic } from './topics/linuxOs';
import { networkingDnsTopic } from './topics/networkingDns';
import { observabilityDevsecopsTopic } from './topics/observabilityDevsecops';

const DEVOPS_TOPICS: RoadmapTopic[] = [
    linuxOsTopic,
    networkingDnsTopic,
    gitScriptingTopic,
    containersDockerTopic,
    cicdGitopsTopic,
    cloudArchitectureTopic,
    iacConfigTopic,
    kubernetesTopic,
    observabilityDevsecopsTopic,
].sort((a, b) => a.order - b.order);

const DEVOPS_EXPLANATIONS: Record<string, TopicExplanation> = {
    'linux-os': linuxOsExplanation,
    'networking-dns': networkingDnsExplanation,
    'git-scripting': gitScriptingExplanation,
    'containers-docker': containersDockerExplanation,
    'cicd-gitops': cicdGitopsExplanation,
    'cloud-architecture': cloudArchitectureExplanation,
    'iac-config': iacConfigExplanation,
    kubernetes: kubernetesExplanation,
    'observability-devsecops': observabilityDevsecopsExplanation,
};

export const devopsRoadmap: RoadmapDefinition = {
    id: 'devops',
    title: 'Junior → Middle DevOps Roadmap',
    shortTitle: 'DevOps',
    eyebrow: 'Practical DevOps curriculum',
    levelSpan: 'Junior → Middle',
    shortLevelSpan: 'Jr → Mid',
    summary:
        'Linux internals, networking, Git & automation, containers, CI/CD & GitOps, cloud & FinOps, Terraform & Ansible, Kubernetes, and observability/SRE.',
    description:
        'A practical, research-backed curriculum designed to take you from executing scoped tickets to owning production infrastructure, delivery pipelines, and reliability end to end.',
    tags: ['Linux', 'Docker', 'CI/CD', 'AWS/GCP', 'Terraform', 'Kubernetes', 'SRE'],
    phases: [
        'Phase 1 · Foundations',
        'Phase 2 · Delivery & Cloud',
        'Phase 3 · Scale & Reliability',
    ],
    levelLabels: {
        beginner: 'Junior',
        intermediate: 'Middle',
        advanced: 'Advanced',
        beginnerShort: 'Jr',
        intermediateShort: 'Mid',
        advancedShort: 'Adv',
        beginnerColumn: 'Junior Baseline (0–2 yrs)',
        intermediateColumn: 'Middle Ownership (2–5 yrs)',
        advancedColumn: 'Advanced',
    },
    quickStarts: [
        {
            kicker: 'Start · Phase 1',
            title: 'Linux, Networking & Scripting',
            desc: 'Build rock-solid OS, DNS/TLS, Git, and defensive automation foundations.',
            topicId: 'linux-os',
        },
        {
            kicker: 'Build · Phase 2',
            title: 'Docker, CI/CD & Cloud',
            desc: 'Ship multi-stage containers, OIDC pipelines, GitOps, and AWS/GCP VPCs.',
            topicId: 'containers-docker',
        },
        {
            kicker: 'Scale · Phase 3',
            title: 'IaC, Kubernetes & SRE',
            desc: 'Master modular Terraform, K8s production ops, OpenTelemetry, and DevSecOps.',
            topicId: 'iac-config',
        },
    ],
    matrixHeading: 'Junior vs Middle Expectations',
    matrixSubtitle: 'The mindset & scope shift',
    matrix: JUNIOR_VS_MIDDLE_MATRIX,
    capstone: CAPSTONE_BLUEPRINT,
    topics: DEVOPS_TOPICS,
    explanations: DEVOPS_EXPLANATIONS,
};
