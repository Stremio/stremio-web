// Copyright (C) 2017-2026 Smart code 203358507

import { useMemo } from 'react';
import useModelState from 'stremio/common/useModelState';
import type { AddonParams } from './addonUtils';

const useInstalledAddons = ({ type, transportUrl, catalogId }: AddonParams): InstalledAddons => {
    const action = useMemo(() => {
        if (transportUrl || catalogId) return { action: 'Unload' };
        return {
            action: 'Load',
            args: { model: 'InstalledAddonsWithFilters', args: { request: { type: type ?? null } } },
        };
    }, [type, transportUrl, catalogId]);

    return useModelState({ model: 'installed_addons', action });
};

export default useInstalledAddons;
