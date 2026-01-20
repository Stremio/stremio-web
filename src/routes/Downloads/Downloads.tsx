// Copyright (C) 2017-2024 Smart code 203358507

import React from 'react';
import { withCoreSuspender, useProfile, usePremium, useStreamingServer } from 'stremio/common';
import { HorizontalScroll, MainNavBars, SearchBar, } from 'stremio/components';
import { useTranslation } from 'react-i18next';
import useSelectableInputs from './useSelectableInputs';
import Item from './Item';
import styles from './Downloads.less';
import Placeholder from './Placeholder';
import Chip from 'stremio/components/Chips/Chip';

const Downloads = () => {
    const { t } = useTranslation();
    const premium = usePremium();
    const streamingServer = useStreamingServer();
    const profile = useProfile();
    const { sortChips, sortSearch, filteredDownloads } = useSelectableInputs();

    return (
        <MainNavBars className={styles['downloads']} route={'downloads'}>
            {
                premium && profile.auth !== null && streamingServer?.settings?.type === 'Ready' ?
                    <>
                        <div className={styles['header']}>
                            <div className={styles['heading']}>{t('DOWNLOADS')}</div>
                            <div className={styles['header-content']}>
                                <HorizontalScroll className={styles['choices']}>
                                    {sortChips.options.map(({ value, label }) => (
                                        <Chip
                                            key={value}
                                            label={label}
                                            value={value}
                                            type={'chip'}
                                            active={sortChips.selected.includes(value)}
                                            onSelect={sortChips.onSelect}
                                        />
                                    ))
                                    }
                                </HorizontalScroll>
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
                    </>
                    :
                    <Placeholder />
            }
        </MainNavBars>
    );
};

export default withCoreSuspender(Downloads);

