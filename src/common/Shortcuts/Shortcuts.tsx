import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import { PRIMARY_MODIFIER, getKeyboardShortcutKey, getKeyboardShortcutKeys } from './keyboard';
import shortcuts from './shortcuts.json';

const STORAGE_KEY = 'stremio-shortcut-overrides';

const cloneDefaultShortcuts = () => shortcuts.map((group) => ({
    ...group,
    shortcuts: group.shortcuts.map((shortcut) => ({
        ...shortcut,
        combos: shortcut.combos.map((combo) => [...combo]),
    })),
}));

const normalizeCombo = (comboKeys: string[]) => comboKeys
    .map((key) => key === 'Mod' ? PRIMARY_MODIFIER : key)
    .sort()
    .join('+');

const getConfiguredShortcuts = () => {
    try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
            const overrides = JSON.parse(saved) as Record<string, unknown>;
            if (!overrides || typeof overrides !== 'object' || Array.isArray(overrides)) {
                return cloneDefaultShortcuts();
            }
            return shortcuts.map((group) => ({
                ...group,
                shortcuts: group.shortcuts.map((shortcut) => {
                    const override = Object.prototype.hasOwnProperty.call(overrides, shortcut.name)
                        ? overrides[shortcut.name]
                        : null;
                    const validOverride = Array.isArray(override)
                        && override.every((combo) => Array.isArray(combo) && combo.every((key) => typeof key === 'string'));
                    return {
                        ...shortcut,
                        combos: validOverride ? override : shortcut.combos.map((combo) => [...combo]),
                    };
                }),
            }));
        }
    } catch (error) {
        console.warn('Unable to load keyboard shortcut settings', error);
    }

    return cloneDefaultShortcuts();
};

export type ShortcutName = string;
export type ShortcutListener = (combo: number, key: string, repeat: boolean) => void;

interface ShortcutsContext {
    grouped: ShortcutGroup[],
    updateCombo: (name: ShortcutName, combo: number, keys: string[]) => boolean,
    resetShortcut: (name: ShortcutName) => void,
    resetAll: () => void,
    on: (name: ShortcutName, listener: ShortcutListener) => void,
    off: (name: ShortcutName, listener: ShortcutListener) => void,
}

const ShortcutsContext = createContext<ShortcutsContext>({} as ShortcutsContext);

type Props = {
    children: JSX.Element,
    onShortcut: (name: ShortcutName, combo: number, key: string) => void,
};

const REPEAT_THROTTLE_MS = 130;
const ZOOM_KEY_ALIASES: Record<string, string[]> = {
    '+': ['=', 'Equal', 'NumpadAdd'],
    '-': ['Minus', 'NumpadSubtract'],
    '0': ['Digit0', 'Numpad0'],
};

const isInputFocused = () => {
    const inputElements = ['INPUT', 'TEXTAREA', 'SELECT'];
    const activeElement = document.activeElement;

    return activeElement instanceof HTMLElement &&
        (inputElements.includes(activeElement.tagName) || activeElement.isContentEditable);
};

const ShortcutsProvider = ({ children, onShortcut }: Props) => {
    const listeners = useRef<Map<ShortcutName, Set<ShortcutListener>>>(new Map());
    const [grouped, setGrouped] = React.useState(getConfiguredShortcuts);
    const lastRepeatTime = useRef<Map<string, number>>(new Map());

    const onKeyDown = useCallback((event: KeyboardEvent) => {
        const { ctrlKey, shiftKey, altKey, metaKey, key, repeat } = event;
        if (event.isComposing) return;
        const inputFocused = isInputFocused();

        const shortcutKeys = getKeyboardShortcutKeys(event);
        const repeatKey = getKeyboardShortcutKey(event);
        const now = Date.now();
        const throttled = repeat && now - (lastRepeatTime.current.get(repeatKey) ?? 0) < REPEAT_THROTTLE_MS;
        if (repeat && !throttled) lastRepeatTime.current.set(repeatKey, now);

        grouped.flatMap(({ shortcuts: items }) => items).forEach(({ name, combos }) => combos.forEach((keys) => {
            if (!keys.length) return;
            const interfaceScale = name === 'interfaceScale';
            if (inputFocused && !interfaceScale) return;

            const primary = keys.includes('Mod');
            const allowAlt = keys.includes('Alt');
            const modifiers = ((keys.includes('Ctrl') || (primary && PRIMARY_MODIFIER === 'Ctrl')) === ctrlKey)
                && ((primary && PRIMARY_MODIFIER === 'Meta') === metaKey)
                && (keys.includes('Shift') === shiftKey || (interfaceScale && (keys.includes('+') || keys.includes('0'))))
                && (allowAlt ? altKey : !altKey)
                && !event.getModifierState('AltGraph');
            const nonModifierKeys = keys.filter((shortcutKey) => (
                shortcutKey !== 'Ctrl'
                && shortcutKey !== 'Shift'
                && shortcutKey !== 'Alt'
                && shortcutKey !== 'Mod'
            ));
            const keyMatched = nonModifierKeys.length === 0
                ? modifiers
                : nonModifierKeys.every((shortcutKey) => (
                    shortcutKeys.includes(shortcutKey)
                    || (interfaceScale && ZOOM_KEY_ALIASES[shortcutKey]?.some((alias) => shortcutKeys.includes(alias)))
                ));

            if (modifiers && keyMatched) {
                // Consume repeats and limit hits too, otherwise the browser also zooms. Allow browser zoom reset.
                if (interfaceScale && !keys.includes('0')) event.preventDefault();
                if (throttled) return;
                const combo = combos.indexOf(keys);
                listeners.current.get(name)?.forEach((listener) => listener(combo, key, repeat));

                onShortcut(name as ShortcutName, combo, key);
            }
        }));
    }, [onShortcut, grouped]);

    const on = useCallback((name: ShortcutName, listener: ShortcutListener) => {
        !listeners.current.has(name) && listeners.current.set(name, new Set());
        listeners.current.get(name)!.add(listener);
    }, []);

    const off = useCallback((name: ShortcutName, listener: ShortcutListener) => {
        listeners.current.get(name)?.delete(listener);
    }, []);

    const persist = useCallback((next: typeof grouped) => {
        setGrouped(next);
        const overrides: Record<string, string[][]> = {};
        next.forEach((group) => group.shortcuts.forEach((shortcut) => {
            const original = shortcuts.flatMap(({ shortcuts: items }) => items).find(({ name }) => name === shortcut.name);
            if (original && JSON.stringify(original.combos) !== JSON.stringify(shortcut.combos)) {
                overrides[shortcut.name] = shortcut.combos;
            }
        }));
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
        } catch (error) {
            console.warn('Unable to save keyboard shortcut settings', error);
        }
    }, []);

    const updateCombo = useCallback((name: ShortcutName, combo: number, keys: string[]) => {
        const normalizedKeys = normalizeCombo(keys);
        const duplicate = keys.length > 0 && grouped.some((group) => group.shortcuts.some((shortcut) => shortcut.combos.some((current, index) => (
            !(shortcut.name === name && index === combo)
            && current.length > 0
            && normalizeCombo(current) === normalizedKeys
        ))));
        if (duplicate) return false;

        persist(grouped.map((group) => ({
            ...group,
            shortcuts: group.shortcuts.map((shortcut) => shortcut.name === name
                ? { ...shortcut, combos: shortcut.combos.map((current, index) => index === combo ? keys : current) }
                : shortcut),
        })));
        return true;
    }, [grouped, persist]);

    const resetShortcut = useCallback((name: ShortcutName) => {
        persist(grouped.map((group) => ({
            ...group,
            shortcuts: group.shortcuts.map((shortcut) => shortcut.name === name
                ? { ...shortcut, combos: shortcuts.flatMap(({ shortcuts: items }) => items).find((item) => item.name === name)?.combos ?? [] }
                : shortcut),
        })));
    }, [grouped, persist]);

    const resetAll = useCallback(() => {
        try { window.localStorage.removeItem(STORAGE_KEY); } catch (error) { console.warn(error); }
        setGrouped(cloneDefaultShortcuts());
    }, []);

    const value = useMemo(() => ({ grouped, on, off, updateCombo, resetShortcut, resetAll }), [grouped, on, off, updateCombo, resetShortcut, resetAll]);

    useEffect(() => {
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [onKeyDown]);

    return (
        <ShortcutsContext.Provider value={value}>
            {children}
        </ShortcutsContext.Provider>
    );
};

const useShortcuts = () => {
    return useContext(ShortcutsContext);
};

export {
    ShortcutsProvider,
    useShortcuts,
};
