// Copyright (C) 2017-2026 Smart code 203358507

import type { TFunction } from 'i18next';
import receivesWatchActivity from './receivesWatchActivity';

export const normalizeAddonUrl = (value?: string | null) => {
    if (typeof value !== 'string') return null;
    const url = value.trim().replace(/^stremio:\/\//i, 'https://');
    if (!/^https?:\/\/[^/\\?#]/i.test(url) || /[\s\\]/.test(url)) return null;
    try {
        const parsed = new URL(url);
        return parsed.hostname ? parsed.href : null;
    } catch {
        return null;
    }
};

export const parseAddonUrl = normalizeAddonUrl;

export const getConfigureUrl = (transportUrl: string) => {
    const url = new URL(transportUrl);
    url.pathname = url.pathname.replace(/\/manifest\.json$/, '/configure');
    return url.href;
};

export const formatResources = (manifest: AddonManifest, t: TFunction) => {
    const resources = Array.isArray(manifest.resources) ? manifest.resources : [];
    const names = new Set(resources.map((resource) => typeof resource === 'string' ? resource : resource?.name));
    const labels = [];
    if (names.has('catalog') || manifest.catalogs?.length) labels.push(t('ADDON_CATALOGS_LABEL', { defaultValue: 'Catalogs' }));
    if (names.has('meta')) labels.push(t('METADATA'));
    if (names.has('stream')) labels.push(t('STREAMS'));
    if (names.has('subtitles')) labels.push(t('SUBTITLES'));
    if (receivesWatchActivity(manifest)) labels.push(t('ADDON_WATCH_ACTIVITY', { defaultValue: 'Watch activity' }));
    return labels.join(', ');
};

export const copyToClipboard = async (url: string): Promise<boolean> => {
    try {
        if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(url);
            return true;
        }
    } catch {
        return copyWithSelection(url);
    }
    return copyWithSelection(url);
};

const copyWithSelection = (url: string) => {
    const previous = document.activeElement;
    const input = document.createElement('textarea');
    input.value = url;
    input.readOnly = true;
    input.style.position = 'fixed';
    input.style.opacity = '0';
    try {
        const dialog = previous?.closest('[role="dialog"]');
        (dialog ?? document.body).appendChild(input);
        input.select();
        return document.execCommand('copy');
    } catch {
        return false;
    } finally {
        input.remove();
        if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
    }
};
