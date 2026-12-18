// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { useRouteActive } from 'stremio/common/useRouteFocused';

const BATCH_SIZE = 20;

type Props = {
    itemCount: number,
    catalogIndex?: number,
    hasMore?: boolean,
    loadingMore?: boolean,
    onLoadNextPage?: (index: number) => void,
};

const useHorizontalRow = ({ itemCount, catalogIndex, hasMore, loadingMore, onLoadNextPage }: Props) => {
    const active = useRouteActive();
    const containerRef = useRef<HTMLDivElement>(null);
    const lastRequestedCountRef = useRef<number | null>(null);
    const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);
    const canLoad = !!hasMore && !loadingMore && typeof onLoadNextPage === 'function' && typeof catalogIndex === 'number';

    useLayoutEffect(() => {
        lastRequestedCountRef.current = null;
    }, [itemCount, catalogIndex]);

    const loadMore = useCallback(() => {
        if (visibleCount < itemCount) {
            setVisibleCount(Math.min(visibleCount + BATCH_SIZE, itemCount));
        } else if (canLoad && lastRequestedCountRef.current !== itemCount) {
            lastRequestedCountRef.current = itemCount;
            onLoadNextPage(catalogIndex);
        }
    }, [visibleCount, itemCount, canLoad, onLoadNextPage, catalogIndex]);

    useLayoutEffect(() => {
        const container = containerRef.current;
        if (!active || !container) return;

        const measure = () => {
            const { scrollLeft, scrollWidth, clientWidth } = container;
            const remaining = scrollWidth - scrollLeft - clientWidth;
            setCanScrollLeft(scrollLeft > 1);
            setCanScrollRight(remaining > 1);
            if (scrollLeft > 0 && remaining <= Math.max(clientWidth * 1.25, 480)) {
                loadMore();
            }
        };

        measure();
        const resizeObserver = new ResizeObserver(measure);
        resizeObserver.observe(container);
        container.addEventListener('scroll', measure, { passive: true });
        return () => {
            resizeObserver.disconnect();
            container.removeEventListener('scroll', measure);
        };
    }, [active, loadMore, loadingMore]);

    useLayoutEffect(() => {
        const container = containerRef.current;
        if (!active || !container || !canLoad || canScrollRight) return;

        const observer = new IntersectionObserver((entries) => {
            if (entries.some((entry) => entry.isIntersecting)
                && container.clientWidth > 0
                && container.scrollWidth <= container.clientWidth + 1) {
                loadMore();
            }
        });
        observer.observe(container);
        return () => observer.disconnect();
    }, [active, canLoad, canScrollRight, loadMore]);

    const scroll = (direction: -1 | 1) => {
        const container = containerRef.current;
        if (!container) return;
        if (direction === 1 && container.scrollWidth - container.scrollLeft - container.clientWidth <= 1) {
            loadMore();
            return;
        }
        container.scrollBy({
            left: direction * container.clientWidth * 0.8,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        });
    };

    return { containerRef, visibleCount, canScrollLeft, canScrollRight: canScrollRight || canLoad, scroll };
};

export default useHorizontalRow;
