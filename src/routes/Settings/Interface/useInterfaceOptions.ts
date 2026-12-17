import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import themes, { isChristmasThemeAvailable, listThemes } from 'stremio/themes';
import useNow from 'stremio/common/useNow';
import { useCore } from 'stremio/core';
import { interfaceLanguages, useLanguageSorting } from 'stremio/common';
import { INTERFACE_SCALES } from 'stremio/common/CONSTANTS';
import { normalizeInterfaceScale } from 'stremio/common/interfaceScale';

const AUTOMATIC_THEME = 'default';

const useInterfaceOptions = (profile: Profile) => {
    const core = useCore();
    const { t } = useTranslation();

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

    const now = useNow(true, 60000);
    const { interfaceThemes, showInterfaceThemes } = useMemo(() => {
        const date = new Date(now);
        const christmasAvailable = isChristmasThemeAvailable(date);
        const { interfaceTheme } = profile.settings;
        const selectedId = profile.hasPremium || interfaceTheme === themes.default ? interfaceTheme : null;
        const available = listThemes(selectedId ?? themes.default, date);
        const options = available
            .filter(({ manifest }) => profile.hasPremium || manifest.id === themes.default)
            .map(({ manifest, seasonal }) => ({
                label: manifest.name,
                value: manifest.id,
                badgeIcon: seasonal ? 'calendar' : undefined,
            }));

        const christmas = christmasAvailable && available.find(({ manifest }) => manifest.id === 'christmas');
        if (christmas) {
            options.unshift({
                label: `${t('THEME_DEFAULT')} (${christmas.manifest.name})`,
                value: AUTOMATIC_THEME,
                badgeIcon: 'calendar',
            });
        }

        const onSelect = (value: string) => {
            core.transport.dispatch({
                action: 'Ctx',
                args: {
                    action: 'UpdateSettings',
                    args: {
                        ...profile.settings,
                        interfaceTheme: value === AUTOMATIC_THEME ? null : value
                    }
                }
            });
        };

        return {
            showInterfaceThemes: profile.hasPremium || christmasAvailable,
            interfaceThemes: {
                options,
                value: selectedId ?? (christmasAvailable ? AUTOMATIC_THEME : themes.default),
                onSelect,
            },
        };
    }, [profile.settings, profile.hasPremium, now, core.transport, t]);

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

    return {
        interfaceLanguageSelect,
        interfaceThemes,
        showInterfaceThemes,
        interfaceSize,
        hideSpoilersToggle,
        gamepadSupportToggle,
    };
};

export default useInterfaceOptions;
