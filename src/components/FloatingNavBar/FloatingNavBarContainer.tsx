// Copyright (C) 2017-2026 Smart code 203358507

import React, { memo, useEffect } from 'react';
import { withCoreSuspender } from 'stremio/common/CoreSuspender';
import useProfile from 'stremio/common/useProfile';
import useRouteInfo from './useRouteInfo';
import FloatingNavBar from './FloatingNavBar';

const TABS = [
    { id: 'board', label: 'Board', icon: 'home', href: '#/' },
    { id: 'discover', label: 'Discover', icon: 'discover', href: '#/discover' },
    { id: 'library', label: 'Library', icon: 'library', href: '#/library' },
    { id: 'calendar', label: 'Calendar', icon: 'calendar', href: '#/calendar' },
    { id: 'addons', label: 'ADDONS', icon: 'addons', href: '#/addons' },
    { id: 'settings', label: 'SETTINGS', icon: 'settings', href: '#/settings' },
];

const VISIBLE_ROUTES = new Set([
    'board', 'discover', 'library', 'calendar',
    'continue_watching', 'search', 'addons', 'settings',
    'metadetails', 'downloads', 'profiles', 'manage_profiles',
]);

const SIMPLIFIED_ROUTES = new Set(['profiles']);

type Props = {
    forceSimplified?: boolean,
};

const FloatingNavBarContainer = memo(({ forceSimplified }: Props) => {
    const { route, query } = useRouteInfo();
    const profile = useProfile();

    const simplified = forceSimplified === true || SIMPLIFIED_ROUTES.has(route);

    const navStyle = profile?.settings?.appearance?.navigationStyle ?? 'standard';
    const isMinimalistic = profile?.hasPremium && navStyle === 'minimalistic';
    const showFloatingNav = isMinimalistic && (simplified || VISIBLE_ROUTES.has(route));

    useEffect(() => {
        document.documentElement.setAttribute('data-nav-style', showFloatingNav ? 'minimalistic' : 'standard');
        return () => document.documentElement.removeAttribute('data-nav-style');
    }, [showFloatingNav]);

    if (!showFloatingNav) return null;

    const selected = route === 'continue_watching' ? 'library' : route;

    return <FloatingNavBar tabs={TABS} selected={selected} query={query ?? undefined} simplified={simplified} />;
});

FloatingNavBarContainer.displayName = 'FloatingNavBarContainer';

export default withCoreSuspender(FloatingNavBarContainer);
