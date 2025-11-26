// Copyright (C) 2017-2025 Smart code 203358507

import classNames from 'classnames';
import React from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import styles from './AddProfileButton.less';

type Props = {
    layout?: 'horizontal' | 'vertical';
    selected?: boolean;
    onClick: () => void;
};

const AddProfileButton = (props: Props) => {
    const { t } = useTranslation();

    const onClick = () => {
        if (props.onClick) {
            props.onClick();
        }
    };

    return (
        <div
            className={classNames(styles['add-profile'], { [styles['selected']]: props.selected, [styles['horizontal']]: props.layout === 'horizontal' })}
            onClick={onClick}
        >
            <div className={styles['icon-wrapper']}>
                <Icon className={styles['add-icon']} name="add" />
            </div>
            <div className={styles['label-wrapper']}>
                <div className={styles['label']}>{t('PREMIUM_ADD_PROFILE')}</div>
            </div>
        </div>
    );
};

export default AddProfileButton;
