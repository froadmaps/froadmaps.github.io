import type { RoadmapDefinition } from '../types/roadmap';
import type { TopicScreenMode } from './Sidebar';
import { ProgressCircle } from './ProgressCircle';

interface HomeViewProps {
    roadmaps: RoadmapDefinition[];
    completedByRoadmap: Record<string, string[]>;
    onSelectRoadmap: (roadmapId: string) => void;
    onSelectTopic: (
        roadmapId: string,
        topicId: string,
        mode?: TopicScreenMode,
    ) => void;
}

export function HomeView({
    roadmaps,
    completedByRoadmap,
    onSelectRoadmap,
}: HomeViewProps) {
    return (
        <div className="content-column">
            <div className="welcome-hero">
                <h1 className="welcome-title">Roadmaps</h1>
            </div>

            <div className="roadmap-hub-grid">
                {roadmaps.map((roadmap) => {
                    const completedSet = new Set(completedByRoadmap[roadmap.id] ?? []);
                    const skillTotal = roadmap.topics.reduce(
                        (sum, t) => sum + t.skills.length,
                        0,
                    );
                    const skillDone = roadmap.topics.reduce(
                        (sum, t) =>
                            sum + t.skills.filter((s) => completedSet.has(s.id)).length,
                        0,
                    );
                    const pct =
                        skillTotal > 0 ? Math.round((skillDone / skillTotal) * 100) : 0;

                    return (
                        <button
                            key={roadmap.id}
                            type="button"
                            className="roadmap-hub-card"
                            style={{ width: '100%', textAlign: 'left', alignItems: 'stretch' }}
                            onClick={() => onSelectRoadmap(roadmap.id)}
                        >
                            <div className="roadmap-hub-head">
                                <h2 className="roadmap-hub-title">{roadmap.title}</h2>
                                <span className="roadmap-hub-progress-num">
                                    <ProgressCircle pct={pct} />
                                    <span>{pct}%</span>
                                </span>
                            </div>

                            <p className="roadmap-hub-desc">{roadmap.summary}</p>

                            <div className="roadmap-hub-bar" aria-hidden="true">
                                <div
                                    className="roadmap-hub-bar-fill"
                                    style={{ width: `${pct}%` }}
                                />
                            </div>

                            <div className="roadmap-hub-footer">
                                <div className="roadmap-hub-counts">
                                    <span>{roadmap.topics.length} topics</span>
                                    <span>·</span>
                                    <span>
                                        {skillDone}/{skillTotal} skills
                                    </span>
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
