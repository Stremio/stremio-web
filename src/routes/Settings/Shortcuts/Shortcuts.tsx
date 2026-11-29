import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useShortcuts } from 'stremio/common';
import { PRIMARY_MODIFIER } from 'stremio/common/Shortcuts/keyboard';
import useToast from 'stremio/common/Toast/useToast';
import { Group, Row } from '../components';
import styles from './Shortcuts.less';

type Recording = { name: string, combo: number } | null;

const normalizeRecordedKey = (key: string) => ({
    ' ': 'Space', Esc: 'Escape',
}[key] ?? (key.length === 1 ? key.toUpperCase() : key));

const formatKey = (key: string) => ({
    Escape: 'Esc', Backspace: 'Backspace', Space: 'Space', ArrowUp: '↑', ArrowDown: '↓',
    Mod: PRIMARY_MODIFIER === 'Ctrl' ? 'Ctrl' : '⌘',
    ArrowLeft: '←', ArrowRight: '→',
}[key] ?? key.toUpperCase());

const Shortcuts = () => {
    const { t } = useTranslation();
    const toast = useToast();
    const { grouped, updateCombo, resetShortcut, resetAll } = useShortcuts();
    const [recording, setRecording] = useState<Recording>(null);

    const onKeyDown = useCallback((event: KeyboardEvent) => {
        if (!recording) return;
        event.preventDefault();
        event.stopPropagation();
        if (event.key === 'Escape') {
            setRecording(null);
            return;
        }
        if (['Control', 'Shift', 'Alt', 'Meta'].includes(event.key)) return;

        const keys: string[] = [];
        if (event.ctrlKey) keys.push(PRIMARY_MODIFIER === 'Ctrl' ? 'Mod' : 'Ctrl');
        if (event.altKey) keys.push('Alt');
        if (event.metaKey) keys.push('Mod');
        if (event.shiftKey) keys.push('Shift');
        const normalized = normalizeRecordedKey(event.key);
        if (!normalized || ['Control', 'Shift', 'Alt', 'Meta'].includes(normalized)) return;
        keys.push(normalized);

        const updated = updateCombo(recording.name, recording.combo, keys);
        if (!updated) {
            toast.show({
                type: 'error',
                title: t('SETTINGS_SHORTCUT_DUPLICATE'),
                timeout: 4000,
            });
        }
        setRecording(null);
    }, [recording, updateCombo, toast, t]);

    useEffect(() => {
        if (!recording) return undefined;
        window.addEventListener('keydown', onKeyDown, true);
        return () => window.removeEventListener('keydown', onKeyDown, true);
    }, [recording, onKeyDown]);

    return (
        <React.Fragment>
            <div className={styles['toolbar']}>
                <span>{t('SETTINGS_SHORTCUT_HINT')}</span>
                <button type="button" onClick={resetAll}>{t('SETTINGS_SHORTCUT_RESET_ALL')}</button>
            </div>
            {grouped.map(({ name, label, shortcuts }) => (
                <Group key={name} title={t(label)}>
                    {shortcuts.map((shortcut) => (
                        <Row key={shortcut.name} rowId={shortcut.name} label={t(shortcut.label)} variant="keys">
                            <div className={styles['bindings']}>
                                {shortcut.combos.map((combo, index) => (
                                    <div className={styles['binding']} key={index}>
                                        <button type="button" className={recording?.name === shortcut.name && recording.combo === index ? styles['recording'] : styles['key']} onClick={() => setRecording({ name: shortcut.name, combo: index })}>
                                            {recording?.name === shortcut.name && recording.combo === index ? t('SETTINGS_SHORTCUT_PRESS_KEY') : combo.length ? combo.map(formatKey).join(' + ') : '—'}
                                        </button>
                                        <button type="button" className={styles['remove']} aria-label={t('SETTINGS_SHORTCUT_REMOVE')} onClick={() => updateCombo(shortcut.name, index, [])}>×</button>
                                    </div>
                                ))}
                                <button type="button" className={styles['reset']} onClick={() => resetShortcut(shortcut.name)}>{t('SETTINGS_SHORTCUT_RESET')}</button>
                            </div>
                        </Row>
                    ))}
                </Group>
            ))}
        </React.Fragment>
    );
};

export default Shortcuts;
