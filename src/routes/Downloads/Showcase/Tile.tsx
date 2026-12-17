// Copyright (C) 2017-2026 Smart code 203358507

import React, { forwardRef } from 'react';
import classNames from 'classnames';
import DownloadState from 'stremio/components/DownloadState';
import itemStyles from 'stremio/components/MetaItem/styles.less';
import titleStyles from '../TitleItem/TitleItem.less';
import { NAME, SIZE } from './sample';
import styles from './Tile.less';

type Props = {
    artwork: string,
    downloading: boolean,
    playing: boolean,
};

const Tile = forwardRef<HTMLDivElement, Props>(({ artwork, downloading, playing }, ref) => (
    <div
        className={classNames(
            itemStyles['meta-item-container'],
            itemStyles['poster-shape-poster'],
            titleStyles['title-item'],
            styles['tile'],
            { [styles['downloading']]: downloading, [styles['playing']]: playing },
        )}
        aria-hidden={'true'}
    >
        <div ref={ref} className={styles['slot']}>
            <div className={classNames(itemStyles['poster-container'], styles['poster'])}>
                <div className={itemStyles['poster-image-layer']}>
                    <img className={itemStyles['poster-image']} src={artwork} alt={''} />
                </div>
                {downloading ? <DownloadState className={titleStyles['state']} status={'Running'} progress={62} /> : null}
            </div>
        </div>
        <div className={classNames(itemStyles['title-bar-container'], itemStyles['has-caption'], styles['caption'])}>
            <div className={itemStyles['title-label']}>{NAME}</div>
            <div className={itemStyles['caption-label']}>{SIZE}</div>
        </div>
    </div>
));

Tile.displayName = 'Tile';

export default Tile;
