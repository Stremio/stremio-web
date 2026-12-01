// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { Button } from 'stremio/components';
import styles from './DeleteConfirmation.less';

type Props = {
    name: string;
    onCancel: () => void;
    onConfirm: () => void;
};

const DeleteConfirmation = ({ name, onCancel, onConfirm }: Props) => {
    const { t } = useTranslation();

    return (
        <div className={styles['confirmation']} role={'group'} aria-label={t('USER_PROFILES_DELETE_PROFILE_BUTTON')}>
            <div className={styles['message']} aria-live={'polite'}>
                {`${t('USER_PROFILES_DELETE_CONFIRMATION')} ${t('SETTINGS_PROFILE_DELETE_CONSEQUENCE', { name })}`}
            </div>
            <div className={styles['buttons']}>
                <Button className={styles['cancel']} data-cancel={true} onClick={onCancel}>
                    {t('BUTTON_CANCEL')}
                </Button>
                <Button className={styles['delete']} onClick={onConfirm}>
                    <Icon className={styles['icon']} name={'bin'} />
                    <div className={styles['label']}>{t('BUTTON_DELETE')}</div>
                </Button>
            </div>
        </div>
    );
};

export default DeleteConfirmation;

