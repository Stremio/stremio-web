// Copyright (C) 2017-2026 Smart code 203358507

// Seekbar hover previews.
// Frames come from the streaming server's /thumb.jpg endpoint (ffmpeg), using the
// exact URL that the shell's mpv is playing (observed through the 'path' property).
// Each frame can take a few seconds to grab, so we:
//   - keep every frame we got in a per-video cache,
//   - while the exact frame loads, show the closest cached frame at or before the
//     hovered time (never a later one, so previews can't spoil what's ahead),
//   - slowly pre-fetch an even grid of frames in the background (HTTP streams only,
//     so torrents don't have to download extra pieces while you watch).

const React = require('react');
const { usePlatform, useStreamingServer } = require('stremio/common');

const DEFAULT_SERVER_URL = 'http://127.0.0.1:11470/';
const DEBOUNCE_MS = 150;
const BUCKETS_PER_VIDEO = 300; // hover precision: 1/300 of the video
const PREFETCH_POINTS = 40; // background grid
const PREFETCH_START_DELAY_MS = 10000;
const MAX_CACHE = 500;
const MAX_FAILURES = 4;
const REQUEST_TIMEOUT_MS = 20000;

const getServerUrl = (streamingServer, platform) => {
    const url = (streamingServer && streamingServer.selected && streamingServer.selected.transportUrl) ||
        (platform && platform.shell && platform.shell.state && platform.shell.state.streamingServerUrl) ||
        DEFAULT_SERVER_URL;
    return url.endsWith('/') ? url : `${url}/`;
};

const isTorrentUrl = (mediaUrl, serverUrl) => {
    if (!mediaUrl.startsWith(serverUrl)) return false;
    return /^[a-f0-9]{40}\//i.test(mediaUrl.slice(serverUrl.length));
};

// Fetches frames one at a time. Hover requests always go before pre-fetching.
class FrameLoader {
    constructor({ serverUrl, mediaUrl, duration, prefetch, onFrame }) {
        this.serverUrl = serverUrl;
        this.mediaUrl = mediaUrl;
        this.duration = duration;
        this.bucketSize = duration / BUCKETS_PER_VIDEO;
        this.onFrame = onFrame;
        this.cache = new Map();
        this.wanted = null;
        this.prefetchQueue = [];
        this.controller = null;
        this.failures = 0;
        this.destroyed = false;
        this.prefetchTimer = prefetch ? setTimeout(() => {
            const step = BUCKETS_PER_VIDEO / PREFETCH_POINTS;
            for (let i = 0; i < PREFETCH_POINTS; i++) {
                this.prefetchQueue.push(Math.floor(i * step));
            }
            this.pump();
        }, PREFETCH_START_DELAY_MS) : null;
    }
    bucketOf(time) {
        return Math.min(BUCKETS_PER_VIDEO - 1, Math.max(0, Math.floor(time / this.bucketSize)));
    }
    // Closest cached frame at or before the bucket, never after it (no spoilers).
    closestBefore(bucket) {
        let best = null;
        this.cache.forEach((src, key) => {
            if (key <= bucket && (best === null || key > best.bucket)) {
                best = { bucket: key, src };
            }
        });
        return best;
    }
    want(bucket) {
        this.wanted = bucket;
        this.pump();
    }
    pump() {
        if (this.destroyed || this.controller !== null || this.failures >= MAX_FAILURES) return;
        let bucket = null;
        if (this.wanted !== null && !this.cache.has(this.wanted)) {
            bucket = this.wanted;
        } else {
            while (this.prefetchQueue.length > 0 && bucket === null) {
                const next = this.prefetchQueue.shift();
                if (!this.cache.has(next)) bucket = next;
            }
        }
        if (bucket === null) return;
        const controller = new AbortController();
        this.controller = controller;
        const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
        // Grab the frame at the start of the bucket so it is never later than the hovered time.
        const at = Math.floor(bucket * this.bucketSize / 1000);
        const url = `${this.serverUrl}thumb.jpg?from=${encodeURIComponent(this.mediaUrl)}&at=${at}`;
        fetch(url, { signal: controller.signal })
            .then((response) => {
                if (!response.ok) throw new Error(`thumb.jpg answered ${response.status}`);
                return response.blob();
            })
            .then((blob) => {
                if (blob.size === 0) throw new Error('thumb.jpg was empty');
                if (this.destroyed) return;
                this.failures = 0;
                this.cache.set(bucket, URL.createObjectURL(blob));
                if (this.cache.size > MAX_CACHE) {
                    const [oldestKey, oldestUrl] = this.cache.entries().next().value;
                    URL.revokeObjectURL(oldestUrl);
                    this.cache.delete(oldestKey);
                }
                this.onFrame();
            })
            .catch((error) => {
                if (this.destroyed) return;
                this.failures += 1;
                console.warn('SeekPreview', error);
            })
            .finally(() => {
                clearTimeout(timeout);
                if (this.controller === controller) {
                    this.controller = null;
                    this.pump();
                }
            });
    }
    destroy() {
        this.destroyed = true;
        clearTimeout(this.prefetchTimer);
        if (this.controller !== null) this.controller.abort();
        this.cache.forEach((src) => URL.revokeObjectURL(src));
        this.cache.clear();
    }
}

const useSeekPreview = ({ hoverTime, duration, enabled }) => {
    const platform = usePlatform();
    const streamingServer = useStreamingServer();
    const shell = platform.shell;
    const [mediaUrl, setMediaUrl] = React.useState(null);
    const [, setFrameCounter] = React.useState(0);
    const [debouncedBucket, setDebouncedBucket] = React.useState(null);
    const loaderRef = React.useRef(null);

    const serverUrl = getServerUrl(streamingServer, platform);
    const knownDuration = Number.isFinite(duration) && duration > 0 ? duration : null;

    // Track the URL mpv is playing.
    React.useEffect(() => {
        if (!shell || !shell.active) {
            return;
        }
        const onPropChange = (args) => {
            if (args && args.name === 'path') {
                setMediaUrl(typeof args.data === 'string' && args.data.length > 0 ? args.data : null);
            }
        };
        shell.on('mpv-prop-change', onPropChange);
        // Ask again so we get the current value if playback started before we mounted.
        shell.send('mpv-observe-prop', 'path');
        return () => shell.off('mpv-prop-change', onPropChange);
    }, [shell.active]);

    // One loader (and cache) per video.
    React.useEffect(() => {
        if (mediaUrl === null || knownDuration === null) {
            return;
        }
        const loader = new FrameLoader({
            serverUrl,
            mediaUrl,
            duration: knownDuration,
            prefetch: !isTorrentUrl(mediaUrl, serverUrl),
            onFrame: () => setFrameCounter((counter) => counter + 1),
        });
        loaderRef.current = loader;
        return () => {
            loader.destroy();
            if (loaderRef.current === loader) loaderRef.current = null;
        };
    }, [mediaUrl, serverUrl, knownDuration]);

    const loader = loaderRef.current;
    const hoverBucket = enabled && loader !== null && hoverTime !== null ? loader.bucketOf(hoverTime) : null;

    // Ask for the exact frame once the mouse settles.
    React.useEffect(() => {
        if (hoverBucket === null) {
            setDebouncedBucket(null);
            return;
        }
        const timer = setTimeout(() => setDebouncedBucket(hoverBucket), DEBOUNCE_MS);
        return () => clearTimeout(timer);
    }, [hoverBucket]);

    React.useEffect(() => {
        if (loader !== null && debouncedBucket !== null) {
            loader.want(debouncedBucket);
        }
    }, [loader, debouncedBucket]);

    if (loader === null || hoverBucket === null) {
        return null;
    }
    const frame = loader.closestBefore(hoverBucket);
    return frame !== null ? frame.src : null;
};

module.exports = useSeekPreview;
