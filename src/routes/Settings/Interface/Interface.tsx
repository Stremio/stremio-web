import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { usePlatform } from 'stremio/common';
import { useProfiles } from 'stremio/common/useProfiles';
import { Scale, MultiselectMenu, Toggle } from 'stremio/components';
import { Group, Row, RowButton } from '../components';
import useInterfaceOptions from './useInterfaceOptions';
import isProfileLockAvailable from './isProfileLockAvailable';
import SpotlightSettings, { type SpotlightState } from './SpotlightSettings';
import { ContentSettings } from './ContentSettings';
import { StreamFilterPresets } from './StreamFilterPresets';
import Appearance from '../Appearance';

type Props = {
    profile: Profile,
    ctx: Ctx,
    spotlight: SpotlightState,
};

const CINEMETA_CONFIG_URL = 'https://cinemeta-config.strem.io';

const Interface = ({ profile, ctx, spotlight }: Props) => {
    const { t } = useTranslation();
    const platform = usePlatform();
    const { userProfiles, currentProfile, profilesAvailable } = useProfiles();

    const {
        interfaceLanguageSelect,
        interfaceThemes,
        interfaceSize,
        hideSpoilersToggle,
        gamepadSupportToggle,
        profileLockTimeoutSelect,
    } = useInterfaceOptions(profile);

    const profileLockAvailable = isProfileLockAvailable(profilesAvailable, userProfiles, currentProfile);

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
        <React.Fragment>
            <Group title={t('SETTINGS_GROUP_LANGUAGE_DISPLAY')}>
                <Row rowId={'lang'} label={t('SETTINGS_UI_LANGUAGE')} control={'wide'}>
                    <MultiselectMenu className={'multiselect'} portal={true} {...interfaceLanguageSelect} />
                </Row>
                {
                    profile.hasPremium &&
                        <Row rowId={'theme'} label={t('THEME')} control={'wide'}>
                            <MultiselectMenu className={'multiselect'} portal={true} {...interfaceThemes} />
                        </Row>
                }
                <Row rowId={'zoom'} label={t('SETTINGS_UI_ZOOM')} control={'scale'} stackOnPhone={true}>
                    <Scale {...interfaceSize} />
                </Row>
            </Group>
            <Group title={t('SETTINGS_SECTION_BOARD')}>
                <SpotlightSettings profile={profile} spotlight={spotlight} />
            </Group>
            <Group title={t('SETTINGS_GROUP_BEHAVIOR')}>
                <Row rowId={'blur'} label={t('SETTINGS_BLUR_UNWATCHED_IMAGE')}>
                    <Toggle aria-label={t('SETTINGS_BLUR_UNWATCHED_IMAGE')} {...hideSpoilersToggle} />
                </Row>
                <Row rowId={'gamepad'} label={t('SETTINGS_GAMEPAD')}>
                    <Toggle aria-label={t('SETTINGS_GAMEPAD')} {...gamepadSupportToggle} />
                </Row>
                {
                    profileLockAvailable &&
                        <Row rowId={'profileLock'} label={t('SETTINGS_PROFILE_LOCK_TIMEOUT')} control={'wide'} supporters={profile.hasPremium}>
                            <MultiselectMenu className={'multiselect'} portal={true} {...profileLockTimeoutSelect} />
                        </Row>
                }
                {
                    profile.hasPremium && currentProfile?.canManageAddons &&
                        <Row rowId={'cinemeta'} label={t('SETTINGS_CINEMETA_CONFIG')} supporters={true}>
                            <RowButton label={t('ADDON_CONFIGURE')} external={true} onClick={onOpenCinemetaConfig} />
                        </Row>
                }
            </Group>
            {
                profile.features.catalogWeights && currentProfile?.canManageAddons &&
                    <Group rowId={'organize'} title={t('ORGANIZE_CONTENT')} supporters={profile.hasPremium} padded={true}>
                        <ContentSettings ctx={ctx} />
                    </Group>
            }
            {
                profile.hasPremium &&
                    <Appearance profile={profile} />
            }
            {
                profile.features.streamPresets &&
                    <Group rowId={'streamPresets'} title={t('SETTINGS_FILTER_STREAMS')} supporters={profile.hasPremium} padded={true}>
                        <StreamFilterPresets ctx={ctx} />
                    </Group>
            }
        </React.Fragment>
    );
};

export default Interface;
