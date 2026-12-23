// Copyright (C) 2017-2026 Smart code 203358507

import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import Button from 'stremio/components/Button';
import SegmentedControl from 'stremio/components/SegmentedControl';
import type { DrawerTab } from '../types';
import type usePanels from '../usePanels';
import type { VideoController } from '../useVideo';
import Chapters from './Chapters';
import Episodes from './Episodes';
import Info from './Info';
import Schedule from './Schedule';
import styles from './SideDrawer.less';

type Props = {
    tab: DrawerTab,
    panels: ReturnType<typeof usePanels>,
    player: Player,
    video: VideoController,
    onSeek: (time: number) => void,
};

const SideDrawer = ({ tab, panels, player, video, onSeek }: Props) => {
    const { t } = useTranslation();
    const { drawerTab, surfaceMode, closePanel, openPanel } = panels;
    const { seriesInfo, selected } = player;
    const metaItem = player.metaItem?.type === 'Ready' ? player.metaItem.content : null;
    const hasMeta = metaItem !== null;
    const { chapters, paused } = video.state;
    const hasChapters = chapters.length > 0 && drawerTab !== 'schedule';
    const options = useMemo(() => {
        const tabs = [];
        if (hasMeta && drawerTab === 'schedule') tabs.push({ value: 'schedule', label: t('LIVE_TV_SCHEDULE') });
        if (hasMeta && drawerTab === 'episodes') tabs.push({ value: 'episodes', label: t('PLAYER_EPISODES', { defaultValue: 'Episodes' }) });
        if (hasChapters) tabs.push({ value: 'chapters', label: t('PLAYER_CHAPTERS') });
        if (hasMeta) tabs.push({ value: 'info', label: t('PLAYER_INFO', { defaultValue: 'Info' }) });
        return tabs;
    }, [drawerTab, hasChapters, hasMeta, t]);

    return (
        <div className={classNames(styles['drawer'], styles[surfaceMode])}>
            <header className={styles['header']}>
                {options.length > 1 ?
                    <SegmentedControl className={styles['tabs']} options={options} value={tab} size={'large'} stretch
                        ariaLabel={metaItem?.name ?? t('PLAYER_CHAPTERS')} onSelect={(value) => openPanel({ id: 'drawer', tab: value as DrawerTab })} />
                    :
                    <h2>{options[0]?.label}</h2>
                }
                {surfaceMode === 'desktop' &&
                    <Button className={styles['close']} role={'button'} aria-label={t('BUTTON_CLOSE')} onClick={(event) => closePanel(event.detail === 0)}>
                        <Icon name={'chevron-forward'} />
                    </Button>
                }
            </header>
            {tab === 'episodes' && metaItem &&
                <Episodes videos={metaItem.videos} season={seriesInfo?.season ?? null} selected={selected?.streamRequest?.path.id} />
            }
            {tab === 'chapters' && <Chapters chapters={chapters} clock={video.clock} paused={paused} onSeek={onSeek} />}
            {tab === 'info' && metaItem && <Info metaItem={metaItem} seriesInfo={seriesInfo} />}
            {tab === 'schedule' && metaItem && <Schedule metaItem={metaItem} />}
        </div>
    );
};

export default SideDrawer;
