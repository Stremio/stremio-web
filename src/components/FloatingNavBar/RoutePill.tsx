// Copyright (C) 2017-2026 Smart code 203358507

import React, { memo, useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import classnames from 'classnames';
import { useTranslation } from 'react-i18next';
import { default as Icon } from '@stremio/stremio-icons/react';
import Button from 'stremio/components/Button';
import styles from './FloatingNavBar.less';
import RoutePillSearch from './RoutePillSearch';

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
    const { t } = useTranslation();
    const containerRef = useRef<HTMLElement>(null);
    const tabsRef = useRef<HTMLDivElement>(null);
    const indicatorRef = useRef<HTMLDivElement>(null);
    const placedRef = useRef(false);
    const searching = selected === 'search';
    const activeIndex = searching ? -1 : tabs.findIndex((tab) => tab.id === selected);
    const lastActiveIndex = useRef(Math.max(activeIndex, 0));
    if (activeIndex !== -1) lastActiveIndex.current = activeIndex;

    const placeIndicator = useCallback((animate: boolean) => {
        const tab = tabsRef.current?.children[lastActiveIndex.current];
        const indicator = indicatorRef.current;
        if (!(tab instanceof HTMLElement) || !indicator) return;

        if (!animate) indicator.style.transition = 'none';
        indicator.style.left = `${tab.offsetLeft}px`;
        indicator.style.width = `${tab.offsetWidth}px`;
        if (!animate) {
            indicator.getBoundingClientRect();
            indicator.style.transition = '';
        }
    }, []);

    useLayoutEffect(() => {
        placeIndicator(placedRef.current);
        placedRef.current = true;
    }, [activeIndex, placeIndicator]);

    useLayoutEffect(() => {
        const container = containerRef.current;
        const tabsElement = tabsRef.current;
        const active = document.activeElement;
        if (!container || !(active instanceof HTMLElement) || !container.contains(active)) return;

        if (tabsElement?.contains(active)) {
            const nextTab = activeIndex !== -1 ? tabsElement.children[activeIndex] : null;
            if (nextTab instanceof HTMLElement && active.matches(':focus-visible')) {
                if (nextTab !== active) nextTab.focus({ preventScroll: true });
            } else {
                active.blur();
            }
        } else if (!searching) {
            active.blur();
        }
    }, [activeIndex, searching, selected]);

    useEffect(() => {
        const tabsElement = tabsRef.current;
        if (!tabsElement) return;

        const observer = new ResizeObserver(() => placeIndicator(false));
        observer.observe(tabsElement);
        return () => observer.disconnect();
    }, [placeIndicator]);

    return (
        <nav ref={containerRef} className={classnames(styles['route-pill'], { [styles['route-pill-search']]: searching })}>
            <div
                ref={indicatorRef}
                className={classnames(styles['route-indicator'], { [styles['route-indicator-visible']]: activeIndex !== -1 })}
            />
            <div ref={tabsRef} className={classnames(styles['tabs-layer'], { [styles['tabs-layer-hidden']]: searching })}>
                {tabs.map((tab) => (
                    <Button
                        key={tab.id}
                        href={`#${tab.to}`}
                        data-tab-id={tab.id}
                        className={classnames(styles['tab'], { [styles['active']]: selected === tab.id })}
                        aria-label={t(tab.label)}
                        aria-current={selected === tab.id ? 'page' : undefined}
                        tabIndex={searching ? -1 : 0}
                    >
                        <Icon className={styles['tab-icon']} name={tab.icon} />
                    </Button>
                ))}
                <span className={styles['separator']} aria-hidden={'true'} />
                <Button
                    href={'#/search'}
                    className={classnames(styles['tab'], styles['search-tab'])}
                    aria-label={t('STREMIO_TV_NAV_SEARCH')}
                    tabIndex={searching ? -1 : 0}
                >
                    <Icon className={styles['tab-icon']} name={'search'} />
                </Button>
            </div>
            <RoutePillSearch query={query} searching={searching} containerRef={containerRef} />
        </nav>
    );
});

RoutePill.displayName = 'RoutePill';

export default RoutePill;
