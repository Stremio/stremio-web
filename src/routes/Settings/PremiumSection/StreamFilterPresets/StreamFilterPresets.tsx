// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from 'stremio/components';
import { useStreamPresets } from './useStreamPresets';
import { Item } from './Item';
import Icon from '@stremio/stremio-icons/react';
import styles from './StreamFilterPresets.less';
import Modal from './Modal/Modal';

type Props = {
    ctx: Ctx;
    className?: string;
};

const StreamFilterPresets = ({ ctx, className }: Props) => {
    const { t } = useTranslation();
    const {
        presets,
        selectedPreset,
        showCreateModal,
        actions
    } = useStreamPresets(ctx);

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
            {
                showCreateModal ?
                    <Modal ctx={ctx} />
                    : null
            }
        </div>
    );
};

export default StreamFilterPresets;
