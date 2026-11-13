// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Group } from '../components';
import Addons from './Addons';
import ContentSettings from './ContentSettings';

type Props = {
    profile: UserProfile,
    contentSettings: ContentSettings,
};

const Customize = ({ profile, contentSettings }: Props) => {
    const { t } = useTranslation();

    return (
        <React.Fragment>
            <Group rowId={'addons'} title={t('USER_PROFILES_ADDONS')}>
                <Addons profileId={profile._id} addons={profile.addons ?? []} />
            </Group>
            <Group rowId={'catalogs'} title={t('CONTENT_SETTINGS')} description={t('SETTINGS_PROFILE_CATALOGS_DESC', { name: profile.name })} padded={true}>
                <ContentSettings profileId={profile._id} contentSettings={contentSettings} />
            </Group>
        </React.Fragment>
    );
};

export default Customize;
