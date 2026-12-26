// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { StreamGroup } from './useStreamsByAddon';
import getStreamAudio from './getStreamAudio';

const STORAGE_KEY = 'streams-audio-filter';
const ALL_AUDIO_KEY = 'ALL';
const MULTI_AUDIO_KEY = 'MULTI';
const UNKNOWN_AUDIO_KEY = 'UNKNOWN';

const readSelected = () => {
    try {
        return window.localStorage.getItem(STORAGE_KEY) ?? ALL_AUDIO_KEY;
    } catch {
        return ALL_AUDIO_KEY;
    }
};

const writeSelected = (value: string) => {
    try {
        window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
        // The selection is kept for the current page only
    }
};

const getAudioKeys = (stream: Stream) => {
    const { languages, multi } = getStreamAudio(stream);
    const keys = multi ? [...languages, MULTI_AUDIO_KEY] : languages;
    return keys.length > 0 ? keys : [UNKNOWN_AUDIO_KEY];
};

const useAudioFilter = (groups: StreamGroup[], enabled: boolean) => {
    const { t, i18n } = useTranslation();
    const [stored, setStored] = useState(readSelected);
    const selected = enabled ? stored : ALL_AUDIO_KEY;

    const onSelect = useCallback((value: string) => {
        setStored(value);
        writeSelected(value);
    }, []);

    const onReset = useCallback(() => onSelect(ALL_AUDIO_KEY), [onSelect]);

    const audioKeys = useMemo(() => {
        return new Map(enabled ? groups.flatMap(({ streams }) => streams.map((stream) => [stream, getAudioKeys(stream)] as const)) : []);
    }, [groups, enabled]);

    const getLabel = useMemo(() => {
        let names: Intl.DisplayNames | null = null;
        try {
            names = new Intl.DisplayNames([i18n.language, 'en'], { type: 'language' });
        } catch {
            // The language code is shown instead
        }

        return (key: string) => {
            switch (key) {
                case ALL_AUDIO_KEY: return t('STREAMS_AUDIO_ALL', { defaultValue: 'All audio' });
                case MULTI_AUDIO_KEY: return t('STREAMS_AUDIO_MULTI', { defaultValue: 'Dual / multi audio' });
                case UNKNOWN_AUDIO_KEY: return t('STREAMS_AUDIO_UNKNOWN', { defaultValue: 'Not specified' });
                default: {
                    const name = names?.of(key) ?? key;
                    return name.charAt(0).toLocaleUpperCase() + name.slice(1);
                }
            }
        };
    }, [t, i18n.language]);

    const options = useMemo(() => {
        const counts = new Map<string, number>();
        audioKeys.forEach((keys) => keys.forEach((key) => counts.set(key, (counts.get(key) ?? 0) + 1)));

        const special = [ALL_AUDIO_KEY, MULTI_AUDIO_KEY, UNKNOWN_AUDIO_KEY];
        const languages = new Set(Array.from(counts.keys()).concat(selected).filter((key) => !special.includes(key)));
        const sorted = Array.from(languages)
            .map((value) => ({ value, label: getLabel(value), count: counts.get(value) ?? 0 }))
            .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

        return [
            { value: ALL_AUDIO_KEY, label: getLabel(ALL_AUDIO_KEY), count: audioKeys.size },
            ...sorted,
            ...[MULTI_AUDIO_KEY, UNKNOWN_AUDIO_KEY]
                .filter((value) => counts.has(value) || value === selected)
                .map((value) => ({ value, label: getLabel(value), count: counts.get(value) ?? 0 })),
        ];
    }, [audioKeys, selected, getLabel]);

    const filteredGroups = useMemo(() => {
        return selected === ALL_AUDIO_KEY ?
            groups
            :
            groups
                .map((group) => ({ ...group, streams: group.streams.filter((stream) => audioKeys.get(stream)?.includes(selected)) }))
                .filter(({ streams }) => streams.length > 0);
    }, [groups, audioKeys, selected]);

    return {
        groups: filteredGroups,
        options,
        selected,
        selectedLabel: getLabel(selected),
        active: selected !== ALL_AUDIO_KEY,
        onSelect,
        onReset,
    };
};

export default useAudioFilter;
