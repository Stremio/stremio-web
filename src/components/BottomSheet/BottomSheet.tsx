// Copyright (C) 2017-2024 Smart code 203358507

import React from 'react';
import { createPortal } from 'react-dom';
import styles from './BottomSheet.less';

type Props = {
    children: JSX.Element,
    title: string,
    show: boolean,
    onClose: () => void,
};

const BottomSheet = ({ children, title, show, onClose }: Props) => {
    return show ? createPortal((
        <div className={styles['bottom-sheet']}>
            <div className={styles['backdrop']} onClick={onClose} />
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
    ), document.body) : null;
};

export default BottomSheet;
