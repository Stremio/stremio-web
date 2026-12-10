// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback, useMemo, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import FocusLock from 'react-focus-lock';
import classnames from 'classnames';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { Button } from 'stremio/components';
import useProfile from 'stremio/common/useProfile';
import { useRouteActive } from 'stremio/common/useRouteFocused';
import useWelcomeSupporters from './useWelcomeSupporters';
import { Welcome, Appearance, Profiles, OrganizeContent, Cinemeta, IntroOutro, Downloads, Streams, AllSet } from './steps';
import styles from './styles.less';

const TOTAL_STEPS = 9;

type Props = {
    dismiss: () => void;
};

const WelcomeSupportersDialog = ({ dismiss }: Props) => {
    const { t } = useTranslation();
    const profile = useProfile();
    const [step, setStep] = useState(0);

    const onBack = useCallback(() => setStep((s) => Math.max(0, s - 1)), []);
    const onNext = useCallback(() => setStep((s) => Math.min(TOTAL_STEPS - 1, s + 1)), []);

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

    const onKeyDown = useCallback((event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Escape' && event.currentTarget.contains(event.target as Node)) {
            event.stopPropagation();
            dismiss();
        }
    }, [dismiss]);

    return createPortal(
        <FocusLock
            className={styles['welcome-modal']}
            autoFocus
            returnFocus
            lockProps={{ onKeyDown, role: 'dialog', 'aria-modal': true, 'aria-label': t('WELCOME_SUPPORTERS_TITLE'), 'data-welcome-modal': true }}
        >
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
        </FocusLock>,
        document.body
    );
};

const WelcomeSupportersModal = () => {
    const routeActive = useRouteActive();
    const { shouldShow, dismiss } = useWelcomeSupporters();

    return routeActive && shouldShow ? <WelcomeSupportersDialog dismiss={dismiss} /> : null;
};

WelcomeSupportersModal.displayName = 'WelcomeSupportersModal';

export default WelcomeSupportersModal;
