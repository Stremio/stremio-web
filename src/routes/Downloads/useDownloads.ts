// Copyright (C) 2017-2024 Smart code 203358507

import { useCallback, useMemo } from 'react';
import { useServices } from 'stremio/services';
import useStreamingServer from 'stremio/common/useStreamingServer';

const useDownloads = () => {
    const { core } = useServices();
    const streamingServer = useStreamingServer();

    const downloads: DownloadInfo[] = useMemo(() => {
        return streamingServer.downloads?.type === 'Ready' ? streamingServer.downloads.content : [];
    }, [streamingServer.downloads]);

    const addDownload = useCallback((url: string) => {
        core.transport.dispatch({
            action: 'StreamingServer',
            args: {
                action: 'AddDownload',
                args: url,
            },
        });
    }, []);

    const getAllDownloads = useCallback(() => {
        core.transport.dispatch({
            action: 'StreamingServer',
            args: {
                action: 'GetDownloads',
            },
        });
    }, []);

    const getDownloadById = useCallback((id: string) => {
        core.transport.dispatch({
            action: 'StreamingServer',
            args: {
                action: 'GetDownloadById',
                args: id,
            },
        });
    }, []);

    const pauseDownload = useCallback((id: string) => {
        core.transport.dispatch({
            action: 'StreamingServer',
            args: {
                action: 'PauseDownload',
                args: id,
            },
        });
    }, []);

    const resumeDownload = useCallback((id: string) => {
        core.transport.dispatch({
            action: 'StreamingServer',
            args: {
                action: 'ResumeDownload',
                args: id,
            },
        });
    }, []);

    const removeDownload = useCallback((id: string) => {
        core.transport.dispatch({
            action: 'StreamingServer',
            args: {
                action: 'RemoveDownload',
                args: id,
            },
        });
    }, []);

    const openDownload = useCallback((id: string) => {
        core.transport.dispatch({
            action: 'StreamingServer',
            args: {
                action: 'OpenDownload',
                args: id,
            },
        });
    }, []);

    return { downloads, addDownload, getAllDownloads, getDownloadById, pauseDownload, resumeDownload, removeDownload, openDownload };
};

export default useDownloads;
