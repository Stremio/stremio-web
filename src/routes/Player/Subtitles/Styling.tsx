// Copyright (C) 2017-2026 Smart code 203358507

import React, { useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import { SUBTITLES_SIZES } from 'stremio/common/CONSTANTS';
import Button from 'stremio/components/Button';
import Toggle from 'stremio/components/Toggle';
import { RangeSlider } from '../Slider';
import type { SurfaceMode } from '../types';
import { PRESETS, SWATCHES, TRANSPARENT, type ColorKey } from '../useSubtitleStyle';
import type useSubtitleStyle from '../useSubtitleStyle';
import styles from './Subtitles.less';

type Props = {
    styling: ReturnType<typeof useSubtitleStyle>,
    ass: boolean,
    surfaceMode: SurfaceMode,
};

const SAMPLE = 'Aa';
const COLORS: Record<ColorKey, string> = {
    subtitlesTextColor: 'TEXT_COLOR',
    subtitlesBackgroundColor: 'BACKGROUND_COLOR',
    subtitlesOutlineColor: 'OUTLINE_COLOR',
};
const colorKeys = Object.keys(COLORS) as ColorKey[];
const percent = (n: number) => `${n}%`;
const normalize = (color: string) => (color.length === 7 ? color + 'FF' : color).toUpperCase();
const sample = (color: string) => (
    <i className={classNames(styles['sample'], { [styles['clear']]: normalize(color) === TRANSPARENT })} style={{ backgroundColor: color }} />
);

const Styling = ({ styling, ass, surfaceMode }: Props) => {
    const { t } = useTranslation();
    const { settings, locked, size, offset, changeSize, changeOffset, applyStyle, swatch, setSwatch, closeSwatch } = styling;
    const mobile = surfaceMode !== 'desktop';
    const picker = useRef<HTMLDivElement>(null);
    const keyboardColor = useRef<ColorKey | null>(null);
    const disabled = { 'aria-disabled': locked, 'data-gamepad-skip': locked || undefined, tabIndex: locked ? undefined : 0 };
    useLayoutEffect(() => {
        if (!keyboardColor.current || locked) return;
        const target = swatch ? '[aria-pressed="true"]' : '[data-color="' + keyboardColor.current + '"]';
        const buttons = picker.current;
        const button = buttons?.querySelector<HTMLElement>(target) ?? buttons?.querySelector<HTMLElement>('[role="button"]');
        button?.focus({ preventScroll: true });
        if (!swatch) keyboardColor.current = null;
    }, [locked, swatch]);

    const assLabel = t('SETTINGS_ASS_SUBTITLES_STYLING');
    const sizeLabel = t('SIZE');
    const positionLabel = t('PLAYER_SUBTITLES_VERTICAL_POSITION');
    const boldLabel = t('BOLD');
    const colorLabel = swatch ? t(COLORS[swatch]) : t('CHOOSE_COLOR');
    const hint = settings.assSubtitlesStyling !== locked ?
        t('PLAYER_SUBTITLES_ASS_NEXT_LOAD', { defaultValue: 'Changes apply the next time playback starts.' })
        :
        locked && t('PLAYER_SUBTITLES_ASS_LOCKED', { defaultValue: 'Size, position and colors are set by the file.' });

    return (
        <div className={styles['styling']}>
            <div className={styles['looks']} aria-disabled={locked}>
                {PRESETS.map((preset, i) => {
                    const { subtitlesTextColor: color, subtitlesBackgroundColor: backgroundColor, subtitlesOutlineColor: outline } = preset;
                    const active = colorKeys.every((key) => normalize(settings[key]) === preset[key]);
                    const label = colorKeys.map((key) => {
                        const name = SWATCHES.find(([value]) => value === preset[key]);
                        return name && `${t(COLORS[key])} ${t(name[1])}`;
                    }).join(', ');

                    return (
                        <Button key={i} className={styles['look']} role={'button'} aria-label={label} aria-pressed={active}
                            {...disabled} onClick={() => applyStyle(preset)}>
                            <i style={{ backgroundPosition: `${i / 3 * 100}% 42%` }} />
                            <span style={{ color, backgroundColor, WebkitTextStroke: `3.2px ${outline}` }}>{SAMPLE}</span>
                        </Button>
                    );
                })}
            </div>
            <div className={styles['settings']}>
                {(ass || locked) &&
                    <div className={styles['row']}>
                        <span>{assLabel}{hint && <small>{hint}</small>}</span>
                        <Toggle checked={settings.assSubtitlesStyling} aria-label={assLabel}
                            onClick={() => applyStyle({ assSubtitlesStyling: !settings.assSubtitlesStyling })} />
                    </div>
                }
                <div className={classNames(styles['row'], styles['stack'])} aria-disabled={locked}>
                    <span>{sizeLabel}</span>
                    {mobile && <output>{percent(size)}</output>}
                    <div className={styles['slider']}>
                        <RangeSlider label={sizeLabel} min={75} max={250} steps={SUBTITLES_SIZES} value={size}
                            format={percent} disabled={locked} onChange={changeSize} />
                    </div>
                </div>
                <div className={classNames(styles['row'], styles['stack'])} aria-disabled={locked}>
                    <span>{positionLabel}</span>
                    {mobile && <output>{percent(offset)}</output>}
                    <div className={styles['slider']}>
                        <RangeSlider label={positionLabel} min={0} max={100} value={offset} format={percent}
                            disabled={locked} onChange={changeOffset} />
                        {!mobile && <output>{percent(offset)}</output>}
                    </div>
                </div>
                <div className={styles['row']} aria-disabled={locked}>
                    <span>{boldLabel}</span>
                    <Toggle checked={settings.subtitlesBold} aria-label={boldLabel} {...disabled}
                        onClick={() => applyStyle({ subtitlesBold: !settings.subtitlesBold })} />
                </div>
                <div ref={picker} className={styles['row']} aria-disabled={locked}>
                    {!mobile && <span>{colorLabel}</span>}
                    {swatch ?
                        <div className={styles['swatches']} role={'group'} aria-label={colorLabel}>
                            {SWATCHES.map(([color, key]) => (
                                <Button key={key} className={styles['swatch']} role={'button'} aria-label={t(key)} title={t(key)}
                                    aria-pressed={normalize(settings[swatch]) === color} onClick={() => applyStyle({ [swatch]: color })}>
                                    {sample(color)}
                                </Button>
                            ))}
                            <Button className={styles['swatch']} role={'button'} aria-label={t('DONE')} title={t('DONE')} onClick={closeSwatch}>
                                <Icon name={'checkmark'} />
                            </Button>
                        </div>
                        :
                        <div className={styles['colors']} role={'group'} aria-label={colorLabel}>
                            {colorKeys.map((key) => (
                                <Button key={key} className={styles['color']} role={'button'} aria-label={t(COLORS[key])}
                                    {...disabled} data-color={key} onClick={(event) => {
                                        if (locked) return;
                                        keyboardColor.current = event.detail === 0 ? key : null;
                                        setSwatch(key);
                                    }}>
                                    {sample(settings[key])}
                                    <span>{t(COLORS[key]).replace(/ Color$/, '')}</span>
                                </Button>
                            ))}
                        </div>
                    }
                </div>
            </div>
        </div>
    );
};

export default Styling;
