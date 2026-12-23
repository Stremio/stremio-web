// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import { Button } from 'stremio/components';
import { usePlatform } from 'stremio/common';
import type { Panel, VideoState } from '../types';
import type usePanels from '../usePanels';
import type useCast from '../useCast';
import type usePictureInPicture from '../usePictureInPicture';
import styles from './styles.less';

const VIDEO_SCALE_ICONS = {
    contain: 'video-scale-fit',
    cover: 'video-scale-crop',
    fill: 'video-scale-stretch',
} as const;

type Props = {
    player: Player,
    state: VideoState,
    panels: ReturnType<typeof usePanels>,
    cast: ReturnType<typeof useCast>,
    pip: ReturnType<typeof usePictureInPicture>,
    statisticsAvailable: boolean,
    subtitlesLoading: boolean,
    videoScaleLabel: string,
    onVideoScaleChanged: () => void,
};

const MenuButtons = ({ player, state, panels, cast, pip, statisticsAvailable, subtitlesLoading, videoScaleLabel, onVideoScaleChanged }: Props) => {
    const { t } = useTranslation();
    const { shell } = usePlatform();
    const { panel, drawerTab, compact, closePanel, togglePanel } = panels;
    const trigger = (next: NonNullable<Panel>) => ({
        'data-panel-trigger': next.id === 'more' && next.statsExpanded ? 'statistics' : next.id,
        'aria-expanded': next.id === panel?.id && (next.id !== 'more' || panel.id !== 'more' || next.statsExpanded === panel.statsExpanded),
        onClick: (event: React.MouseEvent<HTMLDivElement>) => togglePanel(next, event.currentTarget),
    });
    const run = (action: () => void) => () => {
        closePanel();
        action();
    };
    const button = styles['control-bar-button'];
    const inline = classNames(button, styles['inline-button']);
    const buttons = (
        <React.Fragment>
            {
                pip.supported &&
                <Button className={inline} title={t(pip.active ? 'PLAYER_EXIT_PICTURE_IN_PICTURE' : 'PLAYER_PICTURE_IN_PICTURE')} onClick={run(pip.toggle)}>
                    <Icon className={styles['icon']} name={pip.active ? 'pip-exit' : 'pip-enter'} />
                </Button>
            }
            {
                statisticsAvailable &&
                <Button className={button} title={t('PLAYER_STATISTICS')} {...trigger({ id: 'more', statsExpanded: true })}>
                    <Icon className={styles['icon']} name={'network'} />
                </Button>
            }
            <Button className={button} title={t('PLAYBACK_SPEED')} disabled={state.playbackSpeed === null} {...trigger({ id: 'speed' })}>
                <Icon className={styles['icon']} name={'speed'} />
            </Button>
            <Button className={button} title={t('MOBILE_CAST_TO')} disabled={shell.active ? !cast.shellCastSupported : !cast.browserAvailable}
                {...(shell.active ? trigger({ id: 'cast' }) : { onClick: run(cast.requestCastSession) })}>
                <Icon className={styles['icon']} name={'cast'} />
            </Button>
            <Button className={button} title={t('SUBTITLES')} disabled={!state.subtitlesTracks.length && !state.extraSubtitlesTracks.length}
                aria-busy={subtitlesLoading} {...trigger({ id: 'subtitles', view: 'tracks' })}>
                <Icon className={styles['icon']} name={'subtitles'} />
                {
                    subtitlesLoading &&
                    <svg className={styles['sync-ring']} viewBox={'0 0 48 48'} aria-hidden={'true'}>
                        <circle cx={'24'} cy={'24'} r={'22'} />
                    </svg>
                }
            </Button>
            <Button className={button} title={t('AUDIO_TRACKS')} disabled={!state.audioTracks.length} {...trigger({ id: 'audio' })}>
                <Icon className={styles['icon']} name={'audio-tracks'} />
            </Button>
            {
                player.metaItem?.type === 'Ready' && player.metaItem.content.videos.length > 0 &&
                <Button className={button} title={player.metaItem.content.name} {...trigger({ id: 'drawer', tab: drawerTab })}>
                    <Icon className={styles['icon']} name={'episodes'} />
                </Button>
            }
            <Button className={inline} disabled={state.videoScale === null} title={videoScaleLabel} onClick={run(onVideoScaleChanged)}>
                <Icon className={styles['icon']} name={VIDEO_SCALE_ICONS[state.videoScale ?? 'contain']} />
            </Button>
            {
                !compact &&
                <Button className={inline} title={t('MORE')} disabled={!player.selected} {...trigger({ id: 'more', statsExpanded: false })}>
                    <Icon className={styles['icon']} name={'more-horizontal'} />
                </Button>
            }
        </React.Fragment>
    );

    if (!compact) return <div className={styles['control-bar-buttons-menu-container']}>{buttons}</div>;

    return (
        <div className={styles['more-sheet']}>
            <div className={styles['control-bar-container']}>
                <div className={styles['control-bar-buttons-container']}>{buttons}</div>
            </div>
        </div>
    );
};

export default MenuButtons;
