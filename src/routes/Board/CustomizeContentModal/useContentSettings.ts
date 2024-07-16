// Copyright (C) 2017-2024 Smart code 203358507

import { useCallback, useMemo, useState } from 'react';
import { useTranslate } from 'stremio/common';
import { useServices } from 'stremio/services';

const CATEGORIES = ['Board', 'Search', 'Streams'];

const contentToId = (addon: Addon, catalog?: ResourceRequestPath) => {
    const transportUrl = addon.transportUrl;
    return catalog ? `${transportUrl}!${catalog.type}!${catalog.id}` : transportUrl;
};

const idToContentKey = (id: string) => {
    const [transportUrl, catalogType, catalogId] = id.split('!');
    return {
        transportUrl,
        type: catalogType,
        id: catalogId,
    };
};

const useContentSettings = (ctx: Ctx) => {
    const t = useTranslate();
    const { core } = useServices();

    const contentToLabel = (addon: Addon, catalog: ResourceRequestPath) => {
        const name = addon.manifest.name;
        const catalogTitle = t.catalogTitle({ addon, ...catalog }, true);
        return name + (catalogTitle ? ` - ${catalogTitle}` : '');
    };

    const [category, setCategory] = useState(CATEGORIES[0]);
    
    const updatePosition = useCallback((id: string, position: number) => {
        const key = idToContentKey(id);
        core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'UpdateContentPosition',
                args: [category, key, position],
            },
        });
    }, [category]);

    const updateVisibility = useCallback((id: string, visibility: boolean) => {
        const key = idToContentKey(id);
        core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'UpdateContentVisibility',
                args: [category, key, visibility],
            },
        });
    }, [category]);

    const categories = useMemo(() => ({
        options: CATEGORIES.map((id) => ({
            label: t.string(id),
            value: id,
        })),
        selected: [category],
        renderLabelText: () => category,
        onSelect: setCategory,
    }), [category]);

    const settings = useMemo(() => (
        ctx.contentSettings[category]
            .map(({ addon, catalog, position, hidden }) => ({
                id: contentToId(addon, catalog),
                icon: addon.manifest.logo,
                label: contentToLabel(addon, catalog),
                position,
                active: !hidden,
            }))
    ), [ctx.contentSettings, category]);

    return {
        categories,
        settings,
        updatePosition,
        updateVisibility,
    };
};

export default useContentSettings;
