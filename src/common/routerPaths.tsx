// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import routes from 'stremio/routes';

export const routerPaths = [
    {
        id: 'intro',
        path: '/intro',
        view: 1,
        element: <routes.Intro />,
    },
    {
        id: 'discover',
        path: '/discover/:transportUrl?/:type?/:catalogId?',
        view: 1,
        element: <routes.Discover />,
    },
    {
        id: 'library',
        path: '/library/:type?',
        view: 1,
        element: <routes.Library />,
    },
    {
        id: 'calendar',
        path: '/calendar/:year?/:month?',
        view: 1,
        element: <routes.Calendar />,
    },
    {
        id: 'continue_watching',
        path: '/continuewatching/:type?',
        view: 1,
        element: <routes.Library />,
    },
    {
        id: 'search',
        path: '/search',
        view: 1,
        element: <routes.Search />,
    },
    {
        id: 'downloads',
        path: '/downloads',
        view: 1,
        element: <routes.Downloads />,
    },
    {
        id: 'metadetails',
        path: '/metadetails/:type?/:id?/:videoId?',
        view: 2,
        element: <routes.MetaDetails />,
    },
    {
        id: 'metadetails',
        path: '/detail/:type?/:id?/:videoId?',
        view: 2,
        element: <routes.MetaDetails />,
    },
    {
        id: 'addons',
        path: '/addons/:type?/:transportUrl?/:catalogId?',
        view: 3,
        element: <routes.Addons />,
    },
    {
        id: 'settings',
        path: '/settings',
        view: 3,
        element: <routes.Settings />,
    },
    {
        id: 'profiles',
        path: '/user-profiles',
        view: 3,
        element: <routes.UserProfiles />,
    },
    {
        id: 'manage_profiles',
        path: '/manage-profiles/:id?',
        view: 3,
        element: <routes.ManageProfiles />,
    },
    {
        id: 'player',
        path: '/player/:stream/:streamTransportUrl?/:metaTransportUrl?/:type?/:id?/:videoId?',
        view: 4,
        element: <routes.Player />,
    },
    {
        id: 'board',
        path: '/',
        view: 0,
        element: <routes.Board />,
    },
    {
        id: '',
        path: '*',
        view: 1,
        element: <routes.NotFound />,
    },
];
