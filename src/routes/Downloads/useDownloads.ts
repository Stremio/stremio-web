// Copyright (C) 2017-2024 Smart code 203358507

import { useCallback, useEffect, useMemo } from 'react';
import { useServices } from 'stremio/services';
import useStreamingServer from 'stremio/common/useStreamingServer';

const useDownloads = () => {
    const { core } = useServices();
    const streamingServer = useStreamingServer();

    const downloads: DownloadInfo[] = useMemo(() => {
        return streamingServer.downloads?.type === 'Ready' ?
            streamingServer.downloads.content
            :
            null;
    }, [streamingServer.downloads]);

    const addDownload =  useCallback((url: string) => {
        core.transport.dispatch({
            action: 'StreamingServer',
            args: {
                action: 'DownloadAction',
                args: {
                    Add: {
                        url: url,
                    }
                }
            }
        });
    }, []);

    const getAllDownloads = useCallback(() => {
        core.transport.dispatch({
            action: 'StreamingServer',
            args: {
                action: 'DownloadAction',
                args: {
                    GetAll: {}
                }
            }
        });
    }, []);

    const getDownloadById = useCallback((id: string) => {
        core.transport.dispatch({
            action: 'StreamingServer',
            args: {
                action: 'DownloadAction',
                args: {
                    GetById: {
                        id: id,
                    }
                }
            }
        });
    }, []);
    
    const pauseDownload = useCallback((id: string) => {
        core.transport.dispatch({
            action: 'StreamingServer',
            args: {
                action: 'DownloadAction',
                args: {
                    Pause: {
                        id: id,
                    }
                }
            }
        });
    }, []);

    const resumeDownload = useCallback((id: string) => {
        core.transport.dispatch({
            action: 'StreamingServer',
            args: {
                action: 'DownloadAction',
                args: {
                    Resume: {
                        id: id,
                    }
                }
            }
        });
    }, []);

    const removeDownload = useCallback((id: string) => {
        core.transport.dispatch({
            action: 'StreamingServer',
            args: {
                action: 'DownloadAction',
                args: {
                    Remove: {
                        id: id,
                    }
                }
            }
        });
    }, []);

    useEffect(() => {
        getAllDownloads();
    }, []);

    return { downloads, addDownload, getAllDownloads, getDownloadById, pauseDownload, resumeDownload, removeDownload };
};


export default useDownloads;