import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import {
    AlertTriangle,
    ArrowLeft,
    ArrowRight,
    Check,
    ChevronRight,
    Copy,
} from 'lucide-react';
import { CodeBlock } from './CodeBlock';
import { FileTree } from './FileTree';
import { useSectionScrollSpy } from '../hooks/useSectionScrollSpy';
import { highlightCode } from '../utils/highlightCode';
import type { TopicExplanation } from '../types/explanation';
import type {
    RoadmapLevelLabels,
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

export type ExplanationSectionFilter =
    | 'concepts'
    | 'commands'
    | 'comparisons'
    | 'pitfalls';

const EXPLANATION_SECTION_IDS: readonly ExplanationSectionFilter[] = [
    'concepts',
    'commands',
    'comparisons',
    'pitfalls',
];

interface TopicExplanationViewProps {
    topic: RoadmapTopic;
    explanation: TopicExplanation;
    levelLabels: RoadmapLevelLabels;
    prevTopic: RoadmapTopic | null;
    nextTopic: RoadmapTopic | null;
    initialSection?: ExplanationSectionFilter;
    navKey?: number;
    scrollContainerRef: RefObject<HTMLDivElement | null>;
    onBackToRoadmap: () => void;
    onSelectTopicExplanation: (topicId: string) => void;
}

export function TopicExplanationView({
    topic,
    explanation,
    levelLabels,
    prevTopic,
    nextTopic,
    initialSection,
    navKey,
    scrollContainerRef,
    onSelectTopicExplanation,
}: TopicExplanationViewProps) {
    const [selectedCategory, setSelectedCategory] = useState<string>('All');
    const [levelFilter, setLevelFilter] = useState<LevelFilter>('all');
    const [copiedCmdId, setCopiedCmdId] = useState<string | null>(null);
    const [openOutputs, setOpenOutputs] = useState<Record<string, boolean>>({});

    const {
        activeSection,
        tabBarRef,
        registerSection,
        registerTabButton,
        scrollToSection,
    } = useSectionScrollSpy({
        scrollContainerRef,
        sectionIds: EXPLANATION_SECTION_IDS,
        initialSection,
        navKey: `${topic.id}-${navKey ?? 0}`,
        resetDeps: [topic.id, selectedCategory, levelFilter],
    });

    const matchesLevel = (level: SkillLevel) =>
        levelFilter === 'all' || level === levelFilter;

    const visibleSections = sortByLevel(explanation.sections).filter((s) =>
        matchesLevel(s.level),
    );
    const allCommands = sortByLevel(explanation.commandCheatsheet).filter((c) =>
        matchesLevel(c.level),
    );

    const levelOptions: { id: LevelFilter; label: string }[] = [
        { id: 'all', label: 'All' },
        { id: 'beginner', label: levelLabels.beginner },
        { id: 'intermediate', label: levelLabels.intermediate },
        { id: 'advanced', label: levelLabels.advanced },
    ];

    const commandCategories = useMemo(() => {
        const cats = Array.from(new Set(allCommands.map((c) => c.category)));
        return ['All', ...cats];
    }, [allCommands]);

    const effectiveCategory = commandCategories.includes(selectedCategory)
        ? selectedCategory
        : 'All';

    const visibleCommands = useMemo(
        () =>
            effectiveCategory === 'All'
                ? allCommands
                : allCommands.filter((c) => c.category === effectiveCategory),
        [effectiveCategory, allCommands],
    );

    const copyTimerRef = useRef<number | null>(null);

    useEffect(
        () => () => {
            if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
        },
        [],
    );

    const handleCopyCommand = async (id: string, cmd: string) => {
        try {
            await navigator.clipboard.writeText(cmd);
            setCopiedCmdId(id);
            if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
            copyTimerRef.current = window.setTimeout(() => setCopiedCmdId(null), 1600);
        } catch {
        }
    };

    const toggleOutput = (id: string) => {
        setOpenOutputs((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    const menuItems: {
        id: ExplanationSectionFilter;
        label: string;
        count?: number;
    }[] = [
        { id: 'concepts', label: 'Concepts', count: visibleSections.length },
        {
            id: 'commands',
            label: 'Commands',
            count: allCommands.length,
        },
        {
            id: 'comparisons',
            label: 'Comparisons',
            count: explanation.comparisons.length,
        },
        {
            id: 'pitfalls',
            label: 'Pitfalls',
            count: explanation.commonPitfalls.length,
        },
    ];

    return (
        <div className="content-column">
            <h1 className="topic-title">{explanation.title}</h1>

            <div className="topic-meta-line">
                <span>{explanation.subtitle}</span>
            </div>

            <div className="mental-model-card">
                <div className="mental-model-kicker">Mental Model</div>
                <p className="mental-model-text">{explanation.mentalModel}</p>
            </div>

            {explanation.architectureFlow && (
                <div className="diagram-card">
                    <div className="diagram-header">
                        <span>{explanation.architectureFlow.title}</span>
                    </div>
                    <pre className="diagram-pre">
                        <code>{explanation.architectureFlow.ascii}</code>
                    </pre>
                    <div className="diagram-caption">
                        {explanation.architectureFlow.caption}
                    </div>
                </div>
            )}

            <div className="level-filter-row">
                <div
                    className="level-segmented"
                    role="group"
                    aria-label="Filter guide by complexity"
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

            <nav
                className="tab-bar"
                ref={tabBarRef}
                aria-label="Explanation sections"
            >
                {menuItems.map((item) => (
                    <button
                        key={item.id}
                        ref={registerTabButton(item.id)}
                        type="button"
                        aria-current={activeSection === item.id ? 'true' : undefined}
                        className={`tab-pill ${activeSection === item.id ? 'active' : ''}`}
                        onClick={() => scrollToSection(item.id)}
                    >
                        {item.label}
                        {typeof item.count === 'number' && (
                            <span className="tab-count">{item.count}</span>
                        )}
                    </button>
                ))}
            </nav>

            <section
                ref={registerSection('concepts')}
                className="section-block"
                style={{ marginTop: 0 }}
            >
                    <h2 className="section-heading">Concepts</h2>

                    {visibleSections.length === 0 ? (
                        <p className="kv-line">
                            No chapters match the selected level filter.
                        </p>
                    ) : (
                        <div className="chapter-stack">
                            {visibleSections.map((sec, idx) => (
                                <article key={sec.id} className="chapter-card">
                                    <div className="chapter-head">
                                        <span className="chapter-num" aria-hidden="true">
                                            {String(idx + 1).padStart(2, '0')}
                                        </span>
                                        <div className="chapter-head-text">
                                            <div className="skill-title-row">
                                                <h3 className="chapter-title">{sec.title}</h3>
                                                <span className={`level-badge ${sec.level}`}>
                                                    {levelLabels[sec.level]}
                                                </span>
                                            </div>
                                            <p className="chapter-summary">{sec.summary}</p>
                                        </div>
                                    </div>

                                    <div className="chapter-body">
                                        {sec.paragraphs.map((p, pIdx) => (
                                            <p key={pIdx} className="chapter-paragraph">
                                                {p}
                                            </p>
                                        ))}

                                        {sec.diagram && (
                                            <div className="diagram-card">
                                                <div className="diagram-header">
                                                    <span>{sec.diagram.title}</span>
                                                </div>
                                                <pre className="diagram-pre">
                                                    <code>{sec.diagram.ascii}</code>
                                                </pre>
                                                <div className="diagram-caption">
                                                    {sec.diagram.caption}
                                                </div>
                                            </div>
                                        )}

                                        {sec.fileTree && <FileTree tree={sec.fileTree} />}

                                        {sec.example && (
                                            <div className="chapter-example">
                                                <div className="chapter-example-title">
                                                    {sec.example.title}
                                                </div>
                                                <CodeBlock
                                                    language={sec.example.language}
                                                    code={sec.example.code}
                                                />
                                                <p className="kv-line walkthrough">
                                                    <strong>Walkthrough:</strong> {sec.example.walkthrough}
                                                </p>
                                            </div>
                                        )}

                                        <div className="takeaways-box">
                                            <div className="field-label">Takeaways</div>
                                            <ul className="skill-points takeaways-list">
                                                {sec.keyTakeaways.map((kt, ktIdx) => (
                                                    <li key={ktIdx}>{kt}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
            </section>

            <section ref={registerSection('commands')} className="section-block">
                    <h2 className="section-heading">Commands</h2>

                    {commandCategories.length > 2 && (
                        <div
                            className="cmd-category-bar"
                            role="group"
                            aria-label="Filter commands by category"
                        >
                            {commandCategories.map((cat) => (
                                <button
                                    key={cat}
                                    type="button"
                                    aria-pressed={effectiveCategory === cat}
                                    className={`cmd-cat-pill ${
                                        effectiveCategory === cat ? 'active' : ''
                                    }`}
                                    onClick={() => setSelectedCategory(cat)}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    )}

                    {visibleCommands.length === 0 ? (
                        <p className="kv-line">
                            No commands match the selected filter.
                        </p>
                    ) : (
                        <div className="cmd-list">
                            {visibleCommands.map((item) => {
                                const isCopied = copiedCmdId === item.id;
                                const isOutputOpen = Boolean(openOutputs[item.id]);
                                return (
                                    <div key={item.id} className="cmd-card">
                                        <div className="cmd-bar">
                                            <div className="cmd-bar-left">
                                                <span className="cmd-prompt" aria-hidden="true">
                                                    $
                                                </span>
                                                <code className="cmd-code">
                                                    {highlightCode(item.command, 'bash').map((tok, i) =>
                                                        tok.type === 'plain' ? (
                                                            tok.value
                                                        ) : (
                                                            <span key={i} className={`tok-${tok.type}`}>
                                                                {tok.value}
                                                            </span>
                                                        ),
                                                    )}
                                                </code>
                                            </div>
                                            <button
                                                type="button"
                                                className={`copy-btn ${isCopied ? 'copied' : ''}`}
                                                onClick={() => handleCopyCommand(item.id, item.command)}
                                                aria-label={
                                                    isCopied
                                                        ? 'Copied to clipboard'
                                                        : `Copy command ${item.command}`
                                                }
                                            >
                                                {isCopied ? (
                                                    <Check size={13} strokeWidth={2.5} />
                                                ) : (
                                                    <Copy size={13} />
                                                )}
                                                <span aria-live="polite">
                                                    {isCopied ? 'Copied' : 'Copy'}
                                                </span>
                                            </button>
                                        </div>

                                        <div className="cmd-body">
                                            <div className="cmd-meta-row">
                                                <span className="cmd-cat-tag">{item.category}</span>
                                                <span className={`level-badge ${item.level}`}>
                                                    {levelLabels[item.level]}
                                                </span>
                                            </div>

                                            <p className="cmd-desc">{item.description}</p>

                                            {item.flags.length > 0 && (
                                                <dl className="flag-grid">
                                                    {item.flags.map((f, fIdx) => (
                                                        <div key={fIdx} className="flag-row">
                                                            <dt>
                                                                <code className="flag-token">{f.flag}</code>
                                                            </dt>
                                                            <dd className="flag-meaning">{f.meaning}</dd>
                                                        </div>
                                                    ))}
                                                </dl>
                                            )}

                                            <div className="cmd-when">
                                                <strong>When to use:</strong> {item.whenToUse}
                                            </div>

                                            {item.exampleOutput && (
                                                <div className="cmd-output-wrap">
                                                    <button
                                                        type="button"
                                                        className="cmd-output-toggle"
                                                        onClick={() => toggleOutput(item.id)}
                                                        aria-expanded={isOutputOpen}
                                                    >
                                                        <ChevronRight
                                                            size={14}
                                                            className={`qa-chevron sm ${isOutputOpen ? 'open-right' : ''}`}
                                                            aria-hidden="true"
                                                        />
                                                        <span>
                                                            {isOutputOpen ? 'Hide output' : 'Sample output'}
                                                        </span>
                                                    </button>

                                                    {isOutputOpen && (
                                                        <pre className="cmd-output-pre">
                                                            <code>{item.exampleOutput}</code>
                                                        </pre>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
            </section>

            <section ref={registerSection('comparisons')} className="section-block">
                    <h2 className="section-heading">Comparisons</h2>

                    {explanation.comparisons.map((cmp, idx) => (
                        <div key={idx} className="comparison-block">
                            <h3 className="comparison-title">{cmp.title}</h3>
                            <div className="table-wrap">
                                <table className="minimal-table">
                                    <thead>
                                        <tr>
                                            <th>{cmp.columns[0]}</th>
                                            <th>{cmp.columns[1]}</th>
                                            <th>{cmp.columns[2]}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {cmp.rows.map((row, rIdx) => (
                                            <tr key={rIdx}>
                                                <td>{row[0]}</td>
                                                <td>{row[1]}</td>
                                                <td>{row[2]}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ))}
            </section>

            <section ref={registerSection('pitfalls')} className="section-block">
                    <h2 className="section-heading">Pitfalls</h2>

                    {explanation.commonPitfalls.map((pitfall, idx) => (
                        <div key={idx} className="minimal-card pitfall-card">
                            <div className="pitfall-title">
                                <AlertTriangle
                                    size={15}
                                    className="pitfall-icon"
                                    aria-hidden="true"
                                />
                                <span>{pitfall.mistake}</span>
                            </div>
                            <p className="kv-line">
                                <strong>Why:</strong> {pitfall.whyItHappens}
                            </p>
                            <div className="callout">
                                <strong>Instead:</strong> {pitfall.betterPractice}
                            </div>
                        </div>
                    ))}
            </section>

            <div className="topic-footer-nav">
                {prevTopic ? (
                    <button
                        type="button"
                        className="nav-pill-btn"
                        onClick={() => onSelectTopicExplanation(prevTopic.id)}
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
                        onClick={() => onSelectTopicExplanation(nextTopic.id)}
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
