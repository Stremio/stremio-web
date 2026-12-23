// Copyright (C) 2017-2026 Smart code 203358507

import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { useLiveRef, usePlatform, useToast } from 'stremio/common';
import { useServices } from 'stremio/services';
import { subscribeTime } from './clock';
import type { VideoController } from './useVideo';
import type { PlayerController } from './usePlayer';
import type { VideoError } from './types';
import type { SubtitleTrack } from './useSubtitles.types';

const TORRENT_METADATA_TIMEOUT_MS = 5000;

type Options = Pick<PlayerController, 'player' | 'timeChanged' | 'pausedChanged' | 'videoParamsChanged'> & {
    video: VideoController,
    settings: Settings,
    streamingServer: StreamingServer,
    forceTranscoding: boolean,
    casting: boolean,
    playingOnExternalDevice: RefObject<boolean>,
    streamSubtitles: SubtitleTrack[],
    seekingRef: RefObject<boolean>,
    setError: (error: VideoError | null) => void,
};

const usePlayback = ({
    player, video, settings, streamingServer, forceTranscoding, casting, playingOnExternalDevice,
    streamSubtitles, seekingRef, timeChanged, pausedChanged, videoParamsChanged, setError,
}: Options) => {
    const { t } = useTranslation();
    const toast = useToast();
    const platform = usePlatform();
    const { chromecast } = useServices();
    const { events, clock, load, unload, setPaused, setPlaybackSpeed, setVideoScale, setMediaTitle } = video;
    const { duration, manifest, paused, videoParams, stream } = video.state;
    const { selected, stream: source, title } = player;
    const { baseUrl } = streamingServer;
    const transportUrl = streamingServer.selected?.transportUrl;
    const serverLoading = streamingServer.settings?.type === 'Loading';
    const [timedOutFor, setTimedOutFor] = useState<Player['selected']>(null);
    const timedOut = timedOutFor === selected;
    const waitingForTorrentEpisode = !timedOut && player.metaItem?.type === 'Loading' &&
        !casting && baseUrl !== null && selected?.streamRequest?.path.type === 'series' &&
        typeof selected.stream.infoHash === 'string' && typeof selected.stream.fileIdx !== 'number' &&
        !selected.stream.fileMustInclude?.length;

    useEffect(() => {
        if (!waitingForTorrentEpisode) return;
        const timeout = window.setTimeout(() => setTimedOutFor(selected), TORRENT_METADATA_TIMEOUT_MS);
        return () => window.clearTimeout(timeout);
    }, [selected, waitingForTorrentEpisode]);

    useEffect(() => {
        const onError = (error: VideoError) => {
            console.error('Player', error);
            if (error.critical) {
                setError(error);
            } else {
                toast.show({
                    type: 'error',
                    title: t('ERROR'),
                    message: t('PLAYER_VIDEO_ERROR_' + error.code, { defaultValue: error.message }),
                    timeout: 3000,
                });
            }
        };
        events.on('error', onError);
        return () => { events.off('error', onError); };
    }, [events, setError, t, toast]);

    useEffect(() => {
        return subscribeTime(clock, () => {
            if (!seekingRef.current) timeChanged(clock.getProgressTime(), duration, manifest?.name);
        });
    }, [clock, duration, manifest, seekingRef, timeChanged]);

    const loadOptions = useLiveRef({ settings, player, platform, chromecast, timedOut });
    const previousLoad = useRef<{ selected: Player['selected'], casting: boolean, position?: number | null }>({ selected, casting });
    useEffect(() => {
        const previous = previousLoad.current;
        let position = previous.position;
        if (previous.selected !== selected) position = null;
        else if (previous.casting !== casting) position = clock.getSnapshot().time ?? position;
        previousLoad.current = { selected, casting, position };
        setError(null);
        unload();
        if (!selected || source?.type !== 'Ready' || serverLoading || waitingForTorrentEpisode) return;

        previousLoad.current.position = null;
        const { settings, player, platform, chromecast, timedOut } = loadOptions.current;
        const { shell } = platform;
        const { libraryItem } = player;
        const resume = player.live === null && libraryItem && selected.streamRequest &&
            libraryItem.state.video_id === selected.streamRequest.path.id;
        load({
            stream: { ...source.content, subtitles: streamSubtitles },
            autoplay: true,
            time: position ?? (resume ? libraryItem.state.timeOffset : 0),
            forceTranscoding: forceTranscoding || casting,
            maxAudioChannels: settings.surroundSound ? 32 : 2,
            audioPassthrough: shell.capabilities.audioPassthrough ? settings.audioPassthrough : undefined,
            hardwareDecoding: settings.hardwareDecoding,
            assSubtitlesStyling: settings.assSubtitlesStyling,
            gpuVideoProcessing: settings.gpuVideoProcessing && shell.capabilities.gpuVideoProcessing,
            videoMode: settings.videoMode,
            platform: platform.name,
            streamingServerURL: baseUrl ? (casting ? baseUrl : transportUrl) : null,
            seriesInfo: timedOut ? null : player.seriesInfo,
            mediaTitle: player.title,
        }, {
            chromecastTransport: chromecast.active ? chromecast.transport : null,
            shellTransport: shell.active ? shell : null,
        });
    }, [baseUrl, casting, clock, forceTranscoding, load, loadOptions, selected, serverLoading, setError, source, streamSubtitles, transportUrl, unload, waitingForTorrentEpisode]);

    useEffect(() => {
        if (playingOnExternalDevice.current && paused === false) {
            setPaused(true);
        } else if (paused !== null) {
            pausedChanged(paused);
        }
    }, [paused, pausedChanged, playingOnExternalDevice, setPaused]);

    useEffect(() => {
        videoParamsChanged(videoParams);
    }, [videoParams, videoParamsChanged]);

    const scale = player.streamState?.videoScale ?? 'contain';
    const speed = player.streamState?.playbackSpeed;
    useEffect(() => {
        if (stream !== null && manifest?.props.includes('videoScale')) setVideoScale(scale);
    }, [manifest, scale, setVideoScale, stream]);

    useEffect(() => {
        if (manifest?.props.includes('mediaTitle')) setMediaTitle(title);
    }, [manifest, setMediaTitle, title]);

    useEffect(() => {
        if (stream !== null && manifest?.props.includes('playbackSpeed') && typeof speed === 'number') setPlaybackSpeed(speed);
    }, [manifest, setPlaybackSpeed, speed, stream]);

    const { windowClosed, windowHidden } = platform.shell.state;
    useEffect(() => {
        if (settings.pauseOnMinimize && (windowClosed || windowHidden)) setPaused(true);
    }, [setPaused, settings.pauseOnMinimize, windowClosed, windowHidden]);
};

export default usePlayback;
