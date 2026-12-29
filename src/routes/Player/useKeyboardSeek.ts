// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLiveRef } from 'stremio/common';

type DebouncedCallback = (() => void) & {
    cancel: () => void,
    flush: () => void,
};

type Props = {
    getRange: () => { time: number, start: number, end: number } | null,
    onSeek: (time: number) => void,
    setSeeking: (seeking: boolean) => void,
};

const debounce = require('lodash.debounce') as (callback: () => void, wait: number) => DebouncedCallback;
const DEBOUNCE_TIME = 300;
const PREVIEW_TIME = 1500;
const HOLD_ACCELERATION = 1.05;
const MAX_HOLD_STEP = 0.1;

const useKeyboardSeek = ({ getRange, onSeek, setSeeking }: Props) => {
    const [target, setTarget] = useState<number | null>(null);
    const targetRef = useRef<number | null>(null);
    const pending = useRef(false);
    const holdStep = useRef<number | null>(null);
    const frame = useRef<number | null>(null);
    const onSeekRef = useLiveRef(onSeek);

    const reset = useMemo(() => debounce(() => {
        targetRef.current = null;
        setTarget(null);
    }, PREVIEW_TIME), []);

    const commit = useMemo(() => debounce(() => {
        if (pending.current && targetRef.current !== null) {
            pending.current = false;
            onSeekRef.current(targetRef.current);
            reset();
        }
    }, DEBOUNCE_TIME), [onSeekRef, reset]);

    const stopHold = useCallback(() => {
        if (frame.current !== null) cancelAnimationFrame(frame.current);
        frame.current = null;
        holdStep.current = null;
    }, []);

    const cancel = useCallback(() => {
        stopHold();
        commit.cancel();
        reset.cancel();
        targetRef.current = null;
        pending.current = false;
        setTarget(null);
        setSeeking(false);
    }, [commit, reset, setSeeking, stopHold]);

    const flush = useCallback(() => {
        stopHold();
        if (pending.current) {
            commit();
            commit.flush();
        }
    }, [commit, stopHold]);

    const release = useCallback(() => {
        stopHold();
        if (pending.current) {
            commit();
            frame.current = requestAnimationFrame(commit.flush);
        }
    }, [commit, stopHold]);

    const seekTo = useCallback((time: number) => {
        cancel();
        onSeekRef.current(time);
    }, [cancel, onSeekRef]);

    const seekBy = useCallback((offset: number) => {
        const range = getRange();
        if (range === null) {
            cancel();
            return;
        }
        const { time, start, end } = range;
        if (holdStep.current === null) {
            holdStep.current = offset;
        } else if (Math.sign(holdStep.current) === Math.sign(offset)) {
            holdStep.current = Math.sign(offset) * Math.min(Math.abs(holdStep.current) * HOLD_ACCELERATION, (end - start) * MAX_HOLD_STEP);
        } else {
            return;
        }

        reset.cancel();
        commit.cancel();
        const target = Math.min(end, Math.max(start, (targetRef.current ?? time) + holdStep.current));
        targetRef.current = target;
        pending.current = true;
        setSeeking(true);
        setTarget(target);
    }, [cancel, commit, getRange, reset, setSeeking]);

    useLayoutEffect(() => () => {
        stopHold();
        commit.cancel();
        reset.cancel();
    }, [commit, reset, stopHold]);

    return { time: target, seekBy, seekTo, cancel, flush, release };
};

export default useKeyboardSeek;
