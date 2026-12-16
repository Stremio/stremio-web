// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback, useEffect, useRef } from 'react';

// Some add-ons, such as AI translators, answer at first with a placeholder or a partial file while
// they are still making the subtitles. They mark it with a cue that covers the rest of the video
// ("Translation in progress, reload later"). Such a file is reloaded in place until it is complete.

const POLL_INTERVAL_MS = 15 * 1000;
const PLACEHOLDER_CUE_MS = 30 * 60 * 1000;
const MAX_POLLS = 240;

const TIMING = /(\d{1,2}:)?(\d{1,2}):(\d{2})[,.](\d{1,3})\s*-->\s*(\d{1,2}:)?(\d{1,2}):(\d{2})[,.](\d{1,3})/g;

const toMs = (hours: string | undefined, minutes: string, seconds: string, fraction: string) => {
    return ((parseInt(hours ?? '0', 10) * 60 + parseInt(minutes, 10)) * 60 + parseInt(seconds, 10)) * 1000 +
        parseInt(fraction.padEnd(3, '0'), 10);
};

// True when the file still holds a cue long enough to be an "in progress" notice: real dialogue
// never stays on screen for half an hour.
const isStillGrowing = (text: string) => {
    for (const match of text.matchAll(TIMING)) {
        const start = toMs(match[1], match[2], match[3], match[4]);
        const end = toMs(match[5], match[6], match[7], match[8]);
        if (end - start >= PLACEHOLDER_CUE_MS) return true;
    }
    return false;
};

type Args = {
    trackId: string | null,
    url: string | null,
    // Called each time the add-on has more of the file, so the player loads it again.
    onReload: () => void,
};

// The player fetches subtitles with the browser's ordinary cache, which may hold an older copy of the
// file. Fetching with `cache: 'reload'` gets the current file and also refreshes that cache, so the
// player reads the new copy when it loads the track again.
const fetchFresh = (url: string) => {
    return fetch(url, { cache: 'reload' })
        .then((response) => response.ok ? response.text() : Promise.reject(new Error(String(response.status))));
};

const fetchCached = (url: string) => {
    return fetch(url)
        .then((response) => response.ok ? response.text() : null)
        .catch(() => null);
};

const useGrowingSubtitles = ({ trackId, url, onReload }: Args) => {
    const onReloadRef = useRef(onReload);
    onReloadRef.current = onReload;
    const urlRef = useRef(url);
    urlRef.current = url;

    useEffect(() => {
        if (trackId === null || typeof url !== 'string' || !/^https?:/.test(url)) return;

        let stopped = false;
        let timer: ReturnType<typeof setTimeout> | null = null;
        let previous: string | null = null;
        let polls = 0;

        const check = () => {
            timer = null;
            fetchFresh(url)
                .then((text) => {
                    if (stopped) return;
                    const growing = isStillGrowing(text);
                    if (previous !== null && text !== previous) onReloadRef.current();
                    previous = text;
                    polls += 1;
                    if (growing && polls < MAX_POLLS) timer = setTimeout(check, POLL_INTERVAL_MS);
                })
                .catch(() => {
                    if (!stopped && polls < MAX_POLLS) {
                        polls += 1;
                        timer = setTimeout(check, POLL_INTERVAL_MS);
                    }
                });
        };
        // The copy the player got is the one in the cache: compare against it first.
        fetchCached(url).then((text) => {
            if (stopped) return;
            previous = text;
            check();
        });
        return () => {
            stopped = true;
            if (timer !== null) clearTimeout(timer);
        };
    }, [trackId, url]);

    // Loads the selected file again now, from its source rather than the cache.
    return useCallback(() => {
        const current = urlRef.current;
        if (typeof current !== 'string' || !/^https?:/.test(current)) {
            onReloadRef.current();
            return;
        }
        fetchFresh(current)
            .catch(() => null)
            .then(() => onReloadRef.current());
    }, []);
};

export { isStillGrowing };
export default useGrowingSubtitles;
