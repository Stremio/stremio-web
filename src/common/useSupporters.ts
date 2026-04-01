// Copyright (C) 2017-2024 Smart code 203358507

import { useMemo } from 'react';
import useModelState from './useModelState';

const useSupporters = () => {
    // @ts-expect-error ctx is not defined
    const ctx: Ctx = useModelState({ model: 'ctx' });

    const premium = useMemo(() => {
        return ctx?.profile?.hasPremium;
    }, [ctx]);

    return premium;
};

export default useSupporters;
