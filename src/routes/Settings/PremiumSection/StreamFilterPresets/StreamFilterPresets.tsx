// Copyright (C) 2017-2025 Smart code 203358507

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from 'stremio/components';
import { useStreamPresets } from './useStreamPresets';
import { Item } from './Item';
import { CreatePreset } from './CreatePreset';
import Icon from '@stremio/stremio-icons/react';
import styles from './StreamFilterPresets.less';

type Props = {
    ctx: Ctx;
    className?: string;
};

const StreamFilterPresets = ({ ctx, className }: Props) => {
    const { t } = useTranslation();
    const { presets, onSelect, onDelete } = useStreamPresets(ctx);

    const [create, setCreate] = useState(false);

    const open = () => {
        setCreate(true);
    };

    const close = () => {
        setCreate(false);
    };

    return (
        <div className={className}>
            <div className={styles['presets-container']}>
                <div className={styles['description']}>{t('SETTINGS_STREAM_PRESETS_DESCRIPTION')}</div>
                <div className={styles['label']}>
                    {t('SETTINGS_STREAM_PRESETS')}
                </div>
                <div className={styles['list']}>
                    {
                        presets.length > 0 ?
                            presets.map((preset) => (
                                <Item
                                    key={preset.name}
                                    name={preset.name}
                                    keywords={preset.keywords}
                                    selected={preset.selected}
                                    onSelect={onSelect}
                                    onDelete={onDelete}
                                />
                            ))
                            :
                            <div className={styles['empty-label']}>
                                {t('SETTINGS_STREAM_PRESETS_EMPTY')}
                            </div>
                    }
                </div>
                {
                    !create ?
                        <Button className={styles['create-button']} onClick={open}>
                            <Icon className={styles['icon']} name={'plus'} />
                            {t('SETTINGS_STREAM_PRESETS_CREATE')}
                        </Button>
                        : null
                }
            </div>
            {
                create ?
                    <CreatePreset ctx={ctx} onClose={close} />
                    : null
            }
        </div>
    );
};

export default StreamFilterPresets;
