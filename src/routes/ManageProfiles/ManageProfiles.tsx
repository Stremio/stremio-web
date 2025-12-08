// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useProfiles, withCoreSuspender } from 'stremio/common';
import { MainNavBars } from 'stremio/components';
import Profiles from './Profiles';
import Form from './Form';
import styles from './ManageProfiles.less';

type Props = {
    urlParams: {
        id: string | null,
    }
};

const ManageProfiles = ({ urlParams }: Props) => {
    const { t } = useTranslation();
    const { userProfiles } = useProfiles();

    const profileId = urlParams.id;
    const isAddNewProfile = React.useMemo(() => profileId === 'add', [profileId]);
    const profile = React.useMemo(() => {
        let selectedProfile = userProfiles.find((acc) => acc._id === profileId);
        if (!selectedProfile && !profileId) {
            selectedProfile = userProfiles.find((acc) => acc.isMaster);
        }
        return selectedProfile;
    }, [userProfiles, profileId]);
    const avatar = React.useMemo(() => profile?.avatar ?? require('/images/default_avatar.png'), [profile?.avatar]);

    return (
        <MainNavBars
            className={styles['manage-profiles-container']}
            route={'settings/manage-profiles'}
        >
            <div className={styles['content-wrapper']}>
                <div className={styles['title']}>{t('USER_PROFILES_MANAGE_PROFILES')}</div>
                <div className={styles['content']}>
                    <Profiles
                        profiles={userProfiles}
                        selected={profile?._id || profileId}
                    />
                    <Form
                        profile={profile}
                        isAddNewProfile={isAddNewProfile}
                        avatar={avatar}
                        profileId={profileId}
                    />
                </div>
            </div>
        </MainNavBars>
    );
};

export default withCoreSuspender(ManageProfiles);
