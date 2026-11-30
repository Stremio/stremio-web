// Copyright (C) 2017-2024 Smart code 203358507

import { useCallback, useMemo, useState } from 'react';
import { useCore } from 'stremio/core';
import useTranslate from 'stremio/common/useTranslate';

const GROUPS = ['Board', 'Search', 'Streams'];

const CONTENT_SETTINGS_ACTIONS = {
    ctx: {
        action: 'Ctx',
        updatePosition: 'UpdateContentPosition',
        updateVisibility: 'UpdateContentVisibility',
        updateTitle: 'UpdateContentTitle',
    },
    profilesManager: {
        action: 'ProfilesManager',
        updatePosition: 'UpdateContentPositionForProfile',
        updateVisibility: 'UpdateContentVisibilityForProfile',
        updateTitle: 'UpdateContentTitleForProfile',
    },
};

type ActionVariant = keyof typeof CONTENT_SETTINGS_ACTIONS;

type Props = {
    contentSettings: ContentSettings;
    variant: ActionVariant;
    profileId?: string;
};

const useContentSettings = ({ contentSettings, variant, profileId }: Props) => {
    const { string, catalogTitle } = useTranslate();
    const core = useCore();

    const contentToLabel = useCallback((addon: Addon, catalog: ResourceRequestPath) => {
        const name = addon.manifest.name;
        const title = catalogTitle({ addon, ...catalog }, true);
        return name + (title ? ` - ${title}` : '');
    }, [catalogTitle]);

    const [group, setGroup] = useState(GROUPS[0]);

    const actions = CONTENT_SETTINGS_ACTIONS[variant];

    const args = useCallback((args: Record<string, unknown>) => {
        if (variant === 'profilesManager' && profileId) {
            return { profile_id: profileId, ...args };
        }
        return args;
    }, [variant, profileId]);

    const updatePosition = useCallback((key: string, position: number) => {
        if (position < 0) return;
        core.transport.dispatch({
            action: actions.action,
            args: {
                action: actions.updatePosition,
                args: args({ key, position }),
            },
        });
    }, [actions, args]);

    const updateVisibility = useCallback((key: string, visibility: boolean) => {
        core.transport.dispatch({
            action: actions.action,
            args: {
                action: actions.updateVisibility,
                args: args({ key, state: visibility }),
            },
        });
    }, [actions, args]);

    const updateTitle = useCallback((key: string, title: string | null) => {
        core.transport.dispatch({
            action: actions.action,
            args: {
                action: actions.updateTitle,
                args: args({ key, title }),
            },
        });
    }, [actions, args]);

    const categories = useMemo(() => ({
        options: GROUPS.map((id) => ({
            label: string(id),
            value: id,
        })),
        selected: [group],
        renderLabelText: () => group,
        onSelect: setGroup,
    }), [group, string]);

    const settings = useMemo(() => (
        contentSettings
            .filter((settings) => settings.group === group)
            .map(({ key, addon, catalog, position, hidden, title }) => ({
                id: key,
                icon: addon.manifest.logo,
                label: title ? title : contentToLabel(addon, catalog),
                position,
                active: !hidden,
            }))
    ), [contentSettings, group, contentToLabel]);

    return {
        categories,
        settings,
        updatePosition,
        updateVisibility,
        updateTitle,
    };
};

export default useContentSettings;
