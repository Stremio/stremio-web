// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback, useLayoutEffect, useRef } from 'react';
import type { MouseEvent, PointerEvent } from 'react';
import useLiveRef from 'stremio/common/useLiveRef';

const MOVE_THRESHOLD = 16;
const DOUBLE_TAP_DELAY = 300;
const DOUBLE_TAP_DISTANCE = 48;
const LONG_PRESS_DELAY = 500;
const SWIPE_SEEK_RANGE = 120 * 1000;
const PINCH_THRESHOLD = 0.2;

type Zone = 'left' | 'center' | 'right';

type Point = {
    x: number,
    y: number,
};

type Gesture = {
    mode: 'pending' | 'hold' | 'seek' | 'volume' | 'pinch' | 'none',
    start: Point,
    rect: DOMRect,
    time: number | null,
    volume: number | null,
    target: number | null,
    distance: number,
    revealing: boolean,
    timer: ReturnType<typeof setTimeout> | null,
};

type Tap = Point & {
    timer: ReturnType<typeof setTimeout>,
};

type Props = {
    enabled: boolean,
    controlsHidden: boolean,
    time: number | null,
    minimumTime: number,
    maximumTime: number,
    volume: number | null,
    onTap: () => void,
    onDoubleTap: (zone: Zone) => void,
    onSeekPreview: (time: number | null) => void,
    onSeek: (time: number) => void,
    onVolumeChange: (volume: number) => void,
    onPinch: (zoomIn: boolean) => void,
    onLongPress: () => void,
    onLongPressEnd: () => void,
};

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (value: number, minimum: number, maximum: number) => Math.min(Math.max(value, minimum), maximum);

const useTouchGestures = (props: Props) => {
    const propsRef = useLiveRef(props);
    const pointersRef = useRef(new Map<number, Point>());
    const gestureRef = useRef<Gesture | null>(null);
    const tapRef = useRef<Tap | null>(null);
    const touchRef = useRef(false);

    const endGesture = useCallback((commit: boolean) => {
        const gesture = gestureRef.current;
        if (gesture === null) return;

        gestureRef.current = null;
        if (gesture.timer !== null) clearTimeout(gesture.timer);

        const { onSeekPreview, onSeek, onLongPressEnd } = propsRef.current;
        if (gesture.mode === 'seek') {
            onSeekPreview(null);
            if (commit && gesture.target !== null) onSeek(gesture.target);
        } else if (gesture.mode === 'hold') {
            onLongPressEnd();
        }
    }, [propsRef]);

    const reset = useCallback(() => {
        if (tapRef.current !== null) clearTimeout(tapRef.current.timer);
        tapRef.current = null;
        pointersRef.current.clear();
        endGesture(false);
    }, [endGesture]);

    const handleTap = useCallback((gesture: Gesture) => {
        const tap = tapRef.current;
        if (tap !== null && distance(tap, gesture.start) < DOUBLE_TAP_DISTANCE) {
            clearTimeout(tap.timer);
            tapRef.current = null;
            const position = (gesture.start.x - gesture.rect.left) / gesture.rect.width;
            propsRef.current.onDoubleTap(position < 1 / 3 ? 'left' : position > 2 / 3 ? 'right' : 'center');
            return;
        }

        if (tap !== null) clearTimeout(tap.timer);
        tapRef.current = {
            ...gesture.start,
            timer: setTimeout(() => {
                tapRef.current = null;
                if (!gesture.revealing) propsRef.current.onTap();
            }, DOUBLE_TAP_DELAY),
        };
    }, [propsRef]);

    const onPointerDown = useCallback((event: PointerEvent<HTMLElement>) => {
        touchRef.current = event.pointerType === 'touch' && propsRef.current.enabled;
        if (!touchRef.current) return;

        const point = { x: event.clientX, y: event.clientY };
        pointersRef.current.set(event.pointerId, point);
        if (pointersRef.current.size === 1) {
            const { controlsHidden, time, volume } = propsRef.current;
            const gesture: Gesture = {
                mode: 'pending',
                start: point,
                rect: event.currentTarget.getBoundingClientRect(),
                time,
                volume,
                target: null,
                distance: 0,
                revealing: controlsHidden,
                timer: null,
            };
            gesture.timer = setTimeout(() => {
                gesture.timer = null;
                if (gesture.mode !== 'pending') return;

                gesture.mode = 'hold';
                propsRef.current.onLongPress();
            }, LONG_PRESS_DELAY);
            gestureRef.current = gesture;
        } else if (pointersRef.current.size === 2 && gestureRef.current !== null) {
            const gesture = gestureRef.current;
            endGesture(false);
            const [first, second] = Array.from(pointersRef.current.values());
            gestureRef.current = { ...gesture, mode: 'pinch', distance: distance(first, second), timer: null };
        }
    }, [propsRef, endGesture]);

    const onPointerMove = useCallback((event: PointerEvent<HTMLElement>) => {
        const gesture = gestureRef.current;
        if (gesture === null || !pointersRef.current.has(event.pointerId)) return;

        const point = { x: event.clientX, y: event.clientY };
        pointersRef.current.set(event.pointerId, point);
        const { minimumTime, maximumTime, onSeekPreview, onVolumeChange, onPinch } = propsRef.current;

        if (gesture.mode === 'pinch') {
            if (pointersRef.current.size < 2) return;

            const [first, second] = Array.from(pointersRef.current.values());
            const scale = gesture.distance > 0 ? distance(first, second) / gesture.distance : 1;
            if (Math.abs(scale - 1) > PINCH_THRESHOLD) {
                gesture.mode = 'none';
                onPinch(scale > 1);
            }
            return;
        }

        const dx = point.x - gesture.start.x;
        const dy = point.y - gesture.start.y;
        if (gesture.mode === 'pending') {
            if (Math.hypot(dx, dy) < MOVE_THRESHOLD) return;

            if (gesture.timer !== null) clearTimeout(gesture.timer);
            gesture.timer = null;
            if (Math.abs(dx) > Math.abs(dy)) {
                gesture.mode = gesture.time !== null ? 'seek' : 'none';
            } else {
                const right = gesture.start.x - gesture.rect.left > gesture.rect.width / 2;
                gesture.mode = right && gesture.volume !== null ? 'volume' : 'none';
            }
        }

        if (gesture.mode === 'seek' && gesture.time !== null) {
            gesture.target = clamp(gesture.time + dx / gesture.rect.width * SWIPE_SEEK_RANGE, minimumTime, maximumTime);
            onSeekPreview(gesture.target);
        } else if (gesture.mode === 'volume' && gesture.volume !== null) {
            const volume = Math.round(clamp(gesture.volume - dy / gesture.rect.height * 100, 0, Math.max(gesture.volume, 100)));
            if (volume !== propsRef.current.volume) onVolumeChange(volume);
        }
    }, [propsRef]);

    const onPointerUp = useCallback((event: PointerEvent<HTMLElement>) => {
        if (!pointersRef.current.delete(event.pointerId) || pointersRef.current.size > 0) return;

        const gesture = gestureRef.current;
        endGesture(event.type === 'pointerup');
        if (event.type === 'pointerup' && gesture?.mode === 'pending') handleTap(gesture);
    }, [endGesture, handleTap]);

    const onClickCapture = useCallback((event: MouseEvent<HTMLElement>) => {
        if (touchRef.current) event.stopPropagation();
    }, []);

    const onContextMenuCapture = useCallback((event: MouseEvent<HTMLElement>) => {
        if (touchRef.current) {
            event.preventDefault();
            event.stopPropagation();
        }
    }, []);

    useLayoutEffect(() => {
        if (!props.enabled) reset();
    }, [props.enabled, reset]);

    useLayoutEffect(() => reset, [reset]);

    return {
        onPointerDown,
        onPointerMove,
        onPointerUp,
        onPointerCancel: onPointerUp,
        onClickCapture,
        onDoubleClickCapture: onClickCapture,
        onContextMenuCapture,
    };
};

export default useTouchGestures;
