// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import classNames from 'classnames';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { BottomSheet, Button, Transition } from 'stremio/components';
import type { SurfaceMode } from '../types';
import styles from './Panel.less';

type Content = {
    children: React.ReactNode,
    variant?: 'default' | 'wide' | 'drawer',
    ariaLabel?: string,
};

type Props = Content & {
    open: boolean,
    surfaceMode: SurfaceMode,
    panelRef: React.MutableRefObject<HTMLDivElement | null>,
    container?: HTMLElement | null,
    onClose: (restore?: boolean) => void,
    onExited?: () => void,
    onSheetHeightChange?: (height: number) => void,
};

const Panel = ({ open, surfaceMode, panelRef, container, onClose, onExited, onSheetHeightChange, ...content }: Props) => {
    const { t } = useTranslation();
    const last = useRef<Content | null>(null);
    const [element, setElement] = useState<HTMLDivElement | null>(null);
    const { children, variant = 'default', ariaLabel } = open ? content : last.current ?? content;

    useLayoutEffect(() => {
        if (open) last.current = content;
    }, [content, open]);

    const setContent = useCallback((element: HTMLDivElement | null) => {
        panelRef.current = element;
        if (!element) last.current = null;
        setElement(element);
    }, [panelRef]);

    useLayoutEffect(() => {
        if (!open || surfaceMode !== 'side' || !element || element.contains(element.ownerDocument.activeElement)) return;
        element.querySelector<HTMLElement>('[tabindex="0"]:not([data-gamepad-skip])')?.focus({ preventScroll: true });
    }, [element, open, surfaceMode]);

    useLayoutEffect(() => {
        const dialog = surfaceMode !== 'sheet' ? element?.closest<HTMLElement>('[role="dialog"]') : null;
        if (!open || !dialog) return;
        const trap = (event: Event) => {
            if (event.target === dialog) event.preventDefault();
        };
        dialog.addEventListener('navnotarget', trap);
        return () => dialog.removeEventListener('navnotarget', trap);
    }, [element, open, surfaceMode]);

    useLayoutEffect(() => {
        const sheet = surfaceMode === 'sheet' ? element?.closest<HTMLElement>('[role="dialog"]') : null;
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
    }, [element, surfaceMode, onSheetHeightChange]);

    const handleExited = () => {
        last.current = null;
        onExited?.();
    };

    if (surfaceMode === 'sheet') {
        return (
            <BottomSheet
                className={classNames(styles['sheet'], styles[variant])}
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
                aria-label={ariaLabel}
                {...(!open && { inert: '' })}
            >
                <div ref={setContent} className={styles['content']}>
                    {surfaceMode === 'side' &&
                        <Button role={'button'} className={styles['close']} aria-label={t('BUTTON_CLOSE')} onClick={(event) => onClose(event.detail === 0)}>
                            <Icon name={'close'} />
                        </Button>
                    }
                    {children}
                </div>
            </div>
        </Transition>
    );

    return container ? createPortal(panel, container) : panel;
};

export default Panel;
