// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import Button from 'stremio/components/Button';
import DownloadState from 'stremio/components/DownloadState';
import { decodeName, formatSize } from '../format';
import styles from './FileItem.less';

type Props = {
    item: DownloadsItem,
    selecting: boolean,
    selected: boolean,
    onToggle: (item: DownloadsItem) => void,
    onToggleSelected: (id: string) => void,
};

const FileItem = ({ item, selecting, selected, onToggle, onToggleSelected }: Props) => {
    const { t } = useTranslation();
    const name = item.fileName !== null ? decodeName(item.fileName) : item.id;
    const failed = item.status === 'Error';

    const onClick = useCallback((event: React.MouseEvent) => {
        if (selecting) {
            event.preventDefault();
            onToggleSelected(item.id);
        }
    }, [selecting, onToggleSelected, item.id]);

    const onStateClick = useCallback(() => onToggle(item), [onToggle, item]);

    return (
        <Button
            className={classNames(styles['file-item'], { [styles['selected']]: selected })}
            title={name}
            href={!selecting && item.status === 'Finished' ? item.deepLinks?.player : undefined}
            aria-pressed={selecting ? selected : undefined}
            onClick={onClick}
        >
            <div className={styles['heading']}>
                <div className={styles['thumbnail']}>
                    <Icon className={styles['thumbnail-icon']} name={'movies-outline'} />
                </div>
                <div className={styles['text']}>
                    <div className={styles['name']}>{name}</div>
                    <div className={classNames(styles['description'], { [styles['error']]: failed })}>
                        {failed ? item.error ?? t('ERROR') : formatSize(item.total || item.downloaded)}
                    </div>
                </div>
            </div>
            {
                selecting ?
                    <div className={classNames(styles['check'], { [styles['checked']]: selected })}>
                        {selected ? <Icon className={styles['check-icon']} name={'checkmark'} /> : null}
                    </div>
                    :
                    item.status !== 'Finished' ?
                        <DownloadState status={item.status} progress={item.progress} onClick={onStateClick} />
                        :
                        <div className={styles['play']} aria-hidden={'true'}>
                            <Icon className={styles['play-icon']} name={'play'} />
                        </div>
            }
        </Button>
    );
};

export default FileItem;
