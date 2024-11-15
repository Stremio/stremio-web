// Copyright (C) 2017-2024 Smart code 203358507

import React, { useEffect } from 'react';
import { MainNavBars, Chips, SearchBar, withCoreSuspender } from 'stremio/common';
import { useTranslation } from 'react-i18next';
import useDownloads from './useDownloads';
import useSelectableInputs from './useSelectableInputs';
import Item from './Item';
import styles from './Downloads.less';

const Downloads = () => {
    const { t } = useTranslation();
    const { sortChips, sortSearch, filteredDownloads } = useSelectableInputs();

    return (
        <MainNavBars className={styles['downloads']} route={'downloads'}>
            <div className={styles['header']}>
                <div className={styles['heading']}>{t('DOWNLOADS')}</div>
                <div className={styles['header-content']}>
                    <Chips {...sortChips} />
                    <SearchBar {...sortSearch} className={styles['search-bar']} />
                </div>
            </div>
            <div className={styles['content']}>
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

