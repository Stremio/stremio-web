// Copyright (C) 2017-2024 Smart code 203358507

import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { useProfile, useStreamingServer } from 'stremio/common';
import { Button, Image } from 'stremio/components';
import styles from './Placeholder.less';
import { useServices } from 'stremio/services';

const Placeholder = () => {
    const { t } = useTranslation();
    const profile = useProfile();
    const { core } = useServices();
    const streamingServer = useStreamingServer();

    const isAuthenticated = useMemo(() => profile.auth !== null, [profile.auth]);
    const isIpcKeyAvailable = useMemo(() => streamingServer.ipcKey !== null, [streamingServer.ipcKey]);
    const streamingServerReady = useMemo(() => streamingServer?.settings?.type === 'Ready', [streamingServer.settings]);

    const reloadStreamingServer = React.useCallback(() => {
        core.transport.dispatch({
            action: 'StreamingServer',
            args: {
                action: 'Reload'
            }
        });
    }, []);

    return (
        <div className={styles['placeholder']}>
            {
                !isAuthenticated ?
                    <>
                        <div className={styles['title']}>
                            {t('DOWNLOADER_NOT_LOGGED_IN')}
                        </div>
                        <Image
                            className={styles['image']}
                            src={require('/assets/images/empty.png')}
                            alt={' '}
                        />
                        <div className={styles['overview']}>
                            <div className={styles['point']}>
                                <Icon className={styles['icon']} name={'movies-outline'} />
                                <div className={styles['text']}>
                                    {t('NOT_LOGGED_IN_DOWNLOADS_POSSIBILITIES')}
                                </div>
                            </div>
                            <div className={styles['point']}>
                                <Icon className={styles['icon']} name={'download'} />
                                <div className={styles['text']}>
                                    {t('NOT_LOGGED_IN_DOWNLOADS')}
                                </div>
                            </div>
                        </div>
                        <Button className={styles['button']} href={'#/intro?form=login'}>
                            {t('LOG_IN')}
                        </Button>
                    </>
                    : streamingServerReady ?
                        <>
                            <div className={styles['title']}>
                                {
                                    !isIpcKeyAvailable ?
                                        t('DOWNLOADER_NOT_AVAILABLE_ON_WEB')
                                        :
                                        t('DOWNLOADER_NOT_AVAILABLE')
                                }
                            </div>
                            <Image
                                className={styles['image']}
                                src={require('/assets/images/empty.png')}
                                alt={' '}
                            />
                            <div className={styles['overview']}>
                                <div className={styles['point']}>
                                    <Icon className={styles['icon']} name={'movies-outline'} />
                                    <div className={styles['text']}>
                                        {t('NOT_LOGGED_IN_DOWNLOADS_POSSIBILITIES')}
                                    </div>
                                </div>
                                <div className={styles['point']}>
                                    <Icon className={styles['icon']} name={'download'} />
                                    <div className={styles['text']}>
                                        {t('NOT_LOGGED_IN_DOWNLOADS')}
                                    </div>
                                </div>
                            </div>
                        </>
                        :
                        <>
                            <div className={styles['title']}>
                                {t('STREAMING_SERVER_NOT_READY')}
                            </div>
                            <Image
                                className={styles['image']}
                                src={require('/assets/images/empty.png')}
                                alt={' '}
                            />
                            <div className={styles['overview']}>
                                <div className={styles['point']}>
                                    <Icon className={styles['icon']} name={'download'} />
                                    <div className={styles['text']}>
                                        {t('STREAMING_SERVER_NEEDED')}
                                    </div>
                                </div>
                            </div>
                            <Button className={styles['button']} onClick={reloadStreamingServer}>
                                {t('RELOAD')}
                            </Button>
                        </>
            }
        </div>
    );
};

export default Placeholder;
