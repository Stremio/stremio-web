// Copyright (C) 2017-2023 Smart code 203358507

const React = require('react');
const PropTypes = require('prop-types');
const classnames = require('classnames');
const { languages } = require('stremio/common');
const { SUBTITLES_SIZES, DEFAULT_SUBTITLES_LANGUAGE, LOCAL_SUBTITLES_LANGUAGE } = require('stremio/common/CONSTANTS');
const { Button, HorizontalScroll, Toggle } = require('stremio/components');
const { default: Chip } = require('stremio/components/Chips/Chip');
const { default: Icon } = require('@stremio/stremio-icons/react');
const { getSyncRank } = require('../subtitleSync');
const styles = require('./styles');
const { t } = require('i18next');
const { default: AutoSync } = require('./AutoSync');
const { default: Stepper } = require('./Stepper');
const { default: SyncButton } = require('./SyncButton');
const { default: SubtitleVariant } = require('./SubtitleVariant');
const { snapSubtitleDelay, SUBTITLES_DELAY_STEP_MS } = require('../subtitleDelay');

const OFF_LANGUAGE = 'off';

const ORIGIN_PRIORITIES = [
    'LOCAL',
    'EMBEDDED',
    'EXCLUSIVE',
];

const normalizeTracksLang = (tracks) => tracks.map((track) => ({
    ...track,
    lang: languages.toCode(track.lang),
}));

const sortByValues = (items, values, getValue = (item) => item) => items.sort((a, b) => {
    const left = values.indexOf(getValue(a));
    const right = values.indexOf(getValue(b));
    if (left === -1 && right === -1) return 0;
    if (left === -1) return 1;
    if (right === -1) return -1;
    return left - right;
});

const getLanguageLabel = (lang) => lang === 'local' ? t('LOCAL') : languages.label(lang);

const SubtitlesMenu = React.memo(React.forwardRef((props, ref) => {
    const subtitlesTracks = React.useMemo(() => {
        return normalizeTracksLang(Array.isArray(props.subtitlesTracks) ? props.subtitlesTracks : []);
    }, [props.subtitlesTracks]);

    const extraSubtitlesTracks = React.useMemo(() => {
        return normalizeTracksLang(Array.isArray(props.extraSubtitlesTracks) ? props.extraSubtitlesTracks : []);
    }, [props.extraSubtitlesTracks]);

    const allSubtitles = React.useMemo(() => {
        return subtitlesTracks.concat(extraSubtitlesTracks);
    }, [subtitlesTracks, extraSubtitlesTracks]);

    const selectedSubtitlesLanguage = React.useMemo(() => {
        return typeof props.selectedSubtitlesTrackId === 'string' ?
            subtitlesTracks
                .reduce((selectedSubtitlesLanguage, { id, lang }) => {
                    if (id === props.selectedSubtitlesTrackId) {
                        return lang;
                    }

                    return selectedSubtitlesLanguage;
                }, null)
            :
            typeof props.selectedExtraSubtitlesTrackId === 'string' ?
                extraSubtitlesTracks
                    .reduce((selectedSubtitlesLanguage, { id, lang }) => {
                        if (id === props.selectedExtraSubtitlesTrackId) {
                            return lang;
                        }

                        return selectedSubtitlesLanguage;
                    }, null)
                :
                null;
    }, [subtitlesTracks, extraSubtitlesTracks, props.selectedSubtitlesTrackId, props.selectedExtraSubtitlesTrackId]);

    const subtitlesLanguages = React.useMemo(() => {
        const userLanguage = languages.toCode(props.subtitlesLanguage) ?? DEFAULT_SUBTITLES_LANGUAGE;
        const interfaceLanguage = languages.toCode(props.interfaceLanguage) ?? DEFAULT_SUBTITLES_LANGUAGE;
        const priorities = [LOCAL_SUBTITLES_LANGUAGE, userLanguage, interfaceLanguage];
        const allowedLanguages = [LOCAL_SUBTITLES_LANGUAGE, languages.toCode(props.subtitlesLanguage), languages.toCode(props.secondarySubtitlesLanguage), selectedSubtitlesLanguage];
        const langs = [...new Set(allSubtitles.map(({ lang }) => lang))]
            .filter((lang) => !props.subtitlesHideOtherLangs || allowedLanguages.includes(lang))
            .sort((a, b) => a.localeCompare(b));
        return sortByValues(langs, priorities);
    }, [allSubtitles, props.subtitlesLanguage, props.secondarySubtitlesLanguage, props.subtitlesHideOtherLangs, selectedSubtitlesLanguage, props.interfaceLanguage]);

    const subtitlesTracksForLanguage = React.useMemo(() => {
        const tracks = allSubtitles.filter(({ lang }) => lang === selectedSubtitlesLanguage);
        return sortByValues(tracks, ORIGIN_PRIORITIES, ({ origin }) => origin)
            .sort((a, b) => getSyncRank(a) - getSyncRank(b));
    }, [allSubtitles, selectedSubtitlesLanguage]);
    const onMouseDown = React.useCallback((event) => {
        event.nativeEvent.subtitlesMenuClosePrevented = true;
    }, []);
    const subtitlesLanguageOnSelect = React.useCallback((selectedLang) => {
        const tracks = allSubtitles.filter(({ lang }) => lang === selectedLang);
        const track = sortByValues(tracks, ORIGIN_PRIORITIES, ({ origin }) => origin)
            .sort((a, b) => getSyncRank(a) - getSyncRank(b))
            .shift();

        if (!track) {
            if (typeof props.onSubtitlesTrackSelected === 'function') {
                props.onSubtitlesTrackSelected(null);
            }
            if (typeof props.onExtraSubtitlesTrackSelected === 'function') {
                props.onExtraSubtitlesTrackSelected(null);
            }
        } else if (track.embedded) {
            if (typeof props.onSubtitlesTrackSelected === 'function') {
                props.onSubtitlesTrackSelected(track);
            }
        } else {
            if (typeof props.onExtraSubtitlesTrackSelected === 'function') {
                props.onExtraSubtitlesTrackSelected(track);
            }
        }
    }, [allSubtitles, props.onSubtitlesTrackSelected, props.onExtraSubtitlesTrackSelected]);
    const subtitlesLanguageOnClick = React.useCallback((event) => {
        subtitlesLanguageOnSelect(event.currentTarget.dataset.lang);
    }, [subtitlesLanguageOnSelect]);
    const subtitlesTrackOnSelect = React.useCallback((track) => {
        if (track.embedded) {
            if (typeof props.onSubtitlesTrackSelected === 'function') {
                props.onSubtitlesTrackSelected(track);
            }
        } else {
            if (typeof props.onExtraSubtitlesTrackSelected === 'function') {
                props.onExtraSubtitlesTrackSelected(track);
            }
        }
    }, [props.onSubtitlesTrackSelected, props.onExtraSubtitlesTrackSelected]);
    const compact = props.layout === 'sheet' || props.layout === 'panel';
    const autoSyncState = props.autoSync ? props.autoSync.state : null;
    const previousAutoSyncState = React.useRef(autoSyncState);
    const [autoSyncSucceeded, setAutoSyncSucceeded] = React.useState(false);
    React.useEffect(() => {
        setAutoSyncSucceeded(previousAutoSyncState.current === 'syncing' && autoSyncState === 'synced');
        previousAutoSyncState.current = autoSyncState;
    }, [autoSyncState]);
    const onSubtitlesDelayChanged = React.useCallback((value) => {
        if (typeof props.selectedExtraSubtitlesTrackId === 'string') {
            if (props.extraSubtitlesDelay !== null && !isNaN(props.extraSubtitlesDelay)) {
                if (typeof props.onExtraSubtitlesDelayChanged === 'function') {
                    const delay = Math.round(value * 1000);
                    props.onExtraSubtitlesDelayChanged(snapSubtitleDelay(delay, delay - props.extraSubtitlesDelay));
                }
            }
        }
    }, [props.selectedExtraSubtitlesTrackId, props.extraSubtitlesDelay, props.onExtraSubtitlesDelayChanged]);
    const onSubtitlesSizeChanged = React.useCallback((value) => {
        if (typeof props.selectedSubtitlesTrackId === 'string') {
            if (props.subtitlesSize !== null && !isNaN(props.subtitlesSize)) {
                if (typeof props.onSubtitlesSizeChanged === 'function') {
                    props.onSubtitlesSizeChanged(value);
                }
            }
        } else if (typeof props.selectedExtraSubtitlesTrackId === 'string') {
            if (props.extraSubtitlesSize !== null && !isNaN(props.extraSubtitlesSize)) {
                if (typeof props.onExtraSubtitlesSizeChanged === 'function') {
                    props.onExtraSubtitlesSizeChanged(value);
                }
            }
        }
    }, [props.selectedSubtitlesTrackId, props.selectedExtraSubtitlesTrackId, props.subtitlesSize, props.extraSubtitlesSize, props.onSubtitlesSizeChanged, props.onExtraSubtitlesSizeChanged]);
    const onSubtitlesOffsetChanged = React.useCallback((value) => {
        if (typeof props.selectedSubtitlesTrackId === 'string') {
            if (props.subtitlesOffset !== null && !isNaN(props.subtitlesOffset)) {
                if (typeof props.onSubtitlesOffsetChanged === 'function') {
                    props.onSubtitlesOffsetChanged(value);
                }
            }
        } else if (typeof props.selectedExtraSubtitlesTrackId === 'string') {
            if (props.extraSubtitlesOffset !== null && !isNaN(props.extraSubtitlesOffset)) {
                if (typeof props.onExtraSubtitlesOffsetChanged === 'function') {
                    props.onExtraSubtitlesOffsetChanged(value);
                }
            }
        }
    }, [props.selectedSubtitlesTrackId, props.selectedExtraSubtitlesTrackId, props.subtitlesOffset, props.extraSubtitlesOffset, props.onSubtitlesOffsetChanged, props.onExtraSubtitlesOffsetChanged]);
    const variants = subtitlesTracksForLanguage.map((track) => (
        <SubtitleVariant
            key={track.id}
            track={track}
            selected={props.selectedSubtitlesTrackId === track.id || props.selectedExtraSubtitlesTrackId === track.id}
            delay={props.extraSubtitlesDelay}
            success={autoSyncSucceeded}
            compact={compact}
            showReleaseDetails={props.subtitlesShowReleaseDetails}
            onSelect={subtitlesTrackOnSelect}
        />
    ));
    const releaseDetailsToggle = (
        <Toggle
            className={styles['release-details-toggle']}
            checked={props.subtitlesShowReleaseDetails === true}
            onClick={props.onShowReleaseDetailsChanged}
            aria-label={t('PLAYER_SUBTITLES_RELEASE_DETAILS')}
        >
            {t('PLAYER_SUBTITLES_RELEASE_DETAILS')}
        </Toggle>
    );
    const autoSync = props.autoSync ?
        <AutoSync {...props.autoSync} className={styles['auto-sync']} success={autoSyncSucceeded} />
        :
        null;
    const liveSyncButton = props.liveSync ?
        <SyncButton
            className={styles['live-sync-button']}
            icon={'hourglass'}
            label={t('SUBTITLES_LIVE_SYNC_SHORT')}
            title={t('SUBTITLES_LIVE_SYNC_SHORT')}
            preparing={props.liveSync === 'preparing'}
            disabled={props.liveSync === 'disabled'}
            onClick={props.onOpenLiveSync}
        />
        :
        null;
    const delayStepper = props.liveSync === 'ready' ?
        null
        :
        <Stepper
            accelerate
            className={styles['stepper']}
            label={'DELAY'}
            value={props.extraSubtitlesDelay / 1000}
            unit={'s'}
            step={SUBTITLES_DELAY_STEP_MS / 1000}
            disabled={props.extraSubtitlesDelay === null}
            onChange={onSubtitlesDelayChanged}
        />;
    const sizeStepper = (
        <Stepper
            className={styles['stepper']}
            label={'SIZE'}
            value={props.selectedSubtitlesTrackId ? props.subtitlesSize : props.selectedExtraSubtitlesTrackId ? props.extraSubtitlesSize : null}
            unit={'%'}
            step={25}
            min={SUBTITLES_SIZES[0]}
            max={SUBTITLES_SIZES[SUBTITLES_SIZES.length - 1]}
            disabled={props.assSubtitlesStylingActive || (props.selectedSubtitlesTrackId && props.subtitlesSize === null) || (props.selectedExtraSubtitlesTrackId && props.extraSubtitlesSize === null)}
            onChange={onSubtitlesSizeChanged}
        />
    );
    const offsetStepper = (
        <Stepper
            className={styles['stepper']}
            label={'PLAYER_SUBTITLES_VERTICAL_POSITION'}
            value={props.selectedSubtitlesTrackId ? props.subtitlesOffset : props.selectedExtraSubtitlesTrackId ? props.extraSubtitlesOffset : null}
            unit={'%'}
            step={1}
            min={0}
            max={100}
            disabled={props.assSubtitlesStylingActive || (props.selectedSubtitlesTrackId && props.subtitlesOffset === null) || (props.selectedExtraSubtitlesTrackId && props.extraSubtitlesOffset === null)}
            onChange={onSubtitlesOffsetChanged}
        />
    );
    if (compact) {
        return (
            <div ref={ref} className={classnames(props.className, styles['subtitles-menu-compact'], styles[props.layout])} onMouseDown={onMouseDown}>
                <div className={styles['languages-row']}>
                    <HorizontalScroll className={styles['languages-chips']}>
                        <Chip
                            type={'chip'}
                            label={t('OFF')}
                            value={OFF_LANGUAGE}
                            active={selectedSubtitlesLanguage === null}
                            scrollable={false}
                            onSelect={subtitlesLanguageOnSelect}
                        />
                        {subtitlesLanguages.map((lang) => (
                            <Chip
                                key={lang}
                                type={'chip'}
                                label={getLanguageLabel(lang)}
                                value={lang}
                                active={selectedSubtitlesLanguage === lang}
                                scrollable={false}
                                onSelect={subtitlesLanguageOnSelect}
                            />
                        ))}
                    </HorizontalScroll>
                    {
                        props.layout === 'panel' ?
                            <Button className={styles['close-button']} title={t('BUTTON_CLOSE')} onClick={props.onClose}>
                                <Icon className={styles['close-icon']} name={'close'} />
                            </Button>
                            :
                            null
                    }
                </div>
                <div className={styles['sync-row']}>
                    {autoSync}
                    {liveSyncButton}
                    {delayStepper}
                </div>
                {
                    variants.length > 0 ?
                        <div className={styles['variants-list']}>
                            {variants}
                        </div>
                        :
                        <div className={styles['no-variants-label']}>
                            {t('PLAYER_SUBTITLES_DISABLED')}
                        </div>
                }
                <div className={styles['steppers']}>
                    {releaseDetailsToggle}
                    {sizeStepper}
                    {offsetStepper}
                </div>
            </div>
        );
    }
    return (
        <div ref={ref} className={classnames(props.className, styles['subtitles-menu-container'])} onMouseDown={onMouseDown}>
            <div className={styles['languages-container']}>
                <div className={styles['languages-header']}>{t('PLAYER_SUBTITLES_LANGUAGES')}</div>
                <div className={styles['languages-list']}>
                    <Button title={t('OFF')} className={classnames(styles['language-option'], { 'selected': selectedSubtitlesLanguage === null })} onClick={subtitlesLanguageOnClick}>
                        <div className={styles['language-label']}>{t('OFF')}</div>
                        {
                            selectedSubtitlesLanguage === null ?
                                <div className={styles['icon']} />
                                :
                                null
                        }
                    </Button>
                    {subtitlesLanguages.map((lang, index) => {
                        const selected = selectedSubtitlesLanguage === lang;

                        return (
                            <Button key={index} title={languages.label(lang)} className={classnames(styles['language-option'], { 'selected': selected })} data-lang={lang} onClick={subtitlesLanguageOnClick}>
                                <div className={styles['language-label']}>
                                    {getLanguageLabel(lang)}
                                </div>
                                {selected ? <div className={styles['icon']} /> : null}
                            </Button>
                        );
                    })}
                </div>
            </div>
            <div className={styles['variants-container']}>
                <div className={styles['variants-header']}>{t('PLAYER_SUBTITLES_VARIANTS')}</div>
                {
                    variants.length > 0 ?
                        <div className={styles['variants-list']}>
                            {variants}
                        </div>
                        :
                        <div className={styles['no-variants-container']}>
                            <div className={styles['no-variants-label']}>
                                {t('PLAYER_SUBTITLES_DISABLED')}
                            </div>
                        </div>
                }
            </div>
            <div className={styles['subtitles-settings-container']}>
                <div className={styles['settings-header']}>{t('PLAYER_SUBTITLES_SETTINGS')}</div>
                <div className={styles['settings-list']}>
                    {releaseDetailsToggle}
                    {
                        props.autoSync || props.liveSync ?
                            <div className={styles['sync-actions']}>
                                {autoSync}
                                {liveSyncButton}
                            </div>
                            :
                            null
                    }
                    {delayStepper}
                    {sizeStepper}
                    {offsetStepper}
                </div>
            </div>
        </div>
    );
}));

SubtitlesMenu.displayName = 'SubtitlesMenu';

SubtitlesMenu.propTypes = {
    className: PropTypes.string,
    layout: PropTypes.oneOf(['sheet', 'panel']),
    subtitlesLanguage: PropTypes.string,
    secondarySubtitlesLanguage: PropTypes.string,
    subtitlesHideOtherLangs: PropTypes.bool,
    subtitlesShowReleaseDetails: PropTypes.bool,
    onShowReleaseDetailsChanged: PropTypes.func,
    interfaceLanguage: PropTypes.string,
    subtitlesTracks: PropTypes.arrayOf(PropTypes.shape({
        id: PropTypes.string.isRequired,
        lang: PropTypes.string.isRequired,
        origin: PropTypes.string.isRequired,
        ass: PropTypes.bool
    })),
    selectedSubtitlesTrackId: PropTypes.string,
    subtitlesOffset: PropTypes.number,
    subtitlesSize: PropTypes.number,
    extraSubtitlesTracks: PropTypes.arrayOf(PropTypes.shape({
        id: PropTypes.string.isRequired,
        lang: PropTypes.string.isRequired,
        origin: PropTypes.string.isRequired,
        label: PropTypes.string,
        url: PropTypes.string,
        embedded: PropTypes.bool,
        local: PropTypes.bool,
        exclusive: PropTypes.bool,
        subGroup: PropTypes.number,
        subGroupOffset: PropTypes.number,
        ass: PropTypes.bool
    })),
    selectedExtraSubtitlesTrackId: PropTypes.string,
    extraSubtitlesOffset: PropTypes.number,
    extraSubtitlesDelay: PropTypes.number,
    extraSubtitlesSize: PropTypes.number,
    assSubtitlesStylingActive: PropTypes.bool,
    liveSync: PropTypes.oneOf(['ready', 'preparing', 'disabled']),
    onSubtitlesTrackSelected: PropTypes.func,
    onExtraSubtitlesTrackSelected: PropTypes.func,
    onSubtitlesOffsetChanged: PropTypes.func,
    onSubtitlesSizeChanged: PropTypes.func,
    onExtraSubtitlesOffsetChanged: PropTypes.func,
    onExtraSubtitlesDelayChanged: PropTypes.func,
    onExtraSubtitlesSizeChanged: PropTypes.func,
    onOpenLiveSync: PropTypes.func,
    onClose: PropTypes.func,
    autoSync: PropTypes.shape({
        state: PropTypes.oneOf(['preparing', 'idle', 'syncing', 'synced', 'in-sync', 'no-match', 'error']).isRequired,
        onClick: PropTypes.func.isRequired,
    }),
};

module.exports = SubtitlesMenu;
