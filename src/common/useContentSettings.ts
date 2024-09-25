// Copyright (C) 2017-2024 Smart code 203358507

import { useMemo, useState } from 'react';
import { useServices } from 'stremio/services';
import useTranslate from 'stremio/common/useTranslate';

const GROUPS = ['Board', 'Search', 'Streams'];

const useContentSettings = (ctx: Ctx) => {
    const t = useTranslate();
    const { core } = useServices();

    const contentToLabel = (addon: Addon, catalog: ResourceRequestPath) => {
        const name = addon.manifest.name;
        const catalogTitle = t.catalogTitle({ addon, ...catalog }, true);
        return name + (catalogTitle ? ` - ${catalogTitle}` : '');
    };

    const [group, setGroup] = useState(GROUPS[0]);
    
    const updatePosition = (key: string, position: number) => {
        core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'UpdateContentPosition',
                args: [key, position],
            },
        });
    };

    const updateVisibility = (key: string, visibility: boolean) => {
        core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'UpdateContentVisibility',
                args: [key, visibility],
            },
        });
    };

    const categories = useMemo(() => ({
        options: GROUPS.map((id) => ({
            label: t.string(id),
            value: id,
        })),
        selected: [group],
        renderLabelText: () => group,
        onSelect: setGroup,
    }), [group]);

    const settings = useMemo(() => (
        ctx.contentSettings
            .filter((settings) => settings.group === group)
            .map(({ key, addon, catalog, position, hidden }) => ({
                id: key,
                icon: addon.manifest.logo,
                label: contentToLabel(addon, catalog),
                position,
                active: !hidden,
            }))
    ), [ctx.contentSettings, group]);

    return {
        categories,
        settings,
        updatePosition,
        updateVisibility,
    };
};

export { useContentSettings };
