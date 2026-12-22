// Copyright (C) 2017-2026 Smart code 203358507

import React, { useEffect, useId, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { Modal, useModalsContainer } from 'stremio-router';
import useRouteFocused from 'stremio/common/useRouteFocused';
import Button from 'stremio/components/Button';
import { useGamepad } from 'stremio/services/GamepadContext';
import styles from './SidePanel.less';

type Props = {
    title: string,
    children: React.ReactNode,
    onCloseRequest: () => void,
};

const SidePanel = ({ title, children, onCloseRequest }: Props) => {
    const { t } = useTranslation();
    const titleId = useId();
    const routeFocused = useRouteFocused();
    const gamepad = useGamepad();
    const modalsContainer = useModalsContainer();
    const modalRef = useRef<HTMLElement>(null);

    useEffect(() => {
        if (!routeFocused) return;

        const close = () => {
            if (modalsContainer.lastElementChild?.previousElementSibling === modalRef.current) {
                onCloseRequest();
            }
        };
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.code === 'Escape') close();
        };

        window.addEventListener('keydown', onKeyDown);
        gamepad?.on('buttonB', titleId, close);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            gamepad?.off('buttonB', titleId, close);
        };
    }, [routeFocused, modalsContainer, gamepad, titleId, onCloseRequest]);

    return (
        <Modal ref={modalRef} className={styles['overlay']} autoFocus>
            <div className={styles['backdrop']} onClick={onCloseRequest} />
            <div className={styles['panel']} role={'dialog'} aria-modal={'true'} aria-labelledby={titleId}>
                <div className={styles['header']}>
                    <Button className={styles['close']} role={'button'} aria-label={t('BUTTON_CLOSE')} activateOnSpace onClick={onCloseRequest}>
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
