// Copyright (C) 2017-2025 Smart code 203358507

import React, { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useProfiles } from 'stremio/common/useProfiles';
import { ContentSettings } from './ContentSettings';
import { Category, Section, Link } from '../components';
import { StreamFilterPresets } from './StreamFilterPresets';

type Props = {
    ctx: Ctx;
};

const Supporters = forwardRef<HTMLDivElement, Props>(({ ctx }: Props, ref) => {
    const { t } = useTranslation();
    const { currentProfile } = useProfiles();

    return (
        <Section ref={ref} label={'SETTINGS_NAV_SUPPORTERS'}>
            {
                currentProfile?.isMaster ?
                    <Category icon={'person-outline-edit'} label={'USER_PROFILES_MANAGE_PROFILES'}>
                        <Link
                            label={t('MANAGE_YOUR_PROFILES')}
                            href={'#/settings/manage-profiles'}
                            target={'_self'}
                        />
                    </Category>
                    : null
            }
            {
                currentProfile?.canManageAddons ?
                    <Category icon={'addons'} label={'SETTINGS_SECTION_CUSTOMIZE_ADDONS'}>
                        <ContentSettings ctx={ctx} />
                    </Category>
                    : null
            }
            <Category icon={'filters'} label={'SETTINGS_SECTION_STREAM_PRESETS'}>
                <StreamFilterPresets ctx={ctx} />
            </Category>
        </Section>
    );
});

export default Supporters;
