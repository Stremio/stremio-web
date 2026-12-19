// Copyright (C) 2017-2023 Smart code 203358507

const React = require('react');
const ReactDOM = require('react-dom');
const PropTypes = require('prop-types');
const classnames = require('classnames');
const { default: Icon } = require('@stremio/stremio-icons/react');
const { BottomSheet, Button } = require('stremio/components');
const { useServices } = require('stremio/services');
const SeekBar = require('./SeekBar');
const VolumeSlider = require('./VolumeSlider');
const styles = require('./styles');
const screenSizes = require('stremio/common/screen-sizes.less');
const { useMediaQuery, usePlatform } = require('stremio/common');
const { t } = require('i18next');

const VIDEO_SCALE_ICONS = {
    contain: 'video-scale-fit',
    cover: 'video-scale-crop',
    fill: 'video-scale-stretch'
};

const ControlBar = React.forwardRef(({
    className,
    paused,
    time,
    duration,
    buffered,
    volume,
    muted,
    playbackSpeed,
    pictureInPicture,
    pictureInPictureSupported,
    subtitlesTracks,
    subtitlesLoading,
    audioTracks,
    metaItem,
    nextVideo,
    stream,
    introOutro,
    statisticsAvailable,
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
    onCloseButtonsMenu,
    onTouchEnd,
    ...props
}, ref) => {
    const { chromecast } = useServices();
    const platform = usePlatform();
    const compact = useMediaQuery(`(max-width: ${screenSizes.minimum})`) && !menusHidden;
    React.useEffect(() => {
        if (!compact && buttonsMenuOpen) onCloseButtonsMenu();
    }, [compact, buttonsMenuOpen, onCloseButtonsMenu]);
    const [chromecastServiceActive, setChromecastServiceActive] = React.useState(() => chromecast.active);
    const onSubtitlesButtonMouseDown = React.useCallback((event) => {
        event.nativeEvent.subtitlesMenuClosePrevented = true;
    }, []);
    const onAudioButtonMouseDown = React.useCallback((event) => {
        event.nativeEvent.audioMenuClosePrevented = true;
    }, []);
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
    const buttons = [
        pictureInPictureSupported && {
            icon: pictureInPicture ? 'pip-exit' : 'pip-enter',
            label: t(pictureInPicture ? 'PLAYER_EXIT_PICTURE_IN_PICTURE' : 'PLAYER_PICTURE_IN_PICTURE'),
            inline: true, onClick: onTogglePictureInPicture,
        },
        statisticsAvailable && {
            icon: 'network', label: t('PLAYER_STATISTICS'),
            onMouseDown: onStatisticsButtonMouseDown, onClick: onToggleStatisticsMenu,
        },
        {
            icon: 'speed', label: t('PLAYER_PLAYBACK_SPEED'), disabled: playbackSpeed === null,
            onMouseDown: onSpeedButtonMouseDown, onClick: onToggleSpeedMenu,
        },
        {
            icon: 'cast', label: t('MOBILE_CAST_TO'), disabled: castButtonDisabled,
            onMouseDown: onCastDevicesButtonMouseDown, onClick: onChromecastButtonClick,
        },
        {
            icon: 'subtitles', label: t('SUBTITLES'), disabled: !subtitlesTracks?.length, busy: subtitlesLoading,
            onMouseDown: onSubtitlesButtonMouseDown, onClick: onToggleSubtitlesMenu,
        },
        {
            icon: 'audio-tracks', label: t('AUDIO_TRACKS'), disabled: !audioTracks?.length,
            onMouseDown: onAudioButtonMouseDown, onClick: onToggleAudioMenu,
        },
        metaItem?.content?.videos?.length > 0 && {
            icon: 'episodes', label: t('VIDEOS'),
            onMouseDown: onVideosButtonMouseDown, onClick: onToggleSideDrawer,
        },
        {
            icon: VIDEO_SCALE_ICONS[videoScale || 'contain'], label: compact ? `${t('VIDEO_SCALE')} ${videoScaleLabel}` : videoScaleLabel,
            inline: true, disabled: videoScale === null, onClick: onVideoScaleChanged,
        },
        {
            icon: 'more-horizontal', label: t('LIVE_TV_PLAYBACK_OPTIONS'), inline: true, disabled: !stream,
            onMouseDown: onOptionsButtonMouseDown, onClick: onToggleOptionsMenu,
        },
    ].filter(Boolean).map(({ icon, label, inline, disabled, busy, onMouseDown, onClick }) => (
        <Button
            key={icon}
            className={classnames(styles['control-bar-button'], { [styles['inline-button']]: inline })}
            role={'button'}
            title={label}
            aria-label={label}
            aria-busy={busy}
            aria-disabled={disabled}
            disabled={disabled}
            tabIndex={compact && !disabled ? 0 : -1}
            activateOnSpace
            onMouseDown={onMouseDown}
            onClick={disabled ? undefined : (event) => {
                if (compact) onCloseButtonsMenu();
                onClick(event);
            }}
        >
            <Icon className={styles['icon']} name={icon} />
            {compact && <span>{label}</span>}
            {
                busy &&
                    <svg className={styles['sync-ring']} viewBox={'0 0 48 48'} aria-hidden={'true'}>
                        <circle cx={'24'} cy={'24'} r={'22'} />
                    </svg>
            }
        </Button>
    ));
    const controlBar = (
        <div ref={ref} {...props} onTouchStart={props.onMouseOver} onTouchMove={props.onMouseMove} onTouchEnd={onTouchEnd} className={classnames(className, styles['control-bar-container'])}>
            <SeekBar
                className={styles['seek-bar']}
                time={time}
                duration={duration}
                buffered={buffered}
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
                <Button className={classnames(styles['control-bar-button'], { 'disabled': typeof paused !== 'boolean' })} title={paused ? t('PLAYER_PLAY') : t('PLAYER_PAUSE')} tabIndex={-1} onMouseDown={onPlayPauseButtonMouseDown} onClick={onPlayPauseButtonClick}>
                    <Icon className={styles['icon']} name={typeof paused !== 'boolean' || paused ? 'play' : 'pause'} />
                </Button>
                {
                    nextVideo !== null ?
                        <Button className={classnames(styles['control-bar-button'])} title={t('PLAYER_NEXT_VIDEO')} tabIndex={-1} onClick={onNextVideoButtonClick}>
                            <Icon className={styles['icon']} name={'next'} />
                        </Button>
                        :
                        null
                }
                <Button className={classnames(styles['control-bar-button'], { 'disabled': typeof muted !== 'boolean' })} title={muted ? t('PLAYER_UNMUTE') : t('PLAYER_MUTE')} tabIndex={-1} onClick={onMuteButtonClick}>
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
                {
                    compact ?
                        <>
                            <Button
                                className={styles['control-bar-buttons-menu-button']}
                                role={'button'}
                                aria-label={t('MORE')}
                                aria-expanded={buttonsMenuOpen}
                                aria-haspopup={'dialog'}
                                activateOnSpace
                                onClick={onToggleButtonsMenu}
                            >
                                <Icon className={styles['icon']} name={'more-vertical'} />
                            </Button>
                            <BottomSheet
                                className={styles['more-sheet']}
                                title={t('MORE')}
                                show={buttonsMenuOpen}
                                onCloseRequest={onCloseButtonsMenu}
                                closeOnContentClick={false}
                            >
                                <div className={styles['sheet-actions']}>{buttons}</div>
                            </BottomSheet>
                        </>
                        :
                        <div className={styles['control-bar-buttons-menu-container']}>{buttons}</div>
                }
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
    onCloseButtonsMenu: PropTypes.func,
    onMouseOver: PropTypes.func,
    onMouseMove: PropTypes.func,
    onTouchEnd: PropTypes.func,
};

module.exports = ControlBar;
