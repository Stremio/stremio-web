// Copyright (C) 2017-2024 Smart code 203358507

import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, TextInput } from 'stremio/components';
import { useStreamPresets } from './useStreamPresets';
import { Item } from './Item';
import Icon from '@stremio/stremio-icons/react';
import ModalDialog from 'stremio/components/ModalDialog';
import classnames from 'classnames';
import styles from './StreamFilterPresets.less';

type Props = {
    ctx: Ctx;
    className?: string;
};

const COMMON_TAGS = ['4k', '1080p', 'blue-ray', '720p'];

const StreamFilterPresets = ({ ctx, className }: Props) => {
    const { t } = useTranslation();
    const {
        presets,
        selectedPreset,
        showCreateModal,
        newPreset,
        customTag,
        actions
    } = useStreamPresets(ctx);

    const modalButtons = useMemo(() => [
        {
            label: t('CANCEL'),
            props: {
                className: styles['cancel-button'],
                onClick: actions.onCloseModal
            }
        },
        {
            label: t('CREATE'),
            props: {
                className: styles['create-button'],
                onClick: actions.onCreatePreset,
                disabled: !newPreset.name.trim()
            }
        }
    ], [t, actions.onCreatePreset, actions.onCloseModal, newPreset.name]);

    return (
        <div className={className}>
            <div className={styles['presets-container']}>
                <div className={styles['description']}>{t('SETTINGS_STREAM_PRESETS_DESCRIPTION')}</div>
                <div className={styles['label']}>
                    {t('SETTINGS_STREAM_PRESETS')}
                </div>
                <div className={styles['list']}>
                    {presets.length > 0 ? (
                        presets.map((preset) => (
                            <Item
                                key={preset.name}
                                name={preset.name}
                                keywords={preset.keywords}
                                isSelected={selectedPreset === preset.name}
                                onSelect={() => actions.onSelectPreset(preset.name)}
                                onDelete={() => actions.onDeletePreset(preset.name)}
                            />
                        ))
                    ) : (
                        <div className={styles['empty-label']}>
                            {t('SETTINGS_STREAM_PRESETS_EMPTY')}
                        </div>
                    )}
                </div>

                <Button className={styles['create-button']} onClick={() => actions.setShowCreateModal(true)}>
                    <Icon className={styles['icon']} name={'plus'} />
                    {t('SETTINGS_STREAM_PRESETS_CREATE')}
                </Button>
            </div>

            {showCreateModal && (
                <ModalDialog
                    className={styles['modal']}
                    title={t('SETTINGS_STREAM_PRESETS_CREATE')}
                    buttons={modalButtons}
                    onCloseRequest={actions.onCloseModal}
                >
                    <div className={styles['modal-content']}>
                        <div className={styles['input-group']}>
                            <label>{t('SETTINGS_STREAM_PRESETS_NAME')}</label>
                            <TextInput
                                className={styles['preset-name-input']}
                                value={newPreset.name}
                                onChange={(e) => actions.updatePresetName(e.target.value)}
                                placeholder={t('SETTINGS_STREAM_PRESETS_NAME_PLACEHOLDER')}
                                autoFocus
                            />
                        </div>

                        <div className={styles['input-group']}>
                            <label>{t('SETTINGS_STREAM_PRESETS_TAGS')}</label>
                            <TextInput
                                className={styles['tag-input']}
                                value={customTag}
                                onChange={(e) => actions.setCustomTag(e.target.value)}
                                onKeyDown={actions.onAddCustomTag}
                                placeholder={t('SETTINGS_STREAM_PRESETS_TAGS_PLACEHOLDER')}
                            />
                        </div>

                        <div className={styles['tags-container']}>
                            {COMMON_TAGS.map(tag => (
                                <Button
                                    key={tag}
                                    className={classnames(styles['tag'], {
                                        [styles['selected']]: newPreset.keywords.includes(tag)
                                    })}
                                    onClick={() => actions.onToggleTag(tag)}
                                >
                                    {tag}
                                </Button>
                            ))}
                            {newPreset.keywords
                                .filter(tag => !COMMON_TAGS.includes(tag))
                                .map(tag => (
                                    <div key={tag} className={classnames(styles['tag'], styles['custom'], styles['selected'])}>
                                        {tag}
                                        <Button className={styles['remove-tag']} onClick={() => actions.onRemoveTag(tag)}>
                                            <Icon className={styles['icon']} name={'close'} />
                                        </Button>
                                    </div>
                                ))}
                        </div>
                    </div>
                </ModalDialog>
            )}
        </div>
    );
};

export default StreamFilterPresets; 