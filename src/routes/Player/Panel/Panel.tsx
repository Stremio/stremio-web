// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import classNames from 'classnames';
import { createPortal } from 'react-dom';
import { BottomSheet, Transition } from 'stremio/components';
import type { SurfaceMode } from '../types';
import styles from './Panel.less';

type Content = {
    children: React.ReactNode,
    variant?: 'default' | 'wide' | 'drawer',
    title?: string,
    ariaLabel?: string,
};

type Props = Content & {
    open: boolean,
    surfaceMode: SurfaceMode,
    panelRef: React.MutableRefObject<HTMLDivElement | null>,
    container?: HTMLElement | null,
    onClose: () => void,
    onExited?: () => void,
    onSheetHeightChange?: (height: number) => void,
};

const Panel = ({ open, surfaceMode, panelRef, container, onClose, onExited, onSheetHeightChange, ...content }: Props) => {
    const last = useRef<Content | null>(null);
    const [sheet, setSheet] = useState<HTMLElement | null>(null);
    const { children, variant = 'default', title, ariaLabel } = open ? content : last.current ?? content;

    useLayoutEffect(() => {
        if (open) last.current = content;
    }, [content, open]);

    const setContent = useCallback((element: HTMLDivElement | null) => {
        panelRef.current = element;
        if (!element) last.current = null;
        if (surfaceMode === 'sheet') setSheet(element?.closest<HTMLElement>('[role="dialog"]') ?? null);
    }, [panelRef, surfaceMode]);

    useLayoutEffect(() => {
        if (!sheet || !onSheetHeightChange) return;
        const measure = () => onSheetHeightChange(sheet.offsetHeight);
        measure();

        const owner = sheet.ownerDocument.defaultView;
        if (typeof ResizeObserver === 'undefined') {
            owner?.addEventListener('resize', measure);
            return () => owner?.removeEventListener('resize', measure);
        }
        const observer = new ResizeObserver(measure);
        observer.observe(sheet);
        return () => observer.disconnect();
    }, [sheet, onSheetHeightChange]);

    const handleExited = () => {
        last.current = null;
        onExited?.();
    };

    if (surfaceMode === 'sheet') {
        return (
            <BottomSheet
                className={classNames(styles['sheet'], styles[variant])}
                title={title}
                ariaLabel={ariaLabel}
                show={open}
                onCloseRequest={onClose}
                onExited={handleExited}
                closeOnContentClick={false}
                closeOnOrientationChange={false}
            >
                <div ref={setContent} className={styles['content']}>{children}</div>
            </BottomSheet>
        );
    }

    const panel = (
        <Transition when={open} name={'player-panel'}>
            <div
                className={classNames(styles['panel'], styles[surfaceMode], styles[variant], { [styles['pip']]: container })}
                role={'dialog'}
                aria-label={title ?? ariaLabel}
            >
                <div ref={setContent} className={styles['content']}>{children}</div>
            </div>
        </Transition>
    );

    return container ? createPortal(panel, container) : panel;
};

export default Panel;
