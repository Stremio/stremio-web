// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import routes from 'stremio/routes';
import { PLAYER_PATH, META_DETAILS_PATH, LEGACY_META_DETAILS_PATH } from './getBackFallback';

export default [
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
        id: 'downloaded',
        path: '/downloads/:id/:profileId?',
        view: 2,
        element: <routes.Downloaded />,
    },
    {
        id: 'metadetails',
        path: META_DETAILS_PATH,
        view: 2,
        element: <routes.Details />,
    },
    {
        id: 'metadetails',
        path: LEGACY_META_DETAILS_PATH,
        view: 2,
        element: <routes.Details />,
    },
    {
        id: 'addons',
        path: '/addons/:type?/:transportUrl?/:catalogId?',
        view: 3,
        element: <routes.Addons />,
    },
    {
        id: 'settings',
        path: '/settings/:page?/:profileId?/:section?',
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
        path: PLAYER_PATH,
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
