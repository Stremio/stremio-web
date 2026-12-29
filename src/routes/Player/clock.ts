// Copyright (C) 2017-2026 Smart code 203358507

import { useSyncExternalStore } from 'react';
import type { ClockSnapshot, PlaybackClock } from './types';

const empty: ClockSnapshot = { time: null, buffered: null, live: null };

export const createClock = () => {
    let snapshot = empty;
    let seekTarget: number | null = null;
    let pending = false;
    const listeners = new Set<() => void>();

    const subscribe = (listener: () => void) => {
        listeners.add(listener);
        return () => { listeners.delete(listener); };
    };

    const flush = () => {
        if (!pending) return;
        pending = false;
        listeners.forEach((listener) => listener());
    };

    const update = (patch: Partial<ClockSnapshot>) => {
        if (patch.time !== undefined) seekTarget = null;
        const { time = snapshot.time, buffered = snapshot.buffered, live = snapshot.live } = patch;
        if (Object.is(time, snapshot.time) && Object.is(buffered, snapshot.buffered) &&
            (live === null) === (snapshot.live === null) &&
            Object.is(live?.start, snapshot.live?.start) && Object.is(live?.end, snapshot.live?.end) &&
            Object.is(live?.tolerance, snapshot.live?.tolerance)) return;

        snapshot = { time, buffered, live: live && { ...live } };
        if (pending) return;
        pending = true;
        if (typeof queueMicrotask === 'function') {
            queueMicrotask(flush);
        } else {
            void Promise.resolve().then(flush);
        }
    };

    return {
        getSnapshot: () => snapshot,
        setSeekTarget: (time: number) => { seekTarget = time; },
        getProgressTime: () => seekTarget ?? snapshot.time,
        subscribe, update, reset: () => update(empty), flush,
    };
};

export const useClock = <T extends number | string | boolean | null | ClockSnapshot>(
    clock: PlaybackClock,
    selector: (snapshot: ClockSnapshot) => T,
) => useSyncExternalStore(clock.subscribe, () => selector(clock.getSnapshot()));

export const subscribeTime = (clock: PlaybackClock, listener: (time: number | null) => void) => {
    let previous: number | null | undefined;
    const update = () => {
        const { time } = clock.getSnapshot();
        if (Object.is(previous, time)) return;
        previous = time;
        listener(time);
    };
    const unsubscribe = clock.subscribe(update);
    update();
    return unsubscribe;
};
