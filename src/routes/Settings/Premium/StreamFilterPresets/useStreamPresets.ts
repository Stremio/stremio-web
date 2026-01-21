// Copyright (C) 2017-2025 Smart code 203358507

import { useCallback, useMemo } from 'react';
import { useServices } from 'stremio/services';

export const useStreamPresets = (ctx: Ctx) => {
    const { core } = useServices();

    const presets = useMemo(() => ctx.streamPresets || [], [ctx.streamPresets]);

    const onCreate = useCallback((streamPreset: StreamPreset) => {
        core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'CreateStreamPreset',
                args: [streamPreset.name, streamPreset.include, streamPreset.exclude],
            },
        });
    }, []);

    const onDelete = useCallback((id: string) => {
        core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'DeleteStreamPreset',
                args: id,
            },
        });
    }, []);

    const onSelect = useCallback((id: string) => {
        core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'SelectStreamPreset',
                args: id,
            },
        });
    }, []);

    return {
        presets,
        onCreate,
        onDelete,
        onSelect,
    };
};
