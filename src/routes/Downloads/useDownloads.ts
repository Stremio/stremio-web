// Copyright (C) 2017-2024 Smart code 203358507

import { useCallback, useEffect, useMemo } from 'react';
import { useCore } from 'stremio/core';
import { useRouteActive } from 'stremio/common/useRouteFocused';

const useDownloads = (streamingServer: StreamingServer, enabled: boolean) => {
    const { transport } = useCore();
    const routeActive = useRouteActive();

    const downloads: DownloadInfo[] = useMemo(() => {
        return streamingServer.downloads?.type === 'Ready' ? streamingServer.downloads.content : [];
    }, [streamingServer.downloads]);

    const addDownload = useCallback((url: string) => {
        transport.dispatch({
            action: 'StreamingServer',
            args: {
                action: 'AddDownload',
                args: url,
            },
        });
    }, []);

    const getAllDownloads = useCallback(() => {
        transport.dispatch({
            action: 'StreamingServer',
            args: {
                action: 'GetDownloads',
            },
        });
    }, []);

    const getDownloadById = useCallback((id: string) => {
        transport.dispatch({
            action: 'StreamingServer',
            args: {
                action: 'GetDownloadById',
                args: id,
            },
        });
    }, []);

    const pauseDownload = useCallback((id: string) => {
        transport.dispatch({
            action: 'StreamingServer',
            args: {
                action: 'PauseDownload',
                args: id,
            },
        });
    }, []);

    const resumeDownload = useCallback((id: string) => {
        transport.dispatch({
            action: 'StreamingServer',
            args: {
                action: 'ResumeDownload',
                args: id,
            },
        });
    }, []);

    const removeDownload = useCallback((id: string) => {
        transport.dispatch({
            action: 'StreamingServer',
            args: {
                action: 'RemoveDownload',
                args: id,
            },
        });
    }, []);

    const anyRunning = useMemo(() => (
        downloads.some((download) => download.status === 'running')
    ), [downloads]);

    useEffect(() => {
        if (!enabled || !routeActive) return;

        getAllDownloads();
        if (!anyRunning) return;

        const interval = setInterval(getAllDownloads, 1000);
        return () => clearInterval(interval);
    }, [enabled, routeActive, anyRunning, getAllDownloads]);

    return { downloads, addDownload, getAllDownloads, getDownloadById, pauseDownload, resumeDownload, removeDownload };
};

export default useDownloads;
