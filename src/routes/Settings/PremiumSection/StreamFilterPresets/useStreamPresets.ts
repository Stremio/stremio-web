// Copyright (C) 2017-2025 Smart code 203358507

import { useState, useCallback, useMemo } from 'react';
import { useServices } from 'stremio/services';

export const useStreamPresets = (ctx: Ctx) => {
    const { core } = useServices();
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [selectedPreset, setSelectedPreset] = useState<string | null>(null);
    const [newPreset, setNewPreset] = useState<StreamPreset>({
        name: '',
        keywords: [],
    });
    const [customTag, setCustomTag] = useState('');

    const presets = useMemo(() => ctx.streamPresets || [], [ctx.streamPresets]);

    const onCreatePreset = useCallback(() => {
        if (newPreset.name.trim()) {
            core.transport.dispatch({
                action: 'Ctx',
                args: {
                    action: 'CreateStreamPreset',
                    args: newPreset,
                },
            });
            setNewPreset({ name: '', keywords: [] });
            setCustomTag('');
            setShowCreateModal(false);
        }
    }, [newPreset, core]);

    const onDeletePreset = useCallback(
        (name: string) => {
            core.transport.dispatch({
                action: 'Ctx',
                args: {
                    action: 'DeleteStreamPreset',
                    args: name,
                },
            });
            if (selectedPreset === name) {
                setSelectedPreset(null);
            }
        },
        [core, selectedPreset],
    );

    const onSelectPreset = useCallback(
        (name: string) => {
            core.transport.dispatch({
                action: 'Ctx',
                args: {
                    action: 'SelectStreamPreset',
                    args: name,
                },
            });
            setSelectedPreset(name);
        },
        [core],
    );

    const onCloseModal = useCallback(() => {
        setShowCreateModal(false);
        setNewPreset({ name: '', keywords: [] });
        setCustomTag('');
    }, []);

    const onAddCustomTag = useCallback(
        (event: React.KeyboardEvent<HTMLInputElement>) => {
            if (event.key === 'Enter' && customTag.trim()) {
                setNewPreset((prev) => ({
                    ...prev,
                    keywords: [...prev.keywords, customTag.trim()],
                }));
                setCustomTag('');
            }
        },
        [customTag],
    );

    const onToggleTag = useCallback((tag: string) => {
        setNewPreset((prev) => {
            const isTagSelected = prev.keywords.includes(tag);
            return {
                ...prev,
                keywords: isTagSelected ? prev.keywords.filter((t) => t !== tag) : [...prev.keywords, tag],
            };
        });
    }, []);

    const onRemoveTag = useCallback((tag: string) => {
        setNewPreset((prev) => ({
            ...prev,
            keywords: prev.keywords.filter((t) => t !== tag),
        }));
    }, []);

    const updatePresetName = useCallback((name: string) => {
        setNewPreset((prev) => ({ ...prev, name }));
    }, []);

    return {
        presets,
        selectedPreset,
        showCreateModal,
        newPreset,
        customTag,
        actions: {
            onCreatePreset,
            onDeletePreset,
            onSelectPreset,
            onCloseModal,
            onAddCustomTag,
            onToggleTag,
            onRemoveTag,
            setShowCreateModal,
            setCustomTag,
            updatePresetName,
        },
    };
};
