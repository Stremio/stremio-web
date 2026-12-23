// Copyright (C) 2017-2026 Smart code 203358507

import React, { useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import Button from 'stremio/components/Button';
import useMediaQuery from 'stremio/common/useMediaQuery';
import useTranslate from 'stremio/common/useTranslate';
import { formatResources } from './addonUrl';
import receivesWatchActivity from './receivesWatchActivity';
import AddonLogo from './AddonLogo';
import UninstallConfirmButton from './UninstallConfirmButton';
import styles from './AddonDetailsPanel.less';

type Check = {
    checked: boolean,
    change: (checked: boolean) => void,
};

type Ready = {
    state: 'ready',
    addon: Addon,
    version: string,
    official: boolean,
    isProtected: boolean,
    protectedInstalled: boolean,
    disabled: boolean,
    all: boolean,
    copied: boolean,
    copy: () => void,
    configure?: () => void,
    install?: () => void,
    uninstall?: () => void,
    update?: { from: string, upgraded: boolean, upgrade: () => void },
    trust?: Check,
    profiles?: Check,
};

export type ViewProps = { title: string, transportUrl: string } & (
    { state: 'loading' } |
    { state: 'error', message: string, edit?: () => void, retry: () => void } |
    Ready
);

export const Loading = ({ transportUrl }: { transportUrl?: string } = {}) => {
    const { t } = useTranslation();
    return (
        <div className={classNames(styles['picker'], styles['loading'])} role={'status'}>
            <div className={styles['body']}>
                <div className={styles['identity']}>
                    <i className={styles['tile']} />
                    <div><i /><i /></div>
                </div>
                <p className={styles['message']}>
                    {transportUrl ? t('ADDON_LOADING_MANIFEST_FROM', { origin: transportUrl }) : t('ADDON_LOADING_MANIFEST')}
                </p>
                <div className={styles['group']}>
                    {[0, 1, 2].map((index) => <div key={index} className={styles['row']}><i /><i /></div>)}
                </div>
            </div>
            <div className={styles['footer']}><i /></div>
        </div>
    );
};

const CheckButton = ({ label, checked, change }: Check & { label: string }) => (
    <Button
        className={styles['check']}
        role={'checkbox'}
        activateOnSpace
        aria-checked={checked}
        onClick={() => change(!checked)}
    >
        <i>{checked && <Icon className={styles['icon']} name={'checkmark'} />}</i>
        {label}
    </Button>
);

const ActionButton = ({ label, ariaLabel, disabled, onClick }: { label: string, ariaLabel?: string, disabled: boolean, onClick: () => void }) => (
    <Button
        className={classNames(styles['pill'], styles['action'])}
        role={'button'}
        activateOnSpace
        disabled={disabled}
        aria-label={ariaLabel}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : 0}
        data-gamepad-skip={disabled || undefined}
        onClick={disabled ? undefined : onClick}
    >
        {label}
    </Button>
);

const DetailsBody = ({ children }: React.PropsWithChildren) => {
    const ref = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const element = ref.current;
        if (!element) return;
        const update = () => {
            const remaining = element.scrollHeight - element.clientHeight - element.scrollTop;
            element.style.setProperty('--fade-top', `${Math.max(0, element.scrollTop)}px`);
            element.style.setProperty('--fade-bottom', `${Math.max(0, remaining)}px`);
        };
        const observer = new ResizeObserver(update);
        observer.observe(element);
        element.addEventListener('scroll', update);
        update();
        return () => {
            observer.disconnect();
            element.removeEventListener('scroll', update);
        };
    }, []);

    return <div ref={ref} className={styles['body']}>{children}</div>;
};

const AddonDetailsView = (view: ViewProps) => {
    const { t } = useTranslation();
    const translate = useTranslate();
    const landscape = useMediaQuery(styles.phoneLandscape);

    if (view.state === 'loading') return <Loading transportUrl={view.transportUrl} />;
    if (view.state === 'error') {
        return (
            <div className={styles['picker']}>
                <div className={styles['body']}>
                    <div className={classNames(styles['note'], styles['danger'])} role={'alert'}>
                        <span className={styles['badge']}><Icon className={styles['icon']} name={'warning'} /></span>
                        <div>
                            <b>{t('ADDON_LOADING_MANIFEST_FAILED', { origin: view.transportUrl })}</b>
                            <p>{view.message}</p>
                        </div>
                    </div>
                </div>
                <div className={styles['footer']}>
                    <div className={styles['buttons']}>
                        {view.edit && <Button className={styles['pill']} role={'button'} activateOnSpace onClick={view.edit}>{t('EDIT_URL')}</Button>}
                        <Button className={classNames(styles['pill'], styles['primary'])} role={'button'} activateOnSpace onClick={view.retry}>
                            {t('REMOTE_RETRY')}
                        </Button>
                    </div>
                </div>
            </div>
        );
    }

    const { addon: { manifest }, update, trust, profiles, all, configure, install, uninstall } = view;
    const resources = formatResources(manifest, t);
    const version = (value: string) => t('ADDON_VERSION_SHORT', { version: value });
    const copyLabel = t('ADDON_COPY_LINK', { defaultValue: 'Copy link' });

    return (
        <div className={styles['picker']}>
            {manifest.background && <div className={styles['hero']}><img src={manifest.background} alt={''} /></div>}
            <DetailsBody>
                <div className={styles['identity']}>
                    <AddonLogo logo={manifest.logo} />
                    <div>
                        <h3>{manifest.name || manifest.id}</h3>
                        <div className={styles['subtitle']}>
                            <span>{version(view.version)}</span>
                            {view.isProtected && <span>{t('STORAGE_PROTECTED')}</span>}
                        </div>
                    </div>
                </div>
                {update &&
                    <div className={styles['upgrade']}>
                        <div>
                            <b>{update.upgraded ? t('ADDON_UPGRADED_MSG') : t('ADDON_UPGRADE_AVAILABLE', { defaultValue: 'Upgrade available' })}</b>
                            <div className={styles['versions']}>
                                {update.from === manifest.version ?
                                    t('ADDON_MANIFEST_UPDATED', { defaultValue: 'Manifest updated' })
                                    :
                                    <>
                                        {version(update.from)}
                                        <Icon className={styles['icon']} name={'chevron-forward'} />
                                        <span>{version(manifest.version)}</span>
                                    </>
                                }
                            </div>
                        </div>
                        <ActionButton
                            label={update.upgraded ? t('ADDON_UPGRADED', { defaultValue: 'Upgraded' }) : t('ADDON_UPGRADE')}
                            disabled={update.upgraded || view.disabled}
                            onClick={update.upgrade}
                        />
                    </div>
                }
                {manifest.description && <p className={styles['about']}>{manifest.description}</p>}
                {receivesWatchActivity(manifest) &&
                    <div className={styles['note']}>
                        <span className={styles['badge']}><Icon className={styles['icon']} name={'eye'} /></span>
                        <p>{t('ADDON_WATCH_ACTIVITY_WARNING')}</p>
                    </div>
                }
                <dl className={styles['group']}>
                    {manifest.types?.length > 0 &&
                        <div className={styles['row']}>
                            <dt>{t('ADDON_SUPPORTED_TYPES')}</dt>
                            <dd>{manifest.types.map((type) => translate.stringWithPrefix(type, 'TYPE_')).join(', ')}</dd>
                        </div>
                    }
                    {resources &&
                        <div className={styles['row']}>
                            <dt>{t('ADDON_PROVIDES_LABEL', { defaultValue: 'Provides' })}</dt>
                            <dd>{resources}</dd>
                        </div>
                    }
                    <div className={classNames(styles['row'], styles['link'])}>
                        <dt>{t('URL')}</dt>
                        <dd>
                            <span className={styles['url']}>
                                {view.transportUrl.split('/').map((part, index) => (
                                    <React.Fragment key={index}>
                                        {index > 0 && '/'}{index > 2 && <wbr />}{part}
                                    </React.Fragment>
                                ))}
                            </span>
                            <Button className={styles['copy']} role={'button'} activateOnSpace aria-label={copyLabel} title={copyLabel} onClick={view.copy}>
                                <Icon className={styles['icon']} name={view.copied ? 'checkmark' : 'link'} />
                            </Button>
                        </dd>
                    </div>
                </dl>
                {!view.official && <p className={styles['legal']}>{t('ADDON_DISCLAIMER')}</p>}
            </DetailsBody>
            <div className={styles['footer']}>
                {(trust || profiles) &&
                    <div className={styles['checks']}>
                        {trust && <CheckButton label={t('ADDON_WATCH_ACTIVITY_TRUST')} {...trust} />}
                        {profiles && <CheckButton label={t('ADDON_APPLY_FOR_ALL_PROFILES')} {...profiles} />}
                    </div>
                }
                <div className={styles['buttons']}>
                    {view.protectedInstalled &&
                        <span className={styles['protected']}>
                            <Icon className={styles['icon']} name={'lock'} />
                            {t('ADDON_PROTECTED_LABEL', { defaultValue: 'Protected addon' })}
                        </span>
                    }
                    {configure &&
                        <Button
                            className={classNames(styles['pill'], manifest.behaviorHints?.configurationRequired && !uninstall ? styles['primary'] : styles['side'])}
                            role={'button'}
                            activateOnSpace
                            onClick={configure}
                        >
                            {t('ADDON_CONFIGURE')}
                            <Icon className={styles['icon']} name={'open-in-browser'} />
                        </Button>
                    }
                    {uninstall &&
                        <UninstallConfirmButton
                            className={styles['pill']}
                            label={all && !landscape ? t('ADDON_UNINSTALL_ALL_PROFILES') : t('ADDON_UNINSTALL')}
                            ariaLabel={all ? t('ADDON_UNINSTALL_ALL_PROFILES') : undefined}
                            onConfirm={uninstall}
                        />
                    }
                    {install &&
                        <ActionButton
                            label={all && !landscape ? t('ADDON_INSTALL_ALL_PROFILES') : t('ADDON_INSTALL')}
                            ariaLabel={all ? t('ADDON_INSTALL_ALL_PROFILES') : undefined}
                            disabled={view.disabled}
                            onClick={install}
                        />
                    }
                </div>
            </div>
        </div>
    );
};

export default AddonDetailsView;
