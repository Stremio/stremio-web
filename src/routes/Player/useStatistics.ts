// Copyright (C) 2017-2026 Smart code 203358507

import { useEffect } from 'react';
import { useCore } from 'stremio/core';
import { useRouteActive } from 'stremio/common/useRouteFocused';

const getLoadingProgress = (infoHash: string | null, statistics: Statistics | null) => {
    if (infoHash === null) {
        return 100;
    }
    if (statistics === null) {
        return 0;
    }

    const MB = 1024 * 1024;
    const peerScore = Math.min(1, statistics.peers / 8) * 20;
    const minDownload = Math.min(8 * MB, Math.max(2 * MB, (statistics.streamLen ?? 0) * 0.008));
    const downloadedScore = Math.min(1, statistics.downloaded / minDownload) * 70;
    const speedScore = Math.min(1, statistics.downloadSpeed / MB) * 10;

    return Math.min(99, peerScore + downloadedScore + speedScore);
};

const useStatistics = (player: Player, streamingServer: StreamingServer, intervalMs: 1000 | 2000 | null) => {
    const core = useCore();
    const active = useRouteActive();
    const stream = player.stream?.type === 'Ready' ? player.stream.content : null;
    const infoHash = stream?.infoHash ?? null;
    const fileIdx = stream?.fileIdx ?? null;

    const statisticsValue = streamingServer.statistics?.type === 'Ready' ? streamingServer.statistics.content : null;
    const request = streamingServer.selected?.statistics;
    const matches = infoHash !== null && request?.infoHash.toLowerCase() === infoHash.toLowerCase() &&
        (request.fileIdx ?? null) === fileIdx;
    const statistics = matches && statisticsValue?.infoHash.toLowerCase() === infoHash?.toLowerCase() ? statisticsValue : null;

    useEffect(() => {
        if (!active || !infoHash || intervalMs === null) {
            return undefined;
        }

        const requestStatistics = () => {
            void core.transport.dispatch({
                action: 'StreamingServer',
                args: {
                    action: 'GetStatistics',
                    args: {
                        infoHash,
                        fileIdx,
                    },
                },
            });
        };

        requestStatistics();
        const timer = window.setInterval(requestStatistics, intervalMs);

        return () => window.clearInterval(timer);
    }, [active, core.transport, fileIdx, infoHash, intervalMs]);

    return {
        available: Boolean(infoHash),
        failed: matches && streamingServer.statistics?.type === 'Err',
        infoHash,
        peers: statistics?.peers ?? 0,
        speed: statistics ? Number((statistics.downloadSpeed / 1000 / 1000).toFixed(2)) : 0,
        downloaded: statistics ? Number((statistics.downloaded / 1000 / 1000).toFixed(1)) : null,
        completed: typeof statistics?.streamProgress === 'number' ? Number((statistics.streamProgress * 100).toFixed(2)) : null,
        progress: getLoadingProgress(infoHash, statistics),
    };
};

export default useStatistics;
