import { useMemo } from 'react';
import themes from 'stremio/themes';
import { useCore } from 'stremio/core';
import { interfaceLanguages, useLanguageSorting } from 'stremio/common';
import { INTERFACE_SCALES } from 'stremio/common/CONSTANTS';
import { normalizeInterfaceScale } from 'stremio/common/interfaceScale';
import usePushNotifications from 'stremio/common/usePushNotifications';

const useInterfaceOptions = (profile: Profile) => {
    const core = useCore();

    const interfaceLanguageOptions = useMemo(() =>
        interfaceLanguages.map(({ name, codes }) => ({
            value: codes[0],
            label: name,
        })),
    []);

    const { sortedOptions } = useLanguageSorting(interfaceLanguageOptions);

    const interfaceLanguageSelect = useMemo(() => ({
        options: sortedOptions,
        value:
            interfaceLanguages.find(({ codes }) => codes[1] === profile.settings.interfaceLanguage)?.codes?.[0] ||
            profile.settings.interfaceLanguage,
        onSelect: (value: string) => {
            core.transport.dispatch({
                action: 'Ctx',
                args: {
                    action: 'UpdateSettings',
                    args: {
                        ...profile.settings,
                        interfaceLanguage: value
                    }
                }
            });
        }
    }), [profile.settings, sortedOptions]);

    const interfaceThemes = useMemo(() => ({
        options: themes.list().map((theme) => ({
            label: theme.manifest.name,
            value: theme.manifest.id,
        })),
        value: profile.settings.interfaceTheme ?? themes.default,
        onSelect: (value: string) => {
            core.transport.dispatch({
                action: 'Ctx',
                args: {
                    action: 'UpdateSettings',
                    args: {
                        ...profile.settings,
                        interfaceTheme: value
                    }
                }
            });
        },
    }), [profile.settings]);

    const interfaceSize = useMemo(() => ({
        value: normalizeInterfaceScale(profile.settings.interfaceScale),
        options: INTERFACE_SCALES,
        onChange: (value: number) => {
            core.transport.dispatch({
                action: 'Ctx',
                args: {
                    action: 'UpdateSettings',
                    args: {
                        ...profile.settings,
                        interfaceScale: normalizeInterfaceScale(value)
                    }
                }
            });
        }
    }), [profile.settings, core.transport]);

    const hideSpoilersToggle = useMemo(() => ({
        checked: profile.settings.hideSpoilers,
        onClick: () => {
            core.transport.dispatch({
                action: 'Ctx',
                args: {
                    action: 'UpdateSettings',
                    args: {
                        ...profile.settings,
                        hideSpoilers: !profile.settings.hideSpoilers
                    }
                }
            });
        }
    }), [profile.settings]);

    const gamepadSupportToggle = useMemo(() => ({
        checked: profile.settings.gamepadSupport,
        onClick: () => {
            core.transport.dispatch({
                action: 'Ctx',
                args: {
                    action: 'UpdateSettings',
                    args: {
                        ...profile.settings,
                        gamepadSupport: !profile.settings.gamepadSupport
                    }
                }
            });
        }
    }), [profile.settings]);

    const { supported: pushSupported, permission: pushPermission, requestPermission } = usePushNotifications();

    const pushNotificationsToggle = useMemo(() => ({
        checked: profile.settings.pushNotifications && pushPermission === 'granted',
        disabled: pushPermission === 'denied',
        onClick: async () => {
            if (pushPermission === 'default') {
                const result = await requestPermission();
                if (result !== 'granted') return;
            }

            core.transport.dispatch({
                action: 'Ctx',
                args: {
                    action: 'UpdateSettings',
                    args: {
                        ...profile.settings,
                        pushNotifications: !profile.settings.pushNotifications,
                    }
                }
            });
        }
    }), [profile.settings, pushPermission, requestPermission]);

    return {
        interfaceLanguageSelect,
        interfaceThemes,
        interfaceSize,
        hideSpoilersToggle,
        gamepadSupportToggle,
        pushSupported,
        pushPermission,
        pushNotificationsToggle,
    };
};

export default useInterfaceOptions;
