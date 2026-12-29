// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import { languages } from 'stremio/common';
import Button from 'stremio/components/Button';
import Stepper from '../Stepper';
import withFormat from './withFormat';
import styles from './Audio.less';

type Props = {
    selectedAudioTrackId: string | null,
    pendingAudioTrackId: string | null,
    audioTracks: AudioTrack[],
    onAudioTrackSelected: (id: string) => void,
    audioOutput: string | null,
    audioDelay: number | null,
    onAudioDelayChanged: (delay: number) => void,
};

const Audio = ({ selectedAudioTrackId, pendingAudioTrackId, audioTracks, onAudioTrackSelected, audioOutput, audioDelay, onAudioDelayChanged }: Props) => {
    const { t } = useTranslation();
    const delayLabel = t('STREMIO_TV_PLAYER_AUDIO_DELAY');

    return (
        <div className={styles['audio']}>
            <h2 className={styles['header']}>{t('AUDIO')}</h2>
            <div className={styles['list']}>
                {audioTracks.map(withFormat).map(({ id, label, lang }) => (
                    <Button key={id} role={'button'} className={styles['track']} aria-pressed={selectedAudioTrackId === id}
                        aria-busy={pendingAudioTrackId === id} onClick={() => onAudioTrackSelected(id)}>
                        <span>{languages.label(lang)}</span>
                        {label && <small>{label}</small>}
                    </Button>
                ))}
            </div>
            {audioDelay !== null &&
                <div className={styles['delay']}>
                    <span>{delayLabel}</span>
                    <Stepper key={audioOutput} label={delayLabel} value={audioDelay / 1000} step={0.05} min={-5} max={5}
                        onChange={(value) => onAudioDelayChanged(Math.round(value * 1000))} onReset={() => onAudioDelayChanged(0)} />
                </div>
            }
        </div>
    );
};

export default Audio;
