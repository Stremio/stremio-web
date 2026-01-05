// Copyright (C) 2017-2025 Smart code 203358507

import classNames from 'classnames';
import React from 'react';
import styles from './Box.less';

type Props = {
    children: React.ReactNode;
    className?: string;
};

const Box = ({ children, className }: Props) => {
    return (
        <div className={classNames(styles['box'], className )}>
            {children}
        </div>
    );
};

export default Box;

