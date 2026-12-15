// Copyright (C) 2017-2023 Smart code 203358507

const React = require('react');
const ReactDOM = require('react-dom');
const PropTypes = require('prop-types');
const classnames = require('classnames');
const debounce = require('lodash.debounce');
const { useTranslation } = require('react-i18next');
const { default: useRouteFocused } = require('stremio/common/useRouteFocused');
const { getInterfaceScale } = require('stremio/common/interfaceScale');
const { Button, Slider } = require('stremio/components');
const formatTime = require('./formatTime');
const { default: TimeLabel } = require('./TimeLabel');
const styles = require('./styles');

const formatLiveDelay = (delay) => `−${formatTime(Math.max(0, delay)).replace(/^00:/, '').replace(/^0(?=\d:)/, '')}`;

const SeekBar = ({ className, time, duration, buffered, bufferedRanges, onSeekRequested, onPlayRequested, introOutro, playbackSpeed, live, liveTiming, seekable, paused, buffering }) => {
    const { t } = useTranslation();
    const minimum = live && seekable ? liveTiming.start : 0;
    const maximum = live ? seekable ? liveTiming.end : 100 : duration;
    const disabled = !seekable || !Number.isFinite(time) || !Number.isFinite(maximum) || maximum <= minimum;
    const visibleBufferedRanges = React.useMemo(() => {
        if (disabled) return null;
        return bufferedRanges ?? (!live && Number.isFinite(buffered) ? [[minimum, buffered]] : null);
    }, [bufferedRanges, buffered, disabled, live, minimum]);
    const routeFocused = useRouteFocused();
    const sliderRef = React.useRef(null);
    const dragging = React.useRef(false);
    const [seekTime, setSeekTime] = React.useState(null);
    const [hover, setHover] = React.useState(null);
    const displayedTime = seekTime !== null ? seekTime : time;
    const behindLive = live && seekable && Number.isFinite(displayedTime) && maximum - displayedTime > liveTiming.tolerance;
    const currentTime = live && !behindLive ? maximum : displayedTime;

    const resetTimeDebounced = React.useMemo(() => debounce(() => {
        setSeekTime(null);
    }, 1500), []);
    const onCancel = React.useCallback(() => {
        dragging.current = false;
        resetTimeDebounced.cancel();
        setSeekTime(null);
        setHover(null);
    }, [resetTimeDebounced]);
    const onSlide = React.useCallback((time) => {
        resetTimeDebounced.cancel();
        dragging.current = true;
        setHover(null);
        setSeekTime(time);
    }, [resetTimeDebounced]);
    const onMouseMove = React.useCallback((event) => {
        if (disabled || sliderRef.current === null) {
            return;
        }

        const { x, y, width } = sliderRef.current.getBoundingClientRect();
        const position = Math.min(Math.max((event.clientX - x) / width, 0), 1);
        const scale = getInterfaceScale();
        setHover({ time: minimum + position * (maximum - minimum), x: (x + position * width) / scale, y: y / scale });
    }, [disabled, minimum, maximum]);
    const onMouseLeave = React.useCallback(() => {
        setHover(null);
    }, []);
    const onComplete = React.useCallback((time) => {
        dragging.current = false;
        resetTimeDebounced();
        setSeekTime(time);
        if (typeof onSeekRequested === 'function') {
            onSeekRequested(time);
        }
    }, [onSeekRequested, resetTimeDebounced]);
    const goLive = () => {
        if (disabled) return;
        onComplete(maximum);
        if (typeof onPlayRequested === 'function') onPlayRequested();
    };
    React.useLayoutEffect(() => {
        if (!routeFocused || disabled) onCancel();
    }, [routeFocused, disabled, onCancel]);
    React.useLayoutEffect(() => {
        if (!dragging.current && seekTime !== null && Number.isFinite(time) && Math.abs(time - seekTime) < 250) {
            resetTimeDebounced.cancel();
            setSeekTime(null);
        }
    }, [seekTime, time, resetTimeDebounced]);
    React.useEffect(() => {
        return () => {
            resetTimeDebounced.cancel();
        };
    }, [resetTimeDebounced]);
    return (
        <div className={classnames(className, styles['seek-bar-container'], { 'active': seekTime !== null })}>
            <div className={styles['label']}>
                {
                    live ?
                        behindLive ? <span className={styles['live-delay']}>{formatLiveDelay(maximum - displayedTime)}</span> :
                            <div className={classnames(styles['live-badge-layer'], { [styles['at-live']]: paused === false && !buffering })}>
                                <div className={styles['live-badge-label']}>{t('PLAYER_LIVE')}</div>
                            </div>
                        :
                        formatTime(currentTime)
                }
            </div>
            <div ref={sliderRef} className={styles['slider-wrapper']} onMouseMove={onMouseMove} onMouseLeave={onMouseLeave}>
                <Slider
                    className={classnames(styles['slider'], { 'active': seekTime !== null, [styles['live-slider']]: live })}
                    value={
                        !disabled ?
                            currentTime
                            :
                            live ?
                                maximum
                                :
                                0
                    }
                    bufferedRanges={visibleBufferedRanges}
                    minimumValue={minimum}
                    maximumValue={maximum}
                    disabled={disabled}
                    onSlide={onSlide}
                    onComplete={onComplete}
                    onCancel={onCancel}
                    introOutro={introOutro}
                />
                {
                    hover !== null && seekTime === null && !disabled ?
                        ReactDOM.createPortal(
                            <div className={styles['seek-tooltip']} style={{ left: `${hover.x}px`, top: `${hover.y}px` }}>
                                {live ? maximum - hover.time <= liveTiming.tolerance ? t('PLAYER_LIVE') : formatLiveDelay(maximum - hover.time) : formatTime(hover.time)}
                            </div>,
                            sliderRef.current?.ownerDocument.body ?? document.body
                        )
                        :
                        null
                }
            </div>
            {live ?
                <div className={styles['live-action']}>
                    {seekable && (behindLive || paused) && <Button className={styles['go-live']} role={'button'} onClick={goLive}>{t('PLAYER_GO_LIVE', { defaultValue: 'Go live' })}</Button>}
                </div>
                : <TimeLabel duration={duration} currentTime={currentTime} playbackSpeed={playbackSpeed} />}
        </div>
    );
};

SeekBar.propTypes = {
    className: PropTypes.string,
    time: PropTypes.number,
    duration: PropTypes.number,
    buffered: PropTypes.number,
    bufferedRanges: PropTypes.arrayOf(PropTypes.arrayOf(PropTypes.number)),
    onSeekRequested: PropTypes.func,
    onPlayRequested: PropTypes.func,
    introOutro: PropTypes.shape({
        intro: PropTypes.shape({
            from: PropTypes.number,
            to: PropTypes.number,
        }),
        outro: PropTypes.number,
    }),
    playbackSpeed: PropTypes.number,
    live: PropTypes.bool,
    liveTiming: PropTypes.shape({ start: PropTypes.number, end: PropTypes.number, tolerance: PropTypes.number }),
    seekable: PropTypes.bool,
    paused: PropTypes.bool,
    buffering: PropTypes.bool
};

module.exports = SeekBar;
