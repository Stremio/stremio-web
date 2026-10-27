import React, { forwardRef, useCallback } from 'react';
import { usePlatform } from 'stremio/common';
import { Button, Scale, MultiselectMenu, Toggle } from 'stremio/components';
import { useProfiles } from 'stremio/common/useProfiles';
import { Section, Option, Category } from '../components';
import useInterfaceOptions from './useInterfaceOptions';
import { ContentSettings } from './ContentSettings';
import { StreamFilterPresets } from './StreamFilterPresets';
import Appearance from '../Appearance';
import { useTranslation } from 'react-i18next';

type Props = {
    profile: Profile,
    ctx: Ctx,
};

const CINEMETA_CONFIG_URL = 'https://cinemeta-config.strem.io';

const Interface = forwardRef<HTMLDivElement, Props>(({ profile, ctx }: Props, ref) => {
    const { shell } = usePlatform();
    const { t } = useTranslation();
    const { userProfiles, currentProfile } = useProfiles();
    const platform = usePlatform();

    const {
        interfaceLanguageSelect,
        interfaceThemes,
        interfaceSize,
        quitOnCloseToggle,
        escExitFullscreenToggle,
        hideSpoilersToggle,
        gamepadSupportToggle,
        profileLockTimeoutSelect,
    } = useInterfaceOptions(profile);

    const profileLockAvailable =
        profile.hasPremium === true &&
        currentProfile?.isMaster === true &&
        (
            (userProfiles?.length ?? 0) > 1 ||
            currentProfile?.hasPin === true
        );

    const onOpenCinemetaConfig = useCallback(() => {
        if (!profile.auth) return;

        if (currentProfile?.isMaster) {
            const url = new URL('/profiles/', CINEMETA_CONFIG_URL);
            url.searchParams.set('key', profile.auth.key);
            platform.openExternal(url.toString());
            return;
        }

        const profileId = currentProfile?._id;
        const masterProfileId = userProfiles?.find((userProfile: UserProfile) => userProfile.isMaster)?._id ?? profile.auth.user.parent_id;
        const masterKey = profile.masterKey;

        if (!profileId || !masterKey || !masterProfileId) {
            platform.openExternal(CINEMETA_CONFIG_URL);
            return;
        }

        const url = new URL('/configure/', CINEMETA_CONFIG_URL);
        url.searchParams.set('key', profile.auth.key);
        url.searchParams.set('profile', profileId);
        url.searchParams.set('masterKey', masterKey);
        url.searchParams.set('masterProfileId', masterProfileId);
        platform.openExternal(url.toString());
    }, [profile.auth, profile.masterKey, userProfiles, currentProfile?._id, currentProfile?.isMaster, platform]);

    return (
        <Section ref={ref} label={'INTERFACE'}>
            <Option label={'SETTINGS_UI_LANGUAGE'}>
                <MultiselectMenu
                    className={'multiselect'}
                    {...interfaceLanguageSelect}
                />
            </Option>
            {
                profile.hasPremium &&
                    <Option label={'THEME'}>
                        <MultiselectMenu
                            className={'multiselect'}
                            {...interfaceThemes}
                        />
                    </Option>
            }
            <Option label={'SETTINGS_UI_ZOOM'}>
                <Scale {...interfaceSize} />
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
                profileLockAvailable ?
                    <Option label={'SETTINGS_PROFILE_LOCK_TIMEOUT'} supporters>
                        <MultiselectMenu
                            className={'multiselect'}
                            {...profileLockTimeoutSelect}
                        />
                    </Option>
                    : null
            }
            {
                profile.hasPremium && currentProfile?.canManageAddons ?
                    <Option label={'SETTINGS_CINEMETA_CONFIG'} supporters>
                        <Button className={'button'} title={t('ADDON_CONFIGURE')} tabIndex={-1} onClick={onOpenCinemetaConfig}>
                            {t('ADDON_CONFIGURE')}
                        </Button>
                    </Option>
                    : null
            }
            {
                profile.hasPremium && currentProfile?.canManageAddons ?
                    <Category icon={'addons'} label={'ORGANIZE_CONTENT'} supporters>
                        <ContentSettings ctx={ctx} />
                    </Category>
                    : null
            }
            {
                profile.hasPremium ?
                    <Appearance profile={profile} />
                    : null
            }
            {
                profile.hasPremium ?
                    <Category icon={'filters'} label={'SETTINGS_FILTER_STREAMS'} supporters>
                        <StreamFilterPresets ctx={ctx} />
                    </Category>
                    : null
            }
        </Section>
    );
});

export default Interface;
