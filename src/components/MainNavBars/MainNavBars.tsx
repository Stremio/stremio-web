// Copyright (C) 2017-2023 Smart code 203358507

import React, { memo, useMemo } from 'react';
import classnames from 'classnames';
import { VerticalNavBar, HorizontalNavBar } from 'stremio/components/NavBar';
import styles from './MainNavBars.less';
import useProfile from 'stremio/common/useProfile';
import useProfiles from 'stremio/common/useProfiles';

type Props = {
    className: string,
    route?: string,
    query?: string,
    children?: React.ReactNode,
    backButton?: boolean,
};

const MainNavBars = memo(({ className, route, query, children, backButton = false }: Props) => {
    const profile = useProfile();
    const { currentProfile } = useProfiles();

    const tabs = useMemo(() => ([
        { id: 'board', label: 'Board', icon: 'home', href: '#/' },
        { id: 'discover', label: 'Discover', icon: 'discover', href: '#/discover' },
        { id: 'library', label: 'Library', icon: 'library', href: '#/library' },
        { id: 'calendar', label: 'Calendar', icon: 'calendar', href: '#/calendar' },
        ...(profile.hasPremium && !currentProfile?.canManageAddons ? [] : [{ id: 'addons', label: 'ADDONS', icon: 'addons', href: '#/addons' }]),
        { id: 'settings', label: 'SETTINGS', icon: 'settings', href: '#/settings' },
    ]), [currentProfile]);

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

