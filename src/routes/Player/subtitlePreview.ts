// Copyright (C) 2017-2026 Smart code 203358507

import { useSyncExternalStore } from 'react';
import type { SubtitleCue, SubtitlePreview } from './types';

export const createSubtitlePreview = () => {
    let snapshot: SubtitleCue[] = [];
    const listeners = new Set<() => void>();
    const subscribe = (listener: () => void) => {
        listeners.add(listener);
        return () => { listeners.delete(listener); };
    };

    const update = (cues: SubtitleCue[]) => {
        if (snapshot.length === cues.length && cues.every(({ startTime, endTime, text }, index) => {
            const previous = snapshot[index];
            return previous.startTime === startTime && previous.endTime === endTime && previous.text === text;
        })) return;

        snapshot = cues.map(({ startTime, endTime, text }) => ({ startTime, endTime, text }));
        listeners.forEach((listener) => listener());
    };

    return { getSnapshot: () => snapshot, subscribe, update, reset: () => update([]) };
};

export const useSubtitlePreview = (preview: SubtitlePreview) => useSyncExternalStore(preview.subscribe, preview.getSnapshot);
