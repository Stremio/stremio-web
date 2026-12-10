// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback, useEffect, useRef, useState } from 'react';
import classNames from 'classnames';
import { Tooltip } from 'stremio/common/Tooltips';
import Button from 'stremio/components/Button';
import styles from './ConfirmButton.less';

const DOUBLE_PRESS = 500;
const TIMEOUT = 5000;

type Props = Omit<React.ComponentProps<typeof Button>, 'onClick' | 'ref'> & {
    component?: React.ElementType,
    confirm: string,
    question: string,
    tooltip?: string,
    onConfirm: (event: React.MouseEvent<HTMLElement>) => void,
};

type ButtonKeyboardEvent = React.KeyboardEvent & {
    nativeEvent: KeyboardEvent & {
        buttonClickPrevented?: boolean,
    },
};

const ConfirmButton = ({ component: Component = Button, className, disabled, confirm, question, tooltip, children, onConfirm, ...props }: Props) => {
    const ref = useRef<HTMLElement>(null);
    const [pressedAt, setPressedAt] = useState<number | null>(null);
    const armed = pressedAt !== null;
    const prompt = armed ? `${confirm} ${question}` : undefined;

    const disarm = useCallback(() => setPressedAt(null), []);

    const onClick = useCallback((event: React.MouseEvent<HTMLElement>) => {
        event.preventDefault();
        event.stopPropagation();

        if (disabled) {
            return;
        }

        if (pressedAt === null) {
            setPressedAt(event.timeStamp);
        } else if (event.timeStamp - pressedAt >= DOUBLE_PRESS) {
            disarm();
            onConfirm(event);
        }
    }, [disabled, pressedAt, disarm, onConfirm]);

    const onKeyDown = useCallback((event: ButtonKeyboardEvent) => {
        if (event.repeat && event.key === 'Enter') {
            event.preventDefault();
            event.nativeEvent.buttonClickPrevented = true;
        }
    }, []);

    useEffect(() => {
        if (!armed) {
            return;
        }

        const onPointerDown = (event: PointerEvent) => {
            if (!ref.current?.contains(event.target as Node)) {
                disarm();
            }
        };
        const onEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                disarm();
            }
        };

        const timeout = setTimeout(disarm, TIMEOUT);
        window.addEventListener('pointerdown', onPointerDown, true);
        window.addEventListener('keydown', onEscape, true);
        return () => {
            clearTimeout(timeout);
            window.removeEventListener('pointerdown', onPointerDown, true);
            window.removeEventListener('keydown', onEscape, true);
        };
    }, [armed, disarm]);

    return (
        <>
            <Component
                role={'button'}
                {...props}
                {...(armed ? { 'aria-label': prompt } : {})}
                ref={ref}
                className={classNames(className, styles['confirm-button'], { 'armed': armed })}
                disabled={disabled}
                onClick={onClick}
                onKeyDown={onKeyDown}
                onMouseLeave={disarm}
                onBlur={disarm}
            >
                {tooltip !== undefined ? <Tooltip label={tooltip} position={'top'} /> : null}
                <span className={styles['content']}>
                    <span className={styles['rest']}>{children}</span>
                    <span className={styles['confirm']}>{confirm}</span>
                </span>
            </Component>
            <span className={styles['status']} role={'status'}>{prompt}</span>
        </>
    );
};

export default ConfirmButton;
