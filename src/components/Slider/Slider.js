// Copyright (C) 2017-2023 Smart code 203358507

const React = require('react');
const PropTypes = require('prop-types');
const classnames = require('classnames');
const { default: useRouteFocused } = require('stremio/common/useRouteFocused');
const useAnimationFrame = require('stremio/common/useAnimationFrame');
const useLiveRef = require('stremio/common/useLiveRef');
const { MINIMUM_OUTRO_DURATION } = require('stremio/common/CONSTANTS');
const styles = require('./styles');

const Slider = ({ className, value, buffered, minimumValue, maximumValue, disabled, onSlide, onComplete, audioBoost, introOutro, stepValue }) => {
    const minimum = minimumValue !== null && !isNaN(minimumValue) ? minimumValue : 0;
    const maximum = maximumValue !== null && !isNaN(maximumValue) ? maximumValue : 100;
    const currentValue = value !== null && !isNaN(value) ? Math.min(maximum, Math.max(minimum, value)) : 0;
    const minimumValueRef = useLiveRef(minimum);
    const maximumValueRef = useLiveRef(maximum);
    const stepValueRef = useLiveRef(stepValue !== null && !isNaN(stepValue) ? stepValue : null);
    const valueRef = useLiveRef(currentValue);
    const onSlideRef = useLiveRef(onSlide);
    const onCompleteRef = useLiveRef(onComplete);
    const sliderContainerRef = React.useRef(null);
    const routeFocused = useRouteFocused();
    const [requestThumbAnimation, cancelThumbAnimation] = useAnimationFrame();
    const calculateValueForMouseX = React.useCallback((mouseX) => {
        if (sliderContainerRef.current === null) {
            return 0;
        }

        const { x: sliderX, width: sliderWidth } = sliderContainerRef.current.getBoundingClientRect();
        const thumbStart = Math.min(Math.max(mouseX - sliderX, 0), sliderWidth);
        const value = (thumbStart / sliderWidth) * (maximumValueRef.current - minimumValueRef.current) + minimumValueRef.current;
        const normalizedValue = stepValueRef.current ? parseFloat((Math.round(value / stepValueRef.current) * stepValueRef.current).toFixed(2)) : value;
        return normalizedValue;
    }, []);
    const thumbWindowRef = React.useRef(window);
    const retainThumb = React.useCallback(() => {
        const thumbWindow = sliderContainerRef.current?.ownerDocument.defaultView ?? window;
        thumbWindowRef.current = thumbWindow;
        thumbWindow.addEventListener('blur', onBlur);
        thumbWindow.addEventListener('mouseup', onMouseUp);
        thumbWindow.addEventListener('touchend', onTouchEnd);
        thumbWindow.addEventListener('mousemove', onMouseMove);
        thumbWindow.addEventListener('touchmove', onTouchMove);
        const rootElement = thumbWindow.document.documentElement;
        rootElement.className = classnames(rootElement.className, styles['active-slider-within']);
    }, []);
    const releaseThumb = React.useCallback(() => {
        cancelThumbAnimation();
        const thumbWindow = thumbWindowRef.current;
        thumbWindow.removeEventListener('blur', onBlur);
        thumbWindow.removeEventListener('mouseup', onMouseUp);
        thumbWindow.removeEventListener('touchend', onTouchEnd);
        thumbWindow.removeEventListener('mousemove', onMouseMove);
        thumbWindow.removeEventListener('touchmove', onTouchMove);
        const rootElement = thumbWindow.document.documentElement;
        const classList = rootElement.className.split(' ');
        const classIndex = classList.indexOf(styles['active-slider-within']);
        if (classIndex !== -1) {
            classList.splice(classIndex, 1);
            rootElement.className = classnames(classList);
        }
    }, []);
    const onBlur = React.useCallback(() => {
        if (typeof onSlideRef.current === 'function') {
            onSlideRef.current(valueRef.current);
        }

        if (typeof onCompleteRef.current === 'function') {
            onCompleteRef.current(valueRef.current);
        }

        releaseThumb();
    }, []);
    const onMouseUp = React.useCallback((event) => {
        const value = calculateValueForMouseX(event.clientX);
        if (typeof onCompleteRef.current === 'function') {
            onCompleteRef.current(value);
        }

        releaseThumb();
    }, []);
    const onMouseMove = React.useCallback((event) => {
        requestThumbAnimation(() => {
            const value = calculateValueForMouseX(event.clientX);
            if (typeof onSlideRef.current === 'function') {
                onSlideRef.current(value);
            }
        });
    }, []);
    const onMouseDown = React.useCallback((event) => {
        if (event.button !== 0) {
            return;
        }

        const value = calculateValueForMouseX(event.clientX);
        if (typeof onSlideRef.current === 'function') {
            onSlideRef.current(value);
        }

        retainThumb();
    }, []);
    const onTouchStart = React.useCallback((event) => {
        const touch = event.touches[0];
        const value = calculateValueForMouseX(touch.clientX);
        if (typeof onSlideRef.current === 'function') {
            onSlideRef.current(value);
        }

        retainThumb();
        event.preventDefault();
    }, []);
    const onTouchMove = React.useCallback((event) => {
        requestThumbAnimation(() => {
            const touch = event.touches[0];
            const value = calculateValueForMouseX(touch.clientX);
            if (typeof onSlideRef.current === 'function') {
                onSlideRef.current(value);
            }
        });

        event.preventDefault();
    }, []);
    const onTouchEnd = React.useCallback((event) => {
        const touch = event.changedTouches[0];
        const value = calculateValueForMouseX(touch.clientX);
        if (typeof onCompleteRef.current === 'function') {
            onCompleteRef.current(value);
        }

        releaseThumb();
    }, []);
    React.useLayoutEffect(() => {
        if (!routeFocused || disabled) {
            releaseThumb();
        }
    }, [routeFocused, disabled]);
    React.useLayoutEffect(() => {
        return () => {
            releaseThumb();
        };
    }, []);
    const clampToUnitInterval = (value) => Math.max(0, Math.min(1, value));
    const range = (maximum - minimum) || 1;
    const toPosition = (absValue) => clampToUnitInterval((absValue - minimum) / range);

    const thumbPosition = toPosition(currentValue);

    const hasIntro = Boolean(
        introOutro?.intro &&
        Number.isFinite(introOutro.intro.from) &&
        Number.isFinite(introOutro.intro.to)
    );
    const introFromPosition = hasIntro ? toPosition(introOutro.intro.from) : null;
    const introToPosition = hasIntro ? toPosition(introOutro.intro.to) : null;

    const hasOutro = Number.isFinite(introOutro?.outro) &&
        introOutro.outro > 0 &&
        maximum - introOutro.outro >= MINIMUM_OUTRO_DURATION;
    const outroFromPosition = hasOutro ? toPosition(introOutro.outro) : null;

    const showIntro = hasIntro && Number.isFinite(introFromPosition) && Number.isFinite(introToPosition);
    const showOutro = hasOutro && Number.isFinite(outroFromPosition);

    return (
        <div ref={sliderContainerRef} className={classnames(className, styles['slider-container'], { 'disabled': disabled })} onMouseDown={onMouseDown} onTouchStart={onTouchStart}>
            <div className={styles['layer']}>
                <div className={classnames(styles['track'], { [styles['audio-boost']]: audioBoost })} />
                {buffered?.map(([start, end]) => {
                    const left = toPosition(start);
                    const width = toPosition(end) - left;
                    return width > 0 ? (
                        <div
                            key={start}
                            className={styles['buffered-range']}
                            style={{ left: `${left * 100}%`, width: `${width * 100}%` }}
                        />
                    ) : null;
                })}
            </div>
            <div className={styles['layer']}>
                <div
                    className={classnames(styles['track-after'], { [styles['audio-boost']]: audioBoost })}
                    style={{ '--mask-width': `calc(${thumbPosition.toFixed(3)} * 100%)` }}
                />
            </div>
            {
                showIntro ?
                    <div className={styles['layer']}>
                        <div className={classnames(styles['intro'], { [styles['rounded']]: introFromPosition === 0 })} style={{ marginLeft: `calc(100% * ${introFromPosition})`, width: `calc(100% * (${introToPosition} - ${introFromPosition}))` }} />
                        <div className={styles['marker']} style={{ '--position': introFromPosition }} />
                    </div>
                    : null
            }
            {
                showOutro ?
                    <div className={styles['layer']}>
                        <div className={styles['outro']} style={{ marginLeft: `calc(100% * ${outroFromPosition})`, width: `calc(100% * (1 - ${outroFromPosition}))` }} />
                        <div className={styles['marker']} style={{ '--position': outroFromPosition }} />
                    </div>
                    : null
            }
            <div className={styles['layer']}>
                <div className={styles['thumb']} style={{ marginLeft: `calc(100% * ${thumbPosition.toFixed(3)})` }} />
            </div>
        </div>
    );
};

Slider.propTypes = {
    className: PropTypes.string,
    value: PropTypes.number,
    buffered: PropTypes.arrayOf(PropTypes.arrayOf(PropTypes.number)),
    minimumValue: PropTypes.number,
    maximumValue: PropTypes.number,
    stepValue: PropTypes.number,
    disabled: PropTypes.bool,
    onSlide: PropTypes.func,
    onComplete: PropTypes.func,
    audioBoost: PropTypes.bool,
    introOutro: PropTypes.shape({
        intro: PropTypes.shape({
            from: PropTypes.number,
            to: PropTypes.number
        }),
        outro: PropTypes.number,
    })
};

module.exports = Slider;
