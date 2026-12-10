// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { toPath } from 'stremio-router';

type HistoryState = {
    from?: unknown,
    fromVideos?: true | { documentTimeOrigin: number, season?: number | null },
    originHistory?: { documentTimeOrigin: number, index: number },
} | null;

const getVideosPath = (video: Video) => {
    const query = typeof video.season === 'number' ? `?${new URLSearchParams({ season: String(video.season) })}` : '';
    return toPath(`${video.deepLinks.metaDetailsVideos}${query}`);
};

const useEpisodeNavigation = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const state = location.state as HistoryState;
    const videosOrigin = state?.fromVideos;
    const fromVideos = Boolean(videosOrigin);

    const openEpisode = useCallback((href: string, season?: number | null) => {
        navigate(toPath(href), { state: { ...state, fromVideos: { documentTimeOrigin: performance.timeOrigin, season } } });
    }, [navigate, state]);

    const openVideos = useCallback((video: Video) => {
        // Restored history entries can navigate to another document.
        if (videosOrigin && videosOrigin !== true && videosOrigin.documentTimeOrigin === performance.timeOrigin && videosOrigin.season === (video.season ?? null)) {
            navigate(-1);
        } else {
            navigate(getVideosPath(video), { replace: true, state: { from: state?.from, originHistory: state?.originHistory } });
        }
    }, [navigate, videosOrigin, state]);

    const insertVideos = useCallback((video: Video) => {
        navigate(getVideosPath(video), { replace: true, state: { from: state?.from, originHistory: state?.originHistory } });
        openEpisode(`${location.pathname}${location.search}`, video.season ?? null);
    }, [navigate, openEpisode, location.pathname, location.search, state]);

    return { fromVideos, openEpisode, openVideos, insertVideos };
};

export default useEpisodeNavigation;
