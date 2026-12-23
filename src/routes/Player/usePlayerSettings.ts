// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback, useLayoutEffect, useRef } from 'react';
import { deepEqual } from 'fast-equals';
import { useSettings } from 'stremio/common';

const usePlayerSettings = () => {
    const [settings, save] = useSettings();
    const latest = useRef({ settings, save });
    const pending = useRef<Partial<Settings>>({});

    useLayoutEffect(() => {
        latest.current = { settings, save };
        for (const key of Object.keys(pending.current) as (keyof Settings)[]) {
            if (deepEqual(pending.current[key], settings[key])) delete pending.current[key];
        }
    }, [settings, save]);

    const updateSettings = useCallback((patch: Partial<Settings>) => {
        pending.current = { ...pending.current, ...patch };
        latest.current.save({ ...latest.current.settings, ...pending.current });
    }, []);

    return { settings, updateSettings };
};

export default usePlayerSettings;
