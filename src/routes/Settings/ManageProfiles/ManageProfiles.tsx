// Copyright (C) 2017-2026 Smart code 203358507

import React, { Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { useProfile } from 'stremio/common';
import { useProfiles } from 'stremio/common/useProfiles';
import useProfilesManager from 'stremio/common/useProfilesManager';
import { Page } from '../components';
import ProfileStrip from './ProfileStrip';
import ProfileForm from './ProfileForm';
import AddChoice from './AddChoice';
import ImportAccount from './ImportAccount';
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
    const account = useProfile();

    const id = profileId ?? userProfiles?.find((userProfile: UserProfile) => userProfile.isMaster)?._id ?? '';
    const addMode = id === 'add';
    const profilesManager = useProfilesManager(id);
    const profile = profilesManager?.profileData?.profile;
    const contentSettings = profilesManager?.profileData?.contentSettings;
    const profiles: UserProfile[] = profilesManager?.profiles ?? userProfiles ?? [];
    const loaded = profile?._id === id;
    const atLimit = profiles.length >= maxProfiles;
    const overLimit = profiles.some((userProfile) => userProfile.locked);
    const addLocked = atLimit && !account.hasPremium;
    const showChoice = addMode && !addLocked && section !== 'new';
    const showForm = loaded || (addMode && !showChoice);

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
            <ProfileStrip profiles={profiles} selected={id} canAdd={!atLimit || addLocked} addLocked={addLocked} />
            {
                atLimit && !overLimit &&
                    <p className={styles['limit']}>{t('SETTINGS_PROFILES_LIMIT', { count: maxProfiles })}</p>
            }
            {
                showChoice &&
                    <AddChoice />
            }
            {
                showForm &&
                    <ProfileForm key={id} profile={addMode ? undefined : profile} addMode={addMode} addLocked={addLocked} />
            }
        </Page>
    );
};

const ManageProfiles = (props: Props) => {
    const { t } = useTranslation();

    return (
        <Suspense fallback={<Page title={t('USER_PROFILES_MANAGE_PROFILES')} scope={t('SETTINGS_MANAGE_PROFILES_SCOPE')} scopeIcon={'person-outline'} onBack={props.onBack} />}>
            {props.profileId === 'import' ? <ImportAccount target={props.section} /> : <ManageProfilesContent {...props} />}
        </Suspense>
    );
};

export default ManageProfiles;
