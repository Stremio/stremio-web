// Copyright (C) 2017-2024 Smart code 203358507

import classNames from 'classnames';
import React, { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './Item.less';
import useDownloads from '../useDownloads';
import { Button } from 'stremio/components';
import Icon from '@stremio/stremio-icons/react';
import bytes from 'bytes';

type Props = DownloadInfo & {
    className?: string;
};

const Item = ({ className, status, id, fileName: rawFileName, speed, total, progress, downloaded, error, deepLinks }: Props) => {
    const { t } = useTranslation();
    const { removeDownload, pauseDownload, resumeDownload, getDownloadById } = useDownloads();

    const fileName = useMemo(() => {
        try {
            return decodeURIComponent(rawFileName);
        } catch {
            return rawFileName;
        }
    }, [rawFileName]);

    const running = useMemo(() => status === 'running', [status]);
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

    const handlePlay = React.useCallback(() => {
        window.location.href = deepLinks.player;
    }, [deepLinks]);

    useEffect(() => {
        running && getDownloadById(id);
        const interval = setInterval(() => running && getDownloadById(id), 1000);
        return () => clearInterval(interval);
    }, [id, status]);

    return (
        <div className={classNames(styles['item'], { [styles['finished']]: ready }, className)}>
            <div className={styles['content']}>
                <div className={styles['statistics']}>
                    <div className={styles['header']}>
                        {
                            error ?
                                <div className={styles['error-container']}>
                                    <div className={styles['title']}>{fileName}</div>
                                    <div className={classNames(styles['title'], styles['error'])}>{id} {t('ERROR')}: {error}</div>
                                </div>
                                :
                                fileName?.length ?
                                    <>
                                        <div className={styles['title']}>{fileName}</div>
                                        {!ready && <div className={styles['progress']}>{progress.toFixed(1)}%</div>}
                                    </>
                                    :
                                    <div className={styles['title']}>{t('LOADING')}</div>
                        }
                    </div>
                    {
                        !error && !ready ?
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
                                            {bytes(downloaded)} {t('DOWNLOADS_OF')} {bytes(total)}
                                        </div>
                                    </div>
                                    <div className={styles['speed']}>{bytes(speed)}{t('DOWNLOAD_PER_SECOND')}</div>
                                </div>
                            </>
                            :
                            null
                    }
                    {
                        !error && ready ?
                            <div className={styles['footer']}>
                                <div className={styles['info']}>
                                    <Icon className={styles['icon']} name={'local-import'} />
                                    <div className={styles['label']}>
                                        {bytes(total)}
                                    </div>
                                </div>
                            </div>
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
                {
                    ready && !error ?
                        <Button onClick={handlePlay}>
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
