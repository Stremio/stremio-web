// Copyright (C) 2017-2025 Smart code 203358507

import React, { useCallback, useState } from 'react';
import { Button, TextInput } from 'stremio/components';
import { useTranslation } from 'react-i18next';
import { RowButton } from '../../../components';
import { useStreamPresets } from '../useStreamPresets';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import styles from './CreatePreset.less';

type Props = {
    ctx: Ctx;
    onClose: () => void;
};

const COMMON_INCLUDE_TAGS = ['4k', '1080p', 'bluray', '720p'];
const COMMON_EXCLUDE_TAGS = ['cam', 'hdts', 'telesync', 'screener'];

const CreatePreset = ({ ctx, onClose }: Props) => {
    const { t } = useTranslation();
    const { onCreate } = useStreamPresets(ctx);

    const [newPreset, setNewPreset] = useState<Omit<StreamPreset, 'id' | 'selected'>>({
        name: '',
        include: [],
        exclude: [],
    });

    const handleCreate = useCallback(() => {
        if (newPreset.name && (newPreset.include.length > 0 || newPreset.exclude.length > 0)) {
            onCreate(newPreset as StreamPreset);
            setNewPreset({ name: '', include: [], exclude: [] });
            onClose();
        }
    }, [newPreset, onCreate, onClose]);

    const onAddIncludeTag = useCallback((event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const value = formData.get('includeTag')?.toString().trim();
        if (value && !newPreset.include.includes(value)) {
            setNewPreset((prev) => ({
                ...prev,
                include: [...prev.include, value],
            }));
            event.currentTarget.reset();
        }
    }, [newPreset.include]);

    const onAddExcludeTag = useCallback((event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const value = formData.get('excludeTag')?.toString().trim();
        if (value && !newPreset.exclude.includes(value)) {
            setNewPreset((prev) => ({
                ...prev,
                exclude: [...prev.exclude, value],
            }));
            event.currentTarget.reset();
        }
    }, [newPreset.exclude]);

    const submitTagForm = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
        event.currentTarget.closest('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    }, []);

    const handleToggleInclude = useCallback((tag: string) => {
        return () => {
            setNewPreset((prev) => {
                const isTagSelected = prev.include.includes(tag);
                return {
                    ...prev,
                    include: isTagSelected ? prev.include.filter((t) => t !== tag) : [...prev.include, tag],
                };
            });
        };
    }, []);

    const handleToggleExclude = useCallback((tag: string) => {
        return () => {
            setNewPreset((prev) => {
                const isTagSelected = prev.exclude.includes(tag);
                return {
                    ...prev,
                    exclude: isTagSelected ? prev.exclude.filter((t) => t !== tag) : [...prev.exclude, tag],
                };
            });
        };
    }, []);

    const handleRemoveInclude = useCallback((tag: string) => {
        return () => {
            setNewPreset((prev) => ({
                ...prev,
                include: prev.include.filter((t) => t !== tag),
            }));
        };
    }, []);

    const handleRemoveExclude = useCallback((tag: string) => {
        return () => {
            setNewPreset((prev) => ({
                ...prev,
                exclude: prev.exclude.filter((t) => t !== tag),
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
                    className={styles['field']}
                    value={newPreset.name}
                    onChange={updateName}
                    placeholder={t('SETTINGS_STREAM_PRESETS_NAME_PLACEHOLDER')}
                    autoFocus
                />
            </div>
            <div className={styles['input-group']}>
                <div className={styles['label']}>{t('SETTINGS_STREAM_PRESETS_INCLUDE')}</div>
                <form onSubmit={onAddIncludeTag} className={classNames(styles['field'], styles['tag-form'])}>
                    <TextInput
                        className={styles['tag-input']}
                        name={'includeTag'}
                        placeholder={t('SETTINGS_STREAM_PRESETS_INCLUDE_PLACEHOLDER')}
                    />
                    <Button className={styles['add']} onClick={submitTagForm}>
                        <Icon className={styles['icon']} name={'checkmark'} />
                    </Button>
                </form>
                <div className={styles['tags']}>
                    {COMMON_INCLUDE_TAGS.map((tag) => (
                        <Button
                            key={tag}
                            className={classNames(styles['tag'], styles['include'], { [styles['selected']]: newPreset.include.includes(tag) })}
                            onClick={handleToggleInclude(tag)}
                        >
                            {tag}
                        </Button>
                    ))}
                    {newPreset.include
                        .filter((tag) => !COMMON_INCLUDE_TAGS.includes(tag))
                        .map((tag) => (
                            <div key={tag} className={classNames(styles['tag'], styles['include'], styles['custom'], styles['selected'])}>
                                <div className={styles['tag-label']}>{tag}</div>
                                <Button className={styles['remove-tag']} onClick={handleRemoveInclude(tag)}>
                                    <Icon className={styles['icon']} name={'close'} />
                                </Button>
                            </div>
                        ))}
                </div>
            </div>
            <div className={styles['input-group']}>
                <div className={styles['label']}>{t('SETTINGS_STREAM_PRESETS_EXCLUDE')}</div>
                <form onSubmit={onAddExcludeTag} className={classNames(styles['field'], styles['tag-form'])}>
                    <TextInput
                        className={styles['tag-input']}
                        name={'excludeTag'}
                        placeholder={t('SETTINGS_STREAM_PRESETS_EXCLUDE_PLACEHOLDER')}
                    />
                    <Button className={styles['add']} onClick={submitTagForm}>
                        <Icon className={styles['icon']} name={'checkmark'} />
                    </Button>
                </form>
                <div className={styles['tags']}>
                    {COMMON_EXCLUDE_TAGS.map((tag) => (
                        <Button
                            key={tag}
                            className={classNames(styles['tag'], styles['exclude'], { [styles['selected']]: newPreset.exclude.includes(tag) })}
                            onClick={handleToggleExclude(tag)}
                        >
                            {tag}
                        </Button>
                    ))}
                    {newPreset.exclude
                        .filter((tag) => !COMMON_EXCLUDE_TAGS.includes(tag))
                        .map((tag) => (
                            <div key={tag} className={classNames(styles['tag'], styles['exclude'], styles['custom'], styles['selected'])}>
                                <div className={styles['tag-label']}>{tag}</div>
                                <Button className={styles['remove-tag']} onClick={handleRemoveExclude(tag)}>
                                    <Icon className={styles['icon']} name={'close'} />
                                </Button>
                            </div>
                        ))}
                </div>
            </div>
            <div className={styles['actions']}>
                <RowButton
                    icon={'close'}
                    label={t('SETTINGS_STREAM_PRESETS_CANCEL')}
                    onClick={onClose}
                />
                <RowButton
                    icon={'checkmark'}
                    variant={'primary'}
                    label={t('SETTINGS_STREAM_PRESETS_CREATE_SHORT')}
                    disabled={!newPreset.name || (newPreset.include.length === 0 && newPreset.exclude.length === 0)}
                    onClick={handleCreate}
                />
            </div>
        </div>
    );
};

export default CreatePreset;

