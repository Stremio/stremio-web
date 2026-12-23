// Copyright (C) 2017-2026 Smart code 203358507

import { normalizeAddonUrl } from 'stremio/components/AddonDetailsPanel/addonUrl';

const EMPTY: Addon[] = [];

export type AddonParams = {
    type?: string,
    transportUrl?: string,
    catalogId?: string,
};

export const matchesSearch = (addon: Addon, query: string) => {
    const { name, id, description } = addon.manifest;
    return !query || (name || id).toLowerCase().includes(query) || description?.toLowerCase().includes(query);
};

export const getCatalog = (params: AddonParams, installed: InstalledAddons, remote: RemoteAddons) => {
    if (!params.transportUrl) {
        const ready = installed.selected?.request.type === (params.type ?? null);
        return { addons: installed.catalog, loading: !ready, error: null };
    }

    const request = remote.selected?.request;
    const content = remote.catalog?.content;
    if (!request || normalizeAddonUrl(request.base) !== normalizeAddonUrl(params.transportUrl) || request.path.id !== params.catalogId ||
        request.path.type !== params.type || !content || content.type === 'Loading') {
        return { addons: EMPTY, loading: true, error: null };
    }
    if (content.type === 'Err') {
        const error = content.content;
        const message = typeof error === 'string' ? error : error.content?.message;
        return { addons: EMPTY, loading: false, error: error === 'EmptyContent' ? null : message };
    }
    return { addons: content.content, loading: false, error: null };
};
