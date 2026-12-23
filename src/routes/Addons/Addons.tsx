// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { useCore } from 'stremio/core';
import { useMediaQuery, useProfile, withCoreSuspender } from 'stremio/common';
import { useProfiles } from 'stremio/common/useProfiles';
import { useRouteActive } from 'stremio/common/useRouteFocused';
import screenSizes from 'stremio/common/screen-sizes.less';
import { AddonDetailsPanel, Button, MainNavBars } from 'stremio/components';
import { normalizeAddonUrl, parseAddonUrl } from 'stremio/components/AddonDetailsPanel/addonUrl';
import AccessDeniedPlaceholder from './AccessDeniedPlaceholder/AccessDeniedPlaceholder';
import Toolbar from './Toolbar';
import AddonCard from './AddonCard';
import AddonPlaceholder from './AddonPlaceholder';
import EmptyState from './EmptyState';
import useInstalledAddons from './useInstalledAddons';
import useRemoteAddons from './useRemoteAddons';
import useSelectableInputs from './useSelectableInputs';
import useAddonDetailsTransportUrl from './useAddonDetailsTransportUrl';
import { getCatalog, matchesSearch } from './addonUtils';
import styles from './Addons.less';

const PORTRAIT = `(max-width: ${screenSizes.minimum}) and (orientation: portrait)`;
const LANDSCAPE = `(max-width: ${screenSizes.xsmall}) and (max-height: ${screenSizes['phone-landscape-size']}) and (orientation: landscape)`;

const onScroll = ({ currentTarget }: React.UIEvent<HTMLDivElement>) => {
    currentTarget.dataset.scrolled = String(currentTarget.scrollTop > 1);
};

const Addons = () => {
    const { t } = useTranslation();
    const params = useParams<'type' | 'transportUrl' | 'catalogId'>();
    const { type, transportUrl, catalogId } = params;
    const navigate = useNavigate();
    const core = useCore();
    const profile = useProfile();
    const { currentProfile } = useProfiles();
    const routeActive = useRouteActive();
    const portrait = useMediaQuery(PORTRAIT);
    const landscape = useMediaQuery(LANDSCAPE);
    const compact = portrait || landscape;
    const installed = useInstalledAddons(params);
    const { remote, retry } = useRemoteAddons(params);
    const inputs = useSelectableInputs(installed, remote, profile.addons.length, compact);
    const [rawUrl, setTransportUrl] = useAddonDetailsTransportUrl();
    const [addUrl, setAddUrl] = useState<string | null>(null);
    const [search, setSearch] = useState('');
    const [highlight, setHighlight] = useState<string | null>(null);
    const pageRef = useRef<HTMLDivElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);
    const openerRef = useRef<HTMLElement | null>(null);
    const openedCard = useRef<string | null>(null);
    const installedFromUrlRef = useRef<string | null>(null);

    const detailsUrl = parseAddonUrl(rawUrl);
    const invalidUrl = rawUrl !== null && detailsUrl === null;
    const searchUrl = parseAddonUrl(search);
    const query = search.trim().toLowerCase();
    const isLocked = Boolean(profile.addonsLocked || currentProfile?.canManageAddons === false);
    const installedMap = useMemo(() => new Map(profile.addons.map((addon) => [addon.transportUrl, addon])), [profile.addons]);
    const { addons, loading, error } = getCatalog(params, installed, remote);
    const visible = useMemo(() => addons.filter((addon) => matchesSearch(addon, query)), [addons, query]);

    useLayoutEffect(() => {
        setSearch('');
    }, [type, transportUrl, catalogId]);

    useLayoutEffect(() => {
        pageRef.current?.scrollTo(0, 0);
        listRef.current?.scrollTo(0, 0);
    }, [type, transportUrl, catalogId, search]);

    useLayoutEffect(() => {
        if (rawUrl !== null || !routeActive) setAddUrl(null);
        if (rawUrl === null) openedCard.current = null;
    }, [rawUrl, routeActive]);

    useEffect(() => {
        if (!routeActive) {
            installedFromUrlRef.current = null;
            setHighlight(null);
            return;
        }
        const matchesInstall = (name: string, data: object) => name === 'AddonInstalled' && installedFromUrlRef.current &&
            data && 'transport_url' in data && data.transport_url === installedFromUrlRef.current;
        const onEvent = (name: string, data: object) => {
            const url = installedFromUrlRef.current;
            if (!url || !matchesInstall(name, data)) return;
            installedFromUrlRef.current = null;
            if (!visible.some((addon) => addon.transportUrl === url)) {
                setSearch('');
                if (type || transportUrl) navigate('/addons', { replace: true });
            }
            setHighlight(url);
        };
        const onError = (source: CoreEvent) => {
            if (matchesInstall(source.event, source.args)) installedFromUrlRef.current = null;
        };
        core.on('event', onEvent);
        core.on('error', onError);
        return () => {
            core.off('event', onEvent);
            core.off('error', onError);
        };
    }, [core, routeActive, type, transportUrl, visible, navigate]);

    useEffect(() => {
        if (!highlight) return;
        const timer = window.setTimeout(() => setHighlight(null), 1800);
        return () => window.clearTimeout(timer);
    }, [highlight]);

    const getFallbackFocus = useCallback((url?: string | null) => {
        const cards = Array.from(listRef.current?.querySelectorAll<HTMLElement>('[data-addon-url]') ?? []);
        const matching = cards.find((card) => card.dataset.addonUrl === url);
        if (matching) return matching;
        const top = Math.max(listRef.current?.getBoundingClientRect().top ?? 0, pageRef.current?.getBoundingClientRect().top ?? 0);
        return cards.find((card) => card.getBoundingClientRect().bottom > top) ??
            pageRef.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]') ?? searchRef.current;
    }, []);
    const openCard = (url: string, opener: HTMLElement) => {
        openerRef.current = opener;
        openedCard.current = url;
        setTransportUrl(url);
    };
    const close = () => {
        setAddUrl(null);
        setTransportUrl(null);
    };
    const clearSearch = () => {
        setSearch('');
        searchRef.current?.focus();
    };
    const openSearchUrl = () => {
        if (!searchUrl) return;
        openerRef.current = searchRef.current;
        setSearch('');
        setTransportUrl(searchUrl);
    };

    const renderList = () => {
        if (searchUrl) {
            return (
                <Button className={styles['shortcut']} role={'button'} aria-haspopup={'dialog'} activateOnSpace onClick={openSearchUrl}>
                    <span className={styles['tile']}><Icon className={styles['icon']} name={'link'} /></span>
                    <span className={styles['text']}>
                        <b>{t('ADDON_INSTALL_FROM_URL', { defaultValue: 'Install addon from URL' })}</b>
                        <span className={styles['url']}>{searchUrl}</span>
                    </span>
                    <Icon className={styles['arrow']} name={'chevron-forward'} />
                </Button>
            );
        }
        if (loading) return <AddonPlaceholder className={styles['grid']} compact={compact} />;
        if (visible.length === 0) {
            return (
                <EmptyState
                    installed={!transportUrl}
                    filtered={Boolean(type && type !== 'all')}
                    searching={addons.length > 0 && query.length > 0}
                    error={error}
                    onRetry={retry}
                    onClear={clearSearch}
                    onShowAll={inputs.showAll}
                    onBrowse={inputs.browseCommunity}
                />
            );
        }
        return (
            <div className={styles['grid']}>
                {visible.map((addon) => (
                    <AddonCard
                        key={addon.transportUrl}
                        addon={addon}
                        localAddon={installedMap.get(addon.transportUrl) ?? null}
                        installedTab={!transportUrl}
                        officialTab={catalogId === 'official'}
                        isLocked={isLocked}
                        selected={detailsUrl === addon.transportUrl}
                        highlight={highlight === addon.transportUrl}
                        onOpen={openCard}
                    />
                ))}
            </div>
        );
    };

    if (currentProfile?.canManageAddons === false) {
        return (
            <MainNavBars className={styles['addons']} route={'addons'}>
                <div className={styles['denied']}><AccessDeniedPlaceholder /></div>
            </MainNavBars>
        );
    }

    return (
        <MainNavBars className={styles['addons']} route={'addons'}>
            <div className={styles['page']} ref={pageRef} onScroll={onScroll}>
                <Toolbar
                    inputs={inputs}
                    portrait={portrait}
                    isLocked={isLocked}
                    search={search}
                    searchRef={searchRef}
                    onSearch={setSearch}
                    onClear={clearSearch}
                    onSubmit={searchUrl ? openSearchUrl : undefined}
                    onAdd={(event) => {
                        openerRef.current = event.currentTarget;
                        setAddUrl('');
                    }}
                />
                <div className={styles['list']} ref={listRef} onScroll={onScroll}>{renderList()}</div>
            </div>
            <AddonDetailsPanel
                open={routeActive && (rawUrl !== null || addUrl !== null)}
                mode={detailsUrl ? 'details' : 'add'}
                transportUrl={detailsUrl}
                initialUrl={rawUrl ?? addUrl ?? ''}
                initialError={invalidUrl}
                openerRef={openerRef}
                getFallbackFocus={getFallbackFocus}
                onOpenUrl={setTransportUrl}
                onEditUrl={(url) => {
                    setAddUrl(url);
                    setTransportUrl(null);
                }}
                onInstall={(url) => {
                    if (normalizeAddonUrl(openedCard.current) !== url) installedFromUrlRef.current = url;
                }}
                onCloseRequest={close}
            />
        </MainNavBars>
    );
};

const AddonsFallback = () => <MainNavBars className={styles['addons']} route={'addons'} />;

export default withCoreSuspender(Addons, AddonsFallback);
