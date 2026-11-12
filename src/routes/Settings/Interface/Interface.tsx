import React from 'react';
import { useTranslation } from 'react-i18next';
import { useProfiles } from 'stremio/common/useProfiles';
import { Scale, MultiselectMenu, Toggle } from 'stremio/components';
import { Group, Row } from '../components';
import useInterfaceOptions from './useInterfaceOptions';
import isProfileLockAvailable from './isProfileLockAvailable';
import SpotlightSettings, { type SpotlightState } from './SpotlightSettings';
import Appearance from '../Appearance';

type Props = {
    profile: Profile,
    spotlight: SpotlightState,
};

const Interface = ({ profile, spotlight }: Props) => {
    const { t } = useTranslation();
    const { userProfiles, currentProfile } = useProfiles();

    const {
        interfaceLanguageSelect,
        interfaceThemes,
        interfaceSize,
        hideSpoilersToggle,
        gamepadSupportToggle,
        profileLockTimeoutSelect,
    } = useInterfaceOptions(profile);

    const profileLockAvailable = isProfileLockAvailable(profile, userProfiles, currentProfile);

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
            {
                profile.hasPremium &&
                    <Appearance profile={profile} />
            }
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
                        <Row rowId={'profileLock'} label={t('SETTINGS_PROFILE_LOCK_TIMEOUT')} control={'wide'} supporters={true}>
                            <MultiselectMenu className={'multiselect'} portal={true} {...profileLockTimeoutSelect} />
                        </Row>
                }
            </Group>
        </React.Fragment>
    );
};

export default Interface;
