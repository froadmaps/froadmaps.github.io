import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type RefObject,
} from 'react';

interface UseSectionScrollSpyOptions<T extends string> {
    scrollContainerRef: RefObject<HTMLDivElement | null>;
    sectionIds: readonly T[];
    initialSection?: T;
    navKey?: string | number;
    resetDeps?: readonly unknown[];
}

export function useSectionScrollSpy<T extends string>({
    scrollContainerRef,
    sectionIds,
    initialSection,
    navKey,
    resetDeps = [],
}: UseSectionScrollSpyOptions<T>) {
    const defaultSection = sectionIds[0];
    const [activeSection, setActiveSection] = useState<T>(
        initialSection ?? defaultSection,
    );

    const tabBarRef = useRef<HTMLElement | null>(null);
    const sectionRefs = useRef<Partial<Record<T, HTMLElement | null>>>({});
    const tabButtonRefs = useRef<Partial<Record<T, HTMLButtonElement | null>>>(
        {},
    );
    const programmaticScrollRef = useRef(false);
    const unlockTimerRef = useRef<number | null>(null);

    const registerSection = useCallback(
        (id: T) => (el: HTMLElement | null) => {
            sectionRefs.current[id] = el;
        },
        [],
    );

    const registerTabButton = useCallback(
        (id: T) => (el: HTMLButtonElement | null) => {
            tabButtonRefs.current[id] = el;
        },
        [],
    );

    const clearProgrammaticLock = useCallback(() => {
        programmaticScrollRef.current = false;
        if (unlockTimerRef.current !== null) {
            window.clearTimeout(unlockTimerRef.current);
            unlockTimerRef.current = null;
        }
    }, []);

    const scrollToSection = useCallback(
        (id: T, behavior: ScrollBehavior = 'smooth') => {
            setActiveSection(id);

            const container = scrollContainerRef.current;
            const target = sectionRefs.current[id];
            if (!container || !target) return;

            const tabBarHeight = tabBarRef.current?.offsetHeight ?? 52;
            const offset = tabBarHeight + 20;
            const containerRect = container.getBoundingClientRect();
            const targetRect = target.getBoundingClientRect();
            const targetScrollTop = Math.max(
                0,
                container.scrollTop + (targetRect.top - containerRect.top) - offset,
            );

            clearProgrammaticLock();
            if (Math.abs(container.scrollTop - targetScrollTop) < 1) {
                return;
            }

            programmaticScrollRef.current = true;

            container.scrollTo({
                top: targetScrollTop,
                behavior,
            });

            unlockTimerRef.current = window.setTimeout(
                clearProgrammaticLock,
                behavior === 'smooth' ? 750 : 120,
            );
        },
        [scrollContainerRef, clearProgrammaticLock],
    );

    const computeActiveSection = useCallback(() => {
        if (programmaticScrollRef.current) return;

        const container = scrollContainerRef.current;
        if (!container) return;

        const isAtBottom =
            container.scrollTop > 0 &&
            container.scrollTop + container.clientHeight >=
                container.scrollHeight - 24;
        if (isAtBottom) {
            const last = sectionIds[sectionIds.length - 1];
            if (last) {
                setActiveSection((prev) => (prev === last ? prev : last));
            }
            return;
        }

        const containerRect = container.getBoundingClientRect();
        const tabBarHeight = tabBarRef.current?.offsetHeight ?? 52;
        const threshold = containerRect.top + tabBarHeight + 36;

        let current: T = sectionIds[0];
        for (const id of sectionIds) {
            const el = sectionRefs.current[id];
            if (!el) continue;
            if (el.getBoundingClientRect().top <= threshold) {
                current = id;
            } else {
                break;
            }
        }

        setActiveSection((prev) => (prev === current ? prev : current));
    }, [scrollContainerRef, sectionIds]);

    useEffect(() => {
        const container = scrollContainerRef.current;
        if (!container) return;

        let rafId: number | null = null;
        const onScroll = () => {
            if (programmaticScrollRef.current) return;
            if (rafId !== null) return;
            rafId = window.requestAnimationFrame(() => {
                rafId = null;
                computeActiveSection();
            });
        };

        const onScrollEnd = () => {
            clearProgrammaticLock();
        };

        const onUserScrollIntent = () => {
            if (programmaticScrollRef.current) {
                clearProgrammaticLock();
            }
        };

        const onResize = () => {
            computeActiveSection();
        };

        container.addEventListener('scroll', onScroll, { passive: true });
        container.addEventListener('scrollend', onScrollEnd, { passive: true });
        container.addEventListener('wheel', onUserScrollIntent, { passive: true });
        container.addEventListener('touchstart', onUserScrollIntent, {
            passive: true,
        });
        container.addEventListener('pointerdown', onUserScrollIntent, {
            passive: true,
        });
        window.addEventListener('resize', onResize, { passive: true });

        return () => {
            container.removeEventListener('scroll', onScroll);
            container.removeEventListener('scrollend', onScrollEnd);
            container.removeEventListener('wheel', onUserScrollIntent);
            container.removeEventListener('touchstart', onUserScrollIntent);
            container.removeEventListener('pointerdown', onUserScrollIntent);
            window.removeEventListener('resize', onResize);
            if (rafId !== null) window.cancelAnimationFrame(rafId);
            clearProgrammaticLock();
        };
    }, [scrollContainerRef, computeActiveSection, clearProgrammaticLock]);

    useEffect(() => {
        if (initialSection) {
            const id = window.requestAnimationFrame(() => {
                scrollToSection(initialSection, 'smooth');
            });
            return () => window.cancelAnimationFrame(id);
        }

        clearProgrammaticLock();
        setActiveSection(defaultSection);
        if (scrollContainerRef.current && scrollContainerRef.current.scrollTop > 0) {
            programmaticScrollRef.current = true;
            unlockTimerRef.current = window.setTimeout(clearProgrammaticLock, 750);
        }
    }, [initialSection, navKey, defaultSection]);

    useEffect(() => {
        const id = window.requestAnimationFrame(() => {
            computeActiveSection();
        });
        return () => window.cancelAnimationFrame(id);
    }, [computeActiveSection, ...resetDeps]);

    useEffect(() => {
        const bar = tabBarRef.current;
        const btn = tabButtonRefs.current[activeSection];
        if (!bar || !btn) return;

        const btnLeft = btn.offsetLeft;
        const btnRight = btnLeft + btn.offsetWidth;
        if (btnLeft < bar.scrollLeft) {
            bar.scrollTo({ left: Math.max(0, btnLeft - 12), behavior: 'smooth' });
        } else if (btnRight > bar.scrollLeft + bar.clientWidth) {
            bar.scrollTo({
                left: btnRight - bar.clientWidth + 12,
                behavior: 'smooth',
            });
        }
    }, [activeSection]);

    return {
        activeSection,
        tabBarRef,
        registerSection,
        registerTabButton,
        scrollToSection,
    };
}
