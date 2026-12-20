import { useState, type RefObject } from 'react';
import {
    ArrowLeft,
    ArrowRight,
    BookOpen,
    Check,
    ChevronDown,
    ExternalLink,
    FileText,
    FlaskConical,
    GraduationCap,
    Newspaper,
    ScrollText,
} from 'lucide-react';
import { CodeBlock } from './CodeBlock';
import { FileTree } from './FileTree';
import { useSectionScrollSpy } from '../hooks/useSectionScrollSpy';
import type {
    LearningResource,
    RoadmapDefinition,
    RoadmapTopic,
    SkillLevel,
} from '../types/roadmap';

type LevelFilter = 'all' | SkillLevel;

const LEVEL_ORDER: Record<SkillLevel, number> = {
    beginner: 0,
    intermediate: 1,
    advanced: 2,
};

function sortByLevel<T extends { level: SkillLevel }>(items: T[]): T[] {
    return [...items].sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level]);
}

const RESOURCE_TYPE_LABELS: Record<LearningResource['type'], string> = {
    docs: 'Documentation',
    book: 'Book',
    course: 'Course',
    lab: 'Lab',
    article: 'Article',
    spec: 'Specification',
};

function ResourceTypeIcon({ type }: { type: LearningResource['type'] }) {
    const props = {
        size: 16,
        strokeWidth: 1.85,
        'aria-hidden': true as const,
    };
    switch (type) {
        case 'book':
            return <BookOpen {...props} />;
        case 'docs':
            return <FileText {...props} />;
        case 'course':
            return <GraduationCap {...props} />;
        case 'lab':
            return <FlaskConical {...props} />;
        case 'article':
            return <Newspaper {...props} />;
        case 'spec':
            return <ScrollText {...props} />;
    }
}

export type TopicTab =
    | 'skills'
    | 'examples'
    | 'labs'
    | 'troubleshooting'
    | 'interview'
    | 'resources';

const TOPIC_SECTION_IDS: readonly TopicTab[] = [
    'skills',
    'examples',
    'labs',
    'troubleshooting',
    'interview',
    'resources',
];

interface TopicViewProps {
    roadmap: RoadmapDefinition;
    topic: RoadmapTopic;
    prevTopic: RoadmapTopic | null;
    nextTopic: RoadmapTopic | null;
    targetTab?: TopicTab;
    navKey?: number;
    scrollContainerRef: RefObject<HTMLDivElement | null>;
    completedSkills: string[];
    onToggleSkill: (skillId: string) => void;
    onSelectTopic: (topicId: string) => void;
    onOpenExplanation: () => void;
}

export function TopicView({
    roadmap,
    topic,
    prevTopic,
    nextTopic,
    targetTab,
    navKey,
    scrollContainerRef,
    completedSkills,
    onToggleSkill,
    onSelectTopic,
}: TopicViewProps) {
    const [openQuestions, setOpenQuestions] = useState<Record<string, boolean>>({});
    const [levelFilter, setLevelFilter] = useState<LevelFilter>('all');
    const completedSet = new Set(completedSkills);
    const { levelLabels } = roadmap;

    const {
        activeSection,
        tabBarRef,
        registerSection,
        registerTabButton,
        scrollToSection,
    } = useSectionScrollSpy({
        scrollContainerRef,
        sectionIds: TOPIC_SECTION_IDS,
        initialSection: targetTab,
        navKey: `${topic.id}-${navKey ?? 0}`,
        resetDeps: [topic.id, levelFilter],
    });

    const matchesLevel = (level: SkillLevel) =>
        levelFilter === 'all' || level === levelFilter;

    const skills = sortByLevel(topic.skills).filter((s) => matchesLevel(s.level));
    const examples = sortByLevel(topic.examples).filter((e) => matchesLevel(e.level));
    const labs = sortByLevel(topic.labs).filter((l) => matchesLevel(l.level));
    const troubleshooting = sortByLevel(topic.troubleshooting).filter((t) =>
        matchesLevel(t.level),
    );
    const interviewQuestions = sortByLevel(topic.interviewQuestions).filter((q) =>
        matchesLevel(q.level),
    );
    const completedInTopic = topic.skills.filter((s) =>
        completedSet.has(s.id),
    ).length;

    const levelOptions: { id: LevelFilter; label: string }[] = [
        { id: 'all', label: 'All' },
        { id: 'beginner', label: levelLabels.beginner },
        { id: 'intermediate', label: levelLabels.intermediate },
        { id: 'advanced', label: levelLabels.advanced },
    ];

    const toggleQuestion = (id: string) => {
        setOpenQuestions((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    const tabs: { id: TopicTab; label: string; count?: number }[] = [
        { id: 'skills', label: 'Skills', count: skills.length },
        { id: 'examples', label: 'Examples', count: examples.length },
        { id: 'labs', label: 'Labs', count: labs.length },
        {
            id: 'troubleshooting',
            label: 'Troubleshooting',
            count: troubleshooting.length,
        },
        { id: 'interview', label: 'Interview', count: interviewQuestions.length },
        { id: 'resources', label: 'Resources', count: topic.resources.length },
    ];

    return (
        <div className="content-column">
            <h1 className="topic-title">{topic.title}</h1>

            <div className="topic-meta-line">
                <span>{topic.phase}</span>
                <span className="meta-dot" aria-hidden="true" />
                <span>{topic.estimatedWeeks}</span>
                <span className="meta-dot" aria-hidden="true" />
                <span>
                    {completedInTopic}/{topic.skills.length} done
                </span>
            </div>

            <p className="topic-overview">{topic.overview}</p>

            <div className="level-filter-row">
                <div
                    className="level-segmented"
                    role="group"
                    aria-label="Filter topic by complexity"
                >
                    {levelOptions.map((opt) => (
                        <button
                            key={opt.id}
                            type="button"
                            aria-pressed={levelFilter === opt.id}
                            className={`level-seg-btn ${levelFilter === opt.id ? 'active' : ''}`}
                            onClick={() => setLevelFilter(opt.id)}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>
            </div>

            <nav className="tab-bar" ref={tabBarRef} aria-label="Topic sections">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        ref={registerTabButton(tab.id)}
                        type="button"
                        aria-current={activeSection === tab.id ? 'true' : undefined}
                        className={`tab-pill ${activeSection === tab.id ? 'active' : ''}`}
                        onClick={() => scrollToSection(tab.id)}
                    >
                        {tab.label}
                        {typeof tab.count === 'number' && (
                            <span className="tab-count">{tab.count}</span>
                        )}
                    </button>
                ))}
            </nav>

            <section
                ref={registerSection('skills')}
                className="section-block"
                style={{ marginTop: 0 }}
            >
                    <h2 className="section-heading">
                        <span>Skills</span>
                        <span className="section-heading-sub">
                            {skills.filter((s) => completedSet.has(s.id)).length}/{skills.length}
                        </span>
                    </h2>

                    {skills.length === 0 ? (
                        <p className="kv-line">No skills for this level.</p>
                    ) : (
                        <div className="skill-list">
                            {skills.map((skill) => {
                                const isDone = completedSet.has(skill.id);
                                return (
                                    <div
                                        key={skill.id}
                                        className={`skill-item ${isDone ? 'completed' : ''}`}
                                    >
                                        <div className="skill-head">
                                            <button
                                                type="button"
                                                className={`check-btn ${isDone ? 'checked' : ''}`}
                                                onClick={() => onToggleSkill(skill.id)}
                                                role="checkbox"
                                                aria-checked={isDone}
                                                aria-label={`Mark ${skill.title} as ${
                                                    isDone ? 'incomplete' : 'complete'
                                                }`}
                                            >
                                                {isDone && <Check size={13} strokeWidth={2.75} />}
                                            </button>

                                            <div className="skill-body">
                                                <div className="skill-title-row">
                                                    <span className="skill-title">{skill.title}</span>
                                                    <span className={`level-badge ${skill.level}`}>
                                                        {levelLabels[skill.level]}
                                                    </span>
                                                    <span className="skill-hours">
                                                        ~{skill.estimatedHours}h
                                                    </span>
                                                </div>

                                                <p className="skill-summary">{skill.summary}</p>

                                                <ul className="skill-points">
                                                    {skill.keyPoints.map((pt, idx) => (
                                                        <li key={idx}>{pt}</li>
                                                    ))}
                                                </ul>

                                                <div className="chip-row">
                                                    {skill.commandsOrTools.map((cmd) => (
                                                        <span key={cmd} className="chip chip-mono">
                                                            {cmd}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
            </section>

            <section ref={registerSection('examples')} className="section-block">
                    <h2 className="section-heading">
                        <span>Examples</span>
                    </h2>

                    {examples.length === 0 ? (
                        <p className="kv-line">No examples for this level.</p>
                    ) : (
                        examples.map((ex) => (
                            <div key={ex.id} className="example-card">
                                <div className="example-title-row">
                                    <h3 className="example-title">{ex.title}</h3>
                                    <span className={`level-badge ${ex.level}`}>
                                        {levelLabels[ex.level]}
                                    </span>
                                </div>
                                <p className="example-desc">{ex.description}</p>
                                {ex.fileTree && <FileTree tree={ex.fileTree} />}
                                {ex.code.trim().length > 0 && (
                                    <CodeBlock
                                        language={ex.language}
                                        filename={ex.filename}
                                        code={ex.code}
                                    />
                                )}
                            </div>
                        ))
                    )}
            </section>

            <section ref={registerSection('labs')} className="section-block">
                    <h2 className="section-heading">
                        <span>Labs</span>
                    </h2>

                    {labs.length === 0 ? (
                        <p className="kv-line">No labs for this level.</p>
                    ) : (
                        labs.map((lab, idx) => (
                            <div key={idx} className="minimal-card">
                                <div className="minimal-card-head">
                                    <h3 className="minimal-card-title">{lab.title}</h3>
                                    <div className="minimal-card-meta">
                                        <span className={`level-badge ${lab.level}`}>
                                            {levelLabels[lab.level]}
                                        </span>
                                        <span className="skill-hours">{lab.duration}</span>
                                    </div>
                                </div>
                                <p className="kv-line">
                                    <strong>Objective:</strong> {lab.objective}
                                </p>
                                {lab.fileTree && <FileTree tree={lab.fileTree} />}
                                <ol className="steps-ol">
                                    {lab.steps.map((step, sIdx) => (
                                        <li key={sIdx}>{step}</li>
                                    ))}
                                </ol>
                                <div className="callout">
                                    <strong>Verification:</strong> {lab.verification}
                                </div>
                            </div>
                        ))
                    )}
            </section>

            <section
                ref={registerSection('troubleshooting')}
                className="section-block"
            >
                    <h2 className="section-heading">
                        <span>Troubleshooting</span>
                    </h2>

                    {troubleshooting.length === 0 ? (
                        <p className="kv-line">No scenarios for this level.</p>
                    ) : (
                        troubleshooting.map((item) => (
                            <div key={item.id} className="minimal-card">
                                <div className="minimal-card-head">
                                    <h3 className="minimal-card-title">{item.title}</h3>
                                    <div className="minimal-card-meta">
                                        <span className={`level-badge ${item.level}`}>
                                            {levelLabels[item.level]}
                                        </span>
                                    </div>
                                </div>
                                <p className="kv-line">
                                    <strong>Symptom:</strong> {item.symptom}
                                </p>
                                <p className="kv-line">
                                    <strong>Root Cause:</strong> {item.rootCause}
                                </p>
                                <div className="kv-line">
                                    <strong>Diagnostic Steps:</strong>
                                </div>
                                <ol className="steps-ol">
                                    {item.diagnosticSteps.map((step, idx) => (
                                        <li key={idx}>{step}</li>
                                    ))}
                                </ol>
                                <div className="callout">
                                    <strong>Resolution:</strong> {item.resolution}
                                </div>
                            </div>
                        ))
                    )}
            </section>

            <section ref={registerSection('interview')} className="section-block">
                    <h2 className="section-heading">
                        <span>Interview</span>
                    </h2>

                    {interviewQuestions.length === 0 ? (
                        <p className="kv-line">No interview questions for this level.</p>
                    ) : (
                        interviewQuestions.map((qa) => {
                            const isOpen = Boolean(openQuestions[qa.id]);
                            return (
                                <div key={qa.id} className={`qa-item ${isOpen ? 'open' : ''}`}>
                                    <button
                                        type="button"
                                        className="qa-trigger"
                                        onClick={() => toggleQuestion(qa.id)}
                                        aria-expanded={isOpen}
                                    >
                                        <div className="qa-q-wrap">
                                            <span className={`level-badge ${qa.level}`}>
                                                {levelLabels[qa.level]}
                                            </span>
                                            <span className="qa-q-text">{qa.question}</span>
                                        </div>
                                        <ChevronDown
                                            size={17}
                                            className={`qa-chevron ${isOpen ? 'open' : ''}`}
                                            aria-hidden="true"
                                        />
                                    </button>
                                    {isOpen && (
                                        <div className="qa-answer">
                                            <div>{qa.answer}</div>
                                            {qa.followUp && (
                                                <div className="qa-followup">
                                                    <span className="field-label">Follow-up</span>
                                                    {qa.followUp}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    )}
            </section>

            <section ref={registerSection('resources')} className="section-block">
                    <h2 className="section-heading">
                        <span>Resources</span>
                    </h2>

                    <div className="resource-list">
                        {topic.resources.map((res, idx) => {
                            const typeLabel = RESOURCE_TYPE_LABELS[res.type];
                            return (
                                <a
                                    key={idx}
                                    href={res.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="resource-link"
                                >
                                    <span
                                        className="resource-type-badge"
                                        title={typeLabel}
                                        aria-label={typeLabel}
                                    >
                                        <ResourceTypeIcon type={res.type} />
                                    </span>
                                    <div className="resource-body">
                                        <div className="resource-title">{res.title}</div>
                                        <div className="resource-desc">{res.description}</div>
                                    </div>
                                    <ExternalLink size={15} className="resource-icon" />
                                </a>
                            );
                        })}
                    </div>
            </section>

            <div className="topic-footer-nav">
                {prevTopic ? (
                    <button
                        type="button"
                        className="nav-pill-btn"
                        onClick={() => onSelectTopic(prevTopic.id)}
                    >
                        <ArrowLeft size={15} />
                        <span className="nav-pill-text">
                            <span className="nav-pill-kicker">Previous</span>
                            <span>{prevTopic.shortTitle}</span>
                        </span>
                    </button>
                ) : (
                    <span />
                )}

                {nextTopic ? (
                    <button
                        type="button"
                        className="nav-pill-btn next"
                        onClick={() => onSelectTopic(nextTopic.id)}
                    >
                        <span className="nav-pill-text">
                            <span className="nav-pill-kicker">Next</span>
                            <span>{nextTopic.shortTitle}</span>
                        </span>
                        <ArrowRight size={15} />
                    </button>
                ) : (
                    <span />
                )}
            </div>
        </div>
    );
}
