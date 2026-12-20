import {
    useEffect,
    useMemo,
    useRef,
    useState,
    type KeyboardEvent,
} from 'react';
import {
    AlertTriangle,
    BookOpen,
    Bookmark,
    CheckSquare,
    Code2,
    Compass,
    FlaskConical,
    HelpCircle,
    Layers,
    Scale,
    Search,
    Terminal,
    Wrench,
    X,
} from 'lucide-react';
import type { RoadmapDefinition } from '../types/roadmap';
import type { TopicScreenMode } from './Sidebar';
import type { ExplanationSectionFilter } from './TopicExplanationView';
import type { TopicTab } from './TopicView';
import {
    buildSearchIndex,
    querySearchIndex,
    type SearchResult,
    type SearchResultKindType,
} from '../utils/searchIndex';

function SearchKindIcon({ kindType }: { kindType: SearchResultKindType }) {
    const props = {
        size: 15,
        strokeWidth: 1.85,
        className: 'search-result-kind-icon',
        'aria-hidden': true as const,
    };
    switch (kindType) {
        case 'roadmap':
            return <Compass {...props} />;
        case 'topic':
            return <Layers {...props} />;
        case 'command':
            return <Terminal {...props} />;
        case 'deep-dive':
            return <BookOpen {...props} />;
        case 'skill':
            return <CheckSquare {...props} />;
        case 'example':
            return <Code2 {...props} />;
        case 'lab':
            return <FlaskConical {...props} />;
        case 'incident':
            return <Wrench {...props} />;
        case 'interview':
            return <HelpCircle {...props} />;
        case 'resource':
            return <Bookmark {...props} />;
        case 'comparison':
            return <Scale {...props} />;
        case 'pitfall':
            return <AlertTriangle {...props} />;
    }
}

interface SearchComposerProps {
    roadmaps: RoadmapDefinition[];
    activeRoadmapId: string | null;
    onSelectRoadmap: (roadmapId: string) => void;
    onNavigateTopic: (
        roadmapId: string,
        topicId: string,
        mode: TopicScreenMode,
        options?: { tab?: TopicTab; explanationSection?: ExplanationSectionFilter },
    ) => void;
}

export function SearchComposer({
    roadmaps,
    activeRoadmapId,
    onSelectRoadmap,
    onNavigateTopic,
}: SearchComposerProps) {
    const [query, setQuery] = useState('');
    const [focused, setFocused] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const listRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const onKeyDown = (e: globalThis.KeyboardEvent) => {
            if (
                (e.key === '/' &&
                    document.activeElement?.tagName !== 'INPUT' &&
                    document.activeElement?.tagName !== 'TEXTAREA') ||
                ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')
            ) {
                e.preventDefault();
                inputRef.current?.focus();
            } else if (e.key === 'Escape') {
                setFocused(false);
                inputRef.current?.blur();
            }
        };

        const onMouseDown = (e: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(e.target as Node)
            ) {
                setFocused(false);
            }
        };

        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('mousedown', onMouseDown);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('mousedown', onMouseDown);
        };
    }, []);

    const showRoadmapPrefix = roadmaps.length > 1 || activeRoadmapId === null;

    const searchIndex = useMemo(
        () => buildSearchIndex(roadmaps, showRoadmapPrefix),
        [roadmaps, showRoadmapPrefix],
    );

    const results = useMemo<SearchResult[]>(
        () => querySearchIndex(searchIndex, query, activeRoadmapId, 16),
        [searchIndex, query, activeRoadmapId],
    );

    const showPopover = focused && query.trim().length > 0;

    useEffect(() => {
        setActiveIndex(0);
    }, [query]);

    useEffect(() => {
        if (!showPopover) return;
        const el = listRef.current?.querySelector<HTMLElement>(
            `[data-index="${activeIndex}"]`,
        );
        el?.scrollIntoView({ block: 'nearest' });
    }, [activeIndex, showPopover]);

    const selectResult = (item: SearchResult) => {
        if (!item.topicId) {
            onSelectRoadmap(item.roadmapId);
        } else {
            onNavigateTopic(item.roadmapId, item.topicId, item.mode, {
                tab: item.tab,
                explanationSection: item.explanationSection,
            });
        }
        setQuery('');
        setFocused(false);
        inputRef.current?.blur();
    };

    const handleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (!showPopover || results.length === 0) return;
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActiveIndex((i) => (i + 1) % results.length);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActiveIndex((i) => (i - 1 + results.length) % results.length);
        } else if (e.key === 'Home') {
            e.preventDefault();
            setActiveIndex(0);
        } else if (e.key === 'End') {
            e.preventDefault();
            setActiveIndex(results.length - 1);
        } else if (e.key === 'Enter') {
            e.preventDefault();
            const item = results[activeIndex];
            if (item) selectResult(item);
        }
    };

    const activeId =
        showPopover && results[activeIndex]
            ? `search-opt-${results[activeIndex].id}`
            : undefined;

    return (
        <div className="composer-dock">
            <div className="composer-inner" ref={containerRef}>
                {showPopover && (
                    <div
                        className="search-popover"
                        role="listbox"
                        id="search-results"
                        aria-label="Search results"
                        ref={listRef}
                    >
                        {results.length === 0 ? (
                            <div className="search-empty">
                                No matches for &ldquo;{query}&rdquo;.
                            </div>
                        ) : (
                            <>
                                {results.map((item, idx) => (
                                    <button
                                        key={item.id}
                                        id={`search-opt-${item.id}`}
                                        data-index={idx}
                                        type="button"
                                        role="option"
                                        tabIndex={-1}
                                        aria-selected={idx === activeIndex}
                                        className={`search-result-btn ${
                                            idx === activeIndex ? 'active' : ''
                                        }`}
                                        onMouseMove={() => {
                                            if (idx !== activeIndex) setActiveIndex(idx);
                                        }}
                                        onMouseDown={(e) => e.preventDefault()}
                                        onClick={() => selectResult(item)}
                                    >
                                        <span
                                            className="search-result-kind"
                                            title={item.kind}
                                            aria-label={item.kind}
                                        >
                                            <SearchKindIcon kindType={item.kindType} />
                                        </span>
                                        <div className="search-result-text">
                                            <div className="search-result-title">{item.title}</div>
                                            <div className="search-result-sub">{item.subtitle}</div>
                                        </div>
                                    </button>
                                ))}
                            </>
                        )}
                    </div>
                )}

                <div className="composer-pill">
                    <Search size={17} className="composer-icon" aria-hidden="true" />
                    <input
                        ref={inputRef}
                        type="text"
                        className="composer-input"
                        value={query}
                        onFocus={() => setFocused(true)}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setFocused(true);
                        }}
                        onKeyDown={handleInputKeyDown}
                        placeholder="Search…"
                        aria-label="Search froadmaps"
                        role="combobox"
                        aria-expanded={showPopover}
                        aria-controls="search-results"
                        aria-autocomplete="list"
                        aria-activedescendant={activeId}
                        autoComplete="off"
                        spellCheck={false}
                    />
                    {query ? (
                        <button
                            type="button"
                            className="icon-btn composer-clear"
                            onClick={() => {
                                setQuery('');
                                inputRef.current?.focus();
                            }}
                            aria-label="Clear search"
                        >
                            <X size={15} />
                        </button>
                    ) : (
                        <kbd className="composer-kbd" aria-hidden="true">
                            /
                        </kbd>
                    )}
                </div>
            </div>
        </div>
    );
}
