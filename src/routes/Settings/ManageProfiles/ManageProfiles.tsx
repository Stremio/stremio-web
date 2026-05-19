// Copyright (C) 2017-2025 Smart code 203358507

import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useProfiles, withCoreSuspender } from 'stremio/common';
import { MainNavBars } from 'stremio/components';
import useProfilesManager from 'stremio/common/useProfilesManager';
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

    const profileId = useMemo(() => {
        if (urlParams.id) {
            return urlParams.id;
        }
        const master = userProfiles?.find((p) => p.isMaster);

        return master?._id || '';
    }, [urlParams.id, userProfiles]);

    const profilesManager = useProfilesManager(profileId);

    const addMode = useMemo(() => profileId === 'add', [profileId]);

    const profile = useMemo(() => {
        return profilesManager?.profileData?.profile;
    }, [profilesManager]);

    const contentSettings = useMemo(() => {
        return profilesManager?.profileData?.contentSettings;
    }, [profilesManager]);

    const profiles = useMemo(() => {
        return profilesManager?.profiles ?? userProfiles;
    }, [profilesManager?.profiles, userProfiles]);

    React.useEffect(() => {
        if (!urlParams.id && profileId && profileId !== 'add') {
            window.location.replace(`#/settings/manage-profiles/${profileId}`);
        }
    }, [urlParams.id, profileId]);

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
                        profiles={profiles}
                        selected={profileId}
                    />
                    <Form
                        profile={profile}
                        contentSettings={contentSettings}
                        addMode={addMode}
                        profileId={profileId}
                    />
                </div>
            </div>
        </MainNavBars>
    );
};

export default withCoreSuspender(ManageProfiles);
