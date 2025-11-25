// Copyright (C) 2017-2025 Smart code 203358507

import classNames from 'classnames';
import React from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import styles from './AddProfile.less';

type Props = {
    selected: boolean;
    onClick: () => Promise<void>;
};

const AddProfile = (props: Props) => {
    const { t } = useTranslation();

    const onClick = () => {
        if (props.onClick) {
            props.onClick();
        }
    };

    return (
        <div
            className={classNames(styles['add-profile'], { [styles['selected']]: props.selected })}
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

export default AddProfile;
