// Copyright (C) 2017-2024 Smart code 203358507

import classNames from 'classnames';
import React, { useEffect, useMemo } from 'react'
import styles from './Item.less';
import useDownloads from '../useDownloads';
import Button from 'stremio/common/Button'
import Icon from '@stremio/stremio-icons/react';

type Props = DownloadInfo & {
    className?: string;
};

const Item = ({ className, status, id, fileName, speed, total, progress, downloaded, error }: Props) => {
    const { removeDownload, pauseDownload, resumeDownload, getDownloadById } = useDownloads();

    const running = useMemo(() => status === 'running', [status]);
    const paused = useMemo(() => status === 'paused', [status]);
    const ready = useMemo(() => status === 'finished', [status]);

    const handlePause = React.useCallback(() => {
        pauseDownload(id);
    }, [id]);

    const handleResume = React.useCallback(() => {
        resumeDownload(id);
    }, [id]);

    const handleRemove = React.useCallback(() => {
        removeDownload(id);
    }, [id]);

    const formatBytes = useMemo(() => {
        const units = ['B', 'KB', 'MB', 'GB', 'TB'];
        return (bytes: number) => {
            let i = 0;
            while (bytes >= 1024 && i < units.length - 1) {
                bytes /= 1024;
                i++;
            }
            return `${bytes.toFixed(2)} ${units[i]}`;
        };
    }, []);

    useEffect(() => {
        running && getDownloadById(id);
        const interval = setInterval(() => running && getDownloadById(id), 1000);
        return () => clearInterval(interval);
    }, [id, status]);

    return (
        <div className={classNames(styles['item'], { [styles['in-progress']]: running, [styles['finished']]: ready }, className)}>
            <div className={styles['content']}>
                <div className={styles['statistics']}>
                    <div className={styles['header']}>
                        {
                            error ?
                                <div className={classNames(styles['title'], styles['error'])}>{id} Error: {error}</div>
                                :
                                fileName.length ?
                                    <>
                                        <div className={styles['title']}>{fileName}</div>
                                        <div className={styles['progress']}>{progress.toFixed(1)}%</div>
                                    </>
                                    :
                                    <div className={styles['title']}>Loading ...</div>
                        }
                    </div>
                    {
                        !error ?
                            <>
                                <div className={styles['bar']}>
                                    <div
                                        className={styles['fill']}
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                                <div className={styles['footer']}>
                                    <div className={styles['info']}>

                                        <Icon className={styles['icon']} name={'download'} />
                                        <div className={styles['label']}>
                                            {formatBytes(downloaded)} of {formatBytes(total)}
                                        </div>
                                    </div>
                                    <div className={styles['speed']}>{formatBytes(speed)}/s</div>
                                </div>
                            </>
                            :
                            null
                    }
                </div>
            </div>
            <div className={styles['actions']}>
                {
                    running ?
                        <Button onClick={handlePause}>
                            <Icon className={classNames(styles['icon'], styles['pause'])} name={'pause'} />
                        </Button>
                        :
                        !ready && !error ?
                            <Button onClick={handleResume}>
                                <Icon className={classNames(styles['icon'], styles['play'])} name={'play'} />
                            </Button>
                            :
                            null
                }
                <Button onClick={handleRemove}>
                    <Icon className={classNames(styles['icon'], styles['delete'])} name={'bin'} />
                </Button>
            </div>
        </div>
    );
};

export default Item;