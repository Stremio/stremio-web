// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import { Button } from 'stremio/components';
import styles from './SideDrawerButton.less';

type Props = {
    className: string,
    onClick: (event: React.MouseEvent<HTMLDivElement>) => void,
};

const SideDrawerButton = ({ className, onClick }: Props) => {
    return (
        <Button data-panel-trigger={'drawer'} className={classNames(className, styles['side-drawer-button'])} onClick={onClick}>
            <Icon name={'chevron-back'} className={styles['icon']} />
        </Button>
    );
};

export default SideDrawerButton;
