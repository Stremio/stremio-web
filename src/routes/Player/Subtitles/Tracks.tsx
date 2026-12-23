// Copyright (C) 2017-2026 Smart code 203358507

import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import { languages } from 'stremio/common';
import { DEFAULT_SUBTITLES_LANGUAGE, LOCAL_SUBTITLES_LANGUAGE } from 'stremio/common/CONSTANTS';
import Button from 'stremio/components/Button';
import { DELAY_STEP_MS, snapDelay } from '../delay';
import { getSyncRank } from '../subtitleSync';
import Stepper from '../Stepper';
import type { SurfaceMode } from '../types';
import type { SubtitleTrack, UseSubtitlesResult } from '../useSubtitles.types';
import AutoSync from './AutoSync';
import SyncButton from './SyncButton';
import SubtitleVariant from './SubtitleVariant';
import styles from './Subtitles.less';

type Props = {
    subtitles: UseSubtitlesResult,
    settings: Settings,
    hasPremium: boolean,
    surfaceMode: SurfaceMode,
    onOpenLiveSync: () => void,
    onContextMenuChange: (open: boolean) => void,
};

const originRank = (track: SubtitleTrack) => {
    if (track.local || track.origin === 'LOCAL') return 0;
    if (track.embedded || track.origin === 'EMBEDDED') return 1;
    return track.exclusive || track.origin === 'EXCLUSIVE' ? 2 : 3;
};

const Tracks = ({ subtitles, settings, hasPremium, surfaceMode, onOpenLiveSync, onContextMenuChange }: Props) => {
    const { t } = useTranslation();
    const [expanded, setExpanded] = useState(false);
    const { allSubtitleTracks, extraSubtitleTracks, selectedTrack, selectTrack, autoSync, alternativeTrack, liveSync, delay, changeDelay } = subtitles;
    const { subtitlesLanguage, secondarySubtitlesLanguage, interfaceLanguage, subtitlesHideOtherLangs } = settings;
    const selected = selectedTrack ? languages.toCode(selectedTrack.lang) : null;
    const mobile = surfaceMode !== 'desktop';

    const { groups, priority, others } = useMemo(() => {
        const groups = new Map<string, SubtitleTrack[]>();
        for (const track of allSubtitleTracks) {
            const code = languages.toCode(track.lang);
            const list = groups.get(code);
            if (list) list.push(track);
            else groups.set(code, [track]);
        }
        groups.forEach((tracks) => tracks.sort((a, b) => getSyncRank(a) - getSyncRank(b) || originRank(a) - originRank(b)));
        const preferred = [
            LOCAL_SUBTITLES_LANGUAGE,
            subtitlesLanguage && languages.toCode(subtitlesLanguage),
            secondarySubtitlesLanguage && languages.toCode(secondarySubtitlesLanguage),
        ];
        if (!subtitlesHideOtherLangs) preferred.push(languages.toCode(interfaceLanguage), DEFAULT_SUBTITLES_LANGUAGE);
        preferred.push(selected);
        const priority = Array.from(new Set(preferred)).filter((lang): lang is string => !!lang && groups.has(lang));
        const others = subtitlesHideOtherLangs ? [] : Array.from(groups.keys())
            .filter((lang) => !priority.includes(lang))
            .sort((a, b) => languages.label(a).localeCompare(languages.label(b)));
        return { groups, priority, others };
    }, [allSubtitleTracks, interfaceLanguage, secondarySubtitlesLanguage, selected, subtitlesHideOtherLangs, subtitlesLanguage]);

    const variants = selected ? groups.get(selected) ?? [] : [];
    const language = (code: string | null) => {
        let label = t('NAVIGATION_OFF');
        if (code) label = code === LOCAL_SUBTITLES_LANGUAGE ? t('LOCAL') : languages.label(code);
        return (
            <Button key={code ?? 'off'} role={'button'} className={styles['language']} aria-pressed={selected === code}
                onClick={() => selectTrack(code ? groups.get(code)?.[0] ?? null : null)}>
                <span>{label}</span>
            </Button>
        );
    };
    const external = !!selectedTrack && extraSubtitleTracks.includes(selectedTrack);
    const sync = hasPremium && !!(autoSync || liveSync);
    const adjust = (seconds: number) => {
        const value = Math.round(seconds * 1000);
        changeDelay(snapDelay(value, value - delay));
    };

    return (
        <React.Fragment>
            <div className={styles['columns']}>
                <div className={styles['languages']} role={'group'} aria-label={t('PLAYER_SUBTITLES_LANGUAGES_SHORT')}>
                    {language(null)}
                    {priority.map(language)}
                    {expanded && others.map(language)}
                    {others.length > 0 &&
                        <Button role={'button'} className={classNames(styles['language'], styles['more'])}
                            aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
                            <span>{expanded ? t('SHOW_LESS') : `${t('MORE')} (${others.length})`}</span>
                            {!mobile && <Icon name={expanded ? 'chevron-up' : 'chevron-down'} />}
                        </Button>
                    }
                </div>
                <div className={styles['variants']} role={'group'} aria-label={t('PLAYER_SUBTITLES_VARIANTS_SHORT')}>
                    {!variants.length && <div className={styles['empty']}>{t('PLAYER_SUBTITLES_DISABLED')}</div>}
                    {variants.map((track) => (
                        <SubtitleVariant key={`${track.origin}:${track.id}`} track={track} selected={track === selectedTrack} delay={delay}
                            external={extraSubtitleTracks.includes(track)} hasPremium={hasPremium}
                            onSelect={selectTrack} onContextMenuChange={onContextMenuChange} />
                    ))}
                </div>
            </div>
            {selectedTrack &&
                <div className={classNames(styles['footer'], { [styles['supporter']]: sync })}>
                    <div className={styles['delay']}>
                        <span>{t('DELAY')}</span>
                        <Stepper key={selectedTrack.id} label={t('DELAY')} value={delay / 1000} step={DELAY_STEP_MS / 1000}
                            disabled={!external} accelerate onChange={adjust} onReset={() => changeDelay(0)} />
                    </div>
                    {sync &&
                        <div className={styles['pair']}>
                            {autoSync && <AutoSync {...autoSync} alternative={alternativeTrack} onSelect={selectTrack} />}
                            {liveSync &&
                                <SyncButton label={t('SUBTITLES_LIVE_SYNC_SHORT')} icon={'hourglass'} preparing={liveSync === 'preparing'}
                                    disabled={!external || liveSync === 'disabled'} onClick={onOpenLiveSync} />
                            }
                        </div>
                    }
                </div>
            }
        </React.Fragment>
    );
};

export default Tracks;
