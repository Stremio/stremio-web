// Copyright (C) 2017-2026 Smart code 203358507

import React, { useEffect } from 'react';
import Icon from '@stremio/stremio-icons/react';
import { Modal } from 'stremio-router';
import Button from 'stremio/components/Button';
import styles from './EmbedPlayer.less';

type Props = {
    url: string,
    onClose: () => void,
};

const EmbedPlayer = ({ url, onClose }: Props) => {
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.code === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [onClose]);

    return (
        <Modal className={styles['embed-player']} autoFocus={true}>
            <iframe
                className={styles['frame']}
                src={url}
                allow={'autoplay; fullscreen; encrypted-media; picture-in-picture'}
                allowFullScreen={true}
                referrerPolicy={'origin'}
            />
            <Button className={styles['close']} title={'Close'} onClick={onClose}>
                <Icon className={styles['icon']} name={'close'} />
            </Button>
        </Modal>
    );
};

export default EmbedPlayer;
