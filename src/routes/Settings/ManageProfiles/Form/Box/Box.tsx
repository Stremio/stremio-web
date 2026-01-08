// Copyright (C) 2017-2025 Smart code 203358507

import classNames from 'classnames';
import React from 'react';
import styles from './Box.less';

type Props = {
    children: React.ReactNode;
    className?: string;
    row?: boolean;
    column?: boolean;
    addons?: boolean;
    settings?: boolean;
    transparent?: boolean;
};

const Box = ({ children, className, row, column, addons, settings, transparent }: Props) => {
    return (
        <div className={classNames(
            styles['box'],
            {
                [styles['row']]: row,
                [styles['column']]: column,
                [styles['addons']]: addons,
                [styles['settings']]: settings,
                [styles['transparent']]: transparent,
            },
            className
        )}>
            {children}
        </div>
    );
};

export default Box;
