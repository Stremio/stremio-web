// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { Button } from 'stremio/components';
import styles from './AddChoice.less';

const AddChoice = () => {
    const { t } = useTranslation();

    return (
        <div className={styles['choice']}>
            <Button className={styles['card']} href={'#/settings/manage-profiles/add/new'}>
                <div className={styles['icon-container']}>
                    <Icon className={styles['icon']} name={'add'} />
                </div>
                <div className={styles['title']}>{t('SETTINGS_ADD_FRESH')}</div>
                <div className={styles['description']}>{t('SETTINGS_ADD_FRESH_DESC')}</div>
            </Button>
            <Button className={styles['card']} href={'#/settings/manage-profiles/import/add'}>
                <div className={styles['icon-container']}>
                    <Icon className={styles['icon']} name={'local-import'} />
                </div>
                <div className={styles['title']}>{t('SETTINGS_IMPORT_ACCOUNT')}</div>
                <div className={styles['description']}>{t('SETTINGS_IMPORT_ACCOUNT_DESC')}</div>
            </Button>
        </div>
    );
};

export default AddChoice;
