// Copyright (C) 2017-2026 Smart code 203358507

import { useMemo, useCallback } from 'react';
import { useCore } from 'stremio/core';

type Profile = {
    settings: {
        appearance: {
            navigationStyle: string;
        };
        [key: string]: unknown;
    };
};

const useAppearanceOptions = (profile: Profile) => {
    const core = useCore();

    const navigationStyle = profile.settings.appearance?.navigationStyle ?? 'standard';

    const setNavigationStyle = useCallback((value: string) => {
        core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'UpdateSettings',
                args: {
                    ...profile.settings,
                    appearance: {
                        ...profile.settings.appearance,
                        navigationStyle: value,
                    },
                },
            },
        });
    }, [profile.settings]);

    return useMemo(() => ({
        navigationStyle,
        setNavigationStyle,
    }), [navigationStyle, setNavigationStyle]);
};

export default useAppearanceOptions;
