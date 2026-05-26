// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Category } from '../components';
import StyleCard from './StyleCard';
import useAppearanceOptions from './useAppearanceOptions';
import styles from './Appearance.less';

type Props = {
    profile: Profile;
};

const Appearance = ({ profile }: Props) => {
    const { t } = useTranslation();
    const { navigationStyle, setNavigationStyle } = useAppearanceOptions(profile);

    const onSelectStandard = useCallback(() => setNavigationStyle('standard'), [setNavigationStyle]);
    const onSelectMinimalistic = useCallback(() => setNavigationStyle('minimalistic'), [setNavigationStyle]);

    return (
        <Category icon={'color-palette'} label={'SETTINGS_NAVIGATION_STYLE'} supporters>
            <div className={styles['style-cards']}>
                <StyleCard
                    label={t('SETTINGS_NAV_STYLE_STANDARD')}
                    selected={navigationStyle === 'standard'}
                    onClick={onSelectStandard}
                >
                    <div className={styles['wireframe-standard-desktop']}>
                        <div className={styles['wireframe-topbar']} />
                        <div className={styles['wireframe-body']}>
                            <div className={styles['wireframe-sidebar']}>
                                <div className={styles['wireframe-sidebar-item']} />
                                <div className={styles['wireframe-sidebar-item']} />
                                <div className={styles['wireframe-sidebar-item']} />
                                <div className={styles['wireframe-sidebar-item']} />
                            </div>
                            <div className={styles['wireframe-content']} />
                        </div>
                    </div>
                    <div className={styles['wireframe-standard-mobile']}>
                        <div className={styles['wireframe-topbar']} />
                        <div className={styles['wireframe-content']} />
                        <div className={styles['wireframe-bottombar']}>
                            <div className={styles['wireframe-bottombar-item']} />
                            <div className={styles['wireframe-bottombar-item']} />
                            <div className={styles['wireframe-bottombar-item']} />
                            <div className={styles['wireframe-bottombar-item']} />
                        </div>
                    </div>
                </StyleCard>
                <StyleCard
                    label={t('SETTINGS_NAV_STYLE_MINIMALISTIC')}
                    selected={navigationStyle === 'minimalistic'}
                    onClick={onSelectMinimalistic}
                >
                    <div className={styles['wireframe-minimalistic-desktop']}>
                        <div className={styles['wireframe-pills-row']}>
                            <div className={styles['wireframe-pill-logo']} />
                            <div className={styles['wireframe-pill-center']}>
                                <div className={styles['wireframe-pill-dot']} />
                                <div className={styles['wireframe-pill-dot']} />
                                <div className={styles['wireframe-pill-dot']} />
                                <div className={styles['wireframe-pill-dot']} />
                            </div>
                            <div className={styles['wireframe-pill-actions']} />
                        </div>
                        <div className={styles['wireframe-content']} />
                    </div>
                    <div className={styles['wireframe-minimalistic-mobile']}>
                        <div className={styles['wireframe-pills-row']}>
                            <div className={styles['wireframe-pill-logo']} />
                            <div className={styles['wireframe-pill-actions']} />
                        </div>
                        <div className={styles['wireframe-content']} />
                        <div className={styles['wireframe-pills-row-bottom']}>
                            <div className={styles['wireframe-pill-center']}>
                                <div className={styles['wireframe-pill-dot']} />
                                <div className={styles['wireframe-pill-dot']} />
                                <div className={styles['wireframe-pill-dot']} />
                                <div className={styles['wireframe-pill-dot']} />
                            </div>
                        </div>
                    </div>
                </StyleCard>
            </div>
        </Category>
    );
};

Appearance.displayName = 'Appearance';

export default Appearance;
