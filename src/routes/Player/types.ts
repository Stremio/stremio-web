// Copyright (C) 2017-2026 Smart code 203358507

import type { SubtitleTrack } from './useSubtitles.types';

export type LiveTiming = {
    start: number | null,
    end: number | null,
    tolerance: number,
};

export type ClockSnapshot = {
    time: number | null,
    buffered: number | null,
    live: LiveTiming | null,
};

export type PlaybackClock = {
    getSnapshot: () => ClockSnapshot,
    subscribe: (listener: () => void) => () => void,
    flush: () => void,
};

export type SubtitleCue = {
    startTime: number,
    endTime: number,
    text: string,
};

export type SubtitlePreview = {
    getSnapshot: () => SubtitleCue[],
    subscribe: (listener: () => void) => () => void,
};

export type Chapter = {
    time: number,
    title: string | null,
};

export type DrawerTab = 'episodes' | 'chapters' | 'info' | 'schedule';
export type Panel =
    | null
    | { id: 'subtitles', view: 'tracks' | 'styling' | 'liveSync' }
    | { id: 'drawer', tab: DrawerTab }
    | { id: 'more', statsExpanded: boolean }
    | { id: 'audio' | 'speed' | 'cast' };

export type SurfaceMode = 'desktop' | 'sheet' | 'side';

export type VideoParams = {
    hash: string | null,
    size: number | null,
    filename: string | null,
    fpsMilli: number | null,
    durationMs: number | null,
    embeddedSubtitleSignature: string | null,
};

export type VideoError = {
    code: number,
    message: string,
    critical: boolean,
    track?: SubtitleTrack,
};

export type PlaybackInfo = {
    converted: boolean,
    container: string | null,
    tracks: {
        track: 'video' | 'audio',
        codec: string,
        width?: number | null,
        height?: number | null,
        channels?: number | null,
    }[],
};

export type VideoState = {
    manifest: { name: string, props: string[] } | null,
    stream: Stream | null,
    loaded: boolean | null,
    paused: boolean | null,
    duration: number | null,
    isLive: boolean,
    chapters: Chapter[],
    buffering: boolean | null,
    volume: number | null,
    muted: boolean | null,
    playbackSpeed: number | null,
    videoScale: VideoScale | null,
    videoParams: VideoParams | null,
    playbackInfo: PlaybackInfo | null,
    lastError: VideoError & { playbackInfo: PlaybackInfo | null } | null,
    hdrInfo: { gamma: string, primaries: string | null, maxCll: number | null, maxLuma: number | null } | null,
    audioTracks: AudioTrack[],
    selectedAudioTrackId: string | null,
    pendingAudioTrackId: string | null,
    audioDelay: number | null,
    subtitlesTracks: SubtitleTrack[],
    selectedSubtitlesTrackId: string | null,
    subtitlesOffset: number | null,
    subtitlesSize: number | null,
    subtitlesTextColor: string | null,
    subtitlesBackgroundColor: string | null,
    subtitlesOutlineColor: string | null,
    subtitlesBold: boolean | null,
    extraSubtitlesTracks: SubtitleTrack[],
    selectedExtraSubtitlesTrackId: string | null,
    extraSubtitlesSize: number | null,
    extraSubtitlesDelay: number | null,
    extraSubtitlesOffset: number | null,
    extraSubtitlesTextColor: string | null,
    extraSubtitlesBackgroundColor: string | null,
    extraSubtitlesOutlineColor: string | null,
    extraSubtitlesBold: boolean | null,
    extraSubtitlesPreviewAvailable: boolean,
    assSubtitlesStylingActive: boolean,
    fullscreen: boolean | null,
    pictureInPicturePossible: boolean | null,
    pictureInPictureActive: boolean | null,
};
