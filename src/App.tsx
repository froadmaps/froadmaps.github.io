import { useCallback, useEffect, useRef, useState, type UIEvent } from 'react';
import { Home, PanelLeftOpen } from 'lucide-react';
import { HomeView } from './components/HomeView';
import { OverviewView } from './components/OverviewView';
import { SearchComposer } from './components/SearchComposer';
import { Sidebar, type TopicScreenMode } from './components/Sidebar';
import {
    TopicExplanationView,
    type ExplanationSectionFilter,
} from './components/TopicExplanationView';
import { TopicView, type TopicTab } from './components/TopicView';
import { useLocalStorage } from './hooks/useLocalStorage';
import { getRoadmapById, ROADMAPS } from './roadmaps';

interface RouteState {
    roadmapId: string | null;
    topicId: string | null;
    topicMode: TopicScreenMode;
}

function parseHashRoute(hash: string): RouteState {
    const cleaned = hash.replace(/^#\/?/, '').replace(/\/+$/, '');
    if (!cleaned) {
        return { roadmapId: null, topicId: null, topicMode: 'roadmap' };
    }

    const parts = cleaned.split('/').map((p) => decodeURIComponent(p));
    const roadmap = getRoadmapById(parts[0] ?? null);
    if (!roadmap) {
        return { roadmapId: null, topicId: null, topicMode: 'roadmap' };
    }

    const topicId = parts[1] ?? null;
    if (!topicId || !roadmap.topics.some((t) => t.id === topicId)) {
        return { roadmapId: roadmap.id, topicId: null, topicMode: 'roadmap' };
    }

    const topicMode: TopicScreenMode =
        parts[2] === 'guide' || parts[2] === 'explain' ? 'explain' : 'roadmap';

    return { roadmapId: roadmap.id, topicId, topicMode };
}

function formatHashRoute(route: RouteState): string {
    if (!route.roadmapId) return '#/';
    if (!route.topicId) return `#/${encodeURIComponent(route.roadmapId)}`;
    if (route.topicMode === 'explain') {
        return `#/${encodeURIComponent(route.roadmapId)}/${encodeURIComponent(route.topicId)}/guide`;
    }
    return `#/${encodeURIComponent(route.roadmapId)}/${encodeURIComponent(route.topicId)}`;
}

function loadInitialProgress(): Record<string, string[]> {
    try {
        const existing = window.localStorage.getItem('froadmap-completed');
        if (existing) return JSON.parse(existing) as Record<string, string[]>;
        const legacy = window.localStorage.getItem('devops-roadmap-completed');
        if (legacy) {
            const parsed = JSON.parse(legacy) as string[];
            if (Array.isArray(parsed) && parsed.length > 0) {
                return { devops: parsed };
            }
        }
    } catch {
    }
    return {};
}

export function App() {
    const [route, setRoute] = useState<RouteState>(() =>
        parseHashRoute(window.location.hash),
    );
    const [targetTab, setTargetTab] = useState<TopicTab | undefined>(undefined);
    const [topicNavKey, setTopicNavKey] = useState(0);
    const [explanationSection, setExplanationSection] = useState<
        ExplanationSectionFilter | undefined
    >(undefined);
    const [explanationNavKey, setExplanationNavKey] = useState(0);
    const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(
        () => window.innerWidth <= 820,
    );
    const [theme, setTheme] = useLocalStorage<'dark' | 'light'>(
        'froadmap-theme',
        (() => {
            try {
                const legacy = window.localStorage.getItem('devops-roadmap-theme');
                if (legacy) {
                    const val = JSON.parse(legacy);
                    if (val === 'dark' || val === 'light') return val;
                }
            } catch {
            }
            return 'dark';
        })(),
    );
    const [completedByRoadmap, setCompletedByRoadmap] = useLocalStorage<
        Record<string, string[]>
    >('froadmap-completed', loadInitialProgress());

    const [scrolled, setScrolled] = useState(false);
    const canvasRef = useRef<HTMLDivElement>(null);

    const handleCanvasScroll = (e: UIEvent<HTMLDivElement>) => {
        const next = e.currentTarget.scrollTop > 4;
        setScrolled((prev) => (prev === next ? prev : next));
    };

    useEffect(() => {
        const onHashChange = () => {
            setRoute(parseHashRoute(window.location.hash));
        };
        window.addEventListener('hashchange', onHashChange);
        return () => window.removeEventListener('hashchange', onHashChange);
    }, []);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        const metaTheme = document.querySelector('meta[name="theme-color"]');
        if (metaTheme) {
            metaTheme.setAttribute('content', theme === 'dark' ? '#000000' : '#f5f5f4');
        }
    }, [theme]);

    const activeRoadmap = getRoadmapById(route.roadmapId);
    const activeTopics = activeRoadmap?.topics ?? [];
    const activeIndex =
        activeRoadmap && route.topicId
            ? activeTopics.findIndex((t) => t.id === route.topicId)
            : -1;
    const activeTopic = activeIndex >= 0 ? activeTopics[activeIndex] : null;
    const activeExplanation =
        activeRoadmap && activeTopic
            ? activeRoadmap.explanations[activeTopic.id] ?? null
            : null;
    const prevTopic = activeIndex > 0 ? activeTopics[activeIndex - 1] : null;
    const nextTopic =
        activeIndex >= 0 && activeIndex < activeTopics.length - 1
            ? activeTopics[activeIndex + 1]
            : null;

    const activeCompletedSkills = activeRoadmap
        ? completedByRoadmap[activeRoadmap.id] ?? []
        : [];

    useEffect(() => {
        if (!activeRoadmap) {
            document.title = 'froadmaps';
        } else if (activeTopic && route.topicMode === 'explain') {
            document.title = `${activeTopic.shortTitle} Guide · ${activeRoadmap.shortTitle} - froadmaps`;
        } else if (activeTopic) {
            document.title = `${activeTopic.shortTitle} · ${activeRoadmap.shortTitle} - froadmaps`;
        } else {
            document.title = `${activeRoadmap.title} - froadmaps`;
        }
    }, [activeRoadmap, activeTopic, route.topicMode]);

    const scrollCanvasTop = () => {
        canvasRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const navigate = useCallback((nextRoute: RouteState, shouldScrollTop = true) => {
        setRoute(nextRoute);
        const targetHash = formatHashRoute(nextRoute);
        if (window.location.hash !== targetHash) {
            window.location.hash = targetHash;
        }
        if (window.innerWidth <= 820) {
            setSidebarCollapsed(true);
        }
        if (shouldScrollTop) {
            scrollCanvasTop();
        }
    }, []);

    const handleSelectHub = () => {
        setTargetTab(undefined);
        setExplanationSection(undefined);
        navigate({ roadmapId: null, topicId: null, topicMode: 'roadmap' });
    };

    const handleSelectRoadmap = (roadmapId: string) => {
        setTargetTab(undefined);
        setExplanationSection(undefined);
        navigate({ roadmapId, topicId: null, topicMode: 'roadmap' });
    };

    const handleSelectTopic = (
        roadmapId: string,
        topicId: string,
        mode: TopicScreenMode = 'roadmap',
        options?: {
            tab?: TopicTab;
            explanationSection?: ExplanationSectionFilter;
        },
    ) => {
        if (mode === 'explain') {
            setTargetTab(undefined);
            setExplanationSection(options?.explanationSection);
            setExplanationNavKey((k) => k + 1);
        } else {
            setExplanationSection(undefined);
            setTargetTab(options?.tab);
            setTopicNavKey((k) => k + 1);
        }
        const hasTargetSection =
            mode === 'explain'
                ? Boolean(options?.explanationSection)
                : Boolean(options?.tab);
        navigate({ roadmapId, topicId, topicMode: mode }, !hasTargetSection);
    };

    const handleToggleSkill = (skillId: string) => {
        if (!activeRoadmap) return;
        const roadmapId = activeRoadmap.id;
        setCompletedByRoadmap((prev) => {
            const current = prev[roadmapId] ?? [];
            const next = current.includes(skillId)
                ? current.filter((id) => id !== skillId)
                : [...current, skillId];
            return { ...prev, [roadmapId]: next };
        });
    };

    const handleResetProgress = () => {
        if (!activeRoadmap) return;
        if (
            window.confirm(
                `Reset all completed checklist items for ${activeRoadmap.shortTitle}?`,
            )
        ) {
            const roadmapId = activeRoadmap.id;
            setCompletedByRoadmap((prev) => ({ ...prev, [roadmapId]: [] }));
        }
    };

    return (
        <div className="app-shell">
            <Sidebar
                roadmaps={ROADMAPS}
                activeRoadmap={activeRoadmap}
                activeTopicId={activeTopic?.id ?? null}
                topicMode={route.topicMode}
                completedByRoadmap={completedByRoadmap}
                collapsed={sidebarCollapsed}
                theme={theme}
                onSelectHub={handleSelectHub}
                onSelectRoadmap={handleSelectRoadmap}
                onSelectTopic={(topicId, mode = 'roadmap') => {
                    if (activeRoadmap) {
                        handleSelectTopic(activeRoadmap.id, topicId, mode);
                    }
                }}
                onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
                onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                onResetProgress={handleResetProgress}
            />

            <main className="main-area">
                <header className={`top-header ${scrolled ? 'scrolled' : ''}`}>
                    <div className="top-header-left">
                        {sidebarCollapsed && (
                            <button
                                type="button"
                                className="icon-btn"
                                onClick={() => setSidebarCollapsed(false)}
                                title="Open sidebar"
                                aria-label="Open sidebar"
                            >
                                <PanelLeftOpen size={18} />
                            </button>
                        )}

                        {activeRoadmap && (
                            <nav className="brand-crumb" aria-label="Breadcrumb">
                                <button
                                    type="button"
                                    className="icon-btn brand-home-btn"
                                    onClick={handleSelectHub}
                                    title="All roadmaps"
                                    aria-label="All roadmaps"
                                >
                                    <Home size={16} />
                                </button>

                                <span className="brand-slash" aria-hidden="true">
                                    /
                                </span>
                                <button
                                    type="button"
                                    className="brand-btn brand-roadmap-btn"
                                    onClick={() => handleSelectRoadmap(activeRoadmap.id)}
                                    title={`Back to ${activeRoadmap.shortTitle} overview`}
                                >
                                    <span>{activeRoadmap.shortTitle}</span>
                                </button>
                            </nav>
                        )}
                    </div>

                    {activeRoadmap && activeTopic && (
                        <div className="top-header-right">
                            <div
                                className="level-segmented mode-switcher"
                                role="group"
                                aria-label="Switch topic view"
                            >
                                <button
                                    type="button"
                                    aria-pressed={route.topicMode === 'roadmap'}
                                    className={`level-seg-btn ${
                                        route.topicMode === 'roadmap' ? 'active' : ''
                                    }`}
                                    onClick={() =>
                                        handleSelectTopic(
                                            activeRoadmap.id,
                                            activeTopic.id,
                                            'roadmap',
                                        )
                                    }
                                >
                                    Roadmap
                                </button>
                                <button
                                    type="button"
                                    aria-pressed={route.topicMode === 'explain'}
                                    className={`level-seg-btn ${
                                        route.topicMode === 'explain' ? 'active' : ''
                                    }`}
                                    onClick={() =>
                                        handleSelectTopic(
                                            activeRoadmap.id,
                                            activeTopic.id,
                                            'explain',
                                        )
                                    }
                                >
                                    Guide
                                </button>
                            </div>
                        </div>
                    )}
                </header>

                <div
                    className="canvas-scroll"
                    ref={canvasRef}
                    onScroll={handleCanvasScroll}
                >
                    {!activeRoadmap ? (
                        <HomeView
                            roadmaps={ROADMAPS}
                            completedByRoadmap={completedByRoadmap}
                            onSelectRoadmap={handleSelectRoadmap}
                            onSelectTopic={handleSelectTopic}
                        />
                    ) : activeTopic &&
                        route.topicMode === 'explain' &&
                        activeExplanation ? (
                        <TopicExplanationView
                            key={`${activeRoadmap.id}-${activeTopic.id}`}
                            topic={activeTopic}
                            explanation={activeExplanation}
                            levelLabels={activeRoadmap.levelLabels}
                            prevTopic={prevTopic}
                            nextTopic={nextTopic}
                            initialSection={explanationSection}
                            navKey={explanationNavKey}
                            scrollContainerRef={canvasRef}
                            onBackToRoadmap={() =>
                                handleSelectTopic(activeRoadmap.id, activeTopic.id, 'roadmap')
                            }
                            onSelectTopicExplanation={(topicId) =>
                                handleSelectTopic(activeRoadmap.id, topicId, 'explain')
                            }
                        />
                    ) : activeTopic ? (
                        <TopicView
                            roadmap={activeRoadmap}
                            topic={activeTopic}
                            prevTopic={prevTopic}
                            nextTopic={nextTopic}
                            targetTab={targetTab}
                            navKey={topicNavKey}
                            scrollContainerRef={canvasRef}
                            completedSkills={activeCompletedSkills}
                            onToggleSkill={handleToggleSkill}
                            onSelectTopic={(topicId) =>
                                handleSelectTopic(activeRoadmap.id, topicId, 'roadmap')
                            }
                            onOpenExplanation={() =>
                                handleSelectTopic(activeRoadmap.id, activeTopic.id, 'explain')
                            }
                        />
                    ) : (
                        <OverviewView
                            roadmap={activeRoadmap}
                            completedSkills={activeCompletedSkills}
                            onSelectTopic={(topicId, mode = 'roadmap') =>
                                handleSelectTopic(activeRoadmap.id, topicId, mode)
                            }
                        />
                    )}
                </div>

                <SearchComposer
                    roadmaps={ROADMAPS}
                    activeRoadmapId={activeRoadmap?.id ?? null}
                    onSelectRoadmap={handleSelectRoadmap}
                    onNavigateTopic={handleSelectTopic}
                />
            </main>
        </div>
    );
}

export default App;
