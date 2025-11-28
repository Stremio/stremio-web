// Copyright (C) 2017-2025 Smart code 203358507

import classNames from 'classnames';
import React from 'react';
import styles from './Row.less';

type Props = {
    children: React.ReactNode;
    className?: string;
    addons?: boolean;
    settings?: boolean;
};

const Row = ({ children, className, addons, settings }: Props) => {
    return (
        <div className={classNames(
            styles['row'],
            {
                [styles['addons']]: addons,
                [styles['settings']]: settings,
            },
            className
        )}>
            {children}
        </div>
    );
};

export default Row;

