// Copyright (C) 2017-2026 Smart code 203358507

import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import { useCore } from 'stremio/core';
import { ActionMenu, Button } from 'stremio/components';
import { usePlatform, useTranslate } from 'stremio/common';
import useRouteFocused, { useRouteActive } from 'stremio/common/useRouteFocused';
import { useGamepad } from 'stremio/services/GamepadContext';
import AddonLogo from 'stremio/components/AddonDetailsPanel/AddonLogo';
import { getConfigureUrl } from 'stremio/components/AddonDetailsPanel/addonUrl';
import receivesWatchActivity from 'stremio/components/AddonDetailsPanel/receivesWatchActivity';
import useCopyAddonLink from 'stremio/components/AddonDetailsPanel/useCopyAddonLink';
import styles from './AddonCard.less';

type Props = {
    addon: Addon,
    localAddon: Addon | null,
    installedTab: boolean,
    officialTab: boolean,
    isLocked: boolean,
    selected: boolean,
    highlight: boolean,
    onOpen: (url: string, opener: HTMLElement) => void,
};

type MenuProps = Pick<React.ComponentProps<typeof ActionMenu>, 'options' | 'onSelect'> & { copied: boolean };

const CardMenu = ({ options, onSelect, copied }: MenuProps) => {
    const { t } = useTranslation();
    const [actionMenuOpen, setActionMenuOpen] = useState(false);
    const gamepad = useGamepad();
    const routeFocused = useRouteFocused();
    const id = useId();
    const icon = useRef<HTMLSpanElement>(null);

    useLayoutEffect(() => {
        icon.current?.closest('button')?.setAttribute('data-gamepad-skip', '');
    }, []);

    useEffect(() => {
        if (!actionMenuOpen || !routeFocused || !gamepad) return;
        const close = () => {
            const menu = icon.current?.closest('.route-container')?.querySelector('[role="menu"]');
            menu?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        };
        gamepad.lock(id);
        gamepad.on('buttonB', id, close);
        return () => {
            gamepad.off('buttonB', id, close);
            gamepad.unlock();
        };
    }, [actionMenuOpen, routeFocused, gamepad, id]);

    return (
        <ActionMenu
            className={styles['icon-button']}
            title={t('MORE')}
            options={options}
            onOpen={() => setActionMenuOpen(true)}
            onClose={() => setActionMenuOpen(false)}
            onSelect={onSelect}
        >
            <span className={styles['menu-icon']} ref={icon}>
                <Icon className={styles['icon']} name={copied ? 'checkmark' : 'more-horizontal'} />
            </span>
        </ActionMenu>
    );
};

const AddonCard = ({ addon, localAddon, installedTab, officialTab, isLocked, selected, highlight, onOpen }: Props) => {
    const { t } = useTranslation();
    const translate = useTranslate();
    const core = useCore();
    const platform = usePlatform();
    const routeActive = useRouteActive();
    const card = useRef<HTMLDivElement>(null);
    const { manifest, transportUrl } = addon;
    const { copy, copied } = useCopyAddonLink(transportUrl);
    const { configurable, configurationRequired } = manifest.behaviorHints ?? {};
    const isInstalled = localAddon !== null || addon.installed;
    const isProtected = Boolean(localAddon?.flags?.protected || addon.flags?.protected);
    const canUninstall = isInstalled && !isProtected && !isLocked;
    const watchActivity = receivesWatchActivity(manifest);
    const name = manifest.name || manifest.id;
    const metadata = manifest.types.map((type) => translate.stringWithPrefix(type, 'TYPE_')).join(', ');
    const official = !officialTab && (localAddon?.flags?.official || addon.flags?.official);
    const copyLabel = t('ADDON_COPY_LINK', { defaultValue: 'Copy link' });

    useLayoutEffect(() => {
        if (highlight) card.current?.scrollIntoView({ block: 'nearest' });
    }, [highlight]);

    const open = (event: React.MouseEvent<HTMLDivElement>) => onOpen(transportUrl, event.currentTarget);
    const configure = () => platform.openExternal(getConfigureUrl(addon.transportUrl));
    const install = (event: React.MouseEvent<HTMLDivElement>) => {
        if (isLocked || isInstalled || configurationRequired) return;
        if (watchActivity) return open(event);
        core.transport.dispatch({ action: 'Ctx', args: { action: 'InstallAddon', args: addon } });
    };
    const options = [];
    if (configurable) options.push({ label: t('ADDON_CONFIGURE'), value: 'configure' });
    options.push({ label: copyLabel, value: 'copy' });
    if (canUninstall) options.push({
        label: t('ADDON_UNINSTALL'),
        value: 'uninstall',
        confirm: { label: t('DOWNLOADS_REMOVE_CONFIRM'), question: t('UNINSTALL_THIS_ADDON') },
    });
    const onSelect = ({ value }: { value: string }) => {
        if (value === 'configure') configure();
        if (value === 'copy') copy();
        if (value === 'uninstall' && canUninstall) {
            core.transport.dispatch({ action: 'Ctx', args: { action: 'UninstallAddon', args: localAddon ?? addon } });
        }
    };

    return (
        <div ref={card} className={classNames(styles['card'], { [styles['selected']]: selected, [styles['hit']]: highlight })}>
            <Button
                className={styles['face']}
                role={'button'}
                data-addon-url={transportUrl}
                aria-label={name}
                aria-haspopup={'dialog'}
                activateOnSpace
                onClick={open}
            />
            <AddonLogo className={styles['tile']} logo={manifest.logo} />
            <div className={styles['who']}>
                <span className={styles['name']}>{name}</span>
                <span className={styles['version']}>{t('ADDON_VERSION_SHORT', { version: manifest.version })}</span>
            </div>
            <div className={styles['meta']}>
                <span>{[official && t('ADDON_CATALOG_OFFICIAL'), metadata].filter(Boolean).join(' · ')}</span>
                {watchActivity &&
                    <span className={styles['watch']}>
                        <Icon className={styles['icon']} name={'eye'} />
                        {t('ADDON_WATCH_ACTIVITY', { defaultValue: 'Watch activity' })}
                    </span>
                }
            </div>
            <div className={styles['desc']}>{manifest.description}</div>
            <div className={styles['acts']}>
                {installedTab && isInstalled && isProtected &&
                    <span className={styles['status']}>
                        <Icon className={styles['icon']} name={'lock'} />
                        {t('STORAGE_PROTECTED')}
                    </span>
                }
                {!installedTab && isInstalled &&
                    <span className={classNames(styles['status'], styles['installed'])}>
                        <Icon className={styles['icon']} name={'checkmark'} />
                        {t('ADDON_INSTALLED')}
                    </span>
                }
                {!isInstalled && configurationRequired &&
                    <Button className={styles['pill']} role={'button'} activateOnSpace onClick={configure}>
                        {t('ADDON_CONFIGURE')}
                        <Icon className={styles['icon']} name={'open-in-browser'} />
                    </Button>
                }
                {!isInstalled && !configurationRequired &&
                    <Button
                        className={classNames(styles['pill'], styles['install'])}
                        role={'button'}
                        activateOnSpace
                        disabled={isLocked}
                        aria-disabled={isLocked}
                        tabIndex={isLocked ? -1 : 0}
                        data-gamepad-skip={isLocked || undefined}
                        onClick={isLocked ? undefined : install}
                    >
                        {t('ADDON_INSTALL')}
                    </Button>
                }
                {isInstalled && installedTab && configurable && !configurationRequired &&
                    <Button
                        className={styles['icon-button']}
                        role={'button'}
                        activateOnSpace
                        title={t('ADDON_CONFIGURE')}
                        aria-label={t('ADDON_CONFIGURE')}
                        onClick={configure}
                    >
                        <Icon className={styles['icon']} name={'settings'} />
                    </Button>
                }
                {options.length === 1 ?
                    <Button className={styles['icon-button']} role={'button'} activateOnSpace title={copyLabel} aria-label={copyLabel} onClick={copy}>
                        <Icon className={styles['icon']} name={copied ? 'checkmark' : 'link'} />
                    </Button>
                    :
                    routeActive && <CardMenu options={options} copied={copied} onSelect={onSelect} />
                }
            </div>
        </div>
    );
};

export default AddonCard;
