// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback, useEffect, useMemo } from 'react';
import { useCore } from 'stremio/core';
import useModelState from 'stremio/common/useModelState';
import useNow from 'stremio/common/useNow';
import useProfile from 'stremio/common/useProfile';
import useStreamingServer from 'stremio/common/useStreamingServer';

const REFRESH_INTERVAL = 1000;

const TOGGLE_LABELS: Record<Exclude<DownloadStatus, 'Finished'>, string> = {
    Running: 'DOWNLOADS_PAUSE',
    Paused: 'DOWNLOADS_RESUME',
    Error: 'DOWNLOADS_RETRY',
};

const useDownloads = (poll: boolean, allProfiles = false) => {
    const { transport } = useCore();
    const profile = useProfile();
    const streamingServer = useStreamingServer();
    const downloads = useModelState({ model: 'downloads', action: null }) as Downloads;

    const canAdd = profile.features.downloads && streamingServer.ipcKey !== null;
    const enabled = profile.auth !== null && streamingServer.ipcKey !== null && streamingServer.settings?.type === 'Ready';
    const unreachable = streamingServer.settings?.type === 'Err' || streamingServer.settings?.type === 'Ready' && downloads.failed;
    const loaded = streamingServer.ipcKey === null || downloads.loaded && !downloads.failed;
    const userId = profile.auth?.user._id ?? null;

    const [titles, otherTitles] = useMemo(() => {
        const isOwn = ({ ownerProfileId }: DownloadsTitle) => ownerProfileId === null || ownerProfileId === userId;
        return [
            downloads.titles.filter(isOwn),
            allProfiles ? downloads.titles.filter((title) => !isOwn(title)) : [],
        ];
    }, [downloads.titles, userId, allProfiles]);

    const dispatch = useCallback((args: object) => {
        transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'Downloads',
                args,
            },
        });
    }, [transport]);

    const refresh = useCallback(() => dispatch({ action: 'Refresh' }), [dispatch]);

    const retry = useCallback(() => {
        if (streamingServer.settings?.type === 'Ready') {
            refresh();
        } else {
            transport.dispatch({
                action: 'StreamingServer',
                args: {
                    action: 'Reload',
                },
            });
        }
    }, [streamingServer.settings, refresh, transport]);

    const add = useCallback((stream: Stream, streamRequest: ResourceRequest, metaRequest: ResourceRequest) => {
        dispatch({ action: 'Add', args: { stream, streamRequest, metaRequest } });
    }, [dispatch]);

    const addSeason = useCallback((stream: Stream, streamRequest: ResourceRequest, metaRequest: ResourceRequest) => {
        dispatch({ action: 'AddSeason', args: { stream, streamRequest, metaRequest } });
    }, [dispatch]);

    const pause = useCallback((id: string) => dispatch({ action: 'Pause', args: id }), [dispatch]);
    const resume = useCallback((id: string) => dispatch({ action: 'Resume', args: id }), [dispatch]);
    const remove = useCallback((id: string) => dispatch({ action: 'Remove', args: id }), [dispatch]);
    const toggle = useCallback((item: DownloadsItem) => {
        if (item.status === 'Running') {
            pause(item.id);
        } else {
            resume(item.id);
        }
    }, [pause, resume]);

    const running = useMemo(() => {
        return [...titles, ...otherTitles].some(({ items }) => items.some(({ status }) => status === 'Running'));
    }, [titles, otherTitles]);

    const itemsByVideoId = useMemo(() => {
        const items = new Map<string, DownloadsItem>();
        titles.forEach((title) => {
            title.items.forEach((item) => {
                const current = item.videoId !== null ? items.get(item.videoId) : undefined;
                if (item.videoId !== null && (current === undefined || item.status === 'Finished' && current.status !== 'Finished')) {
                    items.set(item.videoId, item);
                }
            });
        });
        return items;
    }, [titles]);

    const titlesByMetaId = useMemo(() => {
        return new Map(titles.flatMap((title) => title.meta !== null ? [[title.meta.id, title] as const] : []));
    }, [titles]);

    const polling = poll && running;
    const now = useNow(polling, REFRESH_INTERVAL);

    useEffect(() => {
        if (polling) {
            refresh();
        }
    }, [polling, now, refresh]);

    return { titles, otherTitles, loaded, enabled, unreachable, canAdd, itemsByVideoId, titlesByMetaId, refresh, retry, add, addSeason, remove, toggle };
};

export type DownloadActions = Pick<ReturnType<typeof useDownloads>, 'remove' | 'toggle'>;

export { TOGGLE_LABELS };

export default useDownloads;
