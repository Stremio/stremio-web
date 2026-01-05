// Copyright (C) 2017-2025 Smart code 203358507

import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useProfiles, withCoreSuspender } from 'stremio/common';
import useProfilesManager from 'stremio/common/useProfilesManager';
import { MainNavBars } from 'stremio/components';
import Profiles from './Profiles';
import Form from './Form';
import styles from './ManageProfiles.less';

type Props = {
    urlParams: {
        id: string,
    }
};

const ManageProfiles = ({ urlParams }: Props) => {
    const { t } = useTranslation();
    const { userProfiles } = useProfiles();
    const profileId = urlParams.id;
    const profilesManager = useProfilesManager(profileId);

    const isAddNewProfile = useMemo(() => profileId === 'add', [profileId]);

    const profile = useMemo(() => {
        return profilesManager?.profileData?.profile;
    }, [profilesManager]);

    const contentSettings = useMemo(() => {
        return profilesManager?.profileData?.contentSettings;
    }, [profilesManager]);

    React.useEffect(() => {
        if (!profileId && userProfiles) {
            const master = userProfiles.find((p) => p.isMaster);
            if (master) {
                window.location.replace(`#/settings/manage-profiles/${master._id}`);
            }
        }
    }, [profileId, userProfiles]);

    return (
        <MainNavBars
            className={styles['manage-profiles-container']}
            route={'settings/manage-profiles'}
            backButton
        >
            <div className={styles['content-wrapper']}>
                <div className={styles['title']}>{t('USER_PROFILES_MANAGE_PROFILES')}</div>
                <div className={styles['content']}>
                    <Profiles
                        profiles={userProfiles}
                        selected={profileId}
                    />
                    <Form
                        profile={profile}
                        contentSettings={contentSettings}
                        isAddNewProfile={isAddNewProfile}
                        profileId={profileId}
                    />
                </div>
            </div>
        </MainNavBars>
    );
};

export default withCoreSuspender(ManageProfiles);
