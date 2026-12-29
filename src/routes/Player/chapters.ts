// Copyright (C) 2017-2026 Smart code 203358507

import type { Chapter } from './types';

export const normalizeChapters = (chapters: unknown): Chapter[] => {
    if (!Array.isArray(chapters)) return [];

    const byTime = new Map<number, Chapter>();
    for (const chapter of chapters) {
        if (!Number.isFinite(chapter?.time) || chapter.time < 0) continue;
        const time = Math.round(chapter.time);
        const title = typeof chapter.title === 'string' ? chapter.title.trim() || null : null;
        if (!byTime.get(time)?.title) byTime.set(time, { time, title });
    }
    return Array.from(byTime.values()).sort((a, b) => a.time - b.time);
};

export const findChapterIndex = (chapters: Chapter[], time: number | null) => {
    if (time === null || !Number.isFinite(time)) return -1;

    let start = 0;
    let end = chapters.length;
    while (start < end) {
        const middle = Math.floor((start + end) / 2);
        if (chapters[middle].time <= time) {
            start = middle + 1;
        } else {
            end = middle;
        }
    }
    return start - 1;
};
