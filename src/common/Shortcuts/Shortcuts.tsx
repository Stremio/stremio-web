import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import { PRIMARY_MODIFIER, getKeyboardShortcutKey, getKeyboardShortcutKeys } from './keyboard';
import shortcuts from './shortcuts.json';

export type ShortcutName = string;
export type ShortcutListener = (combo: number, key: string, repeat: boolean, id: string) => void;

interface ShortcutsContext {
    grouped: ShortcutGroup[],
    on: (name: ShortcutName, listener: ShortcutListener) => void,
    off: (name: ShortcutName, listener: ShortcutListener) => void,
}

const ShortcutsContext = createContext<ShortcutsContext>({} as ShortcutsContext);

type Props = {
    children: JSX.Element,
    onShortcut: (name: ShortcutName, combo: number, key: string) => void,
};

const REPEAT_THROTTLE_MS = 130;
const ZOOM_KEY_ALIASES: Record<string, string> = {
    '=': '+',
    Equal: '+',
    NumpadAdd: '+',
    Minus: '-',
    NumpadSubtract: '-',
    Digit0: '0',
    Numpad0: '0',
};

const BINDINGS = shortcuts.flatMap(({ shortcuts }) => shortcuts).flatMap(({ name, combos }) => {
    return combos.map((keys, combo) => ({
        name,
        combo,
        keys: keys.filter((key) => !['Mod', 'Ctrl', 'Shift'].includes(key)),
        ctrl: keys.includes('Ctrl') || (keys.includes('Mod') && PRIMARY_MODIFIER === 'Ctrl'),
        meta: keys.includes('Mod') && PRIMARY_MODIFIER === 'Meta',
        shift: keys.includes('Shift'),
    }));
});

const resolveShortcut = (event: KeyboardEvent, inputFocused: boolean) => {
    const [character, fallback] = getKeyboardShortcutKeys(event);
    const findBinding = (key: string, allowShift = false) => BINDINGS.find(({ name, keys, ctrl, meta, shift }) => {
        const zoom = name === 'interfaceScale';
        if (inputFocused && !zoom) return false;
        if (ctrl !== event.ctrlKey || meta !== event.metaKey) return false;

        const zoomAllowsShift = zoom && (keys.includes('+') || keys.includes('0'));
        if (shift !== event.shiftKey && !allowShift && !zoomAllowsShift) return false;

        return keys.includes(key)
            || (zoom && keys.includes(ZOOM_KEY_ALIASES[key]))
            || (name === 'subtitlesSize' && key === '+' && keys.includes('='));
    });

    const symbol = ['=', '+', '-', '[', ']', '/'].includes(event.key);
    return findBinding(character, symbol) ?? findBinding(fallback);
};

const isInputFocused = () => {
    const inputElements = ['INPUT', 'TEXTAREA', 'SELECT'];
    const activeElement = document.activeElement;

    return activeElement instanceof HTMLElement &&
        (inputElements.includes(activeElement.tagName) || activeElement.isContentEditable);
};

const ShortcutsProvider = ({ children, onShortcut }: Props) => {
    const listeners = useRef<Map<ShortcutName, Set<ShortcutListener>>>(new Map());
    const lastRepeatTime = useRef<Map<string, number>>(new Map());

    const onKeyDown = useCallback((event: KeyboardEvent) => {
        if (event.isComposing || event.altKey || event.getModifierState('AltGraph')) return;
        const binding = resolveShortcut(event, isInputFocused());
        if (!binding) return;

        const { name, combo, keys } = binding;
        // Consume repeats and limit hits too, otherwise the browser also zooms. Allow browser zoom reset.
        if (name === 'interfaceScale' && !keys.includes('0')) event.preventDefault();

        const { key, repeat } = event;
        const id = getKeyboardShortcutKey(event);
        if (repeat) {
            const now = Date.now();
            if (now - (lastRepeatTime.current.get(id) ?? 0) < REPEAT_THROTTLE_MS) return;
            lastRepeatTime.current.set(id, now);
        }

        listeners.current.get(name)?.forEach((listener) => listener(combo, key, repeat, id));
        onShortcut(name, combo, key);
    }, [onShortcut]);

    const on = useCallback((name: ShortcutName, listener: ShortcutListener) => {
        !listeners.current.has(name) && listeners.current.set(name, new Set());
        listeners.current.get(name)!.add(listener);
    }, []);

    const off = useCallback((name: ShortcutName, listener: ShortcutListener) => {
        listeners.current.get(name)?.delete(listener);
    }, []);

    const value = useMemo(() => ({ grouped: shortcuts, on, off }), [on, off]);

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
