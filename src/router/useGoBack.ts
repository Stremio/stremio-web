// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { buildDetailsPathname, classifyRoute } from './AppRouter';

const useGoBack = (fallback = '/', skipTitle = false) => {
    const location = useLocation();
    const navigate = useNavigate();

    return useCallback(() => {
        const state = window.history.state as { idx?: number, app?: { parent?: { title?: string } } } | null;
        const index = state?.idx;
        const route = classifyRoute(location.pathname);

        if (skipTitle && route.title && state?.app?.parent?.title === route.title) {
            if (typeof index === 'number' && index > 1) {
                navigate(-2);
            } else {
                navigate(fallback, { replace: true });
            }
            return;
        }

        if (typeof index === 'number' && index > 0) {
            navigate(-1);
            return;
        }

        if (route.tier === 'player' && route.type && route.id && !skipTitle) {
            navigate(buildDetailsPathname(route.type, route.id, route.videoId), { replace: true });
        } else if (route.tier === 'details' && route.level === 2 && !skipTitle) {
            navigate(`${buildDetailsPathname(route.type, route.id)}${location.search}`, { replace: true });
        } else if (location.pathname !== fallback) {
            navigate(fallback, { replace: true });
        }
    }, [location.pathname, location.search, navigate, fallback, skipTitle]);
};

export default useGoBack;
