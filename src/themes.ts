// Copyright (C) 2017-2026 Smart code 203358507

import { createThemeManager, Platform } from '@stremio/themes';

const themes = createThemeManager(Platform.DESKTOP);
type ThemeOption = ReturnType<typeof themes.list>[number] & { seasonal?: boolean };
export const listThemes: (selectedId?: string, date?: Date) => ThemeOption[] = themes.list;
const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
const defaultIcon = favicon?.href;

export const isChristmasThemeAvailable = (date: Date) =>
    listThemes(themes.default, date).some(({ manifest }) => manifest.id === 'christmas');

export const resolveThemeId = (selectedId: string | null, hasPremium: boolean, date: Date) => {
    if (selectedId && (hasPremium || selectedId === themes.default)) return selectedId;
    return isChristmasThemeAvailable(date) ? 'christmas' : themes.default;
};

export const applyTheme = (id?: string, date?: Date) => {
    const theme = listThemes(id, date).find(({ manifest }) => manifest.id === id);
    const activeId = theme?.manifest.id ?? themes.default;
    const root = document.documentElement;

    themes.set(activeId);
    root.dataset.colorScheme = theme?.manifest.scheme ?? 'dark';
    root.toggleAttribute('data-seasonal', !!theme?.seasonal);

    const artwork = (name: string): string => require(`theme-assets/${activeId}/${name}.svg`);
    const logo = theme?.seasonal ? require(`theme-assets/${activeId}/logo.png`) : null;
    if (logo) {
        root.style.setProperty('--stremio-symbol', `url("${logo}")`);
        root.style.setProperty('--theme-lights', `url("${artwork('lights')}")`);
        root.style.setProperty('--theme-texture', `url("${artwork('texture')}")`);
        root.style.setProperty('--theme-scene', `url("${artwork('scene')}")`);
    } else {
        root.style.removeProperty('--stremio-symbol');
        root.style.removeProperty('--theme-lights');
        root.style.removeProperty('--theme-texture');
        root.style.removeProperty('--theme-scene');
    }

    if (favicon && defaultIcon) {
        favicon.type = logo ? 'image/png' : 'image/x-icon';
        favicon.href = logo ?? defaultIcon;
    }
};

export default themes;
