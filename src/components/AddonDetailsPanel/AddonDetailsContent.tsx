// Copyright (C) 2017-2026 Smart code 203358507

import React, { useLayoutEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { deepEqual } from 'fast-equals';
import { useCore } from 'stremio/core';
import { withCoreSuspender } from 'stremio/common/CoreSuspender';
import useProfile from 'stremio/common/useProfile';
import { useProfiles } from 'stremio/common/useProfiles';
import { usePlatform } from 'stremio/common/Platform';
import useAddonDetails, { loadAddonDetails } from './useAddonDetails';
import { getConfigureUrl, normalizeAddonUrl } from './addonUrl';
import useCopyAddonLink from './useCopyAddonLink';
import receivesWatchActivity from './receivesWatchActivity';
import type { ViewProps } from './AddonDetailsView';

type Props = {
    transportUrl: string,
    onSnapshot: (view: ViewProps) => void,
    onEditUrl?: (url: string) => void,
    onInstall?: (url: string) => void,
    onCloseRequest: () => void,
};

const AddonDetailsContent = ({ transportUrl, onSnapshot, onEditUrl, onInstall, onCloseRequest }: Props) => {
    const { t } = useTranslation();
    const core = useCore();
    const profile = useProfile();
    const { currentProfile, userProfiles } = useProfiles();
    const platform = usePlatform();
    const { selected, remoteAddon: descriptor, localAddon } = useAddonDetails(transportUrl);
    const [watchActivityTrusted, setWatchActivityTrusted] = useState(false);
    const [applyForAll, setApplyForAll] = useState(false);
    const [previousVersion, setPreviousVersion] = useState<string | null>(null);
    const [retrying, setRetrying] = useState(false);
    const url = normalizeAddonUrl(transportUrl);
    const content = descriptor?.content;
    const remoteAddon = content?.type === 'Ready' ? content.content : null;
    const addon = remoteAddon ?? localAddon;
    const { copied, copy } = useCopyAddonLink(addon?.transportUrl ?? transportUrl);

    const getView = (): ViewProps => {
        const title = t('ADDON_ADDON');
        if (!url || normalizeAddonUrl(selected?.transportUrl) !== url || !content || content.type === 'Loading' ||
            (remoteAddon && normalizeAddonUrl(remoteAddon.transportUrl) !== url) ||
            (localAddon && normalizeAddonUrl(localAddon.transportUrl) !== url) || retrying) {
            return { state: 'loading', title, transportUrl };
        }

        if (content.type === 'Err' && !localAddon) {
            const retry = () => {
                if (retrying) return;
                setRetrying(true);
                core.transport.dispatch(loadAddonDetails(transportUrl), 'addon_details').finally(() => setRetrying(false));
            };
            const error = content.content;
            return {
                state: 'error', title, transportUrl, retry,
                message: typeof error === 'string' ? error : error.message,
                edit: onEditUrl && (() => onEditUrl(transportUrl)),
            };
        }

        if (!addon) return { state: 'loading', title, transportUrl };
        const addonsLocked = Boolean(profile.addonsLocked || currentProfile?.canManageAddons === false);
        const isProtected = Boolean(localAddon?.flags?.protected || remoteAddon?.flags?.protected);
        const canInstallAddon = remoteAddon !== null && !remoteAddon.manifest.behaviorHints?.configurationRequired;
        const canUpgradeAddon = canInstallAddon && localAddon !== null && localAddon.transportUrl === remoteAddon.transportUrl &&
            !isProtected && !addonsLocked && !deepEqual(localAddon.manifest, remoteAddon.manifest);
        const upgraded = previousVersion !== null && localAddon !== null && remoteAddon !== null &&
            localAddon.transportUrl === remoteAddon.transportUrl && deepEqual(localAddon.manifest, remoteAddon.manifest);
        const canToggleAddon = localAddon !== null || canInstallAddon;
        const canApplyForAll = profile.features.profiles && currentProfile?.isMaster && userProfiles.length > 1 &&
            canToggleAddon && !isProtected && !addonsLocked;
        const all = Boolean(canApplyForAll && applyForAll);
        const requiresTrust = canInstallAddon && receivesWatchActivity(remoteAddon.manifest) &&
            (!localAddon || (canUpgradeAddon && !receivesWatchActivity(localAddon.manifest)));
        const disabled = addonsLocked || (requiresTrust && !watchActivityTrusted);

        const install = () => {
            if (disabled || localAddon || !canInstallAddon) return;
            onInstall?.(remoteAddon.transportUrl);
            core.transport.dispatch({
                action: 'Ctx',
                args: { action: all ? 'InstallAddonAllProfiles' : 'InstallAddon', args: remoteAddon },
            });
            onCloseRequest();
        };
        const uninstall = () => {
            if (!localAddon || isProtected || addonsLocked) return;
            core.transport.dispatch({
                action: 'Ctx',
                args: { action: all ? 'UninstallAddonAllProfiles' : 'UninstallAddon', args: localAddon },
            });
            onCloseRequest();
        };
        const upgrade = () => {
            if (disabled || !canUpgradeAddon) return;
            setPreviousVersion(localAddon.manifest.version);
            core.transport.dispatch({
                action: 'Ctx',
                args: { action: 'UpgradeAddon', args: { ...remoteAddon, flags: localAddon.flags } },
            });
        };

        const official = Boolean(localAddon?.flags?.official || remoteAddon?.flags?.official);
        return {
            state: 'ready',
            title: official ? t('ADDON_OFFICIAL_LABEL', { defaultValue: 'Official addon' }) :
                t('ADDON_COMMUNITY_LABEL', { defaultValue: 'Community addon' }),
            transportUrl: addon.transportUrl, addon, official, isProtected, copied, copy, disabled, all,
            version: localAddon?.manifest.version ?? addon.manifest.version,
            protectedInstalled: Boolean(localAddon && isProtected),
            configure: addon.manifest.behaviorHints?.configurable ?
                () => platform.openExternal(getConfigureUrl(addon.transportUrl)) : undefined,
            install: !localAddon && canInstallAddon ? install : undefined,
            uninstall: localAddon && !isProtected && !addonsLocked ? uninstall : undefined,
            update: (canUpgradeAddon || upgraded) && !isProtected && !addonsLocked ? {
                from: previousVersion ?? localAddon.manifest.version, upgraded, upgrade,
            } : undefined,
            trust: (requiresTrust || (upgraded && watchActivityTrusted)) && !addonsLocked ?
                { checked: watchActivityTrusted, change: setWatchActivityTrusted } : undefined,
            profiles: canApplyForAll ? { checked: all, change: setApplyForAll } : undefined,
        };
    };

    const view = getView();
    useLayoutEffect(() => onSnapshot(view), [onSnapshot, view]);

    return null;
};

export default React.memo(withCoreSuspender(AddonDetailsContent));
