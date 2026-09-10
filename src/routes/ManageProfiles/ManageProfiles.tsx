// Copyright (C) 2017-2025 Smart code 203358507

import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { useProfiles, withCoreSuspender } from 'stremio/common';
import { MainNavBars } from 'stremio/components';
import useProfilesManager from 'stremio/common/useProfilesManager';
import Profiles from './Profiles';
import Form from './Form';
import styles from './ManageProfiles.less';

const ManageProfiles = () => {
    const { t } = useTranslation();
    const { id } = useParams();
    const { userProfiles } = useProfiles();

    const profileId = useMemo(() => {
        if (id) {
            return id;
        }
        const master = userProfiles?.find((p) => p.isMaster);

        return master?._id || '';
    }, [id, userProfiles]);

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
        if (!id && profileId && profileId !== 'add') {
            window.location.replace(`#/manage-profiles/${profileId}`);
        }
    }, [id, profileId]);

    return (
        <MainNavBars
            className={styles['manage-profiles-container']}
            route={'manage_profiles'}
        >
            <div className={styles['content-wrapper']}>
                <div className={styles['title']}>{t('USER_PROFILES_MANAGE_PROFILES')}</div>
                <div className={styles['content']}>
                    <Profiles
                        profiles={profiles}
                        selected={profileId}
                    />
                    {
                        addMode || profile?._id === profileId ?
                            <Form
                                key={profileId}
                                profile={addMode ? undefined : profile}
                                contentSettings={contentSettings}
                                addMode={addMode}
                            />
                            : null
                    }
                </div>
            </div>
        </MainNavBars>
    );
};

export default withCoreSuspender(ManageProfiles);
