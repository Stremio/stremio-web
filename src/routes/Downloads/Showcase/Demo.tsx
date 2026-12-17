// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import useMediaQuery from 'stremio/common/useMediaQuery';
import popupStyles from 'stremio/components/Popup/styles.less';
import streamStyles from 'stremio/routes/Details/Streams/Stream.less';
import { NAME, STREAM, STREAMS } from './sample';
import styles from './Demo.less';

type Props = {
    className?: string,
    gesture: boolean,
    single: boolean,
    playing: boolean,
};

const OPTIONS = [
    { icon: 'play', label: 'CTX_PLAY' },
    { icon: 'link', label: 'CTX_COPY_STREAM_LINK' },
    { icon: 'magnet-link', label: 'CTX_COPY_MAGNET_LINK' },
    { icon: 'download', label: 'CTX_DOWNLOAD_VIDEO' },
];

const Demo = ({ className, gesture, single, playing }: Props) => {
    const { t } = useTranslation();
    const touch = useMediaQuery('(hover: none)');

    return (
        <div className={classNames(className, styles['demo'], { [styles['single']]: single, [styles['touch']]: touch, [styles['playing']]: playing })} aria-hidden={'true'}>
            <div className={styles['panel']}>
                <div className={styles['heading']}>{NAME}</div>
                {
                    STREAMS.map((stream) => (
                        <div key={stream.name} className={classNames(streamStyles['stream'], styles['stream'], { [styles['target']]: stream === STREAM })}>
                            <div className={streamStyles['info']}>
                                <div className={streamStyles['name']}>{stream.name}</div>
                                <div className={streamStyles['description']}>{`${stream.fileName}\n${stream.size}`}</div>
                            </div>
                            <div className={streamStyles['play']}>
                                <Icon className={streamStyles['icon']} name={'play'} />
                            </div>
                            {
                                gesture && stream === STREAM ?
                                    <div className={styles['tag']}>
                                        {
                                            !touch ?
                                                <svg className={styles['mouse']} viewBox={'0 0 13 18'}>
                                                    <path d={'M6.5 1A5.5 5.5 0 0 1 12 6.5V7H6.5Z'} fill={'currentColor'} />
                                                    <rect x={1} y={1} width={11} height={16} rx={5.5} fill={'none'} stroke={'currentColor'} strokeWidth={1.6} />
                                                </svg>
                                                :
                                                null
                                        }
                                        <div className={styles['label']}>{t(touch ? 'DOWNLOADS_PRESS_AND_HOLD' : 'DOWNLOADS_RIGHT_CLICK')}</div>
                                    </div>
                                    :
                                    null
                            }
                        </div>
                    ))
                }
            </div>
            <div className={styles['anchor']}>
                <div className={classNames(popupStyles['portal-menu'], streamStyles['menu'], styles['menu'])}>
                    <div className={classNames(streamStyles['menu-title'], styles['menu-title'])}>{STREAM.fileName}</div>
                    {
                        OPTIONS.map(({ icon, label }) => (
                            <div key={icon} className={classNames(streamStyles['menu-option'], styles['option'], styles[icon])}>
                                <Icon className={streamStyles['menu-icon']} name={icon} />
                                <div className={streamStyles['menu-label']}>{t(label)}</div>
                            </div>
                        ))
                    }
                </div>
                {
                    gesture ?
                        <div className={styles['pointer']}>
                            {
                                touch ?
                                    <div className={styles['finger']} />
                                    :
                                    <svg className={styles['arrow']} viewBox={'0 0 28 34'}>
                                        <path d={'M1.5 1.5V26.4L7.6 20.9L11.8 31L16.4 29.1L12.3 19.3H20.4Z'} />
                                    </svg>
                            }
                        </div>
                        :
                        null
                }
            </div>
        </div>
    );
};

export default Demo;
