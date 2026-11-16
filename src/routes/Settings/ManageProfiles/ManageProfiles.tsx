// Copyright (C) 2017-2026 Smart code 203358507

import React, { Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { useProfiles } from 'stremio/common/useProfiles';
import useProfilesManager from 'stremio/common/useProfilesManager';
import { Page } from '../components';
import ProfileStrip from './ProfileStrip';
import ProfileForm from './ProfileForm';
import Customize from './Customize';
import styles from './ManageProfiles.less';

type Props = {
    profileId?: string,
    section?: string,
    onBack?: (event: React.MouseEvent<HTMLDivElement>) => void,
};

const ManageProfilesContent = ({ profileId, section, onBack }: Props) => {
    const { t } = useTranslation();
    const { userProfiles, maxProfiles } = useProfiles();

    const id = profileId ?? userProfiles?.find((userProfile: UserProfile) => userProfile.isMaster)?._id ?? '';
    const addMode = id === 'add';
    const profilesManager = useProfilesManager(id);
    const profile = profilesManager?.profileData?.profile;
    const contentSettings = profilesManager?.profileData?.contentSettings;
    const profiles: UserProfile[] = profilesManager?.profiles ?? userProfiles ?? [];
    const loaded = profile?._id === id;
    const atLimit = profiles.length >= maxProfiles;

    if (section === 'addons' && loaded && profile.isMaster === false) {
        return (
            <Page
                title={t('USER_PROFILES_CUSTOMIZE_ADDONS_CATALOGS')}
                scope={t('SETTINGS_PROFILE_SCOPE', { name: profile.name })}
                scopeIcon={'person-outline'}
                back={{ href: `#/settings/manage-profiles/${profile._id}`, label: profile.name }}
            >
                <Customize profile={profile} contentSettings={contentSettings as unknown as ContentSettings} />
            </Page>
        );
    }

    return (
        <Page title={t('USER_PROFILES_MANAGE_PROFILES')} scope={t('SETTINGS_MANAGE_PROFILES_SCOPE')} scopeIcon={'person-outline'} onBack={onBack}>
            <ProfileStrip profiles={profiles} selected={id} canAdd={!atLimit} />
            {
                atLimit &&
                    <p className={styles['limit']}>{t('SETTINGS_PROFILES_LIMIT', { count: maxProfiles })}</p>
            }
            {
                (addMode || loaded) &&
                    <ProfileForm key={id} profile={addMode ? undefined : profile} addMode={addMode} />
            }
        </Page>
    );
};

const ManageProfiles = (props: Props) => {
    const { t } = useTranslation();

    return (
        <Suspense fallback={<Page title={t('USER_PROFILES_MANAGE_PROFILES')} scope={t('SETTINGS_MANAGE_PROFILES_SCOPE')} scopeIcon={'person-outline'} onBack={props.onBack} />}>
            <ManageProfilesContent {...props} />
        </Suspense>
    );
};

export default ManageProfiles;
