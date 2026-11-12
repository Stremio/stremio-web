// Copyright (C) 2017-2026 Smart code 203358507

import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useCore } from 'stremio/core';
import { CONSTANTS } from 'stremio/common';

const useProfileLockTimeout = (profile: Profile) => {
    const { t } = useTranslation();
    const core = useCore();

    return useMemo(() => {
        const label = (duration: number | null) => {
            if (duration === null) return t('NEVER');
            if (duration === 0) return t('SETTINGS_PROFILE_LOCK_ON_RESTART');
            const hours = duration / 3600000;
            if (Number.isInteger(hours)) return `${hours} ${t(hours === 1 ? 'HOUR' : 'HOURS')}`;
            return `${duration / 60000} ${t('MINUTES')}`;
        };
        const current = profile.settings.profileLockTimeout === undefined ? 0 : profile.settings.profileLockTimeout;

        return {
            options: CONSTANTS.PROFILE_LOCK_TIMEOUT_DURATIONS.map((duration: number | null) => ({
                value: `${duration}`,
                label: label(duration)
            })),
            value: `${current}`,
            title: () => label(current),
            onSelect: (value: string) => {
                core.transport.dispatch({
                    action: 'Ctx',
                    args: {
                        action: 'UpdateSettings',
                        args: {
                            ...profile.settings,
                            profileLockTimeout: value === 'null' ? null : parseInt(value, 10)
                        }
                    }
                });
            }
        };
    }, [t, core.transport, profile.settings]);
};

export default useProfileLockTimeout;
