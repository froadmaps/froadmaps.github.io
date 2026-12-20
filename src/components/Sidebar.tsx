import {
    ArrowLeft,
    BookOpen,
    CheckCircle2,
    Compass,
    LayoutGrid,
    Moon,
    PanelLeftClose,
    RotateCcw,
    Sun,
} from 'lucide-react';
import type { RoadmapDefinition } from '../types/roadmap';

export type TopicScreenMode = 'roadmap' | 'explain';

interface SidebarProps {
    roadmaps: RoadmapDefinition[];
    activeRoadmap: RoadmapDefinition | null;
    activeTopicId: string | null;
    topicMode: TopicScreenMode;
    completedByRoadmap: Record<string, string[]>;
    collapsed: boolean;
    theme: 'dark' | 'light';
    onSelectHub: () => void;
    onSelectRoadmap: (roadmapId: string) => void;
    onSelectTopic: (topicId: string, mode?: TopicScreenMode) => void;
    onToggleCollapse: () => void;
    onToggleTheme: () => void;
    onResetProgress: () => void;
}

export function Sidebar({
    roadmaps,
    activeRoadmap,
    activeTopicId,
    topicMode,
    completedByRoadmap,
    collapsed,
    theme,
    onSelectHub,
    onSelectRoadmap,
    onSelectTopic,
    onToggleCollapse,
    onToggleTheme,
    onResetProgress,
}: SidebarProps) {
    const activeCompleted = activeRoadmap
        ? completedByRoadmap[activeRoadmap.id] ?? []
        : [];
    const completedSet = new Set(activeCompleted);

    const totalSkills = activeRoadmap
        ? activeRoadmap.topics.reduce((sum, topic) => sum + topic.skills.length, 0)
        : roadmaps.reduce(
                (sum, r) => sum + r.topics.reduce((s, t) => s + t.skills.length, 0),
                0,
            );

    const completedCount = activeRoadmap
        ? activeRoadmap.topics.reduce(
                (sum, topic) =>
                    sum + topic.skills.filter((s) => completedSet.has(s.id)).length,
                0,
            )
        : roadmaps.reduce((sum, r) => {
                const set = new Set(completedByRoadmap[r.id] ?? []);
                return (
                    sum +
                    r.topics.reduce(
                        (s, t) => s + t.skills.filter((sk) => set.has(sk.id)).length,
                        0,
                    )
                );
            }, 0);

    const pct =
        totalSkills > 0 ? Math.round((completedCount / totalSkills) * 100) : 0;

    return (
        <>
            {!collapsed && (
                <div
                    className="sidebar-backdrop"
                    onClick={onToggleCollapse}
                    aria-hidden="true"
                />
            )}
            <aside
                className={`sidebar ${collapsed ? 'collapsed' : ''}`}
                inert={collapsed}
                aria-label="froadmaps navigation"
            >
                <div className="sidebar-top">
                    <button
                        type="button"
                        className="icon-btn"
                        onClick={onToggleCollapse}
                        title="Close sidebar"
                        aria-label="Close sidebar"
                    >
                        <PanelLeftClose size={18} />
                    </button>
                </div>

                {activeRoadmap ? (
                    <>
                        <button
                            type="button"
                            className="sidebar-back-hub-btn"
                            onClick={onSelectHub}
                        >
                            <ArrowLeft size={16} className="sidebar-nav-icon" />
                            <span>All Roadmaps</span>
                        </button>

                        <button
                            type="button"
                            className={`sidebar-nav-btn ${
                                activeTopicId === null ? 'active' : ''
                            }`}
                            onClick={() => onSelectRoadmap(activeRoadmap.id)}
                        >
                            <Compass size={16} className="sidebar-nav-icon" />
                            <span>{activeRoadmap.shortTitle} Overview</span>
                        </button>

                        <div className="sidebar-scroll">
                            {activeRoadmap.phases.map((phase) => {
                                const phaseTopics = activeRoadmap.topics.filter(
                                    (t) => t.phase === phase,
                                );
                                if (phaseTopics.length === 0) return null;

                                return (
                                    <div key={phase}>
                                        <div className="sidebar-phase-label">
                                            <span className="sidebar-phase-num">
                                                {phase.split(' · ')[0]}
                                            </span>
                                            <span>{phase.split(' · ')[1] ?? phase}</span>
                                        </div>
                                        {phaseTopics.map((topic) => {
                                            const isActive = activeTopicId === topic.id;
                                            const doneInTopic = topic.skills.filter((s) =>
                                                completedSet.has(s.id),
                                            ).length;
                                            const allDone =
                                                topic.skills.length > 0 &&
                                                doneInTopic === topic.skills.length;

                                            return (
                                                <div key={topic.id} className="sidebar-topic-group">
                                                    <div
                                                        className={`sidebar-topic-row ${
                                                            isActive ? 'active' : ''
                                                        }`}
                                                    >
                                                        <button
                                                            type="button"
                                                            className={`sidebar-topic-btn ${
                                                                isActive ? 'active' : ''
                                                            }`}
                                                            onClick={() => onSelectTopic(topic.id, 'roadmap')}
                                                            aria-current={isActive ? 'page' : undefined}
                                                        >
                                                            <span className="sidebar-topic-left">
                                                                <span className="sidebar-topic-num">
                                                                    {String(topic.order).padStart(2, '0')}
                                                                </span>
                                                                <span className="sidebar-topic-title">
                                                                    {topic.shortTitle}
                                                                </span>
                                                            </span>
                                                            <span
                                                                className={`sidebar-topic-count ${
                                                                    allDone ? 'done' : ''
                                                                }`}
                                                            >
                                                                {allDone ? (
                                                                    <CheckCircle2
                                                                        size={14}
                                                                        aria-label="Complete"
                                                                    />
                                                                ) : (
                                                                    `${doneInTopic}/${topic.skills.length}`
                                                                )}
                                                            </span>
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className={`sidebar-guide-icon-btn ${
                                                                isActive && topicMode === 'explain'
                                                                    ? 'active'
                                                                    : ''
                                                            }`}
                                                            onClick={() => onSelectTopic(topic.id, 'explain')}
                                                            title={`Open ${topic.shortTitle} Deep-Dive Explanation & Commands`}
                                                            aria-label={`Open ${topic.shortTitle} explanation and commands`}
                                                        >
                                                            <BookOpen size={13} />
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                );
                            })}
                        </div>
                    </>
                ) : (
                    <>
                        <button
                            type="button"
                            className="sidebar-nav-btn active"
                            onClick={onSelectHub}
                        >
                            <LayoutGrid size={16} className="sidebar-nav-icon" />
                            <span>All Roadmaps</span>
                        </button>

                        <div className="sidebar-scroll">
                            {roadmaps.map((roadmap) => {
                                const set = new Set(completedByRoadmap[roadmap.id] ?? []);
                                const rTotal = roadmap.topics.reduce(
                                    (sum, t) => sum + t.skills.length,
                                    0,
                                );
                                const rDone = roadmap.topics.reduce(
                                    (sum, t) =>
                                        sum + t.skills.filter((s) => set.has(s.id)).length,
                                    0,
                                );
                                const rPct =
                                    rTotal > 0 ? Math.round((rDone / rTotal) * 100) : 0;

                                return (
                                    <div key={roadmap.id} className="sidebar-topic-row">
                                        <button
                                            type="button"
                                            className="sidebar-topic-btn"
                                            onClick={() => onSelectRoadmap(roadmap.id)}
                                        >
                                            <span className="sidebar-topic-left">
                                                <span className="sidebar-topic-title">
                                                    {roadmap.shortTitle}
                                                </span>
                                            </span>
                                            <span className="sidebar-topic-count">{rPct}%</span>
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}

                <div className="sidebar-footer">
                    <div className="progress-card">
                        <div className="progress-row">
                            <span>Progress</span>
                            <span className="progress-figures">
                                <strong>{pct}%</strong>
                                <span className="progress-count">
                                    {completedCount}/{totalSkills}
                                </span>
                            </span>
                        </div>
                        <div
                            className="progress-track"
                            role="progressbar"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={pct}
                            aria-label="Roadmap progress"
                        >
                            <div className="progress-fill" style={{ width: `${pct}%` }} />
                        </div>
                    </div>

                    <div className="sidebar-footer-actions">
                        <button
                            type="button"
                            className="subtle-action-btn"
                            onClick={onToggleTheme}
                        >
                            {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
                            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
                        </button>

                        {activeRoadmap && completedCount > 0 && (
                            <button
                                type="button"
                                className="subtle-action-btn"
                                onClick={onResetProgress}
                                title={`Reset ${activeRoadmap.shortTitle} checklist progress`}
                            >
                                <RotateCcw size={13} />
                                <span>Reset</span>
                            </button>
                        )}
                    </div>
                </div>
            </aside>
        </>
    );
}
