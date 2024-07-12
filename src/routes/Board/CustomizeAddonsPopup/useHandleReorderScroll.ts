// Copyright (C) 2017-2024 Smart code 203358507

import { DragControls, PanInfo, Point, useDragControls } from 'framer-motion';
import { UIEvent, useCallback, useRef } from 'react';

const SCROLL_THRESHOLD = 30; // How close to the edge of the scroll container to start scrolling
const SCROLL_AMOUNT = 5; // How many pixels to move per scroll event

export const useHandleReorderScroll = () => {
    const dragControls = useDragControls();
    const scrollerRef = useRef<HTMLDivElement>(null);
    const scrollStartRef = useRef<number>(); // scrollTop when the drag starts
    const dragStartRef = useRef<number>(); // y position of the cursor when the drag starts
    const draggingEltControls = useRef<VisualElementDragControls>();

    const onScroll = useCallback((ev: UIEvent) => {
        if (!draggingEltControls.current) return;
        const startPoint = getDragStartPoint(draggingEltControls.current);
        const target = ev.target as HTMLElement | null;
        if (!startPoint || !target || scrollStartRef.current === undefined || dragStartRef.current === undefined) {
            return;
        }
        const scrollDistance = target.scrollTop - scrollStartRef.current; // Distance from where the drag started
        startPoint.y = dragStartRef.current - scrollDistance; // Move the startPoint to account for the scroll
    }, []);

    const onDrag = useCallback((ev: Event, info: PanInfo) => {
        const scrollContainer = scrollerRef.current;
        if (!scrollContainer) return;
        const scrollContainerRect = scrollContainer.getBoundingClientRect();
        const dragPoint = info.point.y;

        // Check if target is the last elt in its parent container
        const eventTarget = ev.target;
        if (!(eventTarget instanceof Element)) return;

        const item = eventTarget.closest('[draggable]');
        const parent = item?.parentElement;
        if (!parent) return;

        if (dragPoint < scrollContainerRect.top + SCROLL_THRESHOLD && (item !== parent.firstElementChild || scrollContainer.scrollTop > 0)) {
            // User is dragging card to the top of the scroll container
            scrollContainer.scrollTop -= SCROLL_AMOUNT;
        } else if (
            dragPoint > scrollContainerRect.bottom - SCROLL_THRESHOLD &&
            (item !== parent.lastElementChild || scrollContainer.scrollTop < scrollContainer.scrollHeight)
        ) {
            // User is dragging card to the bottom of the scroll container
            scrollContainer.scrollTop += SCROLL_AMOUNT;
        }
    }, []);

    // Track the scroll distance by capturing scrollTop when the drag starts
    const onDragStart = useCallback(() => {
        const scroller = scrollerRef.current;
        const controls = findDraggingElementControls(dragControls);
        if (!scroller || !controls) return;
        draggingEltControls.current = controls;
        scrollStartRef.current = scroller.scrollTop;
        const startPoint = getDragStartPoint(controls);
        if (!startPoint) return;
        dragStartRef.current = startPoint.y;
    }, [dragControls]);

    const onDragEnd = useCallback(() => {
        scrollStartRef.current = undefined;
        dragStartRef.current = undefined;
        draggingEltControls.current = undefined;
    }, []);

    return {
        // On the scrolling container
        scrollerRef,
        onScroll,
        // On the item
        dragControls,
        onDrag,
        onDragStart,
        onDragEnd,
    };
};

// A private Framer class that we're just using one little piece of
// https://github.com/framer/motion/blob/fb227f8b700c6e2d9c3b33d0a2af1a2d2b7849e9/packages/framer-motion/src/gestures/drag/VisualElementDragControls.ts#L53
type VisualElementDragControls = {
    panSession: {
        history: Point[];
    };
};

const findDraggingElementControls = (dragControls: DragControls) => {
    try {
        return Array.from<VisualElementDragControls>(
            // @ts-ignore - we're reaching into a private prop
            // https://github.com/framer/motion/blob/fb227f8b700c6e2d9c3b33d0a2af1a2d2b7849e9/packages/framer-motion/src/gestures/drag/use-drag-controls.ts#L29
            dragControls.componentControls,
        ).find((c: any) => c.isDragging);
    } catch (err) {
        // If this private prop moves in the future, we'll start logging errors here
        console.error('[caught] findDraggingElementControls', err);
        return;
    }
};

const getDragStartPoint = (controls: VisualElementDragControls): Point | undefined => {
    try {
        // https://github.com/framer/motion/blob/fb227f8b700c6e2d9c3b33d0a2af1a2d2b7849e9/packages/framer-motion/src/gestures/pan/PanSession.ts#L257
        return controls.panSession.history[0];
    } catch (err) {
        // If this private prop moves in the future, we'll start logging errors here
        console.error('[caught] getDraggingElementStartPoint', err);
        return;
    }
};
