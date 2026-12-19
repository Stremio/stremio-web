import React, { forwardRef, memo, MouseEvent, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import { languages } from 'stremio/common';
import { Button } from 'stremio/components';
import Stepper from '../Stepper';
import { DELAY_STEP_MS } from '../delay';
import styles from './AudioMenu.less';

type Props = {
    className: string,
    selectedAudioTrackId: string | null,
    pendingAudioTrackId: string | null,
    audioTracks: AudioTrack[],
    onAudioTrackSelected: (id: string) => void,
    audioOutput: string | null,
    audioDelay: number | null,
    onAudioDelayChanged: (delay: number) => void,
};

const AudioMenu = memo(forwardRef<HTMLDivElement, Props>(({ className, selectedAudioTrackId, pendingAudioTrackId, audioTracks, onAudioTrackSelected, audioOutput, audioDelay, onAudioDelayChanged }: Props, ref) => {
    const { t } = useTranslation();

    const onAudioTrackClick = useCallback(({ currentTarget }: MouseEvent) => {
        const id = currentTarget.getAttribute('data-id')!;
        onAudioTrackSelected && onAudioTrackSelected(id);
    }, [onAudioTrackSelected]);

    const onDelayChanged = useCallback((seconds: number) => {
        onAudioDelayChanged(Math.round(seconds * 1000));
    }, [onAudioDelayChanged]);

    const onMouseDown = (event: MouseEvent) => {
        // @ts-expect-error: Property 'audioMenuClosePrevented' does not exist on type 'MouseEvent'.
        event.nativeEvent.audioMenuClosePrevented = true;
    };

    return (
        <div ref={ref} className={classNames(className, styles['audio-menu'])} onMouseDown={onMouseDown}>
            <div className={styles['container']}>
                <div className={styles['header']}>
                    { t('AUDIO_TRACKS') }
                </div>
                <div className={styles['list']}>
                    {
                        audioTracks.map(({ id, label, lang }) => (
                            <Button
                                key={id}
                                role={'button'}
                                aria-pressed={selectedAudioTrackId === id}
                                aria-busy={pendingAudioTrackId === id}
                                title={label}
                                className={classNames(styles['option'], { 'selected': selectedAudioTrackId === id })}
                                data-id={id}
                                onClick={onAudioTrackClick}
                            >
                                <div className={styles['info']}>
                                    <div className={styles['lang']}>
                                        {languages.label(lang)}
                                    </div>
                                    <div className={styles['label']}>
                                        {label}
                                    </div>
                                </div>
                                {
                                    selectedAudioTrackId === id ?
                                        <div className={styles['icon']} />
                                        :
                                        null
                                }
                            </Button>
                        ))
                    }
                </div>
                {
                    audioDelay !== null &&
                        <Stepper
                            key={audioOutput}
                            accelerate
                            className={styles['stepper']}
                            label={'DELAY'}
                            value={audioDelay / 1000}
                            unit={'s'}
                            step={DELAY_STEP_MS / 1000}
                            min={-5}
                            max={5}
                            onChange={onDelayChanged}
                        />
                }
            </div>
        </div>
    );
}));

export default AudioMenu;
