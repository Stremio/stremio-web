// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback } from 'react';
import { useModelState } from 'stremio/common';
import { useCore } from 'stremio/core';

const useSearchHistory = () => {
    const core = useCore();
    const { searchHistory: items } = useModelState({ model: 'ctx' }) as { searchHistory: SearchHistory };

    const clear = useCallback(() => {
        core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'ClearSearchHistory',
            },
        });
    }, []);

    return { items, clear };
};

export default useSearchHistory;
