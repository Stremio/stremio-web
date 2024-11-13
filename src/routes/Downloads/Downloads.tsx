// Copyright (C) 2017-2024 Smart code 203358507

import React, { useCallback } from 'react';
import { MainNavBars, Chips, SearchBar, withCoreSuspender } from 'stremio/common';
import { useTranslation } from 'react-i18next';
import styles from './Downloads.less';
import useDownloads from './useDownloads';
import Item from './Item/Item';


const DEFAULT_SELECTED = 'All';

const Downloads = () => {
    const { t } = useTranslation();
    const { downloads } = useDownloads();

    const options = [
        {
            value: 'All',
            label: t('ALL'),
        },
        {
            value: 'In Progress',
            label: t('IN_PROGRESS'),
        },
        {
            value: 'Downloaded',
            label: t('DOWNLOADED'),
        },
    ];
    const [selected, setSelected] = React.useState(DEFAULT_SELECTED);

    const handleSelect = useCallback((value: string) => {
        setSelected(value);
    }, []);

    const handleSearch = useCallback((search: string) => {
        console.log('search', search);
    }, []);
    console.log('downloads', downloads);

    return (
        <MainNavBars className={styles['downloads']} route={'downloads'}>
            <div className={styles['header']}>
                <div className={styles['heading']}>{ t('DOWNLOADS') }</div>
                <div className={styles['header-content']}>
                    <Chips options={options} selected={selected} onSelect={handleSelect} />
                    <SearchBar title={t('SEARCH_DOWNLOADS')} onChange={handleSearch} className={styles['search-bar']} />
                </div>
            </div>
            <div className={styles['content']}>
                {downloads?.map((download) => (
                    <Item key={download.id} {...download} />
                ))}
            </div>
        </MainNavBars>
    );
};


export default withCoreSuspender(Downloads);
