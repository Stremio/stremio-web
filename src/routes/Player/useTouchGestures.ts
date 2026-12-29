// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import type { PointerEvent, RefObject } from 'react';
import useLiveRef from 'stremio/common/useLiveRef';
import type { VideoController } from './useVideo';
import type usePlaybackSpeedHold from './usePlaybackSpeedHold';
import type useSeek from './useSeek';
import { getSeekRange } from './useSeek';

type Options = {
    video: VideoController,
    seek: ReturnType<typeof useSeek>,
    hold: ReturnType<typeof usePlaybackSpeedHold>,
    mobile: boolean,
    enabled: boolean,
    dismissedPointer: RefObject<boolean>,
    toggleControls: () => void,
    togglePlayback: () => void,
    toggleFullscreen: () => void,
};

type Tap = { direction: number, time: number, seconds: number, target: number };

const useTouchGestures = (options: Options) => {
    const { mobile, enabled, video, dismissedPointer, hold } = options;
    const latest = useLiveRef(options);
    const pending = useRef<number>();
    const previous = useRef<Tap | null>(null);
    const [tap, setTap] = useState<Tap | null>(null);
    const pointer = useRef<{ id: number, x: number, y: number, direction: number } | null>(null);

    const clearTap = useCallback(() => setTap(null), []);
    useLayoutEffect(() => {
        previous.current = null;
        pointer.current = null;
        clearTap();
        return () => window.clearTimeout(pending.current);
    }, [clearTap, enabled, mobile, video.state.stream]);

    const skip = (direction: number) => {
        const range = getSeekRange(video.clock.getSnapshot(), video.state.duration, video.state.isLive);
        if (!range || !options.seek.canSeek) return;
        window.clearTimeout(pending.current);
        const time = Date.now();
        const last = previous.current;
        const repeat = last && last.direction === direction && time - last.time < 850 ? last : null;
        const seconds = (repeat?.seconds ?? 0) + direction * 10;
        const start = repeat?.seconds ? repeat.target : range.time;
        const target = Math.max(range.start, Math.min(range.end, start + direction * 10000));
        previous.current = { direction, time, seconds, target };
        setTap(previous.current);
        options.seek.commitSeek(target);
    };

    const cancel = () => {
        pointer.current = null;
        hold.finish('pointer');
    };

    const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
        if (!enabled || dismissedPointer.current || event.button !== 0 || !event.isPrimary) return;
        const { left, width } = event.currentTarget.getBoundingClientRect();
        const x = (event.clientX - left) / width;
        let direction = 0;
        if (x < 0.4) direction = -1;
        if (x > 0.6) direction = 1;
        pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY, direction };
        if (!video.state.isLive && video.state.playbackSpeed !== null) hold.start('pointer');
    };

    const onPointerMove = (event: PointerEvent) => {
        const down = pointer.current;
        if (mobile && down && Math.hypot(event.clientX - down.x, event.clientY - down.y) > 12) cancel();
    };

    const onPointerUp = (event: PointerEvent) => {
        const down = pointer.current;
        if (!down || down.id !== event.pointerId) return;
        pointer.current = null;
        const phase = hold.finish('pointer');
        if (!mobile || !enabled || dismissedPointer.current || phase === 'held') return;
        const { direction } = down;
        const last = previous.current;
        const time = Date.now();
        window.clearTimeout(pending.current);
        if (direction && options.seek.canSeek && last?.direction === direction && time - last.time < (last.seconds ? 850 : 340)) {
            skip(direction);
        } else {
            previous.current = { direction, time, seconds: 0, target: 0 };
            pending.current = window.setTimeout(() => latest.current.toggleControls(), direction ? 340 : 0);
        }
    };

    const onClick = () => {
        if (mobile || !enabled || dismissedPointer.current || hold.consumeClick()) return;
        window.clearTimeout(pending.current);
        pending.current = window.setTimeout(() => latest.current.togglePlayback(), 200);
    };

    const onDoubleClick = () => {
        if (mobile || dismissedPointer.current || !enabled) return;
        window.clearTimeout(pending.current);
        options.toggleFullscreen();
    };

    return {
        tap, clearTap, skip,
        stage: { onPointerDown, onPointerMove, onPointerUp, onPointerLeave: cancel, onPointerCancel: cancel, onClick, onDoubleClick },
    };
};

export default useTouchGestures;
