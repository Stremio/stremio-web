// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { Category } from '../components';
import NavigationStylePicker from './NavigationStylePicker';

type Props = {
    profile: Profile;
};

const Appearance = ({ profile }: Props) => {
    return (
        <Category icon={'color-palette'} label={'SETTINGS_NAVIGATION_STYLE'} supporters>
            <NavigationStylePicker profile={profile} />
        </Category>
    );
};

Appearance.displayName = 'Appearance';

export default Appearance;
