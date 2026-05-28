// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import classnames from 'classnames';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { Button } from 'stremio/components';
import { useProfile } from 'stremio/common';
import useWelcomeSupporters from './useWelcomeSupporters';
import { Welcome, Appearance, Profiles, OrganizeContent, Cinemeta, IntroOutro, Downloads, Streams, AllSet } from './steps';
import styles from './styles.less';

const TOTAL_STEPS = 9;

const WelcomeSupportersModal = () => {
    const { t } = useTranslation();
    const profile = useProfile();
    const { shouldShow, dismiss } = useWelcomeSupporters();
    const [step, setStep] = useState(0);

    const onBack = useCallback(() => setStep((s) => Math.max(0, s - 1)), []);
    const onNext = useCallback(() => setStep((s) => Math.min(TOTAL_STEPS - 1, s + 1)), []);

    useEffect(() => {
        if (!shouldShow) setStep(0);
    }, [shouldShow]);

    const stepContent = useMemo(() => {
        switch (step) {
            case 0: return <Welcome />;
            case 1: return <Appearance profile={profile} />;
            case 2: return <Profiles />;
            case 3: return <OrganizeContent />;
            case 4: return <Cinemeta />;
            case 5: return <IntroOutro />;
            case 6: return <Downloads />;
            case 7: return <Streams />;
            case 8: return <AllSet />;
            default: return null;
        }
    }, [step, profile]);

    useEffect(() => {
        if (!shouldShow) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') dismiss();
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [shouldShow, dismiss]);

    if (!shouldShow) return null;

    return createPortal((
        <div className={styles['welcome-modal']} data-welcome-modal>
            <div className={styles['backdrop']} onClick={dismiss} />

            <div className={styles['container']}>
                <Button className={styles['close-button']} onClick={dismiss}>
                    <Icon className={styles['close-icon']} name={'close'} />
                </Button>

                <div className={styles['content']}>
                    {stepContent}
                </div>

                <div className={styles['footer']}>
                    <div className={styles['stepper']}>
                        {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
                            <div
                                key={i}
                                className={classnames(styles['dot'], { [styles['dot-active']]: i === step })}
                            />
                        ))}
                    </div>
                    <div className={styles['buttons']}>
                        {step > 0 ? (
                            <Button className={classnames(styles['button'], styles['button-secondary'])} onClick={onBack}>
                                {t('WELCOME_BACK')}
                            </Button>
                        ) : null}
                        {step < TOTAL_STEPS - 1 ? (
                            <Button className={classnames(styles['button'], styles['button-primary'])} onClick={onNext}>
                                {t('WELCOME_CONTINUE')}
                            </Button>
                        ) : (
                            <Button className={classnames(styles['button'], styles['button-primary'])} onClick={dismiss}>
                                {t('WELCOME_GET_STARTED')}
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    ), document.body);
};

WelcomeSupportersModal.displayName = 'WelcomeSupportersModal';

export default WelcomeSupportersModal;
