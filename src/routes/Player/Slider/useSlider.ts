// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback, useLayoutEffect, useRef } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import useLiveRef from 'stremio/common/useLiveRef';

type Options = {
    label: string,
    min: number,
    max: number,
    value: number,
    valueText?: string,
    step?: number,
    keyboardStep?: number,
    disabled?: boolean,
    keyboard?: boolean,
    inset?: boolean,
    onChange: (value: number) => void,
    onCommit?: (value: number) => void,
    onCancel?: () => void,
};

type Drag = {
    element: HTMLDivElement,
    pointer: number,
    cancel: () => void,
    value: number,
};

const useSlider = (options: Options) => {
    const { label, min, max, value, valueText, disabled, keyboard = true, step = 1, keyboardStep, onChange } = options;
    const latest = useLiveRef(options);
    const drag = useRef<Drag | null>(null);

    const finish = useCallback((commit: boolean) => {
        const active = drag.current;
        if (!active) return;
        drag.current = null;
        const { element, pointer, value } = active;
        element.ownerDocument.defaultView?.removeEventListener('blur', active.cancel);
        if (element.hasPointerCapture(pointer)) element.releasePointerCapture(pointer);
        element.removeAttribute('data-dragging');
        if (commit) latest.current.onCommit?.(value);
        else latest.current.onCancel?.();
    }, [latest]);

    const cancel = useCallback(() => finish(false), [finish]);

    useLayoutEffect(() => {
        if (disabled) cancel();
        return cancel;
    }, [cancel, disabled]);

    const update = (event: PointerEvent<HTMLDivElement>) => {
        const active = drag.current;
        if (!active || active.pointer !== event.pointerId) return;
        const { left, width, height } = active.element.getBoundingClientRect();
        const inset = options.inset ? height / 2 : 0;
        const ratio = (event.clientX - left - inset) / Math.max(1, width - inset * 2);
        const raw = ratio * (max - min);
        const delta = options.step ? Math.round(raw / step) * step : raw;
        const next = Math.max(min, Math.min(max, min + delta));
        if (next === active.value) return;
        active.value = next;
        onChange(next);
    };

    const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
        if (disabled || drag.current || event.button !== 0 || !event.isPrimary) return;
        event.preventDefault();
        const element = event.currentTarget;
        element.setPointerCapture(event.pointerId);
        element.ownerDocument.defaultView?.addEventListener('blur', cancel);
        element.setAttribute('data-dragging', '');
        drag.current = { element, cancel, pointer: event.pointerId, value: NaN };
        update(event);
    };

    const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
        if (drag.current?.pointer !== event.pointerId) return;
        update(event);
        finish(true);
    };

    const onCancel = (event: PointerEvent<HTMLDivElement>) => {
        if (drag.current?.pointer === event.pointerId) cancel();
    };

    const onKeyDown = (event: KeyboardEvent) => {
        if (disabled || !keyboard || event.ctrlKey || event.metaKey || event.altKey ||
            document.querySelector('[data-shortcuts-modal], [data-gamepad-modal]')) return;
        const delta = keyboardStep ?? step;
        let next;
        switch (event.key) {
            case 'ArrowRight':
            case 'ArrowUp': next = value + delta; break;
            case 'ArrowLeft':
            case 'ArrowDown': next = value - delta; break;
            case 'Home': next = min; break;
            case 'End': next = max; break;
            default: return;
        }
        event.preventDefault();
        event.stopPropagation();
        (event.nativeEvent as globalThis.KeyboardEvent & { spatialNavigationPrevented?: boolean }).spatialNavigationPrevented = true;
        onChange(Math.max(min, Math.min(max, next)));
    };

    return {
        role: 'slider',
        tabIndex: disabled ? undefined : 0,
        'aria-label': label,
        'aria-valuemin': min,
        'aria-valuemax': max,
        'aria-valuenow': value,
        'aria-valuetext': valueText,
        'aria-disabled': disabled,
        onKeyDown,
        onPointerDown,
        onPointerMove: update,
        onPointerUp,
        onPointerCancel: onCancel,
        onLostPointerCapture: onCancel,
    };
};

export default useSlider;
