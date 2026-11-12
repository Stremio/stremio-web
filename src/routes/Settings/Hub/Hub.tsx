// Copyright (C) 2017-2026 Smart code 203358507

import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { interfaceLanguages, languageNames, usePlatform } from 'stremio/common';
import { Avatar, Button } from 'stremio/components';
import { useProfiles } from 'stremio/common/useProfiles';
import { SearchField } from '../components';
import { PAGES } from '../constants';
import useIdentity from '../useIdentity';
import isTraktAuthenticated from '../isTraktAuthenticated';
import type { SettingsGroup } from '../useSettingsPages';
import styles from './Hub.less';

const LANGUAGES_NAMES: Record<string, string> = languageNames;

type Props = {
    groups: SettingsGroup[],
    profile: Profile,
    streamingServer: StreamingServer,
    query: string,
    results: React.ReactNode,
    onQueryChange: (event: React.ChangeEvent<HTMLInputElement>) => void,
    onOpenPage: (event: React.MouseEvent<HTMLDivElement>) => void,
};

const Hub = ({ groups, profile, streamingServer, query, results, onQueryChange, onOpenPage }: Props) => {
    const { t } = useTranslation();
    const platform = usePlatform();

    const { name, avatarUrl, currentProfile } = useIdentity(profile);
    const { userProfiles } = useProfiles();
    const hubGroups = useMemo(() => {
        return groups
            .map((group) => ({ ...group, pages: group.pages.filter(({ id }) => id !== PAGES.ACCOUNT) }))
            .filter((group) => group.pages.length > 0);
    }, [groups]);

    const identitySummary = useMemo(() => {
        if (profile.auth === null) return t('SETTINGS_GUEST_HINT');
        if (currentProfile?.isMaster === false) return t('SETTINGS_PROFILE_ON_ACCOUNT');
        return profile.hasPremium ? t('USER_PROFILES_LABEL') : t('SETTINGS_PLAN_FREE');
    }, [t, profile.auth, profile.hasPremium, currentProfile?.isMaster]);

    const summaries = useMemo<Record<string, string | null>>(() => {
        const { settings } = profile;
        const interfaceLanguage = interfaceLanguages.find(({ codes }: { codes: string[] }) => codes.includes(settings.interfaceLanguage));
        const subtitlesLanguage = settings.subtitlesLanguage !== null ?
            LANGUAGES_NAMES[settings.subtitlesLanguage] ?? settings.subtitlesLanguage
            :
            t('NONE');

        const deviceSummary = () => {
            if (platform.shell.active) {
                return settings.hardwareDecoding ? t('SETTINGS_SUMMARY_HWDEC_ON') : t('SETTINGS_SUMMARY_HWDEC_OFF');
            }

            return settings.surroundSound ? t('SETTINGS_SUMMARY_SURROUND_ON') : t('SETTINGS_SUMMARY_SURROUND_OFF');
        };

        const streamingSummary = () => {
            switch (streamingServer.settings?.type) {
                case 'Ready': return t('SETTINGS_SUMMARY_SERVER_ONLINE');
                case 'Err': return t('SETTINGS_SUMMARY_SERVER_OFFLINE');
                default: return null;
            }
        };

        const contentSummary = () => {
            const groups = [
                ...(profile.hasPremium && currentProfile?.canManageAddons ? [t('ORGANIZE_CONTENT')] : []),
                ...(profile.hasPremium ? [t('SETTINGS_FILTER_STREAMS')] : []),
            ];

            return groups.length === 1 ? groups[0] : t('SETTINGS_SUMMARY_CONTENT');
        };

        return {
            [PAGES.INTERFACE]: interfaceLanguage?.name ?? settings.interfaceLanguage,
            [PAGES.CONTENT]: contentSummary(),
            [PAGES.PLAYER]: t('SETTINGS_SUMMARY_SUBTITLES', { language: subtitlesLanguage }),
            [PAGES.INTEGRATIONS]: isTraktAuthenticated(profile) ? t('SETTINGS_SUMMARY_TRAKT_CONNECTED') : t('SETTINGS_SUMMARY_INTEGRATIONS'),
            [PAGES.DEVICE]: deviceSummary(),
            [PAGES.STREAMING]: streamingSummary(),
            [PAGES.PROFILES]: t('SETTINGS_SUMMARY_PROFILES', { count: userProfiles?.length ?? 0 }),
            [PAGES.HELP]: t('SETTINGS_SUMMARY_HELP'),
        };
    }, [t, profile, currentProfile?.canManageAddons, userProfiles?.length, platform.shell.active, streamingServer.settings]);

    return (
        <div className={styles['hub']}>
            <Button
                className={styles['identity']}
                href={`#/settings/${PAGES.ACCOUNT}`}
                title={t('ACCOUNT')}
                data-page={PAGES.ACCOUNT}
                onClick={onOpenPage}
            >
                <Avatar className={styles['avatar']} src={avatarUrl} />
                <div className={styles['text']}>
                    <div className={styles['title']}>
                        {name}
                    </div>
                    <div className={styles['summary']}>{identitySummary}</div>
                </div>
                <Icon className={styles['chevron']} name={'chevron-forward'} />
            </Button>
            <SearchField className={styles['search']} value={query} onChange={onQueryChange} />
            {results}
            {
                !results && hubGroups.map((group) => (
                    <React.Fragment key={group.id}>
                        <div className={styles['label']}>{group.label}</div>
                        <div className={styles['card']}>
                            {
                                group.pages.map((page) => (
                                    <Button
                                        key={page.id}
                                        className={styles['row']}
                                        href={`#/settings/${page.id}`}
                                        title={page.label}
                                        data-page={page.id}
                                        onClick={onOpenPage}
                                    >
                                        <Icon className={styles['icon']} name={page.icon} />
                                        <div className={styles['text']}>
                                            <div className={styles['title']}>{page.label}</div>
                                            {
                                                summaries[page.id] &&
                                                    <div className={styles['summary']}>{summaries[page.id]}</div>
                                            }
                                        </div>
                                        <Icon className={styles['chevron']} name={'chevron-forward'} />
                                    </Button>
                                ))
                            }
                        </div>
                    </React.Fragment>
                ))
            }
        </div>
    );
};

export default Hub;
