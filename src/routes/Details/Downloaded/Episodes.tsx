// Copyright (C) 2017-2026 Smart code 203358507

import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import useMediaQuery from 'stremio/common/useMediaQuery';
import screenSizes from 'stremio/common/screen-sizes.less';
import SeasonPicker from 'stremio/components/SeasonPicker';
import Panel from '../Panel';
import Episode from './Episode';
import videosStyles from '../Videos/Videos.less';

type Props = {
    title: DownloadsTitle & { meta: MetaItemPreview },
    onToggle: (item: DownloadsItem) => void,
    onRemove: (item: DownloadsItem) => void,
};

const compareSeasons = (a: number, b: number) => (a || Number.MAX_SAFE_INTEGER) - (b || Number.MAX_SAFE_INTEGER);

const Episodes = ({ title, onToggle, onRemove }: Props) => {
    const { t } = useTranslation();
    const isMobile = useMediaQuery(`(max-width: ${screenSizes.xxsmall})`);
    const [season, setSeason] = useState<number | null>(null);

    const seasons = useMemo(() => {
        return Array.from(new Set(title.items.map(({ video }) => video?.season ?? 0))).sort(compareSeasons);
    }, [title.items]);

    const options = useMemo(() => {
        return seasons.map((value) => ({
            value: String(value),
            label: value === 0 ? t('SPECIAL') : t('SEASON_NUMBER', { season: value }),
        }));
    }, [seasons, t]);

    const selectedSeason = season !== null && seasons.includes(season) ? season : seasons[0];

    const items = useMemo(() => {
        return title.items
            .filter(({ video }) => (video?.season ?? 0) === selectedSeason)
            .sort((a, b) => (a.video?.episode ?? 0) - (b.video?.episode ?? 0));
    }, [title.items, selectedSeason]);

    return (
        <Panel
            ariaLabel={t('VIDEOS')}
            header={
                options.length > 1 ?
                    <SeasonPicker options={options} value={selectedSeason} size={isMobile ? 'large' : 'medium'} onSelect={setSeason} />
                    :
                    <div className={videosStyles['season']}>{options[0]?.label}</div>
            }
            resetKey={`${title.meta.id}:${selectedSeason}`}
        >
            <div className={videosStyles['list']}>
                {
                    items.map((item) => (
                        <Episode key={item.id} item={item} onToggle={onToggle} onRemove={onRemove} />
                    ))
                }
            </div>
        </Panel>
    );
};

export default Episodes;
