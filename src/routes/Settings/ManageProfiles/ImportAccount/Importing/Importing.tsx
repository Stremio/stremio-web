// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { Group, Row } from '../../../components';
import Transfer from '../Transfer';
import styles from './Importing.less';

type Props = {
    email: string,
    name: string,
    profile?: UserProfile,
};

const Importing = ({ email, name, profile }: Props) => {
    const { t } = useTranslation();

    return (
        <Group title={t('SUMMARY')}>
            <div className={styles['transfer']}>
                <Transfer email={email} name={name} profile={profile} flowing={true} />
            </div>
            <Row label={t('SETTINGS_IMPORT_ACCOUNT_LIBRARY')}>
                <Icon className={styles['check']} name={'checkmark'} />
            </Row>
            <Row label={t('SETTINGS_IMPORT_ACCOUNT_ADDONS')}>
                <Icon className={styles['check']} name={'checkmark'} />
            </Row>
        </Group>
    );
};

export default Importing;
