import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import * as themes from '@stremio/themes';
import { useCore } from 'stremio/core';
import { CONSTANTS, interfaceLanguages, useLanguageSorting } from 'stremio/common';
import { INTERFACE_SCALES } from 'stremio/common/CONSTANTS';
import { normalizeInterfaceScale } from 'stremio/common/interfaceScale';

const useInterfaceOptions = (profile: Profile) => {
    const { t } = useTranslation();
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
        value: profile.settings.interfaceTheme ?? themes.DEFAULT,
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
        min: INTERFACE_SCALES[0],
        max: INTERFACE_SCALES[INTERFACE_SCALES.length - 1],
        step: 25,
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

    const escExitFullscreenToggle = useMemo(() => ({
        checked: profile.settings.escExitFullscreen,
        onClick: () => {
            core.transport.dispatch({
                action: 'Ctx',
                args: {
                    action: 'UpdateSettings',
                    args: {
                        ...profile.settings,
                        escExitFullscreen: !profile.settings.escExitFullscreen
                    }
                }
            });
        }
    }), [profile.settings]);

    const quitOnCloseToggle = useMemo(() => ({
        checked: profile.settings.quitOnClose,
        onClick: () => {
            core.transport.dispatch({
                action: 'Ctx',
                args: {
                    action: 'UpdateSettings',
                    args: {
                        ...profile.settings,
                        quitOnClose: !profile.settings.quitOnClose
                    }
                }
            });
        }
    }), [profile.settings]);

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

    const profileLockTimeoutSelect = useMemo(() => {
        const label = (duration: number | null) => {
            if (duration === null) return t('NEVER');
            if (duration === 0) return t('SETTINGS_PROFILE_LOCK_ON_RESTART');
            const hours = duration / 3600000;
            if (Number.isInteger(hours)) return `${hours} ${t(hours === 1 ? 'HOUR' : 'HOURS')}`;
            return `${duration / 60000} ${t('MINUTES')}`;
        };
        const current = profile.settings.profileLockTimeout === undefined ? 0 : profile.settings.profileLockTimeout;

        return {
            options: CONSTANTS.PROFILE_LOCK_TIMEOUT_DURATIONS.map((duration: number | null) => ({
                value: `${duration}`,
                label: label(duration)
            })),
            value: `${current}`,
            title: () => label(current),
            onSelect: (value: string) => {
                core.transport.dispatch({
                    action: 'Ctx',
                    args: {
                        action: 'UpdateSettings',
                        args: {
                            ...profile.settings,
                            profileLockTimeout: value === 'null' ? null : parseInt(value, 10)
                        }
                    }
                });
            }
        };
    }, [profile.settings]);

    return {
        interfaceLanguageSelect,
        interfaceThemes,
        interfaceSize,
        escExitFullscreenToggle,
        quitOnCloseToggle,
        hideSpoilersToggle,
        gamepadSupportToggle,
        profileLockTimeoutSelect,
    };
};

export default useInterfaceOptions;
