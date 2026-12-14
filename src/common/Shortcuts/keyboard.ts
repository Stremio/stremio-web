import { name } from 'stremio/common/Platform/device';

const PRIMARY_MODIFIER = ['macos', 'ios', 'visionos'].includes(name) ? 'Meta' : 'Ctrl';

const KEY_CODE_MAP: Record<number, string> = {
    8: 'Backspace',
    27: 'Escape',
    32: 'Space',
    37: 'ArrowLeft',
    38: 'ArrowUp',
    39: 'ArrowRight',
    40: 'ArrowDown',
    107: '+',
    109: '-',
    122: 'F11',
    187: '=',
    189: '-',
    191: '/',
    219: '[',
    221: ']',
};

const KEY_MAP: Record<string, string> = {
    ' ': 'Space',
    Spacebar: 'Space',
    Esc: 'Escape',
    Left: 'ArrowLeft',
    Up: 'ArrowUp',
    Right: 'ArrowRight',
    Down: 'ArrowDown',
};

const SYMBOL_CODES: Record<string, string> = {
    Minus: '-',
    Equal: '=',
    BracketLeft: '[',
    BracketRight: ']',
    Slash: '/',
};

const keyFromKeyCode = (keyCode: number) => {
    if (KEY_CODE_MAP[keyCode]) {
        return KEY_CODE_MAP[keyCode];
    }

    if (keyCode >= 48 && keyCode <= 57) {
        return String.fromCharCode(keyCode);
    }

    if (keyCode >= 65 && keyCode <= 90) {
        return String.fromCharCode(keyCode);
    }

    if (keyCode >= 96 && keyCode <= 105) {
        return String(keyCode - 96);
    }

    return null;
};

const normalizeKeyboardKey = ({ key, keyCode, which }: KeyboardEvent) => {
    const mappedKey = KEY_MAP[key] ?? key;
    if (mappedKey && mappedKey !== 'Unidentified') {
        return mappedKey.length === 1 ? mappedKey.toUpperCase() : mappedKey;
    }

    return keyFromKeyCode(keyCode || which) ?? mappedKey;
};

const getKeyboardShortcutKey = (event: KeyboardEvent) => {
    return event.code && event.code !== 'Unidentified' ? event.code : normalizeKeyboardKey(event);
};

const getKeyboardShortcutKeys = (event: KeyboardEvent): [key: string, fallback: string] => {
    const { key, code } = event;
    const nonAscii = key?.length === 1 && key.charCodeAt(0) > 127;
    const normalizedKey = normalizeKeyboardKey(event);

    // Some layouts (e.g. Hebrew) swap the bracket characters, so use the physical bracket key.
    if ((code === 'BracketLeft' || code === 'BracketRight') && (normalizedKey === '[' || normalizedKey === ']')) {
        return [SYMBOL_CODES[code], code];
    }

    if (!nonAscii) {
        return [normalizedKey, code];
    }

    if (/^Key[A-Z]$/.test(code) && !/^\p{Script=Latin}$/u.test(key)) {
        return [normalizedKey, code.slice(3)];
    }

    return [normalizedKey, SYMBOL_CODES[code] ?? code];
};

export {
    PRIMARY_MODIFIER,
    getKeyboardShortcutKey,
    getKeyboardShortcutKeys,
};
