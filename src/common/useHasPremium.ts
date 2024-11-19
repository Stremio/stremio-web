// Copyright (C) 2017-2024 Smart code 203358507

import { useEffect, useMemo, useState } from 'react';
import useModelState from './useModelState';

const useHasPremium = (initialized: boolean) => {
    const [premium, setPremium] = useState(false);

    // @ts-ignore
    const ctx: Ctx | null = useModelState({ model: 'ctx' });

    const hasPremium = useMemo(() => {
        return ctx?.profile?.hasPremium || false;
    }, [ctx]);

    useEffect(() => {
        if (initialized) {
            setPremium(hasPremium);
        };
    }, [initialized, hasPremium]);

    return premium;
};

export default useHasPremium;
