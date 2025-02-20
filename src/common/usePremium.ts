// Copyright (C) 2017-2024 Smart code 203358507

import { useMemo } from 'react';
import useModelState from './useModelState';

const usePremium = () => {
    // @ts-expect-error 
    const ctx: Ctx = useModelState({ model: 'ctx' });

    const premium = useMemo(() => {
        return ctx?.profile?.hasPremium;
    }, [ctx]);

    return premium;
};

export default usePremium;
