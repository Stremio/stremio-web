// Copyright (C) 2017-2026 Smart code 203358507

import React, { memo } from 'react';
import LogoPill from './LogoPill';
import RoutePill from './RoutePill';
import ActionsPill from './ActionsPill';
import styles from './FloatingNavBar.less';

type Tab = {
    id: string;
    label: string;
    icon: string;
    href: string;
};

type Props = {
    tabs: Tab[];
    selected: string;
    query?: string;
    simplified?: boolean;
};

const ROUTE_TAB_IDS = new Set(['board', 'discover', 'library', 'calendar']);
const DETAIL_ROUTES = new Set(['metadetails', 'manage_profiles']);

const FloatingNavBar = memo(({ tabs, selected, query, simplified }: Props) => {
    const routeTabs = tabs.filter((tab) => ROUTE_TAB_IDS.has(tab.id));
    const isDetail = DETAIL_ROUTES.has(selected);
    const hideCenter = isDetail || simplified;

    return (
        <div className={styles['floating-nav']}>
            <LogoPill backButton={isDetail} />
            {!hideCenter && <RoutePill tabs={routeTabs} selected={selected} query={query} />}
            <ActionsPill simplified={simplified} />
        </div>
    );
});

FloatingNavBar.displayName = 'FloatingNavBar';

export default FloatingNavBar;
