// Copyright (C) 2017-2025 Smart code 203358507

import classNames from 'classnames';
import React from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import styles from './Placeholder.less';

type Props = {
    selected?: boolean;
    variant?: 'add' | 'logout';
    onClick: () => void;
};

const Placeholder = (props: Props) => {
    const { t } = useTranslation();

    const onClick = () => {
        if (props.onClick) {
            props.onClick();
        }
    };

    return (
        <div
            className={classNames(styles['placeholder'], { [styles['selected']]: props.selected })}
            onClick={onClick}
        >
            <div className={styles['icon-container']}>
                <Icon className={styles['icon']} name={props.variant === 'logout' ? 'exit' : 'add'} />
            </div>
            <div className={styles['label']}>{props.variant === 'logout' ? t('LOG_OUT') : t('USER_PROFILES_ADD_PROFILE')}</div>
        </div>
    );
};

export default Placeholder;
