// Copyright (C) 2017-2026 Smart code 203358507

import React, { useLayoutEffect, useRef, useState } from 'react';
import classNames from 'classnames';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { Button, Image } from 'stremio/components';
import { DISMISS_INTRO_TIME, MINIMUM_OUTRO_DURATION } from 'stremio/common/CONSTANTS';
import { EPG_PLAYER_NOW_REFRESH_INTERVAL, getEpgTimeRange, useLiveRefresh } from 'stremio/common/EPG';
import { useClock } from '../clock';
import type { PlaybackClock, SurfaceMode } from '../types';
import type { VideoController } from '../useVideo';
import styles from './Prompts.less';

type Props = {
    player: Player,
    settings: Settings,
    video: VideoController,
    surfaceMode: SurfaceMode,
    hidden: boolean,
    onNextVisibleChange: (visible: boolean) => void,
    onNext: () => void,
    onSeek: (time: number) => void,
};

type Prompt = 'intro' | 'outro' | 'next' | null;

const Countdown = ({ clock, start, end }: { clock: PlaybackClock, start: number, end: number }) => {
    const ref = useRef<HTMLElement>(null);
    useLayoutEffect(() => {
        const update = () => {
            const { time } = clock.getSnapshot();
            if (!ref.current || time === null) return;
            const ratio = Math.max(0, Math.min(1, (time - start) / Math.max(1, end - start)));
            ref.current.style.transform = `scaleX(${ratio})`;
        };
        update();
        return clock.subscribe(update);
    }, [clock, end, start]);
    return <i ref={ref} className={styles['countdown']} />;
};

const Prompts = ({ player, settings, video, surfaceMode, hidden, onNextVisibleChange, onNext, onSeek }: Props) => {
    const { t } = useTranslation();
    const { clock, state: { stream, duration } } = video;
    const { seriesInfo, introOutro, live } = player;
    const [skipIntroDismissed, setSkipIntroDismissed] = useState(false);
    const [dismissal, setDismissal] = useState<{ programId?: string } | null>(null);
    const programId = live?.currentProgram?.id;
    const dismissed = dismissal !== null && (!live || dismissal.programId === programId);
    const now = useLiveRefresh('Player', 'player', !!live, EPG_PLAYER_NOW_REFRESH_INTERVAL);
    const upcoming = live ? live.nextProgram : player.nextVideo;
    const intro = introOutro?.intro;
    const outro = introOutro?.outro && introOutro.outro > 0 && duration !== null &&
        duration - introOutro.outro >= MINIMUM_OUTRO_DURATION ? introOutro.outro : null;
    const program = getEpgTimeRange(live?.currentProgram);
    const notification = settings.nextVideoNotificationDuration;

    useLayoutEffect(() => {
        setSkipIntroDismissed(false);
        setDismissal(null);
    }, [stream]);

    const prompt = useClock(clock, ({ time }): Prompt => {
        const position = live ? now : time;
        const end = live ? program?.endTime : duration;
        if (position === null || typeof end !== 'number' || position >= end) return null;
        const inOutro = !live && outro !== null && position >= outro;
        if (upcoming && !dismissed && settings.bingeWatching && notification > 0 && (inOutro || end - position <= notification)) return 'next';
        if (live || !seriesInfo) return null;
        if (intro && !skipIntroDismissed && position >= intro.from && position < Math.min(intro.to, intro.from + DISMISS_INTRO_TIME)) return 'intro';
        if (!dismissed && inOutro && (!settings.bingeWatching || !upcoming)) return 'outro';
        return null;
    });

    const nextVisible = !hidden && prompt === 'next';
    useLayoutEffect(() => onNextVisibleChange(nextVisible), [nextVisible, onNextVisibleChange]);

    if (hidden || !prompt) return null;
    const dismiss = () => {
        if (prompt === 'intro') setSkipIntroDismissed(true);
        else setDismissal({ programId });
    };
    const close = (
        <Button className={classNames(styles['button'], styles['dismiss'])} role={'button'} onClick={dismiss}>
            {t('PLAYER_NEXT_VIDEO_BUTTON_DISMISS')}
        </Button>
    );

    if (prompt !== 'next') {
        const skip = () => {
            if (prompt === 'intro' && intro) onSeek(intro.to);
            else if (duration !== null) onSeek(duration);
            dismiss();
        };
        return (
            <div className={classNames(styles['skip'], styles[surfaceMode])}>
                {close}
                <Button className={styles['button']} role={'button'} onClick={skip}>
                    <Icon name={'skip-forward'} />
                    {t(prompt === 'intro' ? 'PLAYER_SKIP_INTRO' : 'PLAYER_SKIP_OUTRO')}
                </Button>
            </div>
        );
    }

    if (!upcoming) return null;
    const meta = player.metaItem?.type === 'Ready' ? player.metaItem.content : null;
    const blur = settings.hideSpoilers && meta?.type === 'series' && !player.nextVideo?.watched;
    const title = upcoming.title ?? meta?.name ?? '';
    const numbered = !live && typeof upcoming.season === 'number' && typeof upcoming.episode === 'number';

    return (
        <section className={classNames(styles['next'], styles[surfaceMode])} aria-label={t('PLAYER_NEXT_VIDEO')}>
            <div className={styles['thumbnail']}>
                <Image className={classNames(styles['image'], { [styles['blurred']]: blur })} src={upcoming.thumbnail ?? undefined}
                    alt={''} fallbackSrc={meta?.poster ?? undefined} renderFallback={() => <Icon name={'episodes'} />} />
            </div>
            <div className={styles['info']}>
                <span>{`${t('PLAYER_NEXT_VIDEO_TITLE_SHORT')} ${meta?.name ?? ''}`}</span>
                <h3>{numbered ? `${title} (S${upcoming.season}E${upcoming.episode})` : title}</h3>
                <div className={styles['actions']}>
                    {close}
                    {!live && duration !== null &&
                        <Button role={'button'} className={classNames(styles['button'], styles['play'])} onClick={onNext}>
                            <Countdown clock={clock} start={Math.max(0, Math.min(outro ?? duration, duration - notification))} end={duration} />
                            <Icon name={'play'} />
                            <span>{t('PLAYER_NEXT_VIDEO_BUTTON_WATCH')}</span>
                        </Button>
                    }
                </div>
            </div>
        </section>
    );
};

export default Prompts;
