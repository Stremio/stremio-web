// Copyright (C) 2017-2026 Smart code 203358507

import { matchPath, useLocation } from 'react-router';
import { useSearchParams } from 'react-router-dom';
import { routerPaths } from 'stremio/common/routerPaths';

type RouteInfo = {
    route: string;
    query: string | null;
};

const useRouteInfo = (): RouteInfo => {
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const route = routerPaths.find((route) => matchPath({ path: route.path, end: true }, location.pathname));

    return {
        route: route?.id ?? '',
        query: searchParams.get('search') || searchParams.get('query'),
    };
};

export default useRouteInfo;
