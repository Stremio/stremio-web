// Copyright (C) 2017-2026 Smart code 203358507

import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import Button from 'stremio/components/Button';
import styles from 'stremio/components/ConfirmButton/ConfirmButton.less';

type Props = {
    className: string,
    label: string,
    ariaLabel?: string,
    onConfirm: () => void,
};

const isGamepadPressed = () => Array.from(navigator.getGamepads?.() ?? []).some((pad) => pad?.buttons[0]?.pressed);

const UninstallConfirmButton = ({ className, label, ariaLabel, onConfirm }: Props) => {
    const { t } = useTranslation();
    const ref = useRef<HTMLDivElement>(null);
    const held = useRef(false);
    const [pressedAt, setPressedAt] = useState<number | null>(null);
    const armed = pressedAt !== null;
    const confirm = t('DOWNLOADS_REMOVE_CONFIRM');
    const prompt = armed ? `${confirm} ${t('UNINSTALL_THIS_ADDON')}` : undefined;
    const disarm = () => setPressedAt(null);

    useEffect(() => {
        if (!armed) return;
        const button = ref.current;
        let frame: number;
        const checkRelease = () => {
            held.current = isGamepadPressed();
            if (held.current) frame = requestAnimationFrame(checkRelease);
        };
        if (held.current) checkRelease();

        const onEscape = (event: KeyboardEvent) => {
            if (event.key !== 'Escape') return;
            event.preventDefault();
            event.stopPropagation();
            disarm();
        };
        const onPointerDown = (event: PointerEvent) => {
            if (!button?.contains(event.target as Node)) disarm();
        };
        const timeout = window.setTimeout(disarm, 5000);
        button?.addEventListener('blur', disarm);
        window.addEventListener('pointerdown', onPointerDown, true);
        window.addEventListener('keydown', onEscape, true);
        return () => {
            cancelAnimationFrame(frame);
            window.clearTimeout(timeout);
            button?.removeEventListener('blur', disarm);
            window.removeEventListener('pointerdown', onPointerDown, true);
            window.removeEventListener('keydown', onEscape, true);
        };
    }, [armed]);

    const onClick = (event: React.MouseEvent) => {
        if (pressedAt === null) {
            held.current = isGamepadPressed();
            setPressedAt(event.timeStamp);
        } else if (!held.current && event.timeStamp - pressedAt >= 500) {
            disarm();
            onConfirm();
        }
    };

    return (
        <>
            <Button
                ref={ref}
                role={'button'}
                activateOnSpace
                className={classNames(className, styles['confirm-button'], { armed })}
                aria-label={prompt ?? ariaLabel ?? label}
                onClick={onClick}
                onMouseLeave={disarm}
                onKeyDown={(event) => {
                    if (event.repeat && event.key === 'Enter') {
                        event.preventDefault();
                        Object.assign(event.nativeEvent, { buttonClickPrevented: true });
                    }
                }}
            >
                <span className={styles['content']}>
                    <span className={styles['rest']}>{label}</span>
                    <span className={styles['confirm']}>{confirm}</span>
                </span>
            </Button>
            <span className={styles['status']} role={'status'}>{prompt}</span>
        </>
    );
};

export default UninstallConfirmButton;
