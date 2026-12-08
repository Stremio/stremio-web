// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router';
import getBackFallback from './getBackFallback';

const useGoBack = (originPath?: string) => {
    const location = useLocation();
    const navigate = useNavigate();

    return useCallback(() => {
        const index = window.history.state?.idx;
        if (originPath) {
            const originHistory = location.state?.originHistory;
            if (typeof index === 'number' && originHistory?.documentTimeOrigin === performance.timeOrigin && originHistory.index < index) {
                navigate(originHistory.index - index);
            } else {
                navigate(originPath, { replace: true });
            }
        } else if (index > 0) {
            navigate(-1);
        } else {
            // Browser history can lead outside Stremio when a route was opened directly.
            navigate(getBackFallback(location), { replace: true });
        }
    }, [location, navigate, originPath]);
};

export default useGoBack;
