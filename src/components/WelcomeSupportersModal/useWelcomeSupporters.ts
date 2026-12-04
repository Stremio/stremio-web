// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback, useMemo } from 'react';
import { useCore } from 'stremio/core';
import useProfile from 'stremio/common/useProfile';

const useWelcomeSupporters = () => {
    const core = useCore();
    const profile = useProfile();

    const shouldShow = !!profile.hasPremium && !profile.settings?.supportersWelcomeDismissed;

    const dismiss = useCallback(() => {
        core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'UpdateSettings',
                args: {
                    ...profile.settings,
                    supportersWelcomeDismissed: new Date().toISOString(),
                },
            },
        });
    }, [core, profile.settings]);

    return useMemo(() => ({ shouldShow, dismiss }), [shouldShow, dismiss]);
};

export default useWelcomeSupporters;
