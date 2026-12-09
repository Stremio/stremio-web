// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import styles from './DownloadedBadge.less';

type Props = {
    className?: string,
};

const DownloadedBadge = ({ className }: Props) => (
    <div className={classNames(className, styles['downloaded-badge'])}>
        <Icon className={styles['icon']} name={'download'} />
    </div>
);

export default DownloadedBadge;
