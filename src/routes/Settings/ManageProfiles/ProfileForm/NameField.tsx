// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Avatar, TextInput } from 'stremio/components';
import styles from './NameField.less';

type Props = {
    avatarUrl: string | null,
    value: string,
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => void,
};

const NameField = ({ avatarUrl, value, onChange }: Props) => {
    const { t } = useTranslation();

    return (
        <div className={styles['name-field']}>
            <Avatar className={styles['avatar']} src={avatarUrl} />
            <label className={styles['field']}>
                <div className={styles['label']}>{t('USER_PROFILES_PROFILE_NAME')}</div>
                <TextInput className={styles['input']} value={value} onChange={onChange} />
            </label>
        </div>
    );
};

export default NameField;
