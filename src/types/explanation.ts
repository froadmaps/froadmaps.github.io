import type { FileTreeSpec } from './fileTree';
import type { SkillLevel } from './roadmap';

export interface ExplanationDiagram {
    title: string;
    caption: string;
    ascii: string;
}

export interface ExplanationCodeWalkthrough {
    title: string;
    language: string;
    code: string;
    walkthrough: string;
}

export interface ExplanationSection {
    id: string;
    title: string;
    level: SkillLevel;
    summary: string;
    paragraphs: string[];
    keyTakeaways: string[];
    diagram?: ExplanationDiagram;
    fileTree?: FileTreeSpec;
    example?: ExplanationCodeWalkthrough;
}

export interface CommandFlag {
    flag: string;
    meaning: string;
}

export interface CommandReference {
    id: string;
    command: string;
    category: string;
    level: SkillLevel;
    description: string;
    flags: CommandFlag[];
    exampleOutput?: string;
    whenToUse: string;
}

export interface ConceptComparison {
    title: string;
    columns: [string, string, string];
    rows: [string, string, string][];
}

export interface CommonPitfall {
    mistake: string;
    whyItHappens: string;
    betterPractice: string;
}

export interface TopicExplanation {
    topicId: string;
    title: string;
    subtitle: string;
    readingTimeMinutes: number;
    mentalModel: string;
    architectureFlow?: ExplanationDiagram;
    sections: ExplanationSection[];
    commandCheatsheet: CommandReference[];
    comparisons: ConceptComparison[];
    commonPitfalls: CommonPitfall[];
}
