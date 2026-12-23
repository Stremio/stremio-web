// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import Button from 'stremio/components/Button';
import { formatRate } from '../ControlBar/SeekBar/formatTime';
import { RangeSlider } from '../Slider';
import styles from './Speed.less';

const PRESETS = [0.5, 1, 1.25, 1.5, 1.75, 2, 4];

type Props = {
    speed: number,
    onChange: (speed: number) => void,
};

const Speed = ({ speed, onChange }: Props) => {
    const { t } = useTranslation();
    const label = t('PLAYBACK_SPEED');

    return (
        <React.Fragment>
            <h2 className={styles['header']}>{label}<output>{formatRate(speed)}</output></h2>
            <div className={styles['slider']}>
                <RangeSlider label={label} value={speed} min={0.1} max={4} step={0.05} notch={1} format={formatRate} onChange={onChange} />
            </div>
            <div className={styles['presets']}>
                {PRESETS.map((rate) => (
                    <Button key={rate} role={'button'} className={styles['preset']} aria-label={formatRate(rate)}
                        aria-pressed={rate === speed} onClick={() => onChange(rate)}>
                        {rate}
                    </Button>
                ))}
            </div>
        </React.Fragment>
    );
};

export default Speed;
