// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback, useLayoutEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useRouteActive } from 'stremio/common/useRouteFocused';

const useAddonDetailsTransportUrl = () => {
    const routeActive = useRouteActive();
    const active = useRef(routeActive);
    const [queryParams, setQueryParams] = useSearchParams();

    useLayoutEffect(() => {
        active.current = routeActive;
        return () => {
            active.current = false;
        };
    }, [routeActive]);

    const setTransportUrl = useCallback((transportUrl: string | null) => {
        if (!active.current || queryParams.get('addon') === transportUrl) return;
        const next = new URLSearchParams(queryParams);
        if (transportUrl === null) next.delete('addon');
        else next.set('addon', transportUrl);
        setQueryParams(next, { replace: true });
    }, [queryParams, setQueryParams]);

    return [queryParams.get('addon'), setTransportUrl] as const;
};

export default useAddonDetailsTransportUrl;
