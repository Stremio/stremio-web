// Copyright (C) 2017-2026 Smart code 203358507

import React, { forwardRef } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import Button from 'stremio/components/Button';
import { usePlatform } from 'stremio/common';
import type { Panel } from '../types';
import type usePanels from '../usePanels';
import type useCast from '../useCast';
import type usePictureInPicture from '../usePictureInPicture';
import type useSeek from '../useSeek';
import type { VideoController } from '../useVideo';
import { useClock } from '../clock';
import { findChapterIndex } from '../chapters';
import Tooltip from './Tooltip';
import SeekBar from './SeekBar';
import { formatRate } from './SeekBar/formatTime';
import VolumeSlider, { volumeIcon } from './VolumeSlider';
import styles from './ControlBar.less';

type Props = {
    player: Player,
    video: VideoController,
    panels: ReturnType<typeof usePanels>,
    cast: ReturnType<typeof useCast>,
    pip: ReturnType<typeof usePictureInPicture>,
    seek: ReturnType<typeof useSeek>,
    menusHidden: boolean,
    centered: boolean,
    subtitlesLoading: boolean,
    onPlay: () => void,
    onPause: () => void,
    onNext: () => void,
    onSkip: (direction: number) => void,
    onStepSeek: (direction: number, short: boolean) => void,
    onWake: () => void,
    onPointerDown: React.PointerEventHandler,
};

type ActionProps = {
    icon: string,
    label: string,
    className?: string,
    disabled?: boolean,
    loading?: boolean,
    active?: boolean,
    align?: 'start' | 'end',
    placement?: 'bottom' | 'top',
    trigger?: string,
    onClick: React.MouseEventHandler<HTMLDivElement>,
    children?: React.ReactNode,
};

const Action = ({ icon, label, className, disabled, active, loading, align, placement, trigger, onClick, children }: ActionProps) => (
    <Button className={classNames(styles['button'], className)} role={'button'} aria-label={label}
        tabIndex={disabled ? undefined : 0} disabled={disabled} aria-disabled={disabled} data-gamepad-skip={disabled || undefined}
        data-panel-trigger={trigger} aria-expanded={trigger ? active : undefined} aria-pressed={trigger ? undefined : active}
        aria-busy={loading} onClick={disabled ? undefined : onClick}>
        {children ?? <Icon name={icon} />}
        {loading &&
            <svg className={styles['sync-ring']} viewBox={'0 0 48 48'} aria-hidden={'true'}>
                <circle cx={'24'} cy={'24'} r={'22'} />
            </svg>
        }
        <Tooltip align={align} placement={placement}>{label}</Tooltip>
    </Button>
);

const PipButton = ({ pip }: Pick<Props, 'pip'>) => {
    const { t } = useTranslation();
    if (!pip.supported) return null;
    return (
        <Action icon={pip.active ? 'pip-exit' : 'pip-enter'} active={pip.active}
            label={t(pip.active ? 'PLAYER_EXIT_PICTURE_IN_PICTURE' : 'PLAYER_PICTURE_IN_PICTURE')}
            placement={pip.window ? 'top' : 'bottom'} align={'end'} onClick={pip.toggle} />
    );
};

const CastButton = ({ cast, panels }: Pick<Props, 'cast' | 'panels'>) => {
    const { t } = useTranslation();
    const { shell } = usePlatform();
    const { panel, togglePanel, closePanel, surfaceMode } = panels;
    return (
        <Action icon={cast.casting ? 'cast-connected' : 'cast'} label={t('CAST')}
            placement={surfaceMode === 'desktop' ? 'top' : 'bottom'}
            disabled={shell.active ? !cast.shellCastSupported : !cast.browserAvailable}
            trigger={shell.active ? 'cast' : undefined} active={shell.active ? panel?.id === 'cast' : cast.casting}
            onClick={(event) => {
                if (shell.active) togglePanel({ id: 'cast' }, event.detail === 0 ? event.currentTarget : null);
                else {
                    closePanel();
                    cast.requestCastSession();
                }
            }} />
    );
};

export const NavActions = ({ panels, cast, pip }: Pick<Props, 'panels' | 'cast' | 'pip'>) => (
    panels.surfaceMode === 'desktop' ? <PipButton pip={pip} /> : <CastButton cast={cast} panels={panels} />
);

const ChapterButton = ({ video, panels }: Pick<Props, 'video' | 'panels'>) => {
    const { t } = useTranslation();
    const { chapters } = video.state;
    const index = useClock(video.clock, ({ time }) => findChapterIndex(chapters, time));
    const label = index < 0 ? t('PLAYER_CHAPTERS') : chapters[index]?.title ?? t('PLAYER_CHAPTER').replace('%s', String(index + 1));
    const active = panels.panel?.id === 'drawer' && panels.panel.tab === 'chapters';
    return (
        <Button className={styles['chapter']} role={'button'} aria-label={`${t('PLAYER_CHAPTERS')}, ${label}`}
            data-panel-trigger={'chapters'} aria-expanded={active}
            onClick={(event) => panels.togglePanel({ id: 'drawer', tab: 'chapters' }, event.detail === 0 ? event.currentTarget : null)}>
            <span>{label}</span>
            <Icon name={'chevron-forward'} />
            <Tooltip>{t('PLAYER_CHAPTERS')}</Tooltip>
        </Button>
    );
};

const ControlBar = forwardRef<HTMLDivElement, Props>(({
    player, video, panels, cast, pip, seek, menusHidden, centered, subtitlesLoading, onPlay, onPause, onNext, onSkip, onStepSeek, onWake, onPointerDown,
}, ref) => {
    const { t } = useTranslation();
    const { shell } = usePlatform();
    const { panel, surfaceMode, drawerTab, togglePanel } = panels;
    const { state, setVolume, setMuted } = video;
    const { paused, volume, muted, playbackSpeed, chapters } = state;
    const live = !!player.live || state.isLive;
    const portrait = surfaceMode === 'sheet';
    const landscape = surfaceMode === 'side';
    const desktop = surfaceMode === 'desktop';
    const trigger = (next: NonNullable<Panel>) => ({
        trigger: next.id,
        active: panel?.id === next.id && !(panel.id === 'drawer' && panel.tab === 'chapters'),
        onClick: (event: React.MouseEvent<HTMLDivElement>) => togglePanel(next, event.detail === 0 ? event.currentTarget : null),
    });

    const play = (
        <Action icon={paused === false ? 'pause' : 'play'} label={t(paused === false ? 'PLAYER_PAUSE' : 'PLAYER_PLAY')}
            align={desktop ? 'start' : undefined} className={styles['play']} disabled={paused === null} onClick={paused ? onPlay : onPause} />
    );
    const mute = (
        <Action icon={volumeIcon(volume, muted)} label={t(muted ? 'PLAYER_UNMUTE' : 'PLAYER_MUTE')}
            disabled={muted === null} onClick={() => setMuted(!muted)} />
    );
    const next = !player.live && player.nextVideo && <Action icon={'next'} label={t('PLAYER_NEXT_VIDEO')} onClick={onNext} />;
    const more = <Action icon={'more-horizontal'} label={t('MORE')} align={'end'} {...trigger({ id: 'more', statsExpanded: false })} />;
    const timeline = (
        <SeekBar video={video} introOutro={player.introOutro} keyboardSeekTime={seek.keyboardSeekTime}
            live={live} seekable={seek.canSeek} surfaceMode={surfaceMode} compact={menusHidden}
            panelOpen={panel !== null} onSeek={seek.commitSeek} onStepSeek={onStepSeek} onWake={onWake} onPlay={onPlay} />
    );
    if (menusHidden && pip.window) {
        return createPortal(
            <div className={classNames(styles['bar'], styles['compact'])} ref={ref} onPointerDown={onPointerDown}>
                {play}
                {timeline}
                {mute}
                <PipButton pip={pip} />
                {more}
            </div>,
            pip.window.document.body
        );
    }

    const chapter = !live && chapters.length > 0 && <ChapterButton video={video} panels={panels} />;
    const transport = (
        <React.Fragment>
            <Action icon={'skip-back'} className={styles['skip']} label={`${t('GAMEPAD_ACTION_SEEK_BACK')} 10s`}
                disabled={!seek.canSeek} onClick={() => onSkip(-1)} />
            {play}
            <Action icon={'skip-forward'} className={styles['skip']} label={`${t('GAMEPAD_ACTION_SEEK_FWD')} 10s`}
                disabled={!seek.canSeek} onClick={() => onSkip(1)} />
        </React.Fragment>
    );
    const rate = playbackSpeed && playbackSpeed !== 1 ? formatRate(playbackSpeed) : null;
    const subtitlesOn = state.selectedSubtitlesTrackId !== null || state.selectedExtraSubtitlesTrackId !== null;
    const drawer = {
        episodes: { icon: 'episodes', label: t('PLAYER_EPISODES', { defaultValue: 'Episodes' }) },
        info: { icon: 'about', label: t('PLAYER_INFO', { defaultValue: 'Info' }) },
        schedule: { icon: 'calendar-outline', label: t('LIVE_TV_SCHEDULE') },
        chapters: { icon: 'episodes', label: t('PLAYER_CHAPTERS') },
    }[drawerTab];

    return (
        <React.Fragment>
            {landscape && !centered && <div className={styles['cluster']} onPointerDown={onPointerDown}>{transport}</div>}
            <div className={classNames(styles['bar'], styles[surfaceMode])} ref={ref} onPointerDown={onPointerDown}>
                {portrait && chapter}
                {timeline}
                {portrait &&
                    <div className={styles['transport']}>
                        {mute}
                        {transport}
                        {next || <span className={styles['placeholder']} />}
                    </div>
                }
                <div className={styles['buttons']}>
                    {(desktop || (landscape && centered && paused !== null)) && play}
                    {landscape && mute}
                    {!portrait && next}
                    {desktop && mute}
                    {desktop && <VolumeSlider volume={volume} muted={muted} boost={shell.active} onChange={(level) => { onWake(); setVolume(level); }} />}
                    {!portrait && chapter}
                    {!portrait && <div className={styles['spacer']} />}
                    <Action icon={'subtitles'} label={t('SUBTITLES')} loading={subtitlesLoading}
                        className={subtitlesOn ? styles['enabled'] : undefined}
                        disabled={!state.subtitlesTracks.length && !state.extraSubtitlesTracks.length}
                        {...trigger({ id: 'subtitles', view: 'tracks' })} />
                    <Action icon={'audio-tracks'} label={t('AUDIO')} disabled={!state.audioTracks.length} {...trigger({ id: 'audio' })} />
                    <Action icon={'speed'} label={rate ? `${t('PLAYBACK_SPEED')}, ${rate}` : t('PLAYBACK_SPEED')}
                        disabled={playbackSpeed === null} {...trigger({ id: 'speed' })}>
                        {rate ? <span className={styles['rate']}>{rate}</span> : null}
                    </Action>
                    {player.metaItem?.type === 'Ready' && <Action {...drawer} {...trigger({ id: 'drawer', tab: drawerTab })} />}
                    {desktop && <CastButton cast={cast} panels={panels} />}
                    {more}
                </div>
            </div>
        </React.Fragment>
    );
});

ControlBar.displayName = 'ControlBar';

export default ControlBar;
