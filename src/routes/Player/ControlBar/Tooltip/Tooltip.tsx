// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import classNames from 'classnames';
import styles from './Tooltip.less';

type Props = {
    children: string,
    align?: 'start' | 'center' | 'end',
    placement?: 'top' | 'bottom',
};

const Tooltip = ({ children, align = 'center', placement = 'top' }: Props) => (
    <span className={classNames(styles['tooltip'], styles[align], styles[placement])} aria-hidden={'true'}>{children}</span>
);

export default Tooltip;
