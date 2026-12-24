// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useGoBack, toPath } from 'stremio-router';
import { HorizontalNavBar } from 'stremio/components/NavBar';
import DelayedRenderer from 'stremio/components/DelayedRenderer';
import { useContentGamepadNavigation } from 'stremio/services/GamepadNavigation';
import { useProfile, withCoreSuspender } from 'stremio/common';
import { hidesSpoiler } from 'stremio/common/format';
import useMediaQuery from 'stremio/common/useMediaQuery';
import useDownloads from 'stremio/common/useDownloads';
import useOnline from 'stremio/common/useOnline';
import { useRouteActive } from 'stremio/common/useRouteFocused';
import { getResumeItem, hasEpisodes } from 'stremio/routes/Downloads/format';
import screenSizes from 'stremio/common/screen-sizes.less';
import useDetails from './useDetails';
import useSeason from './useSeason';
import useLiveChannel from './useLiveChannel';
import useExternalPlayerCallback from './useExternalPlayerCallback';
import useDetailsActions from './useDetailsActions';
import usePrimaryAction from './usePrimaryAction';
import useHeroCollapse from './useHeroCollapse';
import useMetaLinks from 'stremio/common/useMetaLinks';
import Background from './Background';
import HeroArt from './HeroArt';
import Hero from './Hero';
import Actions from './Actions';
import type { PrimaryAction } from './Actions';
import Download from './Actions/Download';
import Toolbar from './Actions/Toolbar';
import Videos from './Videos';
import type { ScrollMemory } from './Videos';
import Streams from './Streams';
import Live from './Live';
import Placeholder from './Placeholder';
import Panel from './Panel';
import Message from 'stremio/components/Message';
import styles from './Details.less';

const GAMEPAD_HANDLER_ID = 'metadetails';

const useIsMobile = () => useMediaQuery(`(max-width: ${screenSizes.xxsmall})`);

const LivePlaceholder = () => {
    const { t } = useTranslation();
    const isMobile = useIsMobile();

    return (
        <div className={styles['content']}>
            <Placeholder className={styles['hero']} variant={'live'} />
            <Panel ariaLabel={t('LIVE_TV_SCHEDULE')} header={<Placeholder variant={'guide'} />}>
                <Placeholder variant={isMobile ? 'agenda' : 'timeline'} />
            </Panel>
        </div>
    );
};

type MetaHeroArtProps = {
    metaItem: MetaItemPreview,
    video: Video | null,
    hideSpoilers: boolean,
    showEpisodesLink: boolean,
};

const MetaHeroArt = ({ metaItem, video, hideSpoilers, showEpisodesLink }: MetaHeroArtProps) => {
    const { t } = useTranslation();

    if (video === null) {
        return (
            <HeroArt art={metaItem.background} logo={metaItem.logo} name={metaItem.name} />
        );
    }

    const labelHref = showEpisodesLink && typeof video.deepLinks?.metaDetailsVideos === 'string' ?
        `${video.deepLinks.metaDetailsVideos}${typeof video.season === 'number' ? `?${new URLSearchParams({ season: String(video.season) })}` : ''}`
        :
        null;

    return (
        <HeroArt
            art={metaItem.background}
            still={video.thumbnail}
            logo={metaItem.logo}
            name={metaItem.name}
            label={
                typeof video.season === 'number' && typeof video.episode === 'number' ?
                    `${metaItem.name} · ${t('SEASON_NUMBER', { season: video.season })} · ${t('EPISODE')} ${video.episode}`
                    :
                    metaItem.name
            }
            labelHref={labelHref}
            title={video.title || video.id}
            blurred={typeof video.thumbnail === 'string' && video.thumbnail.length > 0 && hidesSpoiler(video, hideSpoilers)}
        />
    );
};

type HeroContentProps = {
    metaPath: ResourceRequestPath | null,
    meta: MetaDetails['metaItem'],
    metaItem: MetaItemMetaDetails | null,
    preview: MetaItemPreview | null,
    children?: React.ReactNode,
    placeholder: 'hero' | 'episode',
    video: Video | null,
    libraryItem: LibraryItem | null,
    ratingInfo: MetaDetails['ratingInfo'],
    primary: PrimaryAction | null,
    actions: ReturnType<typeof useDetailsActions>,
    isMobile: boolean,
};

const HeroContent = ({ metaPath, meta, metaItem, preview, placeholder, video, libraryItem, ratingInfo, primary, actions, isMobile, children }: HeroContentProps) => {
    const { t } = useTranslation();
    const { share } = useMetaLinks(metaItem?.links);

    if (preview === null) {
        if (metaPath === null) {
            return (
                <DelayedRenderer delay={500}>
                    <Message label={t('ERR_NO_META_SELECTED')} />
                </DelayedRenderer>
            );
        }

        if (meta === null) {
            return <Message label={t('ERR_NO_ADDONS_FOR_META')} />;
        }

        if (meta.content.type === 'Err') {
            return <Message label={t('ERR_NO_META_FOUND')} />;
        }

        return <Placeholder variant={placeholder} />;
    }

    return (
        <Hero key={preview.id} metaItem={preview} video={video} libraryItem={libraryItem} compact={isMobile}>
            <Actions
                primary={primary}
                trailerHref={metaItem?.trailerStreams[0]?.deepLinks.player}
                inLibrary={metaItem?.inLibrary ?? false}
                onToggleLibrary={actions.toggleLibrary}
                watched={metaItem?.watched}
                onToggleWatched={actions.toggleWatched}
                ratingInfo={ratingInfo}
                shareUrl={share?.href ?? null}
                toggles={!isMobile && metaItem !== null}
            >
                {children}
            </Actions>
        </Hero>
    );
};

const Details = () => {
    const { type, id, videoId } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { t } = useTranslation();
    const isMobile = useIsMobile();
    const profile = useProfile();
    const rootRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const scrollMemoryRef = useRef<ScrollMemory | null>(null);
    const online = useOnline();
    const downloads = useDownloads(true);
    const saved = id ? downloads.titlesByMetaId.get(id) : undefined;
    const title = saved && saved.meta.type === type ? saved : null;
    const offline = !online && title !== null;
    const episodic = title !== null && hasEpisodes(title);
    const details = useDetails({ type, id, videoId, offline, guessStream: !episodic });
    const selected = !offline && details.selected?.metaPath.id === id && details.selected?.metaPath.type === type ? details.selected : null;
    const metaPath = selected?.metaPath ?? null;
    const streamPath = selected?.streamPath ?? null;
    const metaItem = selected && details.metaItem?.content.type === 'Ready' ? details.metaItem.content.content : null;
    const metaFailed = selected !== null && (details.metaItem === null || details.metaItem.content.type === 'Err');
    const local = offline || metaFailed ? title : null;
    const preview = local ? { ...local.meta, ...local.images, links: [] } : metaItem;
    const metaLoading = local === null && details.metaItem?.content.type === 'Loading';
    const selectedId = videoId ?? streamPath?.id;
    const single = local && !episodic ? local.items[0] : null;
    const streamDownload = selectedId ? title?.items.find((item) => item.videoId === selectedId) ?? null : single;
    const resume = title && !selectedId ? getResumeItem(title.items) : streamDownload;
    const video = useMemo(() => {
        return streamPath !== null && metaItem !== null ?
            metaItem.videos.find((video) => video.id === streamPath.id) ?? null
            :
            null;
    }, [metaItem, streamPath]);
    const live = useLiveChannel(type, details, metaItem, profile.addons);
    const canMarkWatched = video !== null && details.libraryItem?.state.video_id === video.id && details.libraryItem.state.duration > 0;
    const [season, setSeason] = useSeason();
    const actions = useDetailsActions(metaItem, details.libraryItem);
    const primary = usePrimaryAction(metaItem, video, details.libraryItem, details.streams, canMarkWatched, resume);
    const leaveRemovedTitle = useGoBack('/downloads', true);
    const openEpisode = useCallback((href: string) => {
        navigate(toPath(href));
    }, [navigate]);
    const active = useRouteActive();
    const previousLocal = useRef<string | null>(null);

    useEffect(() => {
        if (!active || !downloads.loaded) {
            return;
        }
        if (previousLocal.current === id && !title && !metaItem) {
            leaveRemovedTitle();
        }
        previousLocal.current = local?.meta.id ?? null;
    }, [active, downloads.loaded, id, title, metaItem, local, leaveRemovedTitle]);

    const streamsLoading = streamPath === null && metaPath !== null && type === 'movie' && metaLoading;
    const videosVisible = local ? single === null : streamPath === null && metaPath !== null && !streamsLoading;
    const streamType = videosVisible ? undefined : streamPath?.type ?? local?.meta.type;
    const [videosMounted, setVideosMounted] = useState(videosVisible);
    if (videosVisible && !videosMounted) {
        setVideosMounted(true);
    }
    const videosSeason = season ?? video?.season ?? (local ? resume?.video?.season ?? null : null);

    useExternalPlayerCallback({ type, id, videoId }, details);
    useContentGamepadNavigation(contentRef, GAMEPAD_HANDLER_ID);
    useHeroCollapse(rootRef, contentRef, isMobile && live.channel === null);
    const streams = details.streams;

    const metaTransportUrl = details.metaItem?.addon.transportUrl ?? null;
    const { add, addSeason } = downloads;
    const onDownload = useCallback((stream: Stream, addon: Addon, season: boolean) => {
        if (metaTransportUrl !== null && metaPath !== null && streamPath !== null) {
            const start = season ? addSeason : add;
            start(stream, { base: addon.transportUrl, path: streamPath }, { base: metaTransportUrl, path: metaPath });
        }
    }, [add, addSeason, metaTransportUrl, metaPath, streamPath]);

    const onEpisodeSearch = useCallback((season: number, episode: number) => {
        const nextVideoId = encodeURIComponent(`${id}:${season}:${episode}`);
        const pathname = location.pathname.replace(/\/+$/, '');
        const detailsPath = videoId ? pathname.slice(0, pathname.lastIndexOf('/')) : pathname;
        navigate(`${detailsPath}/${nextVideoId}`, { replace: true, state: location.state });
    }, [id, videoId, location.pathname, location.state, navigate]);

    const navBar = (
        <HorizontalNavBar
            className={styles['nav-bar']}
            backButton={true}
            fullscreenButton={true}
            navMenu={true}
        />
    );

    if (live.loading && !local) {
        return (
            <div className={styles['details']}>
                {navBar}
                <LivePlaceholder />
            </div>
        );
    }

    if (live.channel !== null) {
        return (
            <Live
                key={live.channel.id}
                className={styles['details']}
                contentRef={contentRef}
                meta={live.channel}
                streams={details.streams}
                isMobile={isMobile}
                onToggleLibrary={actions.toggleLibrary}
            >
                {navBar}
            </Live>
        );
    }

    return (
        <div ref={rootRef} className={styles['details']}>
            {
                !isMobile ?
                    <Background src={preview?.background} />
                    :
                    null
            }
            {navBar}
            <div ref={contentRef} className={styles['content']}>
                {
                    isMobile && preview !== null ?
                        <MetaHeroArt
                            metaItem={preview}
                            video={video}
                            hideSpoilers={profile.settings.hideSpoilers}
                            showEpisodesLink={!metaItem?.behaviorHints.defaultVideoId}
                        />
                        :
                        null
                }
                <div className={styles['hero']}>
                    <HeroContent
                        metaPath={metaPath}
                        meta={details.metaItem}
                        metaItem={metaItem}
                        preview={preview}
                        placeholder={streamPath !== null && type !== 'movie' ? 'episode' : 'hero'}
                        video={video}
                        libraryItem={details.libraryItem}
                        ratingInfo={details.ratingInfo}
                        primary={primary}
                        actions={actions}
                        isMobile={isMobile}
                    >
                        {
                            !videosVisible && streamDownload ?
                                <Download
                                    item={streamDownload}
                                    titleName={preview?.name ?? streamDownload.video?.title ?? streamDownload.id}
                                    onRemove={downloads.remove}
                                />
                                :
                                null
                        }
                    </HeroContent>
                </div>
                {
                    streamType ?
                        <Streams
                            streams={offline ? [] : streams}
                            video={video}
                            type={streamType}
                            canMarkWatched={canMarkWatched}
                            downloadItem={streamDownload}
                            onEpisodeSearch={onEpisodeSearch}
                            onDownload={downloads.canAdd && online && !local ? onDownload : undefined}
                            downloadActions={downloads}
                        />
                        :
                        null
                }
                {
                    streamsLoading ?
                        <Panel ariaLabel={t('STREAMS')} header={<Placeholder variant={'control'} />}>
                            <Placeholder variant={'streams'} />
                        </Panel>
                        :
                        null
                }
                {
                    videosMounted ?
                        <Videos
                            key={preview?.id}
                            hidden={!videosVisible}
                            metaItem={metaItem}
                            hideSpoilers={profile.settings.hideSpoilers}
                            openEpisode={openEpisode}
                            error={!local && details.metaItem?.content.type === 'Err'}
                            libraryItem={details.libraryItem}
                            season={videosSeason}
                            onSeasonSelect={setSeason}
                            onToggleNotifications={actions.toggleNotifications}
                            onMarkVideoWatched={actions.markVideoWatched}
                            onMarkSeasonWatched={actions.markSeasonWatched}
                            onEpisodeSearch={onEpisodeSearch}
                            scrollMemoryRef={scrollMemoryRef}
                            title={metaItem !== null || local !== null ? title : null}
                            canDownload={downloads.canAdd}
                            downloadActions={downloads}
                        />
                        :
                        null
                }
            </div>
            {
                isMobile && metaItem !== null ?
                    <Toolbar
                        inLibrary={metaItem.inLibrary}
                        onToggleLibrary={actions.toggleLibrary}
                        watched={metaItem.watched}
                        onToggleWatched={actions.toggleWatched}
                        ratingInfo={details.ratingInfo}
                    />
                    :
                    null
            }
            {
                isMobile && metaLoading ?
                    <Placeholder variant={'dock'} />
                    :
                    null
            }
        </div>
    );
};

const DetailsFallback = () => {
    const { type } = useParams();

    return (
        <div className={styles['details']}>
            <HorizontalNavBar
                className={styles['nav-bar']}
                backButton={true}
                fullscreenButton={true}
                navMenu={true}
            />
            {
                type === 'tv' ?
                    <LivePlaceholder />
                    :
                    null
            }
        </div>
    );
};

export default withCoreSuspender(Details, DetailsFallback);
