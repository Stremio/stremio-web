// Copyright (C) 2017-2023 Smart code 203358507

import React, { memo, useMemo } from 'react';
import classnames from 'classnames';
import { useRouteActive } from 'stremio/common/useRouteFocused';
import { VerticalNavBar, HorizontalNavBar } from 'stremio/components/NavBar';
import { useProfiles } from 'stremio/common/useProfiles';
import { useContentGamepadNavigation, useVerticalNavGamepadNavigation } from 'stremio/services/GamepadNavigation';
import styles from './MainNavBars.less';

type Props = {
    className: string,
    route?: string,
    query?: string,
    children?: React.ReactNode,
    backButton?: boolean,
};

const ALL_TABS = [
    { id: 'board', label: 'Board', icon: 'home', href: '/' },
    { id: 'discover', label: 'Discover', icon: 'discover', href: '/discover' },
    { id: 'library', label: 'Library', icon: 'library', href: '/library' },
    { id: 'calendar', label: 'Calendar', icon: 'calendar', href: '/calendar' },
    { id: 'addons', label: 'ADDONS', icon: 'addons', href: '/addons' },
    { id: 'settings', label: 'SETTINGS', icon: 'settings', href: '/settings' },
] as const;

const TABS_WITH_ADDONS = [...ALL_TABS];
const TABS_WITHOUT_ADDONS = ALL_TABS.filter((tab) => tab.id !== 'addons');

let lastShowAddonsTab = true;
let sidebarFocused = false;

const MainNavBars = memo(({ className, route, query, children, backButton = false }: Props) => {
    const { currentProfile, profilesAvailable } = useProfiles();
    const canManageAddons = currentProfile?.canManageAddons;

    const routeActive = useRouteActive();
    const navRef = React.useRef<HTMLElement | null>(null);
    const contentRef = React.useRef(null);

    const tabs = useMemo(() => {
        if (children) {
            lastShowAddonsTab = !(profilesAvailable && canManageAddons === false);
        }
        return lastShowAddonsTab ? TABS_WITH_ADDONS : TABS_WITHOUT_ADDONS;
    }, [profilesAvailable, canManageAddons, children]);

    const navRoute = route === 'continue_watching' ? 'library' : (route ?? '');
    useContentGamepadNavigation(contentRef, navRoute);
    useVerticalNavGamepadNavigation(navRef, navRoute);

    React.useLayoutEffect(() => {
        const nav = navRef.current;
        if (!routeActive || !nav) return;
        if (sidebarFocused) {
            nav.querySelector<HTMLElement>('a.selected')?.focus({ preventScroll: true });
        }
        return () => {
            sidebarFocused = nav.querySelector(':focus-visible') !== null;
        };
    }, [routeActive]);

    return (
        <div className={classnames(className, styles['main-nav-bars-container'])}>
            <HorizontalNavBar
                className={styles['horizontal-nav-bar']}
                route={route}
                query={query}
                backButton={backButton}
                searchBar={true}
                fullscreenButton={true}
                navMenu={true}
            />
            <VerticalNavBar
                ref={navRef}
                className={styles['vertical-nav-bar']}
                selected={route}
                tabs={tabs}
            />
            <div ref={contentRef} className={styles['nav-content-container']}>{children}</div>
        </div>
    );
});

export default MainNavBars;
