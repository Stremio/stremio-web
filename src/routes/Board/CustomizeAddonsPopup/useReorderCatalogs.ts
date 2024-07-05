// Copyright (C) 2017-2024 Smart code 203358507

import React from 'react';
import { useTranslate, useModelState } from 'stremio/common';
import { useServices } from 'services';
import Addon from 'routes/Addons/Addon';

const useReorderCatalogs = () => {
    const t = useTranslate();
    const { core } = useServices();
    const ctx = useModelState({ model: 'ctx' });

    const [category, setCategory] = React.useState('Board');

    const toOptionLabel = (addon: Addon, catalog: Catalog<object>) => {
        const name = addon.manifest.name;
        const catalogTitle = t.catalogTitle({ addon, ...catalog }, true);
        return name + (catalogTitle ? ` - ${catalogTitle}` : '');
    };

    const updateAddonPosition = React.useCallback((addon: Addon, catalog: Catalog<object>, position: number) => {
        const key = { ...addon, ...catalog };
        core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'UpdateAddonPosition',
                args: [category, key, position],
            },
        });
    }, [category]);

    const updateAddonVisibility = React.useCallback((addon: Addon, catalog: Catalog<object>, position: boolean) => {
        const key = { ...addon, ...catalog };
        core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'UpdateAddonVisibility',
                args: [category, key, position],
            },
        });
    }, [category]);

    const select = React.useMemo(() => ({
        options: Object.keys(ctx.addonsSettings).map((name) => ({
            label: name,
            value: name,
        })),
        selected: [category],
        renderLabelText: () => category,
        onSelect: ({ value }: { value: string }) => setCategory(value),
    }), [category, ctx.addonsSettings]);

    const options: AddonsOptions = React.useMemo(() => (
        ctx.addonsSettings[category]
            .map(({ addon, catalog, position, hidden }: AddonSettings) => ({ // eslint-disable-line no-unused-vars
                icon: addon.manifest.logo,
                label: toOptionLabel(addon, catalog),
                visibility: !hidden,
                onMove: (newPosition: number) => updateAddonPosition(addon, catalog, newPosition),
                onChangeVisibility: () => updateAddonVisibility(addon, catalog, hidden),
            }))
    ), [category, ctx.addonsSettings]);

    return [
        select,
        options,
    ];
};

export default useReorderCatalogs;
