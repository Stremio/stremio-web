// Copyright (C) 2017-2026 Smart code 203358507

import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import Button from 'stremio/components/Button';
import SegmentedControl from 'stremio/components/SegmentedControl';
import type { VideoState } from '../types';
import type useStatistics from '../useStatistics';
import Actions, { useCopy } from './Actions';
import styles from './More.less';

type Props = React.ComponentProps<typeof Actions> & {
    statistics: ReturnType<typeof useStatistics>,
    statsExpanded: boolean,
    onToggleStats: () => void,
    onScale: (scale: VideoScale) => void,
};

const getStreamDetails = ({ playbackInfo, hdrInfo, audioTracks, selectedAudioTrackId }: VideoState) => {
    const video = playbackInfo?.tracks.find(({ track }) => track === 'video');
    const audioTracksInfo = playbackInfo?.tracks.filter(({ track }) => track === 'audio');
    const audio = audioTracks.find(({ id }) => id === selectedAudioTrackId) ?? (audioTracksInfo?.length === 1 ? audioTracksInfo[0] : undefined);
    const hdr = hdrInfo?.gamma === 'pq' ? 'HDR10' : hdrInfo?.gamma === 'hlg' && 'HLG';
    return [
        video?.height && `${video.height}p`,
        hdr,
        video?.codec?.toUpperCase(),
        [audio?.codec?.toUpperCase(), audio?.channels && `${audio.channels}ch`].filter(Boolean).join(' '),
    ].filter(Boolean).join(' · ');
};

const More = ({ statistics, statsExpanded, onToggleStats, onScale, ...actions }: Props) => {
    const { t } = useTranslation();
    const copy = useCopy();
    const { state } = actions.video;
    const label = t('VIDEO_SCALE').replace(/\s*[:：]\s*$/, '');
    const scales = useMemo(() => [
        { value: 'contain', label: t('PLAYER_SCALE_FIT'), icon: 'video-scale-fit' },
        { value: 'cover', label: t('PLAYER_SCALE_CROP'), icon: 'video-scale-crop' },
        { value: 'fill', label: t('PLAYER_SCALE_STRETCH'), icon: 'video-scale-stretch' },
    ], [t]);
    const { failed, peers, speed, completed, infoHash } = statistics;
    const speedLabel = failed ? '—' : `${speed} ${t('MB_S')}`;
    const percent = completed === null ? null : Math.max(0, Math.min(100, completed));
    const details = statsExpanded && getStreamDetails(state);

    return (
        <React.Fragment>
            <h2 className={styles['header']}>{t('MORE')}</h2>
            <div className={styles['body']}>
                {state.videoScale !== null &&
                    <div className={styles['scale']}>
                        <span>{label}</span>
                        <SegmentedControl options={scales} value={state.videoScale} ariaLabel={label} size={'large'} stretch
                            onSelect={(value) => onScale(value as VideoScale)} />
                    </div>
                }
                {infoHash &&
                    <div className={styles['statistics']}>
                        <Button role={'button'} className={styles['trigger']} aria-expanded={statsExpanded} onClick={onToggleStats}>
                            <Icon name={'network'} />
                            <span>{t('PLAYER_STATISTICS')}</span>
                            {!statsExpanded && <small>{failed ? t('ERROR') : `${peers} ${t('PLAYER_PEERS')} · ${speedLabel}`}</small>}
                            <Icon className={styles['chevron']} name={'chevron-down'} />
                        </Button>
                        {statsExpanded &&
                            <div className={styles['details']}>
                                <div className={styles['values']}>
                                    <div><span>{t('PLAYER_PEERS')}</span><b>{failed ? '—' : peers}</b></div>
                                    <div><span>{t('PLAYER_SPEED')}</span><b>{speedLabel}</b></div>
                                    <div><span>{t('PLAYER_COMPLETED')}</span><b>{percent === null ? '—' : `${percent}%`}</b></div>
                                </div>
                                <div className={styles['meter']}><i style={{ width: `${percent ?? 0}%` }} /></div>
                                {details && <p className={styles['tech']}>{details}</p>}
                                <Button role={'button'} className={styles['hash']} aria-label={`${t('COPY')} ${t('PLAYER_INFO_HASH')}`}
                                    title={infoHash} onClick={(event) => copy(event.currentTarget, infoHash,
                                        t('PLAYER_COPY_INFO_HASH_SUCCESS'), t('PLAYER_COPY_INFO_HASH_ERROR'))}>
                                    <span>{infoHash}</span>
                                    <b>{t('COPY')}</b>
                                </Button>
                            </div>
                        }
                    </div>
                }
                <Actions {...actions} />
            </div>
        </React.Fragment>
    );
};

export default More;
