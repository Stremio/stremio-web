// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import ProfileAvatar from '../ProfileAvatar';
import { formatSize, getTotalSize } from '../format';
import styles from './ProfileSection.less';

type Props = {
    profile: UserProfile | undefined,
    titles: DownloadsTitle[],
    children: React.ReactNode,
};

const ProfileSection = ({ profile, titles, children }: Props) => {
    const { t } = useTranslation();

    return (
        <section className={styles['profile-section']}>
            <div className={styles['heading']}>
                <ProfileAvatar className={styles['avatar']} profile={profile} />
                <div className={styles['labels']}>
                    <h2 className={classNames(styles['name'], { [styles['deleted']]: profile === undefined })}>
                        {profile?.name ?? t('DOWNLOADS_DELETED_PROFILE')}
                    </h2>
                    <div className={styles['summary']}>
                        {`${t('DOWNLOADS_TITLES', { count: titles.length })} · ${formatSize(getTotalSize(titles))}`}
                    </div>
                </div>
            </div>
            {children}
        </section>
    );
};

export default ProfileSection;
