// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import NavigationStylePicker from 'stremio/routes/Settings/Appearance/NavigationStylePicker';
import styles from '../styles.less';

type Props = {
    profile: Profile;
};

const Appearance = ({ profile }: Props) => {
    const { t } = useTranslation();
    return (
        <div className={styles['appearance-step']}>
            <h1 className={styles['title']}>{t('WELCOME_APPEARANCE_TITLE')}</h1>
            <p className={styles['subtitle']}>{t('WELCOME_APPEARANCE_BODY')}</p>
            <div className={styles['picker']}>
                <NavigationStylePicker profile={profile} />
            </div>
        </div>
    );
};

export default Appearance;
