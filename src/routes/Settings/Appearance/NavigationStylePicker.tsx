// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import classnames from 'classnames';
import { default as Icon } from '@stremio/stremio-icons/react';
import StyleCard from './StyleCard';
import useAppearanceOptions from './useAppearanceOptions';
import styles from './Appearance.less';

type Props = {
    profile: Profile;
};

const ROUTE_TABS = ['home', 'discover', 'library', 'calendar'];
const VERTICAL_TABS = [...ROUTE_TABS, 'addons', 'settings'];
const ROWS = [0, 1, 2];
const POSTERS = [0, 1, 2, 3, 4, 5, 6];

const PreviewContent = () => (
    <div className={styles['preview-content']}>
        {ROWS.map((row) => (
            <div className={styles['preview-row']} key={row}>
                <span className={styles['preview-heading']} />
                <div className={styles['preview-posters']}>
                    {POSTERS.map((poster) => (
                        <span className={styles['preview-poster']} key={poster} />
                    ))}
                </div>
            </div>
        ))}
    </div>
);

const StandardPreview = () => (
    <div className={classnames(styles['preview'], styles['preview-standard'])} aria-hidden={true}>
        <div className={styles['standard-topbar']}>
            <span className={styles['standard-logo']}>
                <Icon className={styles['preview-symbol']} name={'symbol'} />
            </span>
            <span className={styles['standard-search']}>
                <span className={styles['standard-search-placeholder']} />
                <Icon className={styles['standard-search-icon']} name={'search'} />
            </span>
            <span className={styles['standard-actions']}>
                <Icon className={styles['standard-fullscreen']} name={'maximize'} />
                <span className={styles['standard-menu']}>
                    <span className={styles['standard-avatar']} />
                    <Icon className={styles['standard-caret']} name={'caret-down'} />
                </span>
            </span>
        </div>
        <div className={styles['standard-tabs']}>
            {VERTICAL_TABS.map((tab, index) => (
                <span className={classnames(styles['standard-tab'], { [styles['active']]: index === 0 })} key={tab}>
                    <Icon className={styles['standard-tab-icon']} name={index === 0 ? tab : `${tab}-outline`} />
                    <span className={styles['standard-tab-label']} />
                </span>
            ))}
        </div>
        <PreviewContent />
    </div>
);

const MinimalisticPreview = () => (
    <div className={classnames(styles['preview'], styles['preview-minimalistic'])} aria-hidden={true}>
        <PreviewContent />
        <div className={styles['floating']}>
            <span className={styles['floating-brand']}>
                <Icon className={styles['preview-symbol']} name={'symbol'} />
            </span>
            <span className={styles['floating-pill']}>
                {ROUTE_TABS.map((tab, index) => (
                    <span className={classnames(styles['floating-tab'], { [styles['active']]: index === 0 })} key={tab}>
                        <Icon className={styles['floating-tab-icon']} name={tab} />
                    </span>
                ))}
                <span className={styles['floating-separator']} />
                <span className={classnames(styles['floating-tab'], styles['floating-search'])}>
                    <Icon className={styles['floating-tab-icon']} name={'search'} />
                </span>
            </span>
            <span className={styles['floating-actions']}>
                <span className={classnames(styles['floating-round'], styles['floating-fullscreen'])}>
                    <Icon className={styles['floating-round-icon']} name={'maximize'} />
                </span>
                <span className={styles['floating-round']}>
                    <span className={styles['floating-avatar']} />
                </span>
            </span>
        </div>
    </div>
);

const NavigationStylePicker = ({ profile }: Props) => {
    const { t } = useTranslation();
    const { navigationStyle, setNavigationStyle } = useAppearanceOptions(profile);

    const onSelectStandard = useCallback(() => setNavigationStyle('standard'), [setNavigationStyle]);
    const onSelectMinimalistic = useCallback(() => setNavigationStyle('minimalistic'), [setNavigationStyle]);

    return (
        <div className={styles['style-cards']} role={'radiogroup'} aria-label={t('SETTINGS_NAVIGATION_STYLE')}>
            <StyleCard
                label={t('SETTINGS_NAV_STYLE_STANDARD')}
                selected={navigationStyle === 'standard'}
                onClick={onSelectStandard}
            >
                <StandardPreview />
            </StyleCard>
            <StyleCard
                label={t('SETTINGS_NAV_STYLE_MINIMALISTIC')}
                selected={navigationStyle === 'minimalistic'}
                onClick={onSelectMinimalistic}
            >
                <MinimalisticPreview />
            </StyleCard>
        </div>
    );
};

NavigationStylePicker.displayName = 'NavigationStylePicker';

export default NavigationStylePicker;
