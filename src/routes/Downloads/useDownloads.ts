// Copyright (C) 2017-2024 Smart code 203358507

import { useCallback } from 'react';
import useServices from 'stremio/common/useServices';

const useDownloads = () => {
    const { core } = useServices();
    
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

    return { addDownload, getAllDownloads, pauseDownload, resumeDownload, removeDownload };
};


export default useDownloads;