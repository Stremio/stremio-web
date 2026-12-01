// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import styles from './Actions.less';

type Props = {
    children: React.ReactNode,
};

const Actions = ({ children }: Props) => {
    return (
        <div className={styles['actions']}>
            {children}
        </div>
    );
};

export default Actions;
