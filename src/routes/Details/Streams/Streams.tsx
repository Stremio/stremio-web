// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import classNames from 'classnames';
import { useTranslation } from 'react-i18next';
import { useGoBack } from 'stremio-router';
import Icon from '@stremio/stremio-icons/react';
import Button from 'stremio/components/Button';
import MultiselectMenu from 'stremio/components/MultiselectMenu';
import SegmentedControl from 'stremio/components/SegmentedControl';
import { useProfile } from 'stremio/common';
import useMediaQuery from 'stremio/common/useMediaQuery';
import useStreamingServer from 'stremio/common/useStreamingServer';
import { getEpisodeLabel } from 'stremio/common/format';
import type { DownloadActions } from 'stremio/common/useDownloads';
import Panel from '../Panel';
import useEpisodeNavigation from '../useEpisodeNavigation';
import Placeholder from '../Placeholder';
import Message from 'stremio/components/Message';
import EpisodePicker from '../EpisodePicker';
import Stream from './Stream';
import DownloadStream from './DownloadStream';
import useStreamsByAddon from './useStreamsByAddon';
import useAudioFilter from './useAudioFilter';
import styles from './Streams.less';

type Props = {
    streams: MetaDetails['streams'],
    video: Video | null,
    type: string,
    canMarkWatched: boolean,
    title?: string,
    downloadItem?: DownloadsItem | null,
    onBack?: () => void,
    onEpisodeSearch?: (season: number, episode: number) => void,
    onDownload?: (stream: Stream, addon: Addon, season: boolean) => void,
    downloadActions?: DownloadActions,
};

type ReadyStreamsProps = {
    groups: ReturnType<typeof useStreamsByAddon>['groups'],
    showAddonName: boolean,
    playerType: Settings['playerType'],
    video: Video | null,
    canMarkWatched: boolean,
    downloaded: boolean,
    onDownload?: (stream: Stream, addon: Addon, season: boolean) => void,
};

const ReadyStreams = ({ groups, showAddonName, playerType, video, canMarkWatched, downloaded, onDownload }: ReadyStreamsProps) => {
    const streamingServer = useStreamingServer();
    return (
        <React.Fragment>
            {
                groups.map(({ addon, name, streams }) => (
                    <section key={addon.transportUrl} className={styles['group']} aria-label={name}>
                        {
                            showAddonName ?
                                <p className={styles['group-label']}>{name}</p>
                                :
                                null
                        }
                        {
                            streams.map((stream, index) => (
                                <Stream
                                    key={`${video?.id}/${index}`}
                                    stream={stream}
                                    playerType={playerType}
                                    streamingServer={streamingServer}
                                    addonName={name}
                                    videoId={video?.id}
                                    videoReleased={video?.released}
                                    canMarkWatched={canMarkWatched}
                                    season={video?.season}
                                    downloaded={downloaded}
                                    onDownload={typeof onDownload === 'function' ? (stream, season) => onDownload(stream, addon, season) : undefined}
                                />
                            ))
                        }
                    </section>
                ))
            }
        </React.Fragment>
    );
};

const ALL_ADDONS_KEY = 'ALL';
const LIVE_TYPES = ['tv', 'channel'];

const Streams = ({ streams, video, type, canMarkWatched, title, downloadItem = null, onBack, onEpisodeSearch, onDownload, downloadActions }: Props) => {
    const { t } = useTranslation();
    const profile = useProfile();
    const isTouch = useMediaQuery('(hover: none) and (pointer: coarse)');
    const goBack = useGoBack();
    const { openVideos } = useEpisodeNavigation();
    const { groups: allGroups, loadingCount, total } = useStreamsByAddon(streams);
    const audioFilter = useAudioFilter(allGroups, !LIVE_TYPES.includes(type));
    const { groups } = audioFilter;
    const [selectedAddon, setSelectedAddon] = useState(ALL_ADDONS_KEY);
    const effectiveSelectedAddon = groups.some(({ addon }) => addon.transportUrl === selectedAddon) ? selectedAddon : ALL_ADDONS_KEY;

    const showInstallAddons = !profile || profile.auth === null || (profile.auth?.user?.isNewUser === true && !video?.upcoming);

    const onVideos = useCallback(() => {
        if (video && typeof video.deepLinks.metaDetailsVideos === 'string') {
            openVideos(video);
        } else {
            goBack();
        }
    }, [video, openVideos, goBack]);

    const options = useMemo(() => {
        return [
            { value: ALL_ADDONS_KEY, label: t('ALL_ADDONS'), count: groups.reduce((count, { streams }) => count + streams.length, 0) },
            ...groups.map(({ addon, name, streams }) => ({
                value: addon.transportUrl,
                label: name,
                count: streams.length,
            })),
        ];
    }, [groups, t]);

    const audioMenuOptions = useMemo(() => {
        return audioFilter.options.map(({ value, label, count }) => ({ value, label: `${label} (${count})` }));
    }, [audioFilter.options]);

    const visibleGroups = useMemo(() => {
        return effectiveSelectedAddon === ALL_ADDONS_KEY ?
            groups
            :
            groups.filter(({ addon }) => addon.transportUrl === effectiveSelectedAddon);
    }, [groups, effectiveSelectedAddon]);

    const groupsRef = useRef<HTMLDivElement>(null);
    const hasLastUsed = visibleGroups.some(({ streams }) => streams.some((stream) => stream.lastUsed === true));
    useEffect(() => {
        if (hasLastUsed) {
            groupsRef.current?.querySelector('[data-last-used]')?.scrollIntoView({ block: 'center' });
        }
    }, [hasLastUsed]);

    const loadingLabel = `${loadingCount} ${t('MOBILE_ADDONS_LOADING')}`;
    const heading = video !== null || typeof title === 'string' ?
        [video !== null ? getEpisodeLabel(video) : null, title ?? video?.title].filter((part) => typeof part === 'string' && part.length > 0).join(' · ')
        :
        null;

    const installAddons = showInstallAddons ?
        <Button className={styles['install-button']} title={t('ADDON_CATALOGUE_MORE')} href={'#/addons'}>
            <Icon className={styles['install-icon']} name={'addons'} />
            <div className={styles['install-label']}>{t('ADDON_CATALOGUE_MORE')}</div>
        </Button>
        :
        null;

    const episodePicker = type === 'series' && typeof onEpisodeSearch === 'function' ?
        <EpisodePicker seriesId={video?.id ?? ''} onSubmit={onEpisodeSearch} />
        :
        null;

    const audioLabel = t('AUDIO');
    const audioControl = total > 0 && (audioFilter.active || audioFilter.options.length > 2) ?
        isTouch ?
            <SegmentedControl
                className={styles['addons']}
                options={audioFilter.options}
                value={audioFilter.selected}
                ariaLabel={audioLabel}
                size={'large'}
                onSelect={audioFilter.onSelect}
            />
            :
            <MultiselectMenu
                className={styles['addons']}
                title={`${audioLabel}: ${audioFilter.selectedLabel}`}
                options={audioMenuOptions}
                value={audioFilter.selected}
                portal={true}
                onSelect={audioFilter.onSelect}
            />
        :
        null;

    const header = (
        <React.Fragment>
            {
                heading !== null ?
                    <div className={styles['title-row']}>
                        <Button className={styles['back-button']} aria-label={t('BACK')} onClick={onBack ?? onVideos}>
                            <Icon className={styles['back-icon']} name={'chevron-back'} />
                        </Button>
                        <div className={styles['title']} title={heading}>{heading}</div>
                        {
                            loadingCount > 0 ?
                                <div className={styles['loading-text']}>{loadingLabel}</div>
                                :
                                null
                        }
                    </div>
                    :
                    null
            }
            {
                groups.length > 1 ?
                    isTouch ?
                        <SegmentedControl
                            className={styles['addons']}
                            options={options}
                            value={effectiveSelectedAddon}
                            ariaLabel={t('STREAMS')}
                            size={'large'}
                            onSelect={setSelectedAddon}
                        />
                        :
                        <MultiselectMenu
                            className={styles['addons']}
                            options={options}
                            value={effectiveSelectedAddon}
                            portal={true}
                            onSelect={setSelectedAddon}
                        />
                    :
                    null
            }
            {audioControl}
            <div className={classNames(styles['loading-line'], { [styles['active']]: loadingCount > 0 })} role={'status'} aria-label={loadingCount > 0 ? loadingLabel : undefined} aria-hidden={loadingCount === 0} />
        </React.Fragment>
    );

    return (
        <Panel className={styles['streams']} ariaLabel={t('STREAMS')} header={header} resetKey={`${effectiveSelectedAddon}/${audioFilter.selected}`}>
            {
                downloadItem !== null && downloadActions ?
                    <section className={classNames(styles['group'], styles['downloads'])} aria-label={t('DOWNLOADS')}>
                        <p className={styles['group-label']}>{t('DOWNLOADS')}</p>
                        <DownloadStream item={downloadItem} actions={downloadActions} />
                    </section>
                    :
                    null
            }
            {
                streams.length === 0 && !downloadItem ?
                    <div className={styles['message']}>
                        {episodePicker}
                        <Message label={profile.features.catalogWeights ? t('CONTENT_SETTINGS_NO_STREAMS_HINT') : t('ERR_NO_ADDONS_FOR_STREAMS')} />
                    </div>
                    :
                    total === 0 && loadingCount === 0 && !downloadItem ?
                        <div className={styles['message']}>
                            {episodePicker}
                            {
                                video?.upcoming ?
                                    <div className={styles['upcoming']}>{t('UPCOMING')}...</div>
                                    :
                                    null
                            }
                            <Message label={t('NO_STREAM')}>
                                {installAddons}
                            </Message>
                        </div>
                        :
                        total === 0 ?
                            !downloadItem && <Placeholder variant={'streams'} />
                            :
                            <div ref={groupsRef} className={styles['groups']}>
                                {
                                    groups.length === 0 && loadingCount === 0 ?
                                        <div className={styles['message']}>
                                            <Message label={`${t('NO_STREAM')} (${audioLabel}: ${audioFilter.selectedLabel})`}>
                                                <Button className={styles['install-button']} onClick={audioFilter.onReset}>
                                                    <div className={styles['install-label']}>{audioFilter.options[0].label}</div>
                                                </Button>
                                            </Message>
                                        </div>
                                        :
                                        null
                                }
                                <ReadyStreams
                                    groups={visibleGroups}
                                    showAddonName={effectiveSelectedAddon === ALL_ADDONS_KEY}
                                    playerType={profile.settings.playerType}
                                    video={video}
                                    canMarkWatched={canMarkWatched}
                                    downloaded={downloadItem !== null}
                                    onDownload={onDownload}
                                />
                                {installAddons}
                            </div>
            }
        </Panel>
    );
};

export default Streams;
