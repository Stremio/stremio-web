// Copyright (C) 2017-2023 Smart code 203358507

const React = require('react');
const ReactDOM = require('react-dom');
const PropTypes = require('prop-types');
const classnames = require('classnames');
const { default: Icon } = require('@stremio/stremio-icons/react');
const { Button } = require('stremio/components');
const { useServices } = require('stremio/services');
const SeekBar = require('./SeekBar');
const VolumeSlider = require('./VolumeSlider');
const styles = require('./styles');
const { usePlatform } = require('stremio/common');
const { t } = require('i18next');

const VIDEO_SCALE_ICONS = {
    contain: 'video-scale-fit',
    cover: 'video-scale-crop',
    fill: 'video-scale-stretch'
};

const ToolButton = ({ className, icon, label, disabled, busy, expanded, onMouseDown, onClick }) => (
    <Button
        className={classnames(styles['control-bar-button'], className)}
        role={'button'}
        disabled={disabled}
        tabIndex={disabled ? -1 : 0}
        title={label}
        aria-label={label}
        aria-disabled={disabled || undefined}
        aria-busy={busy}
        aria-expanded={expanded}
        activateOnSpace
        onMouseDown={onMouseDown}
        onClick={disabled ? undefined : onClick}
    >
        <Icon className={styles['icon']} name={icon} />
        <span className={styles['tool-label']}>{label}</span>
        {busy &&
            <svg className={styles['sync-ring']} viewBox={'0 0 48 48'} aria-hidden={'true'}>
                <circle cx={'24'} cy={'24'} r={'22'} />
            </svg>
        }
    </Button>
);

ToolButton.propTypes = {
    className: PropTypes.string,
    icon: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    disabled: PropTypes.bool,
    busy: PropTypes.bool,
    expanded: PropTypes.bool,
    onMouseDown: PropTypes.func,
    onClick: PropTypes.func,
};

const ControlBar = React.forwardRef(({
    className,
    paused,
    time,
    duration,
    buffered,
    bufferedRanges,
    volume,
    muted,
    playbackSpeed,
    pictureInPicture,
    pictureInPictureSupported,
    subtitlesTracks,
    subtitlesLoading,
    audioTracks,
    audioTrackLoading,
    audioMenuOpen,
    metaItem,
    nextVideo,
    stream,
    introOutro,
    statisticsAvailable,
    statisticsOpen,
    statisticsLabel,
    onPlayRequested,
    onPauseRequested,
    onNextVideoRequested,
    onMuteRequested,
    onUnmuteRequested,
    onVolumeChangeRequested,
    onSeekRequested,
    onToggleSubtitlesMenu,
    onToggleAudioMenu,
    onToggleSpeedMenu,
    onToggleSideDrawer,
    onToggleOptionsMenu,
    shellCastSupported,
    onToggleCastDevicesMenu,
    videoScale,
    videoScaleLabel,
    live,
    liveTiming,
    seekable,
    buffering,
    onVideoScaleChanged,
    onToggleStatisticsMenu,
    onTogglePictureInPicture,
    menusHidden,
    container,
    buttonsMenuOpen,
    onToggleButtonsMenu,
    onTouchEnd,
    ...props
}, ref) => {
    const { chromecast } = useServices();
    const platform = usePlatform();
    const [chromecastServiceActive, setChromecastServiceActive] = React.useState(() => chromecast.active);
    const onSubtitlesButtonMouseDown = React.useCallback((event) => {
        event.nativeEvent.subtitlesMenuClosePrevented = true;
    }, []);
    const onAudioButtonMouseDown = React.useCallback((event) => {
        event.nativeEvent.audioMenuClosePrevented = true;
    }, []);
    const statisticsTitle = statisticsLabel ?? t('PLAYER_STATISTICS');
    const onSpeedButtonMouseDown = React.useCallback((event) => {
        event.nativeEvent.speedMenuClosePrevented = true;
    }, []);
    const onVideosButtonMouseDown = React.useCallback((event) => {
        event.nativeEvent.videosMenuClosePrevented = true;
    }, []);
    const onOptionsButtonMouseDown = React.useCallback((event) => {
        event.nativeEvent.optionsMenuClosePrevented = true;
    }, []);
    const onStatisticsButtonMouseDown = React.useCallback((event) => {
        event.nativeEvent.statisticsMenuClosePrevented = true;
    }, []);
    const onCastDevicesButtonMouseDown = React.useCallback((event) => {
        event.nativeEvent.castDevicesMenuClosePrevented = true;
    }, []);
    const onPlayPauseButtonMouseDown = React.useCallback((event) => {
        event.nativeEvent.liveSyncMenuClosePrevented = true;
    }, []);
    const onToolsMouseDown = React.useCallback((event) => {
        event.nativeEvent.buttonsMenuClosePrevented = true;
    }, []);
    const onPlayPauseButtonClick = React.useCallback(() => {
        if (paused) {
            if (typeof onPlayRequested === 'function') {
                onPlayRequested();
            }
        } else {
            if (typeof onPauseRequested === 'function') {
                onPauseRequested();
            }
        }
    }, [paused, onPlayRequested, onPauseRequested]);
    const onNextVideoButtonClick = React.useCallback(() => {
        if (nextVideo !== null && typeof onNextVideoRequested === 'function') {
            onNextVideoRequested();
        }
    }, [nextVideo, onNextVideoRequested]);
    const onMuteButtonClick = React.useCallback(() => {
        if (muted) {
            if (typeof onUnmuteRequested === 'function') {
                onUnmuteRequested();
            }
        } else {
            if (typeof onMuteRequested === 'function') {
                onMuteRequested();
            }
        }
    }, [muted, onMuteRequested, onUnmuteRequested]);
    const castButtonDisabled = platform.shell.active ? !shellCastSupported : !chromecastServiceActive;
    const onChromecastButtonClick = React.useCallback(() => {
        if (platform.shell.active) {
            if (shellCastSupported && typeof onToggleCastDevicesMenu === 'function') {
                onToggleCastDevicesMenu();
            }
            return;
        }
        if (castButtonDisabled) {
            return;
        }
        chromecast.transport.requestSession();
    }, [castButtonDisabled, platform.shell.active, shellCastSupported, onToggleCastDevicesMenu]);
    React.useEffect(() => {
        const onStateChanged = () => {
            setChromecastServiceActive(chromecast.active);
        };
        chromecast.on('stateChanged', onStateChanged);
        return () => {
            chromecast.off('stateChanged', onStateChanged);
        };
    }, []);
    const controlBar = (
        <div ref={ref} {...props} onTouchStart={props.onMouseOver} onTouchMove={props.onMouseMove} onTouchEnd={onTouchEnd} className={classnames(className, styles['control-bar-container'])}>
            <SeekBar
                className={styles['seek-bar']}
                time={time}
                duration={duration}
                buffered={buffered}
                bufferedRanges={bufferedRanges}
                onSeekRequested={onSeekRequested}
                introOutro={introOutro}
                playbackSpeed={playbackSpeed}
                live={live}
                liveTiming={liveTiming}
                paused={paused}
                onPlayRequested={onPlayRequested}
                seekable={seekable}
                buffering={buffering}
            />
            <div className={classnames(styles['control-bar-buttons-container'], { [styles['menus-hidden']]: menusHidden })}>
                <Button className={styles['control-bar-button']} role={'button'} title={paused ? t('PLAYER_PLAY') : t('PLAYER_PAUSE')} disabled={typeof paused !== 'boolean'} tabIndex={typeof paused === 'boolean' ? 0 : -1} activateOnSpace onMouseDown={onPlayPauseButtonMouseDown} onClick={onPlayPauseButtonClick}>
                    <Icon className={styles['icon']} name={typeof paused !== 'boolean' || paused ? 'play' : 'pause'} />
                </Button>
                {
                    nextVideo !== null ?
                        <Button className={styles['control-bar-button']} role={'button'} title={t('PLAYER_NEXT_VIDEO')} activateOnSpace onClick={onNextVideoButtonClick}>
                            <Icon className={styles['icon']} name={'next'} />
                        </Button>
                        :
                        null
                }
                <Button className={styles['control-bar-button']} role={'button'} title={muted ? t('PLAYER_UNMUTE') : t('PLAYER_MUTE')} disabled={typeof muted !== 'boolean'} tabIndex={typeof muted === 'boolean' ? 0 : -1} activateOnSpace onClick={onMuteButtonClick}>
                    <Icon
                        className={styles['icon']}
                        name={
                            (typeof muted === 'boolean' && muted) ? 'volume-mute' :
                                (volume === null || isNaN(volume)) ? 'volume-off' :
                                    volume === 0 ? 'volume-mute' :
                                        volume < 30 ? 'volume-low' :
                                            volume < 70 ? 'volume-medium' :
                                                'volume-high'
                        }
                    />
                </Button>
                {
                    !platform.isMobile ?
                        <VolumeSlider
                            className={styles['volume-slider']}
                            volume={volume}
                            muted={muted}
                            onVolumeChangeRequested={onVolumeChangeRequested}
                        />
                        : null
                }
                <div className={styles['spacing']} />
                <Button
                    className={styles['control-bar-buttons-menu-button']}
                    role={'button'}
                    title={t('MORE')}
                    aria-expanded={buttonsMenuOpen}
                    activateOnSpace
                    onMouseDown={onToolsMouseDown}
                    onClick={onToggleButtonsMenu}
                >
                    <Icon className={styles['icon']} name={'more-vertical'} />
                </Button>
                <div className={classnames(styles['control-bar-buttons-menu-container'], { 'open': buttonsMenuOpen })} onMouseDown={onToolsMouseDown}>
                    {
                        pictureInPictureSupported &&
                            <ToolButton
                                className={styles['inline-button']}
                                icon={pictureInPicture ? 'pip-exit' : 'pip-enter'}
                                label={t(pictureInPicture ? 'PLAYER_EXIT_PICTURE_IN_PICTURE' : 'PLAYER_PICTURE_IN_PICTURE')}
                                onClick={onTogglePictureInPicture}
                            />
                    }
                    {
                        statisticsAvailable &&
                            <Button
                                className={styles['control-bar-button']}
                                role={'button'}
                                title={statisticsTitle}
                                aria-label={statisticsTitle}
                                aria-expanded={statisticsOpen}
                                activateOnSpace
                                onMouseDown={onStatisticsButtonMouseDown}
                                onClick={onToggleStatisticsMenu}
                            >
                                <Icon className={styles['icon']} name={'network'} />
                                <span className={styles['tool-label']}>{statisticsTitle}</span>
                            </Button>
                    }
                    <ToolButton icon={'speed'} label={t('PLAYER_PLAYBACK_SPEED')} disabled={playbackSpeed === null} onMouseDown={onSpeedButtonMouseDown} onClick={onToggleSpeedMenu} />
                    <ToolButton icon={'cast'} label={t('CAST')} disabled={castButtonDisabled} onMouseDown={onCastDevicesButtonMouseDown} onClick={onChromecastButtonClick} />
                    <ToolButton
                        icon={'subtitles'}
                        label={t('SUBTITLES')}
                        disabled={!Array.isArray(subtitlesTracks) || subtitlesTracks.length === 0}
                        busy={subtitlesLoading}
                        onMouseDown={onSubtitlesButtonMouseDown}
                        onClick={onToggleSubtitlesMenu}
                    />
                    <ToolButton
                        icon={'audio-tracks'}
                        label={t('AUDIO_TRACKS')}
                        disabled={!Array.isArray(audioTracks) || audioTracks.length === 0}
                        busy={audioTrackLoading}
                        expanded={audioMenuOpen}
                        onMouseDown={onAudioButtonMouseDown}
                        onClick={onToggleAudioMenu}
                    />
                    {metaItem?.content?.videos?.length > 0 &&
                        <ToolButton icon={'episodes'} label={t('PLAYER_EPISODES')} onMouseDown={onVideosButtonMouseDown} onClick={onToggleSideDrawer} />
                    }
                    <ToolButton
                        icon={VIDEO_SCALE_ICONS[videoScale || 'contain']}
                        label={videoScaleLabel}
                        disabled={videoScale === null}
                        onClick={onVideoScaleChanged}
                    />
                    <ToolButton
                        icon={'more-horizontal'}
                        label={t('LIVE_TV_PLAYBACK_OPTIONS')}
                        disabled={!stream}
                        onMouseDown={onOptionsButtonMouseDown}
                        onClick={onToggleOptionsMenu}
                    />
                </div>
            </div>
        </div>
    );
    return container ? ReactDOM.createPortal(controlBar, container) : controlBar;
});

ControlBar.propTypes = {
    className: PropTypes.string,
    paused: PropTypes.bool,
    time: PropTypes.number,
    duration: PropTypes.number,
    buffered: PropTypes.number,
    bufferedRanges: PropTypes.arrayOf(PropTypes.arrayOf(PropTypes.number)),
    volume: PropTypes.number,
    muted: PropTypes.bool,
    playbackSpeed: PropTypes.number,
    pictureInPicture: PropTypes.bool,
    pictureInPictureSupported: PropTypes.bool,
    menusHidden: PropTypes.bool,
    container: PropTypes.object,
    videoScale: PropTypes.string,
    videoScaleLabel: PropTypes.string,
    live: PropTypes.bool,
    liveTiming: PropTypes.object,
    seekable: PropTypes.bool,
    buffering: PropTypes.bool,
    onVideoScaleChanged: PropTypes.func,
    subtitlesTracks: PropTypes.array,
    subtitlesLoading: PropTypes.bool,
    audioTracks: PropTypes.array,
    audioTrackLoading: PropTypes.bool,
    audioMenuOpen: PropTypes.bool,
    metaItem: PropTypes.object,
    nextVideo: PropTypes.object,
    stream: PropTypes.object,
    introOutro: PropTypes.shape({
        intro: PropTypes.shape({
            from: PropTypes.number,
            to: PropTypes.number,
        }),
        outro: PropTypes.number,
    }),
    statisticsAvailable: PropTypes.bool,
    statisticsOpen: PropTypes.bool,
    statisticsLabel: PropTypes.string,
    onPlayRequested: PropTypes.func,
    onPauseRequested: PropTypes.func,
    onNextVideoRequested: PropTypes.func,
    onMuteRequested: PropTypes.func,
    onUnmuteRequested: PropTypes.func,
    onVolumeChangeRequested: PropTypes.func,
    onSeekRequested: PropTypes.func,
    onToggleSubtitlesMenu: PropTypes.func,
    onToggleAudioMenu: PropTypes.func,
    onToggleSpeedMenu: PropTypes.func,
    onToggleSideDrawer: PropTypes.func,
    onToggleOptionsMenu: PropTypes.func,
    shellCastSupported: PropTypes.bool,
    onToggleCastDevicesMenu: PropTypes.func,
    onToggleStatisticsMenu: PropTypes.func,
    onTogglePictureInPicture: PropTypes.func,
    buttonsMenuOpen: PropTypes.bool,
    onToggleButtonsMenu: PropTypes.func,
    onMouseOver: PropTypes.func,
    onMouseMove: PropTypes.func,
    onTouchEnd: PropTypes.func,
};

module.exports = ControlBar;
