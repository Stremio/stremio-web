// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import { useSlider } from '../../Slider';
import Tooltip from '../Tooltip';
import styles from './VolumeSlider.less';

type Props = {
    volume: number | null,
    muted: boolean | null,
    boost: boolean,
};

export const volumeIcon = (volume: number | null, muted: boolean | null) => {
    if (muted || volume === 0) return 'volume-mute';
    if (volume === null) return 'volume-off';
    if (volume < 30) return 'volume-low';
    return volume < 70 ? 'volume-medium' : 'volume-high';
};

export const VolumeTrack = ({ volume, muted, boost }: Props) => {
    const level = Math.max(0, (volume ?? 0) / 100);
    const extra = Math.min(1, Math.max(0, level - 1));
    return (
        <div className={classNames(styles['track'], { [styles['split']]: boost, [styles['muted']]: muted })}>
            <div className={styles['base']}>
                <i style={{ transform: `scaleX(${Math.min(1, level)})` }} />
            </div>
            {boost &&
                <div className={styles['boost']}>
                    <i className={styles['dim']} />
                    {extra > 0 &&
                        <div className={styles['reveal']} style={{ transform: `scaleX(${extra})` }}>
                            <i style={{ transform: `scaleX(${1 / extra})` }} />
                        </div>
                    }
                </div>
            }
        </div>
    );
};

const VolumeSlider = ({ volume, muted, boost, onChange }: Props & { onChange: (volume: number) => void }) => {
    const { t } = useTranslation();
    const max = boost ? 200 : 100;
    const value = volume ?? 0;
    const label = `${Math.round(muted ? 0 : value)}%`;
    const slider = useSlider({
        label: t('SETTINGS_SHORTCUT_VOLUME'), value, valueText: label, min: 0, max, step: 1, keyboardStep: 5,
        disabled: !Number.isFinite(volume),
        onChange: (level) => onChange(boost && Math.abs(100 - level) < 4 ? 100 : level),
    });

    return (
        <div {...slider} className={styles['volume']} style={{ '--level': (muted ? 0 : value) / max } as React.CSSProperties}>
            <VolumeTrack {...{ volume, muted, boost }} />
            <div className={styles['handle']} />
            <Tooltip>{label}</Tooltip>
        </div>
    );
};

export default VolumeSlider;
