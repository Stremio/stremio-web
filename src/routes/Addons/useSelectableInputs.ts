// Copyright (C) 2017-2026 Smart code 203358507

import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import toPath from 'stremio/router/toPath';
import useTranslate from 'stremio/common/useTranslate';

const useSelectableInputs = (installed: InstalledAddons, remote: RemoteAddons, installedCount: number, compact: boolean) => {
    const { t } = useTranslation();
    const translate = useTranslate();
    const navigate = useNavigate();
    const onSelect = (value: string) => navigate(toPath(value));
    const catalogs = [...installed.selectable.catalogs, ...remote.selectable.catalogs];
    const types = installed.selected ? installed.selectable.types : remote.selectable.types;
    const all = compact ? t('TYPE_ALL') : t('ADDON_ALL_TYPES', { defaultValue: 'All types' });
    const typeLabel = (type?: string | null) => !type || type === 'all' ? all : translate.stringWithPrefix(type, 'TYPE_');
    const selectedType = installed.selected ? installed.selected.request.type : remote.selected?.request.path.type;
    const allTypes = types.find(({ type }) => type === null || type === 'all');
    const community = remote.selectable.catalogs.find(({ name }) => name.toLowerCase() === 'community');

    return {
        catalog: {
            options: catalogs.map(({ name, deepLinks }) => ({
                value: deepLinks.addons,
                label: t(`ADDON_CATALOG_${name.toUpperCase()}`, { defaultValue: name }),
                count: name.toLowerCase() === 'installed' ? installedCount : undefined,
            })),
            value: catalogs.find(({ selected }) => selected)?.deepLinks.addons ?? null,
            onSelect,
        },
        type: {
            title: typeLabel(selectedType),
            options: types.map(({ type, deepLinks }) => ({
                value: deepLinks.addons,
                label: typeLabel(type),
            })),
            value: types.find(({ selected }) => selected)?.deepLinks.addons,
            onSelect,
        },
        showAll: () => onSelect(allTypes?.deepLinks.addons ?? '#/addons'),
        browseCommunity: community && (() => onSelect(community.deepLinks.addons)),
    };
};

export default useSelectableInputs;
