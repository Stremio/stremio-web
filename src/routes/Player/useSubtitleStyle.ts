// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback, useEffect, useState } from 'react';
import { SUBTITLES_SIZES } from 'stremio/common/CONSTANTS';
import { useShortcut } from 'stremio/common/Shortcuts';
import useLiveRef from 'stremio/common/useLiveRef';
import type { VideoController } from './useVideo';
import type { PlayerController } from './usePlayer';
import type { Panel } from './types';

export type ColorKey = 'subtitlesTextColor' | 'subtitlesBackgroundColor' | 'subtitlesOutlineColor';
type Colors = Pick<Settings, ColorKey>;
type StylePatch = Partial<Pick<Settings, ColorKey | 'subtitlesBold' | 'assSubtitlesStyling'>>;

const WHITE = '#FFFFFFFF';
const YELLOW = '#FFE14DFF';
const BLACK = '#000000FF';
export const TRANSPARENT = '#00000000';

export const SWATCHES = [
    [WHITE, 'SETTINGS_SUBTITLES_COLOR_WHITE'],
    [YELLOW, 'SETTINGS_SUBTITLES_COLOR_YELLOW'],
    ['#7CE38BFF', 'SETTINGS_SUBTITLES_COLOR_GREEN'],
    ['#7FDCF0FF', 'SETTINGS_SUBTITLES_COLOR_CYAN'],
    ['#F08BE0FF', 'SETTINGS_SUBTITLES_COLOR_MAGENTA'],
    ['#FF6B6BFF', 'SETTINGS_SUBTITLES_COLOR_RED'],
    [BLACK, 'SETTINGS_SUBTITLES_COLOR_BLACK'],
    [TRANSPARENT, 'BUTTON_COLOR_TRANSPARENT'],
] as const;

const preset = (subtitlesTextColor: string, boxed: boolean): Colors => ({
    subtitlesTextColor,
    subtitlesBackgroundColor: boxed ? BLACK : TRANSPARENT,
    subtitlesOutlineColor: boxed ? TRANSPARENT : BLACK,
});

export const PRESETS = [preset(WHITE, false), preset(WHITE, true), preset(YELLOW, false), preset(YELLOW, true)];

type Options = Pick<PlayerController, 'player' | 'streamStateChanged'> & {
    video: VideoController,
    settings: Settings,
    updateSettings: (patch: Partial<Settings>) => void,
    shortcutsEnabled: boolean,
    panel: Panel,
};

const useSubtitleStyle = ({ video, player, settings, updateSettings, streamStateChanged, shortcutsEnabled, panel }: Options) => {
    const { state, events, setSubtitlesSize, setSubtitlesOffset, setSubtitlesTextColor, setSubtitlesBackgroundColor,
        setSubtitlesOutlineColor, setSubtitlesBold } = video;
    const [swatch, setSwatch] = useState<ColorKey | null>(null);
    const closeSwatch = useCallback(() => setSwatch(null), []);
    const locked = state.assSubtitlesStylingActive;
    const styling = panel?.id === 'subtitles' && panel.view === 'styling';
    useEffect(() => {
        if (!styling || locked) closeSwatch();
    }, [closeSwatch, locked, styling]);

    const preview = useCallback((patch: StylePatch) => {
        if (patch.subtitlesTextColor !== undefined) setSubtitlesTextColor(patch.subtitlesTextColor);
        if (patch.subtitlesBackgroundColor !== undefined) setSubtitlesBackgroundColor(patch.subtitlesBackgroundColor);
        if (patch.subtitlesOutlineColor !== undefined) setSubtitlesOutlineColor(patch.subtitlesOutlineColor);
        if (patch.subtitlesBold !== undefined) setSubtitlesBold(patch.subtitlesBold);
    }, [setSubtitlesBackgroundColor, setSubtitlesBold, setSubtitlesOutlineColor, setSubtitlesTextColor]);

    const applyStyle = useCallback((patch: StylePatch) => {
        if (locked && patch.assSubtitlesStyling === undefined) return;
        preview(patch);
        updateSettings(patch);
    }, [locked, preview, updateSettings]);

    const size = player.streamState?.subtitleSize ?? settings.subtitlesSize;
    const offset = player.streamState?.subtitleOffset ?? settings.subtitlesOffset;
    const latest = useLiveRef({ settings, size, offset });
    useEffect(() => {
        const initialize = () => {
            const { settings, size, offset } = latest.current;
            preview(settings);
            setSubtitlesSize(size);
            setSubtitlesOffset(offset);
        };
        events.on('implementationChanged', initialize);
        return () => { events.off('implementationChanged', initialize); };
    }, [events, latest, preview, setSubtitlesOffset, setSubtitlesSize]);

    useEffect(() => {
        if (state.stream === null) return;
        setSubtitlesSize(size);
        setSubtitlesOffset(offset);
    }, [offset, setSubtitlesOffset, setSubtitlesSize, size, state.stream]);

    const changeSize = useCallback((value: number) => {
        if (locked) return;
        setSubtitlesSize(value);
        streamStateChanged({ subtitleSize: value });
    }, [locked, setSubtitlesSize, streamStateChanged]);

    const changeOffset = useCallback((value: number) => {
        if (locked) return;
        setSubtitlesOffset(value);
        streamStateChanged({ subtitleOffset: value });
    }, [locked, setSubtitlesOffset, streamStateChanged]);

    const external = state.selectedExtraSubtitlesTrackId !== null;
    const currentSize = (external ? state.extraSubtitlesSize : state.subtitlesSize) ?? size;
    const currentOffset = (external ? state.extraSubtitlesOffset : state.subtitlesOffset) ?? offset;
    useShortcut('subtitlesSize', useCallback((combo) => {
        const sizes = SUBTITLES_SIZES as number[];
        const next = combo === 1 ? sizes.find((n) => n > currentSize) : sizes.slice().reverse().find((n) => n < currentSize);
        if (next !== undefined) changeSize(next);
    }, [changeSize, currentSize]), shortcutsEnabled && !locked);

    return {
        settings, locked, size: currentSize, offset: currentOffset, applyStyle, changeSize, changeOffset,
        swatch, swatchOpen: styling && swatch !== null, setSwatch, closeSwatch,
    };
};

export default useSubtitleStyle;
