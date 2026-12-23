// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback, useEffect, useRef, useState } from 'react';
import { useClock } from './clock';
import useKeyboardSeek from './useKeyboardSeek';
import type { ClockSnapshot } from './types';
import type { VideoController } from './useVideo';
import type { PlayerController } from './usePlayer';

export const getSeekRange = ({ time, live }: ClockSnapshot, duration: number | null, isEpg: boolean) => {
    if (time === null || !Number.isFinite(time) || (isEpg && live === null)) return null;
    const start = live ? live.start : 0;
    const end = live ? live.end : duration;
    if (start === null || end === null || !Number.isFinite(start) || !Number.isFinite(end) || end <= start) return null;
    return { start, end, time };
};

const useSeek = (video: VideoController, seek: PlayerController['seek'], isEpg: boolean) => {
    const { clock, events, setTime } = video;
    const { buffering, duration, manifest } = video.state;
    const [seeking, setSeekingState] = useState(false);
    const seekingRef = useRef(false);
    const [seekPending, setSeekPending] = useState(false);
    const setSeeking = useCallback((active: boolean) => {
        seekingRef.current = active;
        setSeekingState(active);
    }, []);

    const getRange = useCallback(() => getSeekRange(clock.getSnapshot(), duration, isEpg), [clock, duration, isEpg]);
    const canSeek = useClock(clock, (snapshot) => getSeekRange(snapshot, duration, isEpg) !== null);

    const commitSeek = useCallback((time: number) => {
        setSeeking(true);
        try {
            const range = getRange();
            if (!range || !Number.isFinite(time)) return;
            const target = Math.max(range.start, Math.min(range.end, time));
            setTime(target);
            seek(target, duration, manifest?.name);
            setSeekPending(true);
        } finally {
            setSeeking(false);
        }
    }, [duration, getRange, manifest, seek, setSeeking, setTime]);

    const keyboard = useKeyboardSeek({ getRange, onSeek: commitSeek, setSeeking });
    const { cancel } = keyboard;
    useEffect(() => {
        const reset = () => {
            cancel();
            setSeekPending(false);
        };
        events.on('unload', reset);
        events.on('implementationChanged', reset);
        return () => {
            events.off('unload', reset);
            events.off('implementationChanged', reset);
            seekingRef.current = false;
        };
    }, [cancel, events]);

    useEffect(() => {
        if (!canSeek) cancel();
    }, [canSeek, cancel]);

    useEffect(() => {
        if (!buffering) setSeekPending(false);
    }, [buffering]);

    return {
        canSeek,
        seeking,
        seekingRef,
        seekPending,
        commitSeek: keyboard.seekTo,
        keyboardSeekTime: keyboard.time,
        seekByKeyboard: keyboard.seekBy,
        cancelKeyboardSeek: cancel,
        flushKeyboardSeek: keyboard.flush,
        releaseKeyboardSeek: keyboard.release,
    };
};

export default useSeek;
