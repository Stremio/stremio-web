// Copyright (C) 2017-2024 Smart code 203358507

import React from 'react';
import { MainNavBars, Chips, SearchBar, withCoreSuspender } from 'stremio/common';
import { useTranslation } from 'react-i18next';
import styles from './Downloads.less';
import useDownloads from './useDownloads';
import useSelectableInputs from './useSelectableInputs';
import Item from './Item';

const Downloads = () => {
    const { t } = useTranslation();
    const { downloads } = useDownloads();
    const { chipsProps, searchBarProps, filteredDownloads } = useSelectableInputs(downloads);

    return (
        <MainNavBars className={styles.downloads} route="downloads">
            <div className={styles.header}>
                <div className={styles.heading}>{t('DOWNLOADS')}</div>
                <div className={styles['header-content']}>
                    <Chips {...chipsProps} />
                    <SearchBar {...searchBarProps} className={styles['search-bar']} />
                </div>
            </div>
            <div className={styles.content}>
                {filteredDownloads.map((download) => (
                    <Item key={download.id} {...download} />
                ))}
                {
                    !filteredDownloads.length ?
                        <div className={styles['content-empty']}>
                            {t('NO_DOWNLOADS')}
                        </div>
                        : null
                }
            </div>
        </MainNavBars>
    );
};

export default withCoreSuspender(Downloads);

