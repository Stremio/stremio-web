import React, { forwardRef, useMemo } from 'react';
import classNames from 'classnames';
import { useTranslation } from 'react-i18next';
import { Image } from 'stremio/components';
import styles from './Buffering.less';

type Statistics = {
    peers: number,
    speed: number,
    downloaded: number | null,
};

type Props = {
    className: string,
    phase: 'opening' | 'seeking' | 'buffering' | 'audio',
    audioTrackLabel?: string | null,
    compact?: boolean,
    logo: string,
    progress: number,
    statistics?: Statistics | null,
};

const statusKeys = {
    seeking: 'PLAYER_SEEKING',
    buffering: 'PLAYER_BUFFERING',
    audio: 'PLAYER_SWITCHING_AUDIO',
};

const Buffering = forwardRef<HTMLDivElement, Props>(({ className, phase, audioTrackLabel, compact, logo, progress, statistics }, ref) => {
    const { t } = useTranslation();

    const style = useMemo(() => {
        return {
            clipPath: `inset(0 ${100 - progress}% 0 0)`,
        };
    }, [progress]);

    if (phase !== 'opening') {
        return (
            <div ref={ref} className={classNames(className, styles['buffering'], { [styles['compact']]: compact })}>
                <div role={'status'} className={styles['playback-status']}>
                    <span className={styles['spinner']} aria-hidden={'true'} />
                    <span className={styles['message']}>
                        {phase === 'audio' && audioTrackLabel ? t('PLAYER_SWITCHING_AUDIO_TO', { track: audioTrackLabel }) : t(statusKeys[phase])}
                    </span>
                </div>
            </div>
        );
    }

    return (
        <div ref={ref} className={classNames(className, styles['buffering'], { [styles['with-statistics']]: !!statistics })}>
            <Image
                className={styles['logo']}
                style={style}
                src={logo}
                alt={' '}
                fallbackSrc={require('/assets/images/stremio_symbol.png')}
            />
            <Image
                className={classNames(styles['logo'], styles['background'])}
                src={logo}
                alt={' '}
                fallbackSrc={require('/assets/images/stremio_symbol.png')}
            />
            <div className={styles['statistics']}>
                <div role={'status'} className={styles['status-label']}>{t('LOADING')}</div>
                {statistics ?
                    <>
                        <div className={styles['stat']}>{`${statistics.peers} ${t('PLAYER_PEERS')}`}</div>
                        <div className={styles['stat']}>{`${statistics.speed} ${t('MB_S')}`}</div>
                        {
                            statistics.downloaded !== null ?
                                <div className={styles['stat']}>{`${statistics.downloaded} MB`}</div>
                                :
                                null
                        }
                    </> : null}
            </div>
        </div>
    );
});

export default Buffering;
