// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import { useProfiles, useToast, withCoreSuspender } from 'stremio/common';
import useDownloads, { TOGGLE_LABELS } from 'stremio/common/useDownloads';
import useMediaQuery from 'stremio/common/useMediaQuery';
import screenSizes from 'stremio/common/screen-sizes.less';
import { Tooltip } from 'stremio/common/Tooltips';
import { useContentGamepadNavigation } from 'stremio/services/GamepadNavigation';
import Button from 'stremio/components/Button';
import ConfirmButton from 'stremio/components/ConfirmButton';
import DownloadState from 'stremio/components/DownloadState';
import Logo from 'stremio/components/Logo';
import Facts from 'stremio/components/MetaPreview/Facts';
import { HorizontalNavBar } from 'stremio/components/NavBar';
import ProfileAvatar from 'stremio/routes/Downloads/ProfileAvatar';
import Placeholder from 'stremio/routes/Downloads/Placeholder';
import { formatSize, getEpisodeCode, getResumeItem, hasEpisodes } from 'stremio/routes/Downloads/format';
import Background from '../Background';
import HeroArt from '../HeroArt';
import Description from '../Hero/Description';
import PlayButton from '../Actions/PlayButton';
import useHeroCollapse from '../useHeroCollapse';
import Episodes from './Episodes';
import detailsStyles from '../Details.less';
import heroStyles from '../Hero/Hero.less';
import actionsStyles from '../Actions/Actions.less';
import styles from './Downloaded.less';

const GAMEPAD_HANDLER_ID = 'downloaded';

type Title = DownloadsTitle & { meta: MetaItemPreview };

const Downloaded = () => {
    const { id, profileId } = useParams();
    const { t } = useTranslation();
    const navigate = useNavigate();
    const toast = useToast();
    const { userProfiles } = useProfiles();
    const isMobile = useMediaQuery(`(max-width: ${screenSizes.xxsmall})`);
    const rootRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const { titles, otherTitles, loaded, enabled, unreachable, refresh, retry, remove, toggle } = useDownloads(true, true);
    const title = (profileId !== undefined ? otherTitles : titles).find((title): title is Title => (
        title.meta?.id === id && (profileId === undefined || title.ownerProfileId === profileId)
    ));
    const owner = userProfiles.find(({ _id }) => _id === profileId);
    const ownerName = owner?.name ?? t('DOWNLOADS_DELETED_PROFILE');
    const episodes = title !== undefined && hasEpisodes(title);
    const resume = useMemo(() => title !== undefined ? getResumeItem(title.items) : null, [title]);

    useContentGamepadNavigation(contentRef, GAMEPAD_HANDLER_ID);
    useHeroCollapse(rootRef, contentRef, isMobile && title !== undefined);

    useEffect(() => {
        if (enabled) {
            refresh();
        }
    }, [enabled, refresh]);

    useEffect(() => {
        if (title === undefined && loaded) {
            navigate('/downloads', { replace: true });
        }
    }, [title, loaded, navigate]);

    const facts = useMemo(() => {
        if (title === undefined) {
            return [];
        }

        const { meta, items, size } = title;
        const released = meta.released ? new Date(meta.released) : null;
        return [
            meta.releaseInfo || (released !== null && !isNaN(released.getTime()) ? String(released.getFullYear()) : null),
            episodes ? t('DOWNLOADS_EPISODES', { count: items.length }) : meta.runtime,
            formatSize(size),
        ];
    }, [title, episodes, t]);

    const removeTitle = useCallback(() => {
        if (title === undefined) {
            return;
        }

        title.items.forEach((item) => remove(item.id));
        toast.show({
            type: 'success',
            title: t(title.items.length > 1 ? 'DOWNLOADS_REMOVED' : 'DOWNLOAD_REMOVED'),
            message: episodes ? `${title.meta.name} · ${t('DOWNLOADS_EPISODES', { count: title.items.length })}` : title.meta.name,
            timeout: 4000,
        });
    }, [title, episodes, remove, toast, t]);

    const removeEpisode = useCallback((item: DownloadsItem) => {
        remove(item.id);
        toast.show({
            type: 'success',
            title: t('DOWNLOAD_REMOVED'),
            message: title !== undefined && item.video !== null ? `${title.meta.name} · ${getEpisodeCode(item.video)}` : undefined,
            timeout: 4000,
        });
    }, [title, remove, toast, t]);

    const navBar = (
        <HorizontalNavBar
            className={detailsStyles['nav-bar']}
            backButton={true}
            fullscreenButton={true}
            navMenu={true}
        />
    );

    if (title === undefined) {
        return (
            <div className={detailsStyles['details']}>
                {navBar}
                {unreachable ? <Placeholder variant={'server'} onRetry={retry} /> : null}
            </div>
        );
    }

    const { meta, images, items: [item] } = title;
    const detailsHref = title.deepLinks?.metaDetailsVideos ?? title.deepLinks?.metaDetailsStreams ?? null;

    return (
        <div ref={rootRef} className={detailsStyles['details']}>
            {!isMobile ? <Background src={images.background} /> : null}
            {navBar}
            <div ref={contentRef} className={detailsStyles['content']}>
                {isMobile ? <HeroArt art={images.background} logo={images.logo} name={meta.name} /> : null}
                <div className={detailsStyles['hero']}>
                    <div className={classNames(heroStyles['hero'], { [heroStyles['compact']]: isMobile })}>
                        {!isMobile ? <Logo className={heroStyles['logo']} logo={images.logo} name={meta.name} /> : null}
                        <Facts className={heroStyles['facts']} items={facts} imdb={null}>
                            {
                                profileId !== undefined ?
                                    <div className={classNames(styles['owner'], { [styles['deleted']]: owner === undefined })}>
                                        <ProfileAvatar className={styles['avatar']} profile={owner} />
                                        <div className={styles['name']}>{ownerName}</div>
                                    </div>
                                    :
                                    null
                            }
                        </Facts>
                        <Description className={heroStyles['description']} text={meta.description} />
                        <div className={heroStyles['spacer']} />
                        <div className={classNames(actionsStyles['actions'], actionsStyles['row'])}>
                            {
                                resume !== null && resume.deepLinks !== null ?
                                    <PlayButton
                                        className={actionsStyles['primary']}
                                        label={[t(resume.playbackProgress > 0 ? 'LIBRARY_RESUME' : 'LIBRARY_PLAY'), ...(episodes && resume.video !== null ? [getEpisodeCode(resume.video)] : [])].join(' ')}
                                        sublabel={resume.playbackTimeLeft > 0 ? t('CONTINUE_WATCHING_TIME_LEFT', { minutes: Math.ceil(resume.playbackTimeLeft / 60000) }) : null}
                                        href={resume.deepLinks.player}
                                    />
                                    :
                                    !episodes && item.status !== 'Finished' ?
                                        <Button className={classNames(actionsStyles['primary'], actionsStyles['button'])} title={t(TOGGLE_LABELS[item.status])} onClick={() => toggle(item)}>
                                            <DownloadState status={item.status} progress={item.progress} />
                                            <div className={actionsStyles['label']}>{t(TOGGLE_LABELS[item.status])}</div>
                                        </Button>
                                        :
                                        null
                            }
                            <div className={actionsStyles['secondary']}>
                                {
                                    detailsHref !== null ?
                                        <Button className={classNames(actionsStyles['button'], actionsStyles['round'])} aria-label={t('LIBRARY_DETAILS')} href={detailsHref}>
                                            <Tooltip label={t('LIBRARY_DETAILS')} position={'top'} />
                                            <Icon className={actionsStyles['icon']} name={'details'} />
                                        </Button>
                                        :
                                        null
                                }
                                <ConfirmButton
                                    className={classNames(actionsStyles['button'], actionsStyles['round'])}
                                    aria-label={t('DOWNLOADS_REMOVE')}
                                    confirm={t('DOWNLOADS_REMOVE_CONFIRM')}
                                    question={t('DOWNLOADS_REMOVE_TITLE', { name: meta.name })}
                                    tooltip={t('DOWNLOADS_REMOVE')}
                                    onConfirm={removeTitle}
                                >
                                    <Icon className={actionsStyles['icon']} name={'bin'} />
                                </ConfirmButton>
                            </div>
                        </div>
                    </div>
                </div>
                {episodes ? <Episodes title={title} onToggle={toggle} onRemove={removeEpisode} /> : null}
            </div>
        </div>
    );
};

export default withCoreSuspender(Downloaded);
