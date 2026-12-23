// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import EventEmitter from 'eventemitter3';
import { normalizeChapters } from './chapters';
import { createClock } from './clock';
import { createSubtitlePreview } from './subtitlePreview';
import type { VideoState, VideoError, ClockSnapshot, SubtitleCue } from './types';
import type { SubtitleTrack } from './useSubtitles.types';

type VideoAdapter = {
    on: EventEmitter['on'],
    dispatch: (action: object, options: object) => void,
    destroy: () => void,
};

const Video = require('@stremio/stremio-video') as new () => VideoAdapter;

const initialState: VideoState = {
    manifest: null,
    stream: null,
    paused: null,
    loaded: null,
    duration: null,
    isLive: false,
    chapters: [],
    buffering: null,
    volume: null,
    muted: null,
    playbackSpeed: null,
    videoScale: null,
    videoParams: null,
    playbackInfo: null,
    lastError: null,
    hdrInfo: null,
    audioTracks: [],
    selectedAudioTrackId: null,
    pendingAudioTrackId: null,
    audioDelay: null,
    subtitlesTracks: [],
    selectedSubtitlesTrackId: null,
    subtitlesOffset: null,
    subtitlesSize: null,
    subtitlesTextColor: null,
    subtitlesBackgroundColor: null,
    subtitlesOutlineColor: null,
    subtitlesBold: null,
    extraSubtitlesTracks: [],
    selectedExtraSubtitlesTrackId: null,
    extraSubtitlesSize: null,
    extraSubtitlesDelay: null,
    extraSubtitlesOffset: null,
    extraSubtitlesTextColor: null,
    extraSubtitlesBackgroundColor: null,
    extraSubtitlesOutlineColor: null,
    extraSubtitlesBold: null,
    extraSubtitlesPreviewAvailable: false,
    assSubtitlesStylingActive: false,
    fullscreen: null,
    pictureInPicturePossible: null,
    pictureInPictureActive: null,
};

const useVideo = () => {
    const video = useRef<VideoAdapter | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [events] = useState(() => new EventEmitter());
    const [clock] = useState(createClock);
    const [preview] = useState(createSubtitlePreview);
    const [state, setState] = useState(initialState);

    const dispatch = useCallback((action: object, options?: object) => {
        if (!video.current || !containerRef.current) return;
        try {
            video.current.dispatch(action, { ...options, containerElement: containerRef.current });
        } catch (error) {
            console.error('Video:', error);
        }
    }, []);

    const reset = useCallback((manifest?: VideoState['manifest']) => {
        clock.reset();
        preview.reset();
        setState((state) => manifest ? { ...initialState, manifest } : {
            ...state,
            stream: null,
            loaded: null,
            chapters: [],
            isLive: false,
            extraSubtitlesPreviewAvailable: false,
            lastError: null,
        });
    }, [clock, preview]);

    useEffect(() => {
        const adapter = new Video();
        video.current = adapter;
        const change = (name: keyof VideoState, value: unknown) => {
            setState((state) => Object.is(state[name], value) ? state : { ...state, [name]: value });
        };
        const onPropChanged = (name: keyof VideoState | keyof ClockSnapshot | 'extraSubtitlesPreview', value: unknown) => {
            switch (name) {
                case 'time':
                case 'buffered':
                    clock.update({ [name]: value });
                    break;
                case 'live': {
                    const wasLive = clock.getSnapshot().live !== null;
                    const live = value as ClockSnapshot['live'];
                    clock.update({ live });
                    if (wasLive !== (live !== null)) change('isLive', live !== null);
                    break;
                }
                case 'extraSubtitlesPreview': {
                    const available = preview.getSnapshot().length > 0;
                    const cues: SubtitleCue[] = Array.isArray(value) ? value : [];
                    preview.update(cues);
                    if (available !== (cues.length > 0)) change('extraSubtitlesPreviewAvailable', cues.length > 0);
                    break;
                }
                case 'chapters':
                    change(name, normalizeChapters(value));
                    break;
                default:
                    change(name, value);
            }
        };

        adapter.on('propValue', onPropChanged);
        adapter.on('propChanged', onPropChanged);
        adapter.on('implementationChanged', (manifest: NonNullable<VideoState['manifest']>) => {
            reset(manifest);
            new Set(manifest.props).forEach((propName) => dispatch({ type: 'observeProp', propName }));
            events.emit('implementationChanged', manifest);
        });
        adapter.on('error', (error: VideoError) => {
            clock.flush();
            setState((state) => ({ ...state, lastError: { ...error, playbackInfo: state.playbackInfo } }));
            events.emit('error', error);
        });
        adapter.on('ended', () => {
            clock.flush();
            events.emit('ended');
        });
        for (const event of ['subtitlesTrackLoaded', 'extraSubtitlesTrackLoaded', 'extraSubtitlesTrackAdded']) {
            adapter.on(event, (track: SubtitleTrack) => events.emit(event, track));
        }

        return () => {
            video.current = null;
            try {
                adapter.destroy();
            } catch (error) {
                console.error('Error destroying video:', error);
            }
        };
    }, [clock, dispatch, events, preview, reset]);

    const commands = useMemo(() => {
        const set = (propName: string, propValue: unknown) => dispatch({ type: 'setProp', propName, propValue });
        const setStyle = (property: string, value: number | string | boolean) => {
            set('subtitles' + property, value);
            set('extraSubtitles' + property, value);
        };

        return {
            load: (args: object, options: object) => dispatch({ type: 'command', commandName: 'load', commandArgs: args }, options),
            unload: () => {
                events.emit('unload');
                dispatch({ type: 'command', commandName: 'unload' });
                reset();
            },
            addExtraSubtitlesTracks: (tracks: SubtitleTrack[]) => {
                dispatch({ type: 'command', commandName: 'addExtraSubtitlesTracks', commandArgs: { tracks } });
            },
            addLocalSubtitles: (filename: string, buffer: ArrayBuffer) => {
                dispatch({ type: 'command', commandName: 'addLocalSubtitles', commandArgs: { filename, buffer } });
            },
            setPaused: (paused: boolean) => set('paused', paused),
            setVolume: (volume: number) => set('volume', volume),
            setMuted: (muted: boolean) => set('muted', muted),
            setTime: (time: number) => set('time', time),
            setPlaybackSpeed: (rate: number) => set('playbackSpeed', rate),
            setAudioTrack: (id: string) => set('selectedAudioTrackId', id),
            setAudioDelay: (delay: number) => set('audioDelay', delay),
            setSubtitlesTrack: (id: string | null) => {
                set('selectedSubtitlesTrackId', id);
                set('selectedExtraSubtitlesTrackId', null);
            },
            setExtraSubtitlesTrack: (id: string | null) => {
                set('selectedSubtitlesTrackId', null);
                set('selectedExtraSubtitlesTrackId', id);
            },
            setSubtitlesDelay: (delay: number) => set('extraSubtitlesDelay', delay),
            setSubtitlesSize: (size: number) => setStyle('Size', size),
            setSubtitlesOffset: (offset: number) => setStyle('Offset', offset),
            setSubtitlesOffsetMinimum: (offset: number) => set('subtitlesOffsetMinimum', offset),
            setSubtitlesTextColor: (color: string) => setStyle('TextColor', color),
            setSubtitlesBackgroundColor: (color: string) => setStyle('BackgroundColor', color),
            setSubtitlesOutlineColor: (color: string) => setStyle('OutlineColor', color),
            setSubtitlesBold: (bold: boolean) => setStyle('Bold', bold),
            setVideoScale: (scale: VideoScale) => set('videoScale', scale),
            setMediaTitle: (title: string | null) => set('mediaTitle', title),
            setFullscreen: (fullscreen: boolean) => set('fullscreen', fullscreen),
            setPictureInPicture: (active: boolean) => set('pictureInPictureActive', active),
        };
    }, [dispatch, events, reset]);

    return { events, containerRef, state, clock, preview, ...commands };
};

export type VideoController = ReturnType<typeof useVideo>;

export default useVideo;
