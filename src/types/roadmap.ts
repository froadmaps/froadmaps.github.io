import type { TopicExplanation } from './explanation';
import type { FileTreeSpec } from './fileTree';

export type SkillLevel = 'beginner' | 'intermediate' | 'advanced';

export type RoadmapPhase = string;

export interface RoadmapSkill {
    id: string;
    title: string;
    level: SkillLevel;
    estimatedHours: number;
    summary: string;
    keyPoints: string[];
    commandsOrTools: string[];
}

export interface CodeExample {
    id: string;
    title: string;
    level: SkillLevel;
    language: string;
    filename?: string;
    description: string;
    code: string;
    fileTree?: FileTreeSpec;
}

export interface TroubleshootingScenario {
    id: string;
    title: string;
    level: SkillLevel;
    symptom: string;
    rootCause: string;
    diagnosticSteps: string[];
    resolution: string;
}

export interface InterviewQuestion {
    id: string;
    level: SkillLevel;
    question: string;
    answer: string;
    followUp?: string;
}

export interface HandsOnLab {
    title: string;
    level: SkillLevel;
    duration: string;
    objective: string;
    steps: string[];
    verification: string;
    fileTree?: FileTreeSpec;
}

export interface LearningResource {
    title: string;
    url: string;
    type: 'docs' | 'book' | 'course' | 'lab' | 'article' | 'spec';
    description: string;
}

export interface RoadmapTopic {
    id: string;
    order: number;
    phase: RoadmapPhase;
    title: string;
    shortTitle: string;
    tagline: string;
    estimatedWeeks: string;
    overview: string;
    foundationalOutcome?: string;
    intermediateOutcome?: string;
    advancedOutcome?: string;
    juniorExpectation?: string;
    middleExpectation?: string;
    prerequisites: string[];
    coreTools: string[];
    skills: RoadmapSkill[];
    examples: CodeExample[];
    labs: HandsOnLab[];
    troubleshooting: TroubleshootingScenario[];
    interviewQuestions: InterviewQuestion[];
    resources: LearningResource[];
}

export interface RoadmapQuickStart {
    kicker: string;
    title: string;
    desc: string;
    topicId: string;
}

export interface RoadmapMatrixRow {
    domain: string;
    beginner: string;
    intermediate: string;
    advanced?: string;
}

export interface RoadmapCapstone {
    title: string;
    summary: string;
    steps: string[];
}

export interface RoadmapLevelLabels {
    beginner: string;
    intermediate: string;
    advanced: string;
    beginnerShort: string;
    intermediateShort: string;
    advancedShort: string;
    beginnerColumn: string;
    intermediateColumn: string;
    advancedColumn: string;
}

export interface RoadmapDefinition {
    id: string;
    title: string;
    shortTitle: string;
    eyebrow: string;
    levelSpan: string;
    shortLevelSpan: string;
    summary: string;
    description: string;
    tags: string[];
    phases: RoadmapPhase[];
    levelLabels: RoadmapLevelLabels;
    quickStarts: RoadmapQuickStart[];
    matrixHeading: string;
    matrixSubtitle: string;
    matrix: RoadmapMatrixRow[];
    capstone: RoadmapCapstone;
    topics: RoadmapTopic[];
    explanations: Record<string, TopicExplanation>;
}
