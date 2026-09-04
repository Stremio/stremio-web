// Copyright (C) 2017-2024 Smart code 203358507

import React from 'react';
import { withCoreSuspender, useProfile, useSupporters, useStreamingServer } from 'stremio/common';
import { HorizontalScroll, MainNavBars, SearchBar, } from 'stremio/components';
import { useTranslation } from 'react-i18next';
import useSelectableInputs from './useSelectableInputs';
import useDownloads from './useDownloads';
import Item from './Item';
import styles from './Downloads.less';
import Placeholder from './Placeholder';
import Chip from 'stremio/components/Chips/Chip';

const Downloads = () => {
    const { t } = useTranslation();
    const premium = useSupporters();
    const streamingServer = useStreamingServer();
    const profile = useProfile();
    const enabled = premium && profile.auth !== null && streamingServer?.settings?.type === 'Ready' && streamingServer.ipcKey !== null;
    const { downloads, pauseDownload, resumeDownload, removeDownload } = useDownloads(streamingServer, enabled);
    const { sortChips, sortSearch, filteredDownloads } = useSelectableInputs(downloads);

    return (
        <MainNavBars className={styles['downloads']} route={'downloads'}>
            {
                enabled ?
                    <div className={styles['downloads-content']}>
                        <div className={styles['header']}>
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
                        <div className={styles['content']}>
                            {filteredDownloads.map((download) => (
                                <Item
                                    key={download.id}
                                    {...download}
                                    pauseDownload={pauseDownload}
                                    resumeDownload={resumeDownload}
                                    removeDownload={removeDownload}
                                />
                            ))}
                            {
                                !filteredDownloads.length ?
                                    <div className={styles['content-empty']}>
                                        {t('NO_DOWNLOADS_IN_PROGRESS')}
                                    </div>
                                    : null
                            }
                        </div>
                    </div>
                    :
                    <Placeholder />
            }
        </MainNavBars>
    );
};

export default withCoreSuspender(Downloads);

