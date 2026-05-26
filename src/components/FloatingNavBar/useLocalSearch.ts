// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback, useMemo } from 'react';
import { useModelState } from 'stremio/common';
import { useCore } from 'stremio/core';

const useLocalSearch = () => {
    const core = useCore();

    const action = useMemo(() => ({
        action: 'Load',
        args: {
            model: 'LocalSearch',
        },
    }), []);

    const { items } = useModelState({ model: 'local_search', action }) as { items: LocalSearchItem[] };

    const search = useCallback((query: string) => {
        core.transport.dispatch({
            action: 'Search',
            args: {
                action: 'Search',
                args: {
                    searchQuery: query,
                    maxResults: 5,
                },
            },
        });
    }, []);

    return { items, search };
};

export default useLocalSearch;
