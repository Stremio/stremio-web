// Copyright (C) 2017-2025 Smart code 203358507

import React, { useMemo } from 'react';
import { Button, ModalDialog, TextInput } from 'stremio/components';
import { useTranslation } from 'react-i18next';
import { useStreamPresets } from '../useStreamPresets';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import styles from './Modal.less';

type Props = {
    ctx: Ctx;
};

const COMMON_TAGS = ['4k', '1080p', 'blue-ray', '720p'];

const Modal = ({ ctx }: Props) => {
    const { actions, newPreset, customTag } = useStreamPresets(ctx);
    const { t } = useTranslation();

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
                    {COMMON_TAGS.map((tag) => (
                        <Button
                            key={tag}
                            className={classNames(styles['tag'], {
                                [styles['selected']]: newPreset.keywords.includes(tag)
                            })}
                            onClick={() => actions.onToggleTag(tag)}
                        >
                            {tag}
                        </Button>
                    ))}
                    {newPreset.keywords
                        .filter((tag) => !COMMON_TAGS.includes(tag))
                        .map((tag) => (
                            <div key={tag} className={classNames(styles['tag'], styles['custom'], styles['selected'])}>
                                {tag}
                                <Button className={styles['remove-tag']} onClick={() => actions.onRemoveTag(tag)}>
                                    <Icon className={styles['icon']} name={'close'} />
                                </Button>
                            </div>
                        ))}
                </div>
            </div>
        </ModalDialog>
    );
};

export default Modal;
