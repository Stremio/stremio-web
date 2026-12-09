// Copyright (C) 2017-2026 Smart code 203358507

import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import SupporterBadge from 'stremio/components/SupporterBadge';
import PlayButton from 'stremio/routes/Details/Actions/PlayButton';
import useMediaQuery from 'stremio/common/useMediaQuery';
import useOnline from 'stremio/common/useOnline';
import { useRouteActive } from 'stremio/common/useRouteFocused';
import screenSizes from 'stremio/common/screen-sizes.less';
import Demo from './Demo';
import Tile from './Tile';
import useFlight from './useFlight';
import styles from './Showcase.less';

type Variant = 'web' | 'supporter' | 'empty';

type Props = {
    variant: Variant,
    band?: boolean,
};

const ARTWORK = require('/assets/images/subtitles_preview.jpg');

const CONTENT = {
    web: {
        title: 'DOWNLOADER_NOT_AVAILABLE_ON_WEB',
        body: 'WELCOME_DOWNLOADS_BODY',
        button: { label: 'DOWNLOADS_GET_DESKTOP_APP', href: 'https://www.stremio.com/downloads', icon: null },
    },
    supporter: {
        title: 'WELCOME_DOWNLOADS_TITLE',
        body: 'DOWNLOADS_SUPPORTER_BODY',
        button: { label: 'WEBSITE_PROMOTION_VIEW_PLANS', href: 'https://www.stremio.com/plans', icon: null },
    },
    empty: {
        title: 'WELCOME_DOWNLOADS_TITLE',
        body: 'DOWNLOADS_INTRO_BODY',
        button: { label: 'Discover', href: '#/discover', icon: 'discover-outline' },
    },
};

const Showcase = ({ variant, band = false }: Props) => {
    const { t } = useTranslation();
    const online = useOnline();
    const routeActive = useRouteActive();
    const compact = useMediaQuery(`(max-width: ${screenSizes.xsmall})`);
    const canDownload = variant === 'empty';
    const demo = !band || !compact;
    const [playing, setPlaying] = useState(canDownload && !band && online);
    const { artRef, columnRef, slotRef } = useFlight(playing);
    const { title, body, button } = CONTENT[variant];
    const Title = band ? 'h2' : 'h1';

    useEffect(() => {
        if (!online || !routeActive) {
            setPlaying(false);
        }
    }, [online, routeActive]);

    return (
        <div className={styles[band ? 'band' : 'showcase']}>
            <div className={styles['art']}>
                <img ref={artRef} src={ARTWORK} alt={''} />
            </div>
            <div ref={columnRef} className={styles['column']}>
                {
                    !band ?
                        <Tile ref={slotRef} artwork={ARTWORK} downloading={canDownload} playing={playing} />
                        :
                        null
                }
                <Title className={styles['title']}>
                    {t(title)}
                    {variant === 'supporter' ? <SupporterBadge /> : null}
                </Title>
                <p className={styles['body']}>{t(demo ? body : 'DOWNLOADS_EMPTY_BODY')}</p>
                {canDownload && demo ? <p className={styles['hint']}>{t('DOWNLOADS_EMPTY_BODY')}</p> : null}
                {
                    !canDownload || online ?
                        <PlayButton
                            className={styles['button']}
                            icon={button.icon}
                            label={t(button.label)}
                            href={button.href}
                            target={canDownload ? undefined : '_blank'}
                        />
                        :
                        null
                }
            </div>
            {demo ? <Demo className={styles['demo']} gesture={canDownload} single={band} playing={playing} /> : null}
        </div>
    );
};

export type { Variant };

export default Showcase;
