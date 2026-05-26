import React, { forwardRef } from 'react';
import { usePlatform } from 'stremio/common';
import { MultiselectMenu, Toggle } from 'stremio/components';
import { useProfiles } from 'stremio/common/useProfiles';
import { Section, Option, Category } from '../components';
import useInterfaceOptions from './useInterfaceOptions';
import { ContentSettings } from './ContentSettings';
import Appearance from '../Appearance';

type Props = {
    profile: Profile,
    ctx: Ctx,
};

const Interface = forwardRef<HTMLDivElement, Props>(({ profile, ctx }: Props, ref) => {
    const { shell } = usePlatform();
    const { currentProfile } = useProfiles();

    const {
        interfaceLanguageSelect,
        quitOnCloseToggle,
        escExitFullscreenToggle,
        hideSpoilersToggle,
        gamepadSupportToggle,
    } = useInterfaceOptions(profile);

    return (
        <Section ref={ref} label={'INTERFACE'}>
            <Option label={'SETTINGS_UI_LANGUAGE'}>
                <MultiselectMenu
                    className={'multiselect'}
                    {...interfaceLanguageSelect}
                />
            </Option>
            {
                shell.active &&
                    <Option label={'SETTINGS_QUIT_ON_CLOSE'}>
                        <Toggle
                            tabIndex={-1}
                            {...quitOnCloseToggle}
                        />
                    </Option>
            }
            {
                shell.active &&
                    <Option label={'SETTINGS_FULLSCREEN_EXIT'}>
                        <Toggle
                            tabIndex={-1}
                            {...escExitFullscreenToggle}
                        />
                    </Option>
            }
            <Option label={'SETTINGS_BLUR_UNWATCHED_IMAGE'}>
                <Toggle
                    tabIndex={-1}
                    {...hideSpoilersToggle}
                />
            </Option>
            <Option label={'SETTINGS_GAMEPAD'}>
                <Toggle
                    tabIndex={-1}
                    {...gamepadSupportToggle}
                />
            </Option>
            {
                profile.hasPremium ?
                    <Appearance profile={profile} />
                    : null
            }
            {
                profile.hasPremium && currentProfile?.canManageAddons ?
                    <Category icon={'addons'} label={'CONTENT_SETTINGS'} supporters>
                        <ContentSettings ctx={ctx} />
                    </Category>
                    : null
            }
        </Section>
    );
});

export default Interface;
