// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import Button from 'stremio/components/Button';
import DownloadState from 'stremio/components/DownloadState';
import { decodeName, formatSize } from 'stremio/routes/Downloads/format';
import streamStyles from './Stream.less';
import styles from './DownloadStream.less';

type Props = {
    item: DownloadsItem,
    onToggle: (item: DownloadsItem) => void,
};

const DownloadStream = ({ item, onToggle }: Props) => {
    const { t } = useTranslation();
    const failed = item.status === 'Error';
    const name = item.fileName !== null ? decodeName(item.fileName) : item.video?.title ?? item.id;

    const onToggleClick = useCallback(() => onToggle(item), [onToggle, item]);

    return (
        <Button className={classNames(streamStyles['stream'], streamStyles['card'])} title={name} href={item.status === 'Finished' ? item.deepLinks?.player : undefined}>
            <div className={streamStyles['info']}>
                <div className={classNames(streamStyles['description'], styles['file-name'])}>{name}</div>
                <div className={classNames(streamStyles['description'], { [styles['error']]: failed })}>
                    {failed ? item.error ?? t('ERROR') : formatSize(item.total)}
                </div>
            </div>
            {
                item.status === 'Finished' ?
                    <div className={classNames(streamStyles['play'], styles['finished'])} aria-hidden={'true'}>
                        <Icon className={streamStyles['icon']} name={'play'} />
                    </div>
                    :
                    <DownloadState status={item.status} progress={item.progress} onClick={onToggleClick} />
            }
        </Button>
    );
};

export default DownloadStream;
