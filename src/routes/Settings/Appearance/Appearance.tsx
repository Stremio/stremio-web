// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Group } from '../components';
import NavigationStylePicker from './NavigationStylePicker';

type Props = {
    profile: Profile;
};

const Appearance = ({ profile }: Props) => {
    const { t } = useTranslation();

    return (
        <Group rowId={'navigationStyle'} title={t('SETTINGS_NAVIGATION_STYLE')} supporters={true} padded={true}>
            <NavigationStylePicker profile={profile} />
        </Group>
    );
};

Appearance.displayName = 'Appearance';

export default Appearance;
