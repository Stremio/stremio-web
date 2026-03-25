// Copyright (C) 2017-2024 Smart code 203358507

import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import useBinaryState from 'stremio/common/useBinaryState';
import styles from './BottomSheet.less';

type Props = {
    children: JSX.Element,
    title: string,
    show: boolean,
    onClose: () => void,
};

const BottomSheet = ({ children, title, show, onClose }: Props) => {
    const [opened, open, close] = useBinaryState();

    useEffect(() => {
        show ? open() : close();
    }, [show]);

    useEffect(() => {
        !opened && onClose();
    }, [opened]);

    return opened && createPortal((
        <div className={styles['bottom-sheet']}>
            <div className={styles['backdrop']} onClick={close} />
            <div className={styles['container']}>
                <div className={styles['heading']}>
                    <div className={styles['handle']} />
                    <div className={styles['title']}>
                        {title}
                    </div>
                </div>
                <div className={styles['content']}>
                    {children}
                </div>
            </div>
        </div>
    ), document.body);
};

export default BottomSheet;
