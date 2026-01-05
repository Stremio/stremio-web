// Copyright (C) 2017-2025 Smart code 203358507

import classNames from 'classnames';
import React from 'react';
import styles from './Column.less';

type Props = {
    children: React.ReactNode;
    className?: string;
};

const Column = ({ children, className }: Props) => {
    return (
        <div className={classNames(styles['column'], className)}>
            {children}
        </div>
    );
};

export default Column;

