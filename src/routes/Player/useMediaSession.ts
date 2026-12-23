// Copyright (C) 2017-2026 Smart code 203358507

import { useEffect, useMemo, useRef } from 'react';
import { usePlatform } from 'stremio/common';
import type { VideoState } from './types';

const useMediaSession = (
    videoState: VideoState,
    player: Player,
    fullscreen: boolean,
    onPlayRequested: () => void,
    onPauseRequested: () => void,
    onNextVideoRequested: () => void,
) => {
    const { shell } = usePlatform();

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

        if (shell.active) {
            shell.send('media.status', {
                paused: !videoState.loaded || !!videoState.paused,
            });
        }

        return () => {
            if (navigator.mediaSession) {
                navigator.mediaSession.playbackState = 'none';
            }
        };
    }, [videoState.paused, videoState.loaded]);

    const { active: shellActive, send: shellSend } = shell;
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

        if (shell.active) {
            shell.send('media.metadata', {
                title,
                artist,
                artUrl: imageUrl,
            });
        }
    }, [metadata, loaded]);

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

        shell.on('media.status', onMediaStatus);

        return () => {
            shell.off('media.status', onMediaStatus);
        };
    }, [shell, onPlayRequested, onPauseRequested]);
};

export default useMediaSession;
