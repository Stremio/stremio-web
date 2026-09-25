// Copyright (C) 2017-2026 Smart code 203358507

import React, { memo, useRef, useCallback } from 'react';
import classnames from 'classnames';
import { default as Icon } from '@stremio/stremio-icons/react';
import styles from './FloatingNavBar.less';
import RoutePillSearch from './RoutePillSearch';
import { useNavigate } from 'react-router';
import { Link } from 'react-router-dom';

type Tab = {
    id: string;
    label: string;
    icon: string;
    to: string;
};

type Props = {
    tabs: Tab[];
    selected: string;
    query?: string;
};

const RoutePill = memo(({ tabs, selected, query }: Props) => {
    const navigate = useNavigate();
    const containerRef = useRef<HTMLElement>(null);
    const searching = selected === 'search';
    const activeIndex = searching ? -1 : tabs.findIndex((tab) => tab.id === selected);
    const lastActiveIndex = useRef(Math.max(activeIndex, 0));
    if (activeIndex !== -1) lastActiveIndex.current = activeIndex;

    const onSearchClick = useCallback(() => {
        navigate('/search');
    }, [navigate]);

    return (
        <nav ref={containerRef} className={classnames(styles['route-pill'], { [styles['route-pill-search']]: searching })}>
            <div
                className={classnames(styles['route-indicator'], { [styles['route-indicator-visible']]: activeIndex !== -1 })}
                style={{ '--active-index': lastActiveIndex.current } as React.CSSProperties}
            />
            <div className={classnames(styles['tabs-layer'], { [styles['tabs-layer-hidden']]: searching })}>
                {tabs.map((tab) => (
                    <Link
                        key={tab.id}
                        to={tab.to}
                        data-tab-id={tab.id}
                        className={classnames(styles['route-tab'], {
                            [styles['route-tab-active']]: selected === tab.id,
                        })}
                    >
                        <Icon
                            className={styles['route-tab-icon']}
                            name={selected === tab.id ? tab.icon : `${tab.icon}-outline`}
                        />
                    </Link>
                ))}
                <div className={styles['route-tab']} onClick={onSearchClick}>
                    <Icon className={styles['route-tab-icon']} name={'search'} />
                </div>
            </div>
            <RoutePillSearch query={query} searching={searching} containerRef={containerRef} />
        </nav>
    );
});

RoutePill.displayName = 'RoutePill';

export default RoutePill;
