// Copyright (C) 2017-2026 Smart code 203358507

import { useMemo, useRef } from 'react';
import { useCore } from 'stremio/core';
import useModelState from 'stremio/common/useModelState';
import type { AddonParams } from './addonUtils';

const useRemoteAddons = ({ type, transportUrl, catalogId }: AddonParams) => {
    const core = useCore();
    const action = useMemo(() => {
        if (!type || !transportUrl || !catalogId) return { action: 'Unload' };
        const request = {
            base: transportUrl,
            path: { resource: 'addon_catalog', type, id: catalogId, extra: [] },
        };
        return { action: 'Load', args: { model: 'CatalogWithFilters', args: { request } } };
    }, [type, transportUrl, catalogId]);

    const remote: RemoteAddons = useModelState({ model: 'remote_addons', action, deps: ['ctx'] });
    const pendingRetry = useRef<typeof action | null>(null);
    const failed = remote.catalog?.content.type === 'Err';

    const retry = () => {
        if (action.action !== 'Load' || !failed || pendingRetry.current === action) return;
        pendingRetry.current = action;
        core.transport.dispatch(action, 'remote_addons').finally(() => {
            if (pendingRetry.current === action) pendingRetry.current = null;
        });
    };
    return { remote, retry };
};

export default useRemoteAddons;
