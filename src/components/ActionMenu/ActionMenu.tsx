// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback, useEffect, useState } from 'react';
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
    open?: boolean,
    options: Option[],
    children: React.ReactNode,
    onOpen?: () => void,
    onClose?: () => void,
    onSelect: (event: ActionMenuSelectEvent) => void,
};

const ActionMenu = ({ className, title, tabIndex, open: controlledOpen, options, children, onOpen, onClose, onSelect }: Props) => {
    const routeActive = useRouteActive();
    const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
    const [autoFocus, setAutoFocus] = useState(false);
    const isControlled = typeof controlledOpen === 'boolean';
    const open = isControlled ? controlledOpen : uncontrolledOpen;

    const openMenu = useCallback(() => {
        if (!isControlled) setUncontrolledOpen(true);
        onOpen?.();
    }, [isControlled, onOpen]);

    const closeMenu = useCallback(() => {
        setAutoFocus(false);
        if (!isControlled) setUncontrolledOpen(false);
        onClose?.();
    }, [isControlled, onClose]);

    useEffect(() => {
        if (!routeActive && open) closeMenu();
    }, [routeActive, open, closeMenu]);

    const triggerOnClick = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
        setAutoFocus(event.detail === 0);
        openMenu();
    }, [openMenu]);

    const menuOnKeyDown = useCallback((event: React.KeyboardEvent<HTMLDivElement>) => {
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
            items[nextIndex].focus();
        }
    }, []);

    const optionOnClick = useCallback((event: React.MouseEvent<HTMLElement>) => {
        const value = event.currentTarget.dataset.value;
        if (typeof value !== 'string') return;

        closeMenu();
        onSelect({
            type: 'select',
            value,
            reactEvent: event,
            nativeEvent: event.nativeEvent,
        });
    }, [closeMenu, onSelect]);

    const renderLabel = useCallback(({ ref }: { ref: React.Ref<HTMLDivElement> }) => (
        <Button
            ref={ref}
            className={classNames(styles['trigger'], className, { 'active': open })}
            title={title}
            aria-label={title}
            aria-haspopup={'menu'}
            aria-expanded={open}
            tabIndex={tabIndex}
            activateOnSpace={true}
            onClick={triggerOnClick}
        >
            {children}
        </Button>
    ), [className, open, title, tabIndex, triggerOnClick, children]);

    const renderMenu = useCallback(() => (
        <div
            className={styles['menu']}
            role={'menu'}
            aria-label={title}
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
    ), [title, menuOnKeyDown, options, optionOnClick]);

    return (
        <Popup
            open={open}
            portal={true}
            autoFocus={autoFocus}
            onCloseRequest={closeMenu}
            renderLabel={renderLabel}
            renderMenu={renderMenu}
        />
    );
};

export default ActionMenu;
