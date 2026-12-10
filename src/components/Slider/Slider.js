// Copyright (C) 2017-2023 Smart code 203358507

const React = require('react');
const PropTypes = require('prop-types');
const classnames = require('classnames');
const { default: useRouteFocused } = require('stremio/common/useRouteFocused');
const useAnimationFrame = require('stremio/common/useAnimationFrame');
const useLiveRef = require('stremio/common/useLiveRef');
const { MINIMUM_OUTRO_DURATION } = require('stremio/common/CONSTANTS');
const styles = require('./styles');

const activeSliders = new Set();

const Slider = ({ className, value, bufferedRanges, minimumValue, maximumValue, disabled, onSlide, onComplete, onCancel, audioBoost, introOutro, stepValue }) => {
    const minimum = minimumValue !== null && !isNaN(minimumValue) ? minimumValue : 0;
    const maximum = maximumValue !== null && !isNaN(maximumValue) ? maximumValue : 100;
    const currentValue = value !== null && !isNaN(value) ? Math.min(maximum, Math.max(minimum, value)) : 0;
    const minimumValueRef = useLiveRef(minimum);
    const maximumValueRef = useLiveRef(maximum);
    const stepValueRef = useLiveRef(stepValue !== null && !isNaN(stepValue) ? stepValue : null);
    const valueRef = useLiveRef(currentValue);
    const onSlideRef = useLiveRef(onSlide);
    const onCompleteRef = useLiveRef(onComplete);
    const onCancelRef = useLiveRef(onCancel);
    const dragRef = React.useRef(null);
    const routeFocused = useRouteFocused();
    const [requestThumbAnimation, cancelThumbAnimation] = useAnimationFrame();
    const valueForPointer = React.useCallback((element, clientX) => {
        const { x, width } = element.getBoundingClientRect();
        if (width <= 0) return valueRef.current;

        const position = Math.min(Math.max((clientX - x) / width, 0), 1);
        const value = minimumValueRef.current + position * (maximumValueRef.current - minimumValueRef.current);
        const step = stepValueRef.current;
        return step ? parseFloat((Math.round(value / step) * step).toFixed(2)) : value;
    }, [minimumValueRef, maximumValueRef, stepValueRef, valueRef]);

    const finishDrag = React.useCallback(() => {
        const drag = dragRef.current;
        if (drag === null) return;

        dragRef.current = null;
        cancelThumbAnimation();
        drag.stopListening();
        activeSliders.delete(drag);
        if (![...activeSliders].some(({ root }) => root === drag.root)) {
            drag.root.classList.remove(styles['active-slider-within']);
        }
        if (drag.element.hasPointerCapture(drag.id)) {
            drag.element.releasePointerCapture(drag.id);
        }
    }, [cancelThumbAnimation]);

    const cancelDrag = React.useCallback(() => {
        if (dragRef.current !== null) {
            finishDrag();
            onCancelRef.current?.();
        }
    }, [finishDrag, onCancelRef]);

    const onPointerMove = React.useCallback(({ pointerId, clientX }) => {
        const drag = dragRef.current;
        if (drag?.id !== pointerId) return;

        requestThumbAnimation(() => onSlideRef.current?.(valueForPointer(drag.element, clientX)));
    }, [requestThumbAnimation, valueForPointer, onSlideRef]);

    const onPointerUp = React.useCallback(({ pointerId, clientX }) => {
        const drag = dragRef.current;
        if (drag?.id !== pointerId) return;

        finishDrag();
        onCompleteRef.current?.(valueForPointer(drag.element, clientX));
    }, [finishDrag, valueForPointer, onCompleteRef]);

    const onPointerCancel = React.useCallback(({ pointerId }) => {
        if (dragRef.current?.id === pointerId) cancelDrag();
    }, [cancelDrag]);

    const onPointerDown = React.useCallback((event) => {
        if (disabled || !event.isPrimary || event.button !== 0 || dragRef.current !== null) return;

        const element = event.currentTarget;
        const pointerWindow = element.ownerDocument.defaultView ?? window;
        const root = element.ownerDocument.documentElement;
        element.setPointerCapture(event.pointerId);
        pointerWindow.addEventListener('pointermove', onPointerMove, true);
        pointerWindow.addEventListener('pointerup', onPointerUp, true);
        pointerWindow.addEventListener('pointercancel', onPointerCancel, true);
        pointerWindow.addEventListener('blur', cancelDrag);
        const drag = {
            id: event.pointerId,
            element,
            root,
            stopListening: () => {
                pointerWindow.removeEventListener('pointermove', onPointerMove, true);
                pointerWindow.removeEventListener('pointerup', onPointerUp, true);
                pointerWindow.removeEventListener('pointercancel', onPointerCancel, true);
                pointerWindow.removeEventListener('blur', cancelDrag);
            }
        };
        dragRef.current = drag;
        activeSliders.add(drag);
        root.classList.add(styles['active-slider-within']);
        onSlideRef.current?.(valueForPointer(element, event.clientX));
    }, [disabled, valueForPointer, onPointerMove, onPointerUp, onPointerCancel, cancelDrag, onSlideRef]);

    React.useLayoutEffect(() => {
        if (!routeFocused || disabled) cancelDrag();
    }, [routeFocused, disabled, cancelDrag]);

    React.useLayoutEffect(() => finishDrag, [finishDrag]);

    const clampToUnitInterval = (value) => Math.max(0, Math.min(1, value));
    const range = (maximum - minimum) || 1;
    const toPosition = (absValue) => clampToUnitInterval((absValue - minimum) / range);

    const thumbPosition = toPosition(currentValue);
    const bufferSegments = React.useMemo(() => {
        const range = maximum - minimum;
        if (!bufferedRanges || range <= 0) return [];

        return bufferedRanges.flatMap(([start, end]) => {
            const left = Math.max(start, minimum);
            const right = Math.min(end, maximum);
            return right > left ? [{
                start,
                left: `${(left - minimum) / range * 100}%`,
                width: `${(right - left) / range * 100}%`
            }] : [];
        });
    }, [bufferedRanges, minimum, maximum]);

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
        <div
            className={classnames(className, styles['slider-container'], { 'disabled': disabled })}
            onPointerDown={onPointerDown}
            onLostPointerCapture={onPointerCancel}
        >
            <div className={styles['layer']}>
                <div className={classnames(styles['track'], { [styles['audio-boost']]: audioBoost })} />
                {bufferSegments.map(({ start, left, width }) =>
                    <div key={start} className={styles['buffered-range']} style={{ left, width }} aria-hidden={'true'} />
                )}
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
    bufferedRanges: PropTypes.arrayOf(PropTypes.arrayOf(PropTypes.number)),
    minimumValue: PropTypes.number,
    maximumValue: PropTypes.number,
    stepValue: PropTypes.number,
    disabled: PropTypes.bool,
    onSlide: PropTypes.func,
    onComplete: PropTypes.func,
    onCancel: PropTypes.func,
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
