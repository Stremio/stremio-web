// Copyright (C) 2017-2024 Smart code 203358507

import classNames from 'classnames';
import React from 'react'
import styles from './Item.less';
import useDownloads from '../useDownloads';
import Button from 'stremio/common/Button'
import Icon from '@stremio/stremio-icons/react';

type Props = DownloadInfo & {
    className?: string;
};

const Item = ({ className, status, id, fileName, speed, total } : Props) => {
    const { removeDownload, pauseDownload, resumeDownload } = useDownloads();

    const handlePause = React.useCallback(() => {
        pauseDownload(id);
    }, [id]);

    const handleResume = React.useCallback(() => {
        resumeDownload(id);
    }, [id]);

    const handleRemove = React.useCallback(() => {
        removeDownload(id);
    }, [id]);

    console.log('status', status, id);

    return (
        <div className={classNames(styles['item'], { [styles['in-progress']]: status === 'running', [styles['finished']]: status === 'ready' }, className)}>
            <div className={styles['content']}>
                <div className={styles['title']}>{ fileName }</div>
                <div className={styles['status']}>{ status }</div>
                <div className={styles['speed']}>{ speed }</div>
                <div className={styles['total']}>{ total }</div>

            </div>
            <div className={styles['actions']}>
                {
                    status === 'running' ?
                        <Button onClick={handlePause}>
                            <Icon className={classNames(styles['icon'], styles['pause'])} name={'pause'} />
                        </Button>
                    :
                    <Button onClick={handleResume}>
                        <Icon className={classNames(styles['icon'], styles['play'])} name={'play'} />
                    </Button>
                }
                <Button onClick={handleRemove}>
                    <Icon className={classNames(styles['icon'], styles['delete'])} name={'bin'} />
                </Button>

            </div>
        </div>
    );
};

export default Item;