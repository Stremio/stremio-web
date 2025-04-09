// Copyright (C) 2017-2024 Smart code 203358507

import React, { useState, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { TextInput, SortableArea, Button } from 'stremio/components';
import { useServices } from 'stremio/services';
import { Item } from './Item';
import styles from './StreamFormatPreferences.less';

type Props = {
    ctx: Ctx;
    className?: string;
};

const StreamFormatPreferences = ({ ctx, className }: Props) => {
    const { t } = useTranslation();
    const { core } = useServices();

    const [preferences, setPreferences] = useState(ctx.profile.settings.streamFormatPreferences || []);
    const [inputValue, setInputValue] = useState('');

    const onUpdate = useCallback((preferences: StreamFormatPreference[]) => {
        core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'UpdateStreamFormatPreferences',
                args: preferences
            }
        });
        setPreferences(preferences);
    }, [core]);

    const sortableItems: any[] = useMemo(() => {
        return preferences.map((pref) => ({
            id: pref.format,
            format: pref.format,
            enabled: pref.enabled,
            priority: pref.priority
        }));
    }, [preferences]);

    const onToggle = useCallback((format: string) => {
        const newPreferences = preferences.map(pref => {
            if (pref.format === format) {
                return {
                    ...pref,
                    enabled: !pref.enabled
                };
            }
            return pref;
        });
        onUpdate(newPreferences);
    }, [preferences, onUpdate]);

    const onRemove = useCallback((format: string) => {
        const newPreferences = preferences
            .filter(pref => pref.format !== format)
            .map((pref, index) => ({
                ...pref,
                priority: index + 1
            }));
        onUpdate(newPreferences);
    }, [preferences, onUpdate]);

    const onAdd = useCallback((format: string) => {
        const normalizedFormat = format.toLowerCase().trim();
        if (normalizedFormat && !preferences.some(pref => pref.format === normalizedFormat)) {
            const newPreferences = [
                ...preferences,
                {
                    format: normalizedFormat,
                    priority: preferences.length + 1,
                    enabled: true
                }
            ];
            onUpdate(newPreferences);
            setInputValue('');
        }
    }, [preferences, onUpdate]);

    const handleKeyDown = useCallback((event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter' && inputValue) {
            onAdd(inputValue);
        }
    }, [inputValue, onAdd]);

    const handleInputChange = useCallback(({ target: { value } }: React.ChangeEvent<HTMLInputElement>) => {
        setInputValue(value);
    }, []);

    const onAddHandler = useCallback((format: string) => () => onAdd(format), [onAdd]);

    return (
        <div className={className}>
            <div className={styles['format-preferences']}>
                <div className={styles['sortable-container']}>
                    {preferences.length > 0 ? (
                        <SortableArea
                            className={styles['sortable-area']}
                            items={sortableItems}
                            handler={onUpdate}
                        >
                            {preferences.map((pref) => (
                                <Item
                                    {...pref}
                                    key={pref.format}
                                    onRemove={onRemove}
                                    onToggle={onToggle}
                                />
                            ))}
                        </SortableArea>
                    ) : (
                        <div className={styles['no-formats']}>
                            {t('SETTINGS_STREAM_FORMAT_NO_FORMATS')}
                        </div>
                    )}
                </div>

                <div className={styles['format-input-container']}>
                    <TextInput
                        className={styles['format-input']}
                        placeholder={t('SETTINGS_STREAM_FORMAT_ADD_PLACEHOLDER')}
                        value={inputValue}
                        onChange={handleInputChange}
                        onKeyDown={handleKeyDown}
                    />
                    <Button
                        className={styles['add-button']}
                        onClick={onAddHandler(inputValue)}
                        disabled={!inputValue}
                    >
                        {t('ADD')}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default StreamFormatPreferences; 