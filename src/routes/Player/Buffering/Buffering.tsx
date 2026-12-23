// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import Image from 'stremio/components/Image';
import type useStatistics from '../useStatistics';
import styles from './Buffering.less';

type Props = {
    logo?: string | null,
    progress: number,
    statistics: ReturnType<typeof useStatistics> | null,
};

const Buffering = ({ logo, progress, statistics }: Props) => {
    const { t } = useTranslation();
    const renderLogo = (className?: string, style?: React.CSSProperties) => (
        <Image
            className={className}
            style={style}
            src={logo ?? undefined}
            alt={''}
            renderFallback={() => (
                <img className={classNames(className, styles['fallback'])} style={style}
                    src={require('/assets/images/stremio_symbol.png')} alt={''} />
            )}
        />
    );

    return (
        <div className={styles['buffering']} role={'status'} aria-label={t('STREAM_LOADING')}>
            <div className={styles['logo']}>
                {renderLogo(styles['background'])}
                {renderLogo(undefined, { clipPath: `inset(0 ${100 - progress}% 0 0)` })}
            </div>
            {statistics &&
                <div className={styles['statistics']}>
                    <span>{`${statistics.peers} ${t('PLAYER_PEERS')}`}</span>
                    <span>{`${statistics.speed} ${t('MB_S')}`}</span>
                    {statistics.downloaded !== null && <span>{`${statistics.downloaded} MB`}</span>}
                </div>
            }
        </div>
    );
};

export default Buffering;
