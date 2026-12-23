// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback, useEffect, useId, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { Modal, useModalsContainer } from 'stremio-router';
import useRouteFocused from 'stremio/common/useRouteFocused';
import Button from 'stremio/components/Button';
import { useGamepad } from 'stremio/services/GamepadContext';
import styles from './SidePanel.less';

type Props = {
    title: string,
    background?: React.ReactNode,
    children: React.ReactNode,
    onCloseRequest: () => void,
};

const SidePanel = ({ title, background, children, onCloseRequest }: Props) => {
    const { t } = useTranslation();
    const titleId = useId();
    const routeFocused = useRouteFocused();
    const gamepad = useGamepad();
    const modalsContainer = useModalsContainer();
    const modalRef = useRef<HTMLElement>(null);
    const backdropRef = useRef<HTMLDivElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);

    const close = useCallback(() => {
        const slide = panelRef.current?.getAnimations?.()[0];
        if (!slide) {
            onCloseRequest();
            return;
        }
        if (slide.onfinish) return;

        const finish = () => {
            slide.onfinish = null;
            slide.oncancel = null;
            onCloseRequest();
        };
        slide.onfinish = finish;
        slide.oncancel = finish;
        slide.reverse();
        backdropRef.current?.getAnimations?.()[0]?.reverse();
    }, [onCloseRequest]);

    useEffect(() => {
        if (!routeFocused) return;

        const closeTopPanel = () => {
            if (modalsContainer.lastElementChild?.previousElementSibling === modalRef.current) {
                close();
            }
        };
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.code === 'Escape') closeTopPanel();
        };

        window.addEventListener('keydown', onKeyDown);
        gamepad?.on('buttonB', titleId, closeTopPanel);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            gamepad?.off('buttonB', titleId, closeTopPanel);
        };
    }, [routeFocused, modalsContainer, gamepad, titleId, close]);

    return (
        <Modal ref={modalRef} className={styles['overlay']} autoFocus>
            <div ref={backdropRef} className={styles['backdrop']} onClick={close} />
            <div ref={panelRef} className={styles['panel']} role={'dialog'} aria-modal={'true'} aria-labelledby={titleId}>
                {background}
                <div className={styles['header']}>
                    <Button className={styles['close']} role={'button'} aria-label={t('BUTTON_CLOSE')} activateOnSpace onClick={close}>
                        <Icon className={styles['icon']} name={'chevron-back'} />
                    </Button>
                    <h2 className={styles['title']} id={titleId}>{title}</h2>
                </div>
                <div className={styles['content']}>{children}</div>
            </div>
        </Modal>
    );
};

export default SidePanel;
