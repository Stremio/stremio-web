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
        if (position < 0) {
            return;
        }

        core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'UpdateContentPosition',
                args: { key: key, position: position },
            },
        });
    };

    const updateVisibility = (key: string, visibility: boolean) => {
        core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'UpdateContentVisibility',
                args: { key: key, state: visibility },
            },
        });
    };

    const updateTitle = (key: string, title: string | null) => {
        core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'UpdateContentTitle',
                args: { key: key, name: title },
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
            .map(({ key, addon, catalog, position, hidden, title }) => ({
                id: key,
                icon: addon.manifest.logo,
                label: title ? title : contentToLabel(addon, catalog),
                position,
                active: !hidden,
            }))
    ), [ctx.contentSettings, group]);

    return {
        categories,
        settings,
        updatePosition,
        updateVisibility,
        updateTitle,
    };
};

export default useContentSettings;
