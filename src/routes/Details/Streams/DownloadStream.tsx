// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import type { DownloadActions } from 'stremio/common/useDownloads';
import Button from 'stremio/components/Button';
import ProgressBar from 'stremio/components/ProgressBar';
import DownloadControls from 'stremio/routes/Downloads/DownloadControls';
import { decodeName, formatSize } from 'stremio/routes/Downloads/format';
import streamStyles from './Stream.less';
import styles from './DownloadStream.less';

type Props = {
    item: DownloadsItem,
    actions: DownloadActions,
};

const DownloadStream = ({ item, actions }: Props) => {
    const { t } = useTranslation();
    const failed = item.status === 'Error';
    const name = item.fileName !== null ? decodeName(item.fileName) : item.video?.title ?? item.id;
    const player = item.deepLinks?.player;
    const info = (
        <div className={streamStyles['info']}>
            <div className={classNames(streamStyles['description'], styles['file-name'])}>{name}</div>
            <div className={classNames(streamStyles['description'], { [styles['error']]: failed })}>
                {failed ? item.error ?? t('ERROR') : formatSize(item.total)}
            </div>
            {item.playbackProgress > 0 ? <ProgressBar className={streamStyles['progress']} value={item.playbackProgress} /> : null}
        </div>
    );

    return (
        <div className={styles['row']}>
            {
                player ?
                    <Button className={classNames(streamStyles['stream'], streamStyles['card'])} title={name} href={player}>
                        {info}
                        <div className={classNames(streamStyles['play'], styles['finished'])} aria-hidden={'true'}>
                            <Icon className={streamStyles['icon']} name={'play'} />
                        </div>
                    </Button>
                    :
                    <div className={streamStyles['stream']}>{info}</div>
            }
            <DownloadControls target={item} actions={actions} />
        </div>
    );
};

export default DownloadStream;
