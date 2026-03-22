// Copyright (C) 2017-2023 Smart code 203358507

import React, { memo, useMemo } from 'react';
import classnames from 'classnames';
import { VerticalNavBar, HorizontalNavBar } from 'stremio/components/NavBar';
import useProfile from 'stremio/common/useProfile';
import { useProfiles } from 'stremio/common/useProfiles';
import styles from './MainNavBars.less';

type Props = {
    className: string,
    route?: string,
    query?: string,
    children?: React.ReactNode,
    backButton?: boolean,
};

const ALL_TABS = [
    { id: 'board', label: 'Board', icon: 'home', href: '#/' },
    { id: 'discover', label: 'Discover', icon: 'discover', href: '#/discover' },
    { id: 'library', label: 'Library', icon: 'library', href: '#/library' },
    { id: 'calendar', label: 'Calendar', icon: 'calendar', href: '#/calendar' },
    { id: 'addons', label: 'ADDONS', icon: 'addons', href: '#/addons' },
    { id: 'settings', label: 'SETTINGS', icon: 'settings', href: '#/settings' },
] as const;

const MainNavBars = memo(({ className, route, query, children, backButton = false }: Props) => {
    const profile = useProfile();
    const { currentProfile } = useProfiles();
    const currentProfileId = currentProfile?._id;
    const canManageAddons = currentProfile?.canManageAddons;

    const tabs = useMemo(() => {
        const showAddonsTab = !(profile.hasPremium && canManageAddons === false);
        return showAddonsTab ? [...ALL_TABS] : ALL_TABS.filter((tab) => tab.id !== 'addons');
    }, [profile.hasPremium, canManageAddons, currentProfileId]);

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
                className={styles['vertical-nav-bar']}
                selected={route}
                tabs={tabs}
            />
            <div className={styles['nav-content-container']}>{children}</div>
        </div>
    );
});

export default MainNavBars;
