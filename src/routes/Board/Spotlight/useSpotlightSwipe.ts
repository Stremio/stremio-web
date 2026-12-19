// Copyright (C) 2017-2026 Smart code 203358507

import { useLayoutEffect, useRef } from 'react';
import useLiveRef from 'stremio/common/useLiveRef';
import { useModalsContainer } from 'stremio/router/ModalsContainerContext';

const TOUCH_THRESHOLD = 40;
const WHEEL_THRESHOLD = 24;
const WHEEL_IDLE_MS = 60;
const HORIZONTAL_LOCK_DISTANCE = 12;
const FRAME_MS = 16;
const MIN_IMPULSE = 4;
const LOW_SPEED = WHEEL_THRESHOLD / 2;

type Options = {
    sectionRef: React.RefObject<HTMLElement>,
    enabled: boolean,
    onPrevious: () => void,
    onNext: () => void,
};

type WheelLatch = {
    direction: number,
    peak: number,
    valley: number,
    previous: number,
    beforePrevious: number,
};

type WheelGesture = {
    lastAt: number,
    momentum?: boolean,
    horizontal: number,
    distance: number,
    latch: WheelLatch | null,
};

const hasNewImpulse = (latch: WheelLatch, speed: number) => {
    const { peak, previous, beforePrevious } = latch;
    const pair = Math.max(previous, speed);
    let valley = pair <= LOW_SPEED ? pair : Math.max(pair, beforePrevious);
    if (beforePrevious <= LOW_SPEED && previous < peak && previous >= beforePrevious * 2 && speed > previous) {
        valley = beforePrevious;
    }
    if (valley <= peak / 2) {
        latch.valley = Math.min(latch.valley, valley);
    }
    latch.peak = Math.max(peak, speed);
    latch.beforePrevious = previous;
    latch.previous = speed;
    return speed >= Math.max(MIN_IMPULSE, latch.valley * 2);
};

const accumulateWheel = (gesture: WheelGesture, dx: number, gap: number) => {
    const { latch } = gesture;
    const direction = Math.sign(dx);
    const speed = Math.abs(dx) * FRAME_MS / Math.max(gap, FRAME_MS);
    const sameDirection = latch?.direction === direction;
    if (latch && sameDirection && !hasNewImpulse(latch, speed)) {
        gesture.distance = 0;
        return 0;
    }

    const continuing = gesture.distance * dx > 0;
    gesture.distance = continuing ? gesture.distance + dx : dx;
    if (gesture.horizontal < HORIZONTAL_LOCK_DISTANCE || Math.abs(gesture.distance) < WHEEL_THRESHOLD
        || (sameDirection && !continuing)) return 0;

    gesture.latch = { direction, peak: speed, valley: Infinity, previous: speed, beforePrevious: speed };
    gesture.distance = 0;
    return direction;
};

const hasHorizontalScroller = (target: EventTarget | null, section: HTMLElement) => {
    let element = target instanceof Element ? target : null;
    while (element && element !== section) {
        if (element.scrollWidth > element.clientWidth) {
            const { overflowX } = window.getComputedStyle(element);
            if (overflowX === 'auto' || overflowX === 'scroll' || overflowX === 'overlay') return true;
        }
        element = element.parentElement;
    }
    return false;
};

const useSpotlightSwipe = ({ sectionRef, enabled, onPrevious, onNext }: Options) => {
    const modalsContainer = useModalsContainer() as HTMLElement | null;
    const handlers = useLiveRef({ onPrevious, onNext });
    const wheelRef = useRef<WheelGesture | null>(null);
    const touchRef = useRef<{ id: number, x: number, y: number } | null>(null);

    useLayoutEffect(() => {
        const section = sectionRef.current;
        if (!enabled || !section) return;

        const modalOpen = () => modalsContainer !== null && modalsContainer.childElementCount > 0;
        const navigate = (direction: number) => {
            if (direction > 0) handlers.current.onNext();
            else handlers.current.onPrevious();
        };

        const onWheel = (event: WheelEvent & { momentum?: boolean }) => {
            if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || modalOpen()
                || hasHorizontalScroller(event.target, section)) return;

            let unit = 1;
            if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) unit = 16;
            if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) unit = window.innerWidth;
            const dx = event.deltaX * unit;
            const dy = event.deltaY * unit;
            const { timeStamp: now, momentum } = event;
            let gesture = wheelRef.current;
            if (!gesture || now - gesture.lastAt >= WHEEL_IDLE_MS || (gesture.momentum && momentum === false)) {
                gesture = { lastAt: now, horizontal: 0, distance: 0, latch: null };
                wheelRef.current = gesture;
            }
            const gap = now - gesture.lastAt;
            gesture.lastAt = now;
            gesture.momentum = momentum;

            if (Math.abs(dx) <= 2 * Math.abs(dy)) {
                gesture.horizontal = Math.max(-WHEEL_THRESHOLD, gesture.horizontal - Math.abs(dy));
                if (gesture.horizontal <= 0) gesture.distance = 0;
                return;
            }

            gesture.horizontal = Math.min(HORIZONTAL_LOCK_DISTANCE, gesture.horizontal + Math.abs(dx));
            if (gesture.horizontal >= HORIZONTAL_LOCK_DISTANCE && event.cancelable) event.preventDefault();
            if (momentum === true) return;

            const direction = accumulateWheel(gesture, dx, gap);
            if (direction !== 0) navigate(direction);
        };

        let clickPointerId: number | null = null;
        let clickTimer: number | undefined;
        const clearClickGuard = () => {
            clickPointerId = null;
            window.clearTimeout(clickTimer);
        };
        const onClick = (event: MouseEvent) => {
            if (clickPointerId === null) return;
            const matches = event instanceof PointerEvent ? event.pointerType === 'touch' && event.pointerId === clickPointerId : event.detail > 0;
            if (!matches) return;
            clearClickGuard();
            event.preventDefault();
            event.stopPropagation();
        };

        const onPointerDown = (event: PointerEvent) => {
            if (clickPointerId !== null) clearClickGuard();
            if (event.pointerType !== 'touch') return;
            if (!event.isPrimary || touchRef.current) {
                touchRef.current = null;
                return;
            }
            if (!(event.target instanceof Element) || !section.contains(event.target) || event.defaultPrevented
                || modalOpen() || hasHorizontalScroller(event.target, section)) return;
            touchRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
        };
        const onPointerCancel = (event: PointerEvent) => {
            if (event.pointerId === touchRef.current?.id) touchRef.current = null;
        };
        const onPointerUp = (event: PointerEvent) => {
            const start = touchRef.current;
            if (!start || event.pointerId !== start.id) return;
            touchRef.current = null;
            const dx = start.x - event.clientX;
            const dy = start.y - event.clientY;
            if (event.defaultPrevented || modalOpen() || Math.abs(dx) < TOUCH_THRESHOLD || Math.abs(dx) <= Math.abs(dy)) return;

            clickPointerId = start.id;
            clickTimer = window.setTimeout(clearClickGuard, 0);
            navigate(dx);
        };

        section.addEventListener('wheel', onWheel, { passive: false });
        document.addEventListener('pointerdown', onPointerDown, true);
        section.addEventListener('pointercancel', onPointerCancel);
        section.addEventListener('pointerup', onPointerUp);
        section.addEventListener('click', onClick, true);
        return () => {
            section.removeEventListener('wheel', onWheel);
            document.removeEventListener('pointerdown', onPointerDown, true);
            section.removeEventListener('pointercancel', onPointerCancel);
            section.removeEventListener('pointerup', onPointerUp);
            section.removeEventListener('click', onClick, true);
            clearClickGuard();
            wheelRef.current = null;
            touchRef.current = null;
        };
    }, [sectionRef, enabled, handlers, modalsContainer]);
};

export default useSpotlightSwipe;
