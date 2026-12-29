// Copyright (C) 2017-2023 Smart code 203358507

import { createElement, forwardRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import classNames from 'classnames';
import { LongPressEventType, useLongPress } from 'use-long-press';
import styles from './Button.less';

type Props = {
    className?: string,
    style?: object,
    href?: string,
    target?: string,
    rel?: string,
    download?: string,
    title?: string,
    disabled?: boolean,
    type?: string,
    role?: React.AriaRole,
    tabIndex?: number,
    activateOnSpace?: boolean,
    children?: React.ReactNode,
    dangerouslySetInnerHTML?: { __html: string },
    onKeyDown?: (event: React.KeyboardEvent) => void,
    onMouseDown?: (event: React.MouseEvent) => void,
    onMouseUp?: (event: React.MouseEvent) => void,
    onMouseEnter?: (event: React.MouseEvent) => void,
    onMouseLeave?: (event: React.MouseEvent) => void,
    onBlur?: (event: React.FocusEvent) => void,
    onLongPress?: () => void,
    onClick?: (event: React.MouseEvent<HTMLDivElement>) => void,
    onDoubleClick?: () => void,
};

const Button = forwardRef(({ className, href, disabled, children, onLongPress, onDoubleClick, activateOnSpace, ...props }: Props, ref) => {
    const longPress = useLongPress(onLongPress!, { detect: LongPressEventType.Pointer });
    const to = typeof href === 'string' && href.startsWith('#/') && typeof props.download !== 'string' ? href.slice(1) : null;
    const component: React.ElementType = to !== null ? Link : typeof href === 'string' && href.length > 0 ? 'a' : 'div';

    const onKeyDown = useCallback((event: React.KeyboardEvent<HTMLDivElement>) => {
        if (typeof props.onKeyDown === 'function') {
            props.onKeyDown(event);
        }

        const space = activateOnSpace && event.key === ' ';
        if (event.key === 'Enter' || space) {
            const isLink = typeof href === 'string' && href.length > 0;
            const modifiedEnter = event.key === 'Enter' && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey);
            // @ts-expect-error: Property 'buttonClickPrevented' does not exist on type 'KeyboardEvent'.
            const clickPrevented = Boolean(event.nativeEvent.buttonClickPrevented);
            if (isLink && modifiedEnter) {
                if (event.repeat || clickPrevented) event.preventDefault();
                return;
            }
            event.preventDefault();
            if (event.repeat) return;
            if (!clickPrevented) {
                event.currentTarget.click();
            }
        }
    }, [props.onKeyDown, activateOnSpace, href]);

    const onMouseDown = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
        if (typeof props.onMouseDown === 'function') {
            props.onMouseDown(event);
        }

        // @ts-expect-error: Property 'buttonBlurPrevented' does not exist on type 'MouseEvent'.
        if (!event.nativeEvent.buttonBlurPrevented) {
            event.preventDefault();
            if (document.activeElement instanceof HTMLElement) {
                document.activeElement.blur();
            }
        }
    }, [props.onMouseDown]);

    return createElement(
        component,
        {
            tabIndex: 0,
            ...props,
            ref,
            className: classNames(className, styles['button-container'], { 'disabled': disabled }),
            href,
            ...(to !== null ? { to } : {}),
            onKeyDown,
            onMouseDown,
            onDoubleClick,
            ...longPress()
        },
        children
    );
});

export default Button;

