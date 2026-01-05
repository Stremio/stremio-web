import { useCallback, useMemo, useState } from 'react';
import { useServices } from 'stremio/services';
import useTranslate from 'stremio/common/useTranslate';

const GROUPS = ['Board', 'Search', 'Streams'];

const useProfileContentSettings = (contentSettings: ContentSettings, profileId: string) => {
    const t = useTranslate();
    const translate = useTranslate();
    const { core } = useServices();
    const [group, setGroup] = useState(GROUPS[0]);

    const contentToLabel = useCallback((addon: Addon, catalog: ResourceRequestPath) => {
        if (!addon || !catalog) return '';
        const name = addon?.manifest?.name;
        const catalogTitle = t.catalogTitle({ addon, ...catalog }, true);
        return name + (catalogTitle ? ` - ${catalogTitle}` : '');
    }, [t]);

    const items = useMemo(() => {
        if (!contentSettings || !Array.isArray(contentSettings)) return [];
        return contentSettings
            .filter((settings) => settings.group === group)
            .map(({ key, addon, catalog, position, hidden, title }) => ({
                id: key,
                icon: addon?.manifest?.logo,
                label: title ? title : contentToLabel(addon, catalog),
                position,
                active: !hidden,
            }));
    }, [contentSettings, group, contentToLabel]);

    const categories = useMemo(() => ({
        options: GROUPS.map((id) => ({
            label: translate.string(id),
            value: id,
        })),
        selected: [group],
        renderLabelText: () => group,
        onSelect: setGroup,
    }), [group, translate]);

    const updatePosition = useCallback((key: string, newPosition: number) => {
        if (newPosition < 0) return;
        core.transport.dispatch({
            action: 'ProfilesManager',
            args: {
                action: 'UpdateContentPositionForProfile',
                args: { profile_id: profileId, key, position: newPosition },
            },
        });
    }, []);

    const updateVisibility = useCallback((key: string, visibility: boolean) => {
        core.transport.dispatch({
            action: 'ProfilesManager',
            args: {
                action: 'UpdateContentVisibilityForProfile',
                args: { profile_id: profileId, key, state: visibility },
            },
        });
    }, []);

    const updateTitle = useCallback((key: string, title: string | null) => {
        core.transport.dispatch({
            action: 'ProfilesManager',
            args: {
                action: 'UpdateContentTitleForProfile',
                args: { profile_id: profileId, key, title },
            },
        });
    }, []);

    return {
        items,
        categories,
        updatePosition,
        updateVisibility,
        updateTitle,
    };
};

export default useProfileContentSettings;
