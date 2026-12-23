// Copyright (C) 2017-2026 Smart code 203358507

import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import SegmentedControl from 'stremio/components/SegmentedControl';
import type { SurfaceMode } from '../types';
import type { VideoController } from '../useVideo';
import type useSubtitleStyle from '../useSubtitleStyle';
import type { UseSubtitlesResult } from '../useSubtitles.types';
import Tracks from './Tracks';
import Styling from './Styling';
import LiveSync from './LiveSync';
import styles from './Subtitles.less';

type View = 'tracks' | 'styling' | 'liveSync';

type Props = {
    video: VideoController,
    subtitles: UseSubtitlesResult,
    styling: ReturnType<typeof useSubtitleStyle>,
    view: View,
    surfaceMode: SurfaceMode,
    hasPremium: boolean,
    onView: (view: View) => void,
    onContextMenuChange: (open: boolean) => void,
};

const Subtitles = ({ video, subtitles, styling, view, surfaceMode, hasPremium, onView, onContextMenuChange }: Props) => {
    const { t } = useTranslation();
    const options = useMemo(() => [
        { value: 'tracks', label: t('SUBTITLES') },
        { value: 'styling', label: t('PLAYER_SUBTITLES_STYLING_SHORT') },
    ], [t]);

    return (
        <div className={classNames(styles['subtitles'], styles[surfaceMode])}>
            {view !== 'liveSync' &&
                <header className={styles['header']}>
                    <SegmentedControl options={options} ariaLabel={t('SUBTITLES')} size={'large'} stretch
                        value={view} onSelect={(value) => onView(value === 'styling' ? 'styling' : 'tracks')} />
                </header>
            }
            {view === 'tracks' &&
                <Tracks subtitles={subtitles} settings={styling.settings} surfaceMode={surfaceMode} hasPremium={hasPremium}
                    onOpenLiveSync={() => onView('liveSync')} onContextMenuChange={onContextMenuChange} />
            }
            {view === 'styling' && <Styling styling={styling} ass={!!subtitles.selectedTrack?.ass} surfaceMode={surfaceMode} />}
            {view === 'liveSync' &&
                <LiveSync preview={video.preview} clock={video.clock} delay={subtitles.delay} onDelayChanged={subtitles.changeDelay}
                    onBack={() => onView('tracks')} surfaceMode={surfaceMode} />
            }
        </div>
    );
};

export default Subtitles;
