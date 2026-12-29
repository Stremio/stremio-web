// Copyright (C) 2017-2026 Smart code 203358507

import { useMemo } from 'react';
import useModelState from 'stremio/common/useModelState';

export const loadAddonDetails = (transportUrl: string) => ({
    action: 'Load',
    args: { model: 'AddonDetails', args: { transportUrl } },
});

const useAddonDetails = (transportUrl: string | null): AddonDetails => {
    const action = useMemo(() => transportUrl === null ? { action: 'Unload' } : loadAddonDetails(transportUrl), [transportUrl]);
    return useModelState({ model: 'addon_details', action });
};

export default useAddonDetails;
