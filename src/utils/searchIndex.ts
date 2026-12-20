import type { RoadmapDefinition } from '../types/roadmap';
import type { TopicScreenMode } from '../components/Sidebar';
import type { ExplanationSectionFilter } from '../components/TopicExplanationView';
import type { TopicTab } from '../components/TopicView';

export type SearchResultKindType =
    | 'roadmap'
    | 'topic'
    | 'command'
    | 'deep-dive'
    | 'skill'
    | 'example'
    | 'lab'
    | 'incident'
    | 'interview'
    | 'resource'
    | 'comparison'
    | 'pitfall';

export interface SearchResult {
    id: string;
    roadmapId: string;
    topicId?: string;
    mode: TopicScreenMode;
    tab?: TopicTab;
    explanationSection?: ExplanationSectionFilter;
    kindType: SearchResultKindType;
    kind: string;
    title: string;
    subtitle: string;
}

interface IndexedDocument extends SearchResult {
    titleNorm: string;
    titleWords: string[];
    keywordsNorm: string;
    keywordsWords: string[];
    subtitleNorm: string;
    bodyNorm: string;
    kindPriority: number;
}

const KIND_PRIORITY: Record<SearchResultKindType, number> = {
    roadmap: 12,
    topic: 11,
    command: 10,
    'deep-dive': 9,
    skill: 8,
    example: 7,
    lab: 6,
    incident: 5,
    comparison: 4,
    pitfall: 3,
    interview: 2,
    resource: 1,
};

const QUERY_ALIASES: Record<string, readonly string[]> = {
    k8s: ['k8s', 'kubernetes'],
    kubernetes: ['kubernetes', 'k8s'],
    kctl: ['kctl', 'kubectl'],
    tf: ['tf', 'terraform'],
    terraform: ['terraform', 'tf', 'hcl'],
    cicd: ['cicd', 'ci/cd', 'pipeline'],
    'ci/cd': ['ci/cd', 'cicd'],
    gha: ['gha', 'github actions'],
    prom: ['prom', 'prometheus', 'promql'],
    otel: ['otel', 'opentelemetry'],
    iac: ['iac', 'terraform', 'ansible', 'infrastructure as code'],
    tls: ['tls', 'ssl', 'https', 'certificate'],
    ssl: ['ssl', 'tls', 'https'],
    os: ['os', 'linux', 'kernel'],
    net: ['net', 'networking', 'network'],
    sec: ['sec', 'security'],
    sre: ['sre', 'slo', 'sla', 'reliability'],
    db: ['db', 'database', 'postgres', 'sql', 'redis', 'kafka'],
    pg: ['pg', 'postgres', 'postgresql', 'pgbouncer'],
    redis: ['redis', 'cache', 'caching', 'valkey'],
    kafka: ['kafka', 'queue', 'broker', 'rabbitmq', 'messaging'],
    vault: ['vault', 'secrets', 'kms', 'eso'],
    opa: ['opa', 'rego', 'kyverno', 'policy'],
    devsecops: ['devsecops', 'security', 'sbom', 'cosign', 'trivy', 'falco'],
    mesh: ['mesh', 'istio', 'cilium', 'envoy', 'mtls'],
    idp: ['idp', 'platform', 'backstage', 'crossplane'],
    dr: ['dr', 'disaster', 'failover', 'rpo', 'rto', 'backup'],
    easy: ['easy', 'beginner', 'foundations', 'fundamentals'],
    complex: ['complex', 'advanced', 'scale'],
    py: ['py', 'python'],
    sh: ['sh', 'bash', 'shell'],
    yml: ['yml', 'yaml'],
    yaml: ['yaml', 'yml'],
    docker: ['docker', 'container', 'dockerfile'],
    containers: ['containers', 'docker', 'container'],
};

function normalizeText(text: string): string {
    return text.toLowerCase().replace(/\s+/g, ' ').trim();
}

function extractWords(norm: string): string[] {
    if (!norm) return [];
    const matches = norm.match(/[a-z0-9][a-z0-9_./:-]*/g);
    return matches ? Array.from(new Set(matches)) : [];
}

function editDistanceWithin(a: string, b: string, maxDist: number): number {
    const la = a.length;
    const lb = b.length;
    if (Math.abs(la - lb) > maxDist) return maxDist + 1;
    if (a === b) return 0;

    let prev2 = new Array<number>(lb + 1);
    let prev = new Array<number>(lb + 1);
    let curr = new Array<number>(lb + 1);

    for (let j = 0; j <= lb; j++) prev[j] = j;

    for (let i = 1; i <= la; i++) {
        curr[0] = i;
        let rowMin = i;
        const ca = a.charCodeAt(i - 1);

        for (let j = 1; j <= lb; j++) {
            const cb = b.charCodeAt(j - 1);
            const cost = ca === cb ? 0 : 1;
            let val = Math.min(
                prev[j] + 1,
                curr[j - 1] + 1,
                prev[j - 1] + cost,
            );
            if (
                i > 1 &&
                j > 1 &&
                ca === b.charCodeAt(j - 2) &&
                a.charCodeAt(i - 2) === cb
            ) {
                val = Math.min(val, prev2[j - 2] + 1);
            }
            curr[j] = val;
            if (val < rowMin) rowMin = val;
        }

        if (rowMin > maxDist) return maxDist + 1;
        const tmp = prev2;
        prev2 = prev;
        prev = curr;
        curr = tmp;
    }

    return prev[lb];
}

function createDoc(
    result: SearchResult,
    keywords: string[],
    bodyParts: string[],
): IndexedDocument {
    const titleNorm = normalizeText(result.title);
    const keywordsNorm = normalizeText(keywords.filter(Boolean).join(' '));
    const subtitleNorm = normalizeText(result.subtitle);
    const bodyNorm = normalizeText(bodyParts.filter(Boolean).join(' '));

    return {
        ...result,
        titleNorm,
        titleWords: extractWords(titleNorm),
        keywordsNorm,
        keywordsWords: extractWords(keywordsNorm),
        subtitleNorm,
        bodyNorm,
        kindPriority: KIND_PRIORITY[result.kindType],
    };
}

export function buildSearchIndex(
    roadmaps: RoadmapDefinition[],
    showRoadmapPrefix: boolean,
): IndexedDocument[] {
    const docs: IndexedDocument[] = [];

    for (const roadmap of roadmaps) {
        const prefix = showRoadmapPrefix ? `${roadmap.shortTitle} · ` : '';

        docs.push(
            createDoc(
                {
                    id: `roadmap-${roadmap.id}`,
                    roadmapId: roadmap.id,
                    mode: 'roadmap',
                    kindType: 'roadmap',
                    kind: 'Roadmap',
                    title: roadmap.title,
                    subtitle: roadmap.summary,
                },
                [roadmap.shortTitle, ...roadmap.tags, ...roadmap.phases],
                [roadmap.description, roadmap.capstone.title, roadmap.capstone.summary],
            ),
        );

        for (const topic of roadmap.topics) {
            docs.push(
                createDoc(
                    {
                        id: `topic-${roadmap.id}-${topic.id}`,
                        roadmapId: roadmap.id,
                        topicId: topic.id,
                        mode: 'roadmap',
                        kindType: 'topic',
                        kind: 'Topic',
                        title: topic.title,
                        subtitle: `${prefix}${topic.tagline}`,
                    },
                    [topic.shortTitle, topic.phase, ...topic.coreTools],
                    [topic.overview, ...topic.prerequisites],
                ),
            );

            const explanation = roadmap.explanations[topic.id];
            if (explanation) {
                for (const cmd of explanation.commandCheatsheet) {
                    docs.push(
                        createDoc(
                            {
                                id: `cmd-${roadmap.id}-${cmd.id}`,
                                roadmapId: roadmap.id,
                                topicId: topic.id,
                                mode: 'explain',
                                explanationSection: 'commands',
                                kindType: 'command',
                                kind: 'Command',
                                title: cmd.command,
                                subtitle: `${prefix}${topic.shortTitle} Guide · ${cmd.description}`,
                            },
                            [
                                cmd.category,
                                topic.shortTitle,
                                ...cmd.flags.map((f) => f.flag),
                            ],
                            [cmd.whenToUse, ...cmd.flags.map((f) => f.meaning)],
                        ),
                    );
                }

                for (const sec of explanation.sections) {
                    docs.push(
                        createDoc(
                            {
                                id: `exp-${roadmap.id}-${sec.id}`,
                                roadmapId: roadmap.id,
                                topicId: topic.id,
                                mode: 'explain',
                                explanationSection: 'concepts',
                                kindType: 'deep-dive',
                                kind: 'Deep Dive',
                                title: sec.title,
                                subtitle: `${prefix}${topic.shortTitle} Guide · ${sec.summary}`,
                            },
                            [topic.shortTitle, sec.example?.title ?? '', sec.diagram?.title ?? ''],
                            [
                                ...sec.paragraphs,
                                ...sec.keyTakeaways,
                                sec.example?.walkthrough ?? '',
                                sec.example?.code ?? '',
                            ],
                        ),
                    );
                }

                explanation.comparisons.forEach((cmp, idx) => {
                    docs.push(
                        createDoc(
                            {
                                id: `cmp-${roadmap.id}-${topic.id}-${idx}`,
                                roadmapId: roadmap.id,
                                topicId: topic.id,
                                mode: 'explain',
                                explanationSection: 'comparisons',
                                kindType: 'comparison',
                                kind: 'Comparison',
                                title: cmp.title,
                                subtitle: `${prefix}${topic.shortTitle} Guide · ${cmp.columns.join(' vs ')}`,
                            },
                            [topic.shortTitle, ...cmp.columns],
                            cmp.rows.flat(),
                        ),
                    );
                });

                explanation.commonPitfalls.forEach((pitfall, idx) => {
                    docs.push(
                        createDoc(
                            {
                                id: `pit-${roadmap.id}-${topic.id}-${idx}`,
                                roadmapId: roadmap.id,
                                topicId: topic.id,
                                mode: 'explain',
                                explanationSection: 'pitfalls',
                                kindType: 'pitfall',
                                kind: 'Pitfall',
                                title: pitfall.mistake,
                                subtitle: `${prefix}${topic.shortTitle} Guide · ${pitfall.whyItHappens}`,
                            },
                            [topic.shortTitle, 'pitfall', 'mistake'],
                            [pitfall.betterPractice],
                        ),
                    );
                });
            }

            for (const skill of topic.skills) {
                docs.push(
                    createDoc(
                        {
                            id: `skill-${roadmap.id}-${skill.id}`,
                            roadmapId: roadmap.id,
                            topicId: topic.id,
                            mode: 'roadmap',
                            tab: 'skills',
                            kindType: 'skill',
                            kind: 'Skill',
                            title: skill.title,
                            subtitle: `${prefix}${topic.shortTitle} · ${skill.summary}`,
                        },
                        [topic.shortTitle, skill.level, ...skill.commandsOrTools],
                        skill.keyPoints,
                    ),
                );
            }

            for (const ex of topic.examples) {
                docs.push(
                    createDoc(
                        {
                            id: `ex-${roadmap.id}-${ex.id}`,
                            roadmapId: roadmap.id,
                            topicId: topic.id,
                            mode: 'roadmap',
                            tab: 'examples',
                            kindType: 'example',
                            kind: 'Example',
                            title: ex.title,
                            subtitle: `${prefix}${topic.shortTitle} · ${ex.filename ?? ex.language}`,
                        },
                        [topic.shortTitle, ex.language, ex.filename ?? ''],
                        [ex.description, ex.code],
                    ),
                );
            }

            topic.labs.forEach((lab, idx) => {
                docs.push(
                    createDoc(
                        {
                            id: `lab-${roadmap.id}-${topic.id}-${idx}`,
                            roadmapId: roadmap.id,
                            topicId: topic.id,
                            mode: 'roadmap',
                            tab: 'labs',
                            kindType: 'lab',
                            kind: 'Lab',
                            title: lab.title,
                            subtitle: `${prefix}${topic.shortTitle} · ${lab.objective}`,
                        },
                        [topic.shortTitle, 'lab', 'hands-on', lab.level],
                        [...lab.steps, lab.verification],
                    ),
                );
            });

            for (const incident of topic.troubleshooting) {
                docs.push(
                    createDoc(
                        {
                            id: `tr-${roadmap.id}-${incident.id}`,
                            roadmapId: roadmap.id,
                            topicId: topic.id,
                            mode: 'roadmap',
                            tab: 'troubleshooting',
                            kindType: 'incident',
                            kind: 'Incident',
                            title: incident.title,
                            subtitle: `${prefix}${topic.shortTitle} · ${incident.symptom}`,
                        },
                        [topic.shortTitle, 'troubleshooting', 'incident', 'debug'],
                        [
                            incident.rootCause,
                            ...incident.diagnosticSteps,
                            incident.resolution,
                        ],
                    ),
                );
            }

            for (const qa of topic.interviewQuestions) {
                docs.push(
                    createDoc(
                        {
                            id: `qa-${roadmap.id}-${qa.id}`,
                            roadmapId: roadmap.id,
                            topicId: topic.id,
                            mode: 'roadmap',
                            tab: 'interview',
                            kindType: 'interview',
                            kind: 'Interview',
                            title: qa.question,
                            subtitle: `${prefix}${topic.shortTitle} · Interview`,
                        },
                        [topic.shortTitle, 'interview', qa.level],
                        [qa.answer, qa.followUp ?? ''],
                    ),
                );
            }

            topic.resources.forEach((res, idx) => {
                docs.push(
                    createDoc(
                        {
                            id: `res-${roadmap.id}-${topic.id}-${idx}`,
                            roadmapId: roadmap.id,
                            topicId: topic.id,
                            mode: 'roadmap',
                            tab: 'resources',
                            kindType: 'resource',
                            kind: 'Resource',
                            title: res.title,
                            subtitle: `${prefix}${topic.shortTitle} · ${res.description}`,
                        },
                        [topic.shortTitle, res.type, 'resource'],
                        [],
                    ),
                );
            });
        }
    }

    return docs;
}

function scoreTermAgainstDoc(term: string, doc: IndexedDocument): number {
    const candidates = QUERY_ALIASES[term] ?? [term];
    let best = 0;

    for (let cIdx = 0; cIdx < candidates.length; cIdx++) {
        const candidate = candidates[cIdx];
        const aliasFactor = cIdx === 0 ? 1 : 0.85;

        if (doc.titleNorm === candidate) {
            best = Math.max(best, 85 * aliasFactor);
            continue;
        }
        if (doc.titleNorm.startsWith(candidate)) {
            best = Math.max(best, 52 * aliasFactor);
        } else if (doc.titleWords.some((w) => w === candidate)) {
            best = Math.max(best, 48 * aliasFactor);
        } else if (doc.titleWords.some((w) => w.startsWith(candidate))) {
            best = Math.max(best, 38 * aliasFactor);
        } else if (doc.titleNorm.includes(candidate)) {
            best = Math.max(best, 26 * aliasFactor);
        }

        if (doc.keywordsWords.some((w) => w === candidate)) {
            best = Math.max(best, 34 * aliasFactor);
        } else if (doc.keywordsWords.some((w) => w.startsWith(candidate))) {
            best = Math.max(best, 26 * aliasFactor);
        } else if (doc.keywordsNorm.includes(candidate)) {
            best = Math.max(best, 18 * aliasFactor);
        }

        if (doc.subtitleNorm.includes(candidate)) {
            best = Math.max(best, 14 * aliasFactor);
        }

        if (doc.bodyNorm.includes(candidate)) {
            best = Math.max(best, 7 * aliasFactor);
        }

        if (best === 0 && candidate.length >= 4) {
            const maxDist = candidate.length >= 7 ? 2 : 1;
            for (const word of doc.titleWords) {
                if (word.length >= 3 && editDistanceWithin(candidate, word, maxDist) <= maxDist) {
                    best = Math.max(best, 16 * aliasFactor);
                    break;
                }
            }
            if (best === 0) {
                for (const word of doc.keywordsWords) {
                    if (word.length >= 3 && editDistanceWithin(candidate, word, maxDist) <= maxDist) {
                        best = Math.max(best, 11 * aliasFactor);
                        break;
                    }
                }
            }
        }
    }

    return best;
}

export function querySearchIndex(
    index: IndexedDocument[],
    rawQuery: string,
    activeRoadmapId: string | null,
    limit = 16,
): SearchResult[] {
    const q = normalizeText(rawQuery);
    if (!q) return [];

    const terms = q.split(' ').filter(Boolean).slice(0, 8);
    if (terms.length === 0) return [];

    const scored: { doc: IndexedDocument; score: number }[] = [];

    for (const doc of index) {
        let total = 0;
        let allMatched = true;

        for (const term of terms) {
            const termScore = scoreTermAgainstDoc(term, doc);
            if (termScore === 0) {
                allMatched = false;
                break;
            }
            total += termScore;
        }

        if (!allMatched) continue;

        if (doc.titleNorm === q) {
            total += 120;
        } else if (doc.titleNorm.startsWith(q)) {
            total += 55;
        } else if (terms.length > 1 && doc.titleNorm.includes(q)) {
            total += 40;
        } else if (terms.length > 1 && doc.keywordsNorm.includes(q)) {
            total += 22;
        } else if (terms.length > 1 && doc.subtitleNorm.includes(q)) {
            total += 15;
        }

        if (activeRoadmapId && doc.roadmapId === activeRoadmapId) {
            total += 10;
        }

        total += doc.kindPriority * 0.4;

        scored.push({ doc, score: total });
    }

    scored.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return b.doc.kindPriority - a.doc.kindPriority;
    });

    return scored.slice(0, limit).map((s) => s.doc);
}
