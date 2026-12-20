import { ArrowRight, BookOpen, Check } from 'lucide-react';
import type { RoadmapDefinition } from '../types/roadmap';
import type { TopicScreenMode } from './Sidebar';

interface OverviewViewProps {
    roadmap: RoadmapDefinition;
    completedSkills: string[];
    onSelectTopic: (topicId: string, mode?: TopicScreenMode) => void;
}

export function OverviewView({
    roadmap,
    completedSkills,
    onSelectTopic,
}: OverviewViewProps) {
    const { topics, explanations, matrix, capstone, levelLabels } = roadmap;
    const completedSet = new Set(completedSkills);

    const visibleSkills = topics.flatMap((t) => t.skills);
    const totalDone = visibleSkills.filter((s) => completedSet.has(s.id)).length;

    return (
        <div className="content-column">
            <div className="welcome-hero">
                <h1 className="welcome-title">{roadmap.title}</h1>
            </div>

            <section className="section-block" style={{ marginTop: 8 }}>
                <h2 className="section-heading">
                    <span>Topics</span>
                    <span className="section-heading-sub">
                        {totalDone}/{visibleSkills.length} skills
                    </span>
                </h2>

                <div className="topic-list">
                    {topics.map((topic) => {
                        const matchingSkills = topic.skills;
                        const doneCount = matchingSkills.filter((s) =>
                            completedSet.has(s.id),
                        ).length;
                        const isComplete =
                            matchingSkills.length > 0 && doneCount === matchingSkills.length;
                        const pct =
                            matchingSkills.length > 0
                                ? Math.round((doneCount / matchingSkills.length) * 100)
                                : 0;
                        const hasGuide = Boolean(explanations[topic.id]);

                        return (
                            <div
                                key={topic.id}
                                className={`topic-row ${isComplete ? 'complete' : ''}`}
                                role="button"
                                tabIndex={0}
                                aria-label={`${topic.title} — ${doneCount} of ${matchingSkills.length} skills complete`}
                                onClick={() => onSelectTopic(topic.id, 'roadmap')}
                                onKeyDown={(e) => {
                                    if (e.target !== e.currentTarget) return;
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        onSelectTopic(topic.id, 'roadmap');
                                    }
                                }}
                            >
                                <div className="topic-row-left">
                                    <span className="topic-row-num" aria-hidden="true">
                                        {isComplete ? (
                                            <Check size={13} strokeWidth={2.5} />
                                        ) : (
                                            String(topic.order).padStart(2, '0')
                                        )}
                                    </span>
                                    <div className="topic-row-text">
                                        <div className="topic-row-title">{topic.title}</div>
                                        <div className="topic-row-tagline">{topic.tagline}</div>
                                    </div>
                                </div>
                                <div className="topic-row-meta">
                                    {hasGuide && (
                                        <button
                                            type="button"
                                            className="overview-guide-btn"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onSelectTopic(topic.id, 'explain');
                                            }}
                                            title={`Open ${topic.shortTitle} guide`}
                                        >
                                            <BookOpen size={12} />
                                            <span>Guide</span>
                                        </button>
                                    )}
                                    <span className="topic-row-progress">
                                        <span className="mini-track" aria-hidden="true">
                                            <span
                                                className="mini-fill"
                                                style={{ width: `${pct}%` }}
                                            />
                                        </span>
                                        <span className="topic-row-count">
                                            {doneCount}/{matchingSkills.length}
                                        </span>
                                    </span>
                                    <ArrowRight size={15} className="topic-row-arrow" />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {matrix.length > 0 && (
                <section className="section-block">
                    <h2 className="section-heading">
                        <span>{roadmap.matrixHeading}</span>
                        <span className="section-heading-sub">{roadmap.matrixSubtitle}</span>
                    </h2>

                    <div className="table-wrap">
                        <table className="minimal-table">
                            <thead>
                                <tr>
                                    <th>Domain</th>
                                    <th>{levelLabels.beginnerColumn}</th>
                                    <th>{levelLabels.intermediateColumn}</th>
                                    {matrix.some((row) => row.advanced) && (
                                        <th>{levelLabels.advancedColumn}</th>
                                    )}
                                </tr>
                            </thead>
                            <tbody>
                                {matrix.map((row) => (
                                    <tr key={row.domain}>
                                        <td>{row.domain}</td>
                                        <td>{row.beginner}</td>
                                        <td>{row.intermediate}</td>
                                        {matrix.some((item) => item.advanced) && (
                                            <td>{row.advanced}</td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}

            <section className="section-block">
                <h2 className="section-heading">
                    <span>{capstone.title}</span>
                </h2>
                <div className="capstone">
                    <p className="kv-line">{capstone.summary}</p>
                    <ol className="steps-ol numbered">
                        {capstone.steps.map((step, idx) => (
                            <li key={idx}>{step}</li>
                        ))}
                    </ol>
                </div>
            </section>
        </div>
    );
}
