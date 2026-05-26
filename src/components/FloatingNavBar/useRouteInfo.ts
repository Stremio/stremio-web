// Copyright (C) 2017-2026 Smart code 203358507

import { useState, useEffect } from 'react';

const ROUTE_PATTERNS: [string, RegExp][] = [
    ['board', /^#?\/?(?:board)?$/],
    ['discover', /^#?\/discover/],
    ['library', /^#?\/library/],
    ['calendar', /^#?\/calendar/],
    ['continue_watching', /^#?\/continuewatching/],
    ['search', /^#?\/search/],
    ['downloads', /^#?\/downloads/],
    ['addons', /^#?\/addons/],
    ['profiles', /^#?\/settings\/user-profiles$/],
    ['manage_profiles', /^#?\/settings\/manage-profiles/],
    ['settings', /^#?\/settings/],
    ['metadetails', /^#?\/(?:metadetails|detail)\//],
    ['player', /^#?\/player\//],
    ['intro', /^#?\/intro$/],
];

type RouteInfo = {
    route: string;
    query: string | null;
};

const parseHash = (hash: string): RouteInfo => {
    const [, search] = hash.split('?');

    let route = '';
    for (const [name, pattern] of ROUTE_PATTERNS) {
        if (pattern.test(hash)) {
            route = name;
            break;
        }
    }

    const params = new URLSearchParams(search || '');
    const query = params.get('search') || params.get('query') || null;

    return { route, query };
};

const useRouteInfo = (): RouteInfo => {
    const [info, setInfo] = useState<RouteInfo>(() => parseHash(window.location.hash));

    useEffect(() => {
        const onChange = () => setInfo(parseHash(window.location.hash));
        window.addEventListener('hashchange', onChange);
        return () => window.removeEventListener('hashchange', onChange);
    }, []);

    return info;
};

export default useRouteInfo;
