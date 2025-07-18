// Copyright (C) 2017-2025 Smart code 203358507

import React, { forwardRef } from 'react';
import { ContentSettings } from './ContentSettings';
import { StreamFilterPresets } from './StreamFilterPresets';
import { Category, Section } from '../components';

type Props = {
    ctx: Ctx;
};

const Premium = forwardRef<HTMLDivElement, Props>(({ ctx }: Props, ref) => {
    return (
        <Section ref={ref} label={'SETTINGS_NAV_PREMIUM'}>
            <Category icon={'addons'} label={'SETTINGS_SECTION_CUSTOMIZE_ADDONS'}>
                <ContentSettings ctx={ctx} />
            </Category>
            <Category icon={'movies'} label={'SETTINGS_SECTION_STREAM_PRESETS'}>
                <StreamFilterPresets ctx={ctx} />
            </Category>
        </Section>
    );
});

export default Premium;
