// Copyright (C) 2017-2026 Smart code 203358507

import { useEffect, useMemo, useRef } from 'react';
import { usePlatform } from 'stremio/common';
import type { VideoController } from './useVideo';

const useMediaSession = (
    { state: videoState, setTime }: VideoController,
    player: Player,
    fullscreen: boolean,
    onPlayRequested: () => void,
    onPauseRequested: () => void,
    onNextVideoRequested: () => void,
) => {
    const { shell } = usePlatform();
    const { active: shellActive, send: shellSend, on, off } = shell;

    useEffect(() => {
        if (!('audioSession' in navigator)) return;
        const audioSession = (navigator as any).audioSession;
        audioSession.type = fullscreen ? 'ambient' : 'playback';
        return () => {
            audioSession.type = 'playback';
        };
    }, [fullscreen]);

    // Playback state
    useEffect(() => {
        if (navigator.mediaSession) {
            const playbackState = !videoState.loaded || typeof videoState.paused !== 'boolean' ? 'none' : videoState.paused ? 'paused' : 'playing';
            navigator.mediaSession.playbackState = playbackState;
        }

        if (shellActive) {
            shellSend('media.status', {
                paused: !videoState.loaded || !!videoState.paused,
            });
        }

        return () => {
            if (navigator.mediaSession) {
                navigator.mediaSession.playbackState = 'none';
            }
        };
    }, [videoState.paused, videoState.loaded, shellActive, shellSend]);

    useEffect(() => {
        return () => {
            if (shellActive) {
                shellSend('media.status', {
                    paused: true,
                });
            }
        };
    }, [shellActive, shellSend]);

    // Metadata
    const metadata = useMemo(() => {
        const metaItem = player.metaItem && player.metaItem?.type === 'Ready' ? player.metaItem.content as MetaItemPlayer : null;
        const videoId = player.selected ? player.selected?.streamRequest?.path?.id : null;
        const video = metaItem?.videos.find(({ id }) => id === videoId);

        const videoInfo = video?.season && video?.episode ? `(${video.season}x${video.episode})` : null;
        const videoTitle = video ? [video.title?.trim(), videoInfo].filter(Boolean).join(' ') || null : null;
        const metaTitle = metaItem ? metaItem.name : null;
        const imageUrl = metaItem ? metaItem.logo : null;

        const title = videoTitle ?? metaTitle;
        const artist = (videoTitle && metaTitle) ?? undefined;

        return title ? { title, artist, imageUrl } : null;
    }, [player.metaItem, player.selected]);

    // A reload of the stream makes the shell drop the title, so it is sent again once the stream is loaded
    const loaded = videoState.loaded === true;
    const sentMetadata = useRef<typeof metadata>(null);
    useEffect(() => {
        if (!metadata || (metadata === sentMetadata.current && !loaded)) return;
        sentMetadata.current = metadata;

        const { title, artist, imageUrl } = metadata;
        if (navigator.mediaSession) {
            navigator.mediaSession.metadata = new MediaMetadata({
                title,
                artist,
                artwork: imageUrl ? [{ src: imageUrl }] : undefined,
            });
        }

        if (shellActive) {
            shellSend('media.metadata', {
                title,
                artist,
                artUrl: imageUrl,
            });
        }
    }, [metadata, loaded, shellActive, shellSend]);

    // Callbacks
    useEffect(() => {
        const mediaSession = navigator.mediaSession;
        if (!mediaSession) return;

        mediaSession.setActionHandler('play', onPlayRequested);
        mediaSession.setActionHandler('pause', onPauseRequested);
        mediaSession.setActionHandler('nexttrack', player.nextVideo ? onNextVideoRequested : null);

        return () => {
            mediaSession.setActionHandler('play', null);
            mediaSession.setActionHandler('pause', null);
            mediaSession.setActionHandler('nexttrack', null);
        };
    }, [player.nextVideo, onPlayRequested, onPauseRequested, onNextVideoRequested]);

    useEffect(() => {
        const onMediaStatus = ({ paused }: MediaStatus) => {
            paused ? onPauseRequested() : onPlayRequested();
        };

        const onMediaKey = (action: string) => {
            if (action === 'play-pause' && videoState.paused !== null) {
                if (videoState.paused) onPlayRequested();
                else onPauseRequested();
            }
            if (action === 'play') onPlayRequested();
            if (action === 'pause') onPauseRequested();
            if (action === 'next-track' && player.live === null && player.nextVideo) {
                setTime(0);
                onNextVideoRequested();
            }
        };

        on('media.status', onMediaStatus);
        on('media-key', onMediaKey);

        return () => {
            off('media.status', onMediaStatus);
            off('media-key', onMediaKey);
        };
    }, [on, off, videoState.paused, player.live, player.nextVideo, setTime, onPlayRequested, onPauseRequested, onNextVideoRequested]);
};

export default useMediaSession;
