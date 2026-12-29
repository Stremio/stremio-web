// Copyright (C) 2017-2026 Smart code 203358507

import { useLayoutEffect, useMemo, useRef } from 'react';
import { deepEqual } from 'fast-equals';
import { useCore } from 'stremio/core';
import { useModelState, useCoreSuspender } from 'stremio/common';
import type { VideoParams } from './types';

type Params = {
    stream: string,
    streamTransportUrl?: string,
    metaTransportUrl?: string,
    type?: string,
    id?: string,
    videoId?: string,
};

const releaseDate = (released: unknown) => new Date(typeof released === 'string' ? released : NaN);

const map = (player: Player) => {
    const metaItem = player.metaItem;
    return {
        ...player,
        introOutro: player.introOutro ?? null,
        live: player.live ?? null,
        metaItem: metaItem?.type === 'Ready' ? {
            ...metaItem,
            content: {
                ...metaItem.content,
                released: releaseDate(metaItem.content.released),
                videos: metaItem.content.videos.map((video) => ({ ...video, released: releaseDate(video.released) })),
            },
        } : metaItem,
    };
};

const usePlayer = (params: Params) => {
    const { transport } = useCore();
    const { decodeStream } = useCoreSuspender() as unknown as { decodeStream: (encoded: string) => Stream | null };
    const stream = decodeStream(params.stream);
    const action = useMemo(() => {
        if (stream === null) return { action: 'Unload' };

        const { streamTransportUrl, metaTransportUrl, type, id, videoId } = params;
        return {
            action: 'Load',
            args: {
                model: 'Player',
                args: {
                    stream,
                    streamRequest: typeof streamTransportUrl === 'string' && typeof type === 'string' && typeof videoId === 'string' ?
                        { base: streamTransportUrl, path: { resource: 'stream', type, id: videoId, extra: [] } } : null,
                    metaRequest: typeof metaTransportUrl === 'string' && typeof type === 'string' && typeof id === 'string' ?
                        { base: metaTransportUrl, path: { resource: 'meta', type, id, extra: [] } } : null,
                    subtitlesPath: typeof type === 'string' && typeof videoId === 'string' ?
                        { resource: 'subtitles', type, id: videoId, extra: [] } : null,
                },
            },
        };
    }, [params, stream]);

    const player = useModelState({ model: 'player', action, map }) as Player;
    const pending = useRef<Partial<StreamState>>({});
    const latest = useRef(player.streamState);

    useLayoutEffect(() => {
        pending.current = {};
    }, [player.selected]);

    useLayoutEffect(() => {
        latest.current = player.streamState;
        for (const key of Object.keys(pending.current) as (keyof StreamState)[]) {
            if (deepEqual(pending.current[key], player.streamState?.[key])) delete pending.current[key];
        }
    }, [player.streamState]);

    const commands = useMemo(() => {
        const dispatch = (action: string, args?: object) => {
            void transport.dispatch({ action: 'Player', args: args ? { action, args } : { action } }, 'player');
        };

        const positionChanged = (action: 'TimeChanged' | 'Seek', time: number | null, duration: number | null, device?: string) => {
            if (time === null || !Number.isFinite(time) || typeof device !== 'string') return;
            dispatch(action, {
                time: Math.max(0, Math.round(time)),
                duration: duration !== null && Number.isFinite(duration) ? Math.max(0, Math.round(duration)) : 0,
                device,
            });
        };

        return {
            videoParamsChanged: (videoParams: VideoParams | null) => dispatch('VideoParamsChanged', { videoParams }),
            streamStateChanged: (patch: Partial<StreamState>) => {
                pending.current = { ...pending.current, ...patch };
                dispatch('StreamStateChanged', { state: { ...latest.current, ...pending.current } });
            },
            timeChanged: (time: number | null, duration: number | null, device?: string) => positionChanged('TimeChanged', time, duration, device),
            seek: (time: number, duration: number | null, device?: string) => positionChanged('Seek', time, duration, device),
            pausedChanged: (paused: boolean) => dispatch('PausedChanged', { paused }),
            ended: () => dispatch('Ended'),
            nextVideo: () => dispatch('NextVideo'),
            syncSubtitles: (args: SupporterSubtitlesAutoSyncArgs) => dispatch('SupporterSubtitlesAutoSync', args),
        };
    }, [transport]);

    return { player, ...commands };
};

export type PlayerController = ReturnType<typeof usePlayer>;

export default usePlayer;
