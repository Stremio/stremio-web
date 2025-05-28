// Copyright (C) 2017-2025 Smart code 203358507
// Copyright (C) 2017-2025 Smart code 203358507

import React, { useCallback, useState } from 'react';
import { Button, TextInput } from 'stremio/components';
import { useTranslation } from 'react-i18next';
import { useStreamPresets } from '../useStreamPresets';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import styles from './CreatePreset.less';

type Props = {
    ctx: Ctx;
    onClose: () => void;
};

const COMMON_TAGS = ['4k', '1080p', 'blue-ray', '720p'];

const CreatePreset = ({ ctx, onClose }: Props) => {
    const { t } = useTranslation();
    const { onCreate } = useStreamPresets(ctx);

    const [newPreset, setNewPreset] = useState<StreamPreset>({
        name: '',
        keywords: [],
    });

    const handleCreate = useCallback(() => {
        if (newPreset.name && newPreset.keywords.length > 0) {
            onCreate(newPreset);
            setNewPreset({ name: '', keywords: [] });
            onClose();
        }
    }, [newPreset, onCreate, onClose]);

    const onAddTag = useCallback((event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const value = formData.get('tag')?.toString().trim();
        if (value) {
            setNewPreset((prev) => ({
                ...prev,
                keywords: [...prev.keywords, value],
            }));
            event.currentTarget.reset();
        }
    }, []);

    const handleToggle = useCallback((tag: string) => {
        return () => {
            setNewPreset((prev) => {
                const isTagSelected = prev.keywords.includes(tag);
                return {
                    ...prev,
                    keywords: isTagSelected ? prev.keywords.filter((t) => t !== tag) : [...prev.keywords, tag],
                };
            });
        };
    }, []);

    const handleRemove = useCallback((tag: string) => {
        return () => {
            setNewPreset((prev) => ({
                ...prev,
                keywords: prev.keywords.filter((t) => t !== tag),
            }));
        };
    }, []);

    const updateName = useCallback(({ target: { value } }: React.ChangeEvent<HTMLInputElement>) => {
        setNewPreset((prev) => ({
            ...prev,
            name: value,
        }));
    }, []);

    return (
        <div className={styles['create-preset']}>
            <div className={styles['divider']} />
            <div className={styles['title']}>
                {t('SETTINGS_STREAM_PRESETS_CREATE')}
            </div>
            <div className={styles['input-group']}>
                <div className={styles['label']}>{t('SETTINGS_STREAM_PRESETS_NAME')}</div>
                <TextInput
                    className={styles['input']}
                    value={newPreset.name}
                    onChange={updateName}
                    placeholder={t('SETTINGS_STREAM_PRESETS_NAME_PLACEHOLDER')}
                    autoFocus
                />
            </div>
            <div className={styles['input-group']}>
                <div className={styles['label']}>{t('SETTINGS_STREAM_PRESETS_TAGS')}</div>
                <form onSubmit={onAddTag} className={styles['tag-form']}>
                    <TextInput
                        className={styles['tag-input']}
                        name={'tag'}
                        placeholder={t('SETTINGS_STREAM_PRESETS_TAGS_PLACEHOLDER')}
                    />
                    <button className={styles['add']} type={'submit'}>
                        <Icon className={styles['icon']} name={'checkmark'} />
                    </button>
                </form>
            </div>

            <div className={styles['tags']}>
                {COMMON_TAGS.map((tag) => (
                    <Button
                        key={tag}
                        className={classNames(styles['tag'], { [styles['selected']]: newPreset.keywords.includes(tag) })}
                        onClick={handleToggle(tag)}
                    >
                        {tag}
                    </Button>
                ))}
                {newPreset.keywords
                    .filter((tag) => !COMMON_TAGS.includes(tag))
                    .map((tag) => (
                        <div key={tag} className={classNames(styles['tag'], styles['custom'], styles['selected'])}>
                            <div className={styles['label']}>{tag}</div>
                            <Button className={styles['remove-tag']} onClick={handleRemove(tag)}>
                                <Icon className={styles['icon']} name={'close'} />
                            </Button>
                        </div>
                    ))}
            </div>
            <div className={styles['actions']}>
                <Button
                    className={styles['cancel']}
                    onClick={onClose}
                >
                    <Icon className={styles['icon']} name={'close'} />
                    {t('SETTINGS_STREAM_PRESETS_CANCEL')}
                </Button>
                <Button
                    className={styles['create']}
                    onClick={handleCreate}
                    disabled={!newPreset.name || newPreset.keywords.length === 0}
                >
                    <Icon className={styles['icon']} name={'checkmark'} />
                    {t('SETTINGS_STREAM_PRESETS_CREATE_SHORT')}
                </Button>
            </div>
        </div>
    );
};

export default CreatePreset;
