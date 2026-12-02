import React, { forwardRef, useMemo } from 'react';
import classNames from 'classnames';
import { useTranslation } from 'react-i18next';
import { Image } from 'stremio/components';
import styles from './Buffering.less';

type Statistics = {
    peers: number,
    speed: number,
    downloaded: number | null,
    completed: number | null,
};

type Props = {
    className: string,
    logo: string,
    progress: number,
    statistics?: Statistics | null,
};

const Buffering = forwardRef<HTMLDivElement, Props>(({ className, logo, progress, statistics }, ref) => {
    const { t } = useTranslation();

    const style = useMemo(() => {
        return {
            clipPath: `inset(0 ${100 - progress}% 0 0)`,
        };
    }, [progress]);

    return (
        <div ref={ref} className={classNames(className, styles['buffering'], { [styles['with-statistics']]: !!statistics })}>
            <Image
                className={styles['logo']}
                style={style}
                src={logo}
                alt={' '}
                fallbackSrc={require('/assets/images/stremio_symbol.png')}
            />
            <Image
                className={classNames(styles['logo'], styles['background'])}
                src={logo}
                alt={' '}
                fallbackSrc={require('/assets/images/stremio_symbol.png')}
            />
            {
                statistics ?
                    <div className={styles['statistics']}>
                        <div className={styles['stat']}>
                            <div className={styles['label']}>{t('PLAYER_PEERS')}</div>
                            <div className={styles['value']}>{statistics.peers}</div>
                        </div>
                        <div className={styles['stat']}>
                            <div className={styles['label']}>{t('PLAYER_SPEED')}</div>
                            <div className={styles['value']}>{`${statistics.speed} ${t('MB_S')}`}</div>
                        </div>
                        {
                            statistics.downloaded !== null ?
                                <div className={styles['stat']}>
                                    <div className={styles['label']}>{t('DOWNLOADED')}</div>
                                    <div className={styles['value']}>{`${statistics.downloaded} MB`}</div>
                                </div>
                                :
                                null
                        }
                        {
                            statistics.completed !== null ?
                                <div className={styles['stat']}>
                                    <div className={styles['label']}>{t('PLAYER_COMPLETED')}</div>
                                    <div className={styles['value']}>{`${statistics.completed}%`}</div>
                                </div>
                                :
                                null
                        }
                    </div>
                    :
                    null
            }
        </div>
    );
});

export default Buffering;
