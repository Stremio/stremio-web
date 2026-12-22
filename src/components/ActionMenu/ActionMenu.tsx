// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import classNames from 'classnames';
import { useRouteActive } from 'stremio/common/useRouteFocused';
import Button from 'stremio/components/Button';
import ConfirmButton from 'stremio/components/ConfirmButton';
import Popup from 'stremio/components/Popup';
import styles from './ActionMenu.less';

type Option = {
    label: string,
    title?: string,
    value: string,
    confirm?: {
        label: string,
        question: string,
    },
};

type ActionMenuSelectEvent = {
    type: 'select',
    value: string,
    reactEvent: React.MouseEvent<HTMLElement>,
    nativeEvent: MouseEvent,
};

type Props = {
    className?: string,
    title?: string,
    tabIndex?: number,
    open: boolean,
    options: Option[],
    children: React.ReactNode,
    onOpen: () => void,
    onClose: () => void,
    onSelect: (event: ActionMenuSelectEvent) => void,
};

const ActionMenu = ({ className, title, tabIndex = 0, open, options, children, onOpen, onClose, onSelect }: Props) => {
    const routeActive = useRouteActive();
    const wasOpenRef = useRef(false);
    const openedWithPointerRef = useRef(false);
    const pointerDownRef = useRef(false);
    const [focusRingHidden, setFocusRingHidden] = useState(false);

    if (open && !wasOpenRef.current) {
        openedWithPointerRef.current = document.activeElement === null || document.activeElement === document.body;
    }

    const pointerOpen = open && !wasOpenRef.current ? openedWithPointerRef.current : focusRingHidden;

    useLayoutEffect(() => {
        if (open && !wasOpenRef.current) {
            setFocusRingHidden(openedWithPointerRef.current);
        } else if (!open && wasOpenRef.current) {
            setFocusRingHidden(false);
            pointerDownRef.current = false;
        }
        wasOpenRef.current = open;
    }, [open]);

    useEffect(() => {
        if (!routeActive && open) onClose();
    }, [routeActive, open, onClose]);

    const menuOnPointerDown = useCallback(() => {
        pointerDownRef.current = true;
        requestAnimationFrame(() => {
            pointerDownRef.current = false;
        });
    }, []);

    const menuOnFocus = useCallback((event: React.FocusEvent<HTMLDivElement>) => {
        const fromPointer = pointerDownRef.current;
        pointerDownRef.current = false;
        if (!fromPointer && event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) {
            setFocusRingHidden(false);
        }
    }, []);

    const menuOnKeyDown = useCallback((event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Tab') {
            event.preventDefault();
            onClose();
            return;
        }

        const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]'));
        const currentIndex = items.indexOf(document.activeElement as HTMLElement);
        const nextIndex = event.key === 'ArrowDown'
            ? (currentIndex + 1) % items.length
            : event.key === 'ArrowUp'
                ? (currentIndex - 1 + items.length) % items.length
                : event.key === 'Home'
                    ? 0
                    : event.key === 'End'
                        ? items.length - 1
                        : null;

        if (nextIndex !== null && items.length > 0) {
            event.preventDefault();
            setFocusRingHidden(false);
            items[nextIndex].focus();
        }
    }, [onClose]);

    const optionOnClick = useCallback((event: React.MouseEvent<HTMLElement>) => {
        const value = event.currentTarget.dataset.value;
        if (typeof value !== 'string') return;

        flushSync(onClose);
        Promise.resolve().then(() => {
            onSelect({
                type: 'select',
                value,
                reactEvent: event,
                nativeEvent: event.nativeEvent,
            });
        });
    }, [onClose, onSelect]);

    const renderLabel = useCallback(({ ref }: { ref: React.Ref<HTMLDivElement> }) => (
        <Button
            ref={ref}
            role={'button'}
            className={classNames(styles['trigger'], className, { 'active': open })}
            title={title}
            aria-label={title}
            aria-haspopup={'menu'}
            aria-expanded={open}
            tabIndex={tabIndex}
            activateOnSpace={true}
            onClick={onOpen}
        >
            {children}
        </Button>
    ), [className, open, title, tabIndex, onOpen, children]);

    const renderMenu = useCallback(() => (
        <div
            className={classNames(styles['menu'], { [styles['pointer-open']]: pointerOpen })}
            role={'menu'}
            aria-label={title}
            onPointerDown={menuOnPointerDown}
            onFocus={menuOnFocus}
            onKeyDown={menuOnKeyDown}
        >
            {options.map((option) => {
                const optionProps = {
                    className: styles['option-container'],
                    title: option.title ?? option.label,
                    'data-value': option.value,
                    role: 'menuitem' as const,
                    activateOnSpace: true,
                    children: <span className={styles['label']}>{option.label}</span>,
                };

                return option.confirm !== undefined ?
                    <ConfirmButton
                        key={option.value}
                        {...optionProps}
                        title={undefined}
                        confirm={option.confirm.label}
                        question={option.confirm.question}
                        onConfirm={optionOnClick}
                    />
                    :
                    <Button key={option.value} {...optionProps} onClick={optionOnClick} />;
            })}
        </div>
    ), [pointerOpen, title, menuOnPointerDown, menuOnFocus, menuOnKeyDown, options, optionOnClick]);

    return (
        <Popup
            open={open}
            portal={true}
            autoFocus={true}
            closeOnRightClick={true}
            onCloseRequest={onClose}
            renderLabel={renderLabel}
            renderMenu={renderMenu}
        />
    );
};

export default ActionMenu;
