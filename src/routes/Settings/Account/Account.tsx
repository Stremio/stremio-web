// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useCore } from 'stremio/core';
import { useProfiles } from 'stremio/common/useProfiles';
import { Avatar, SupporterBadge } from 'stremio/components';
import { Group, Row, RowButton } from '../components';
import useIdentity from '../useIdentity';
import useInstalled from '../useInstalled';
import styles from './Account.less';

type Props = {
    profile: Profile,
    dataExport: {
        loading: boolean,
        start: () => void,
    },
};

export const ACCOUNT_SETTINGS_URL ='https://www.stremio.com/acc-settings';

const Account = ({ profile, dataExport }: Props) => {
    const { t } = useTranslation();
    const core = useCore();
    const installed = useInstalled();
    const { userProfiles } = useProfiles();

    const { name, avatarUrl, currentProfile, usesProfiles } = useIdentity(profile);
    const multi = (userProfiles?.length ?? 0) > 1;
    const switchable = usesProfiles && multi;
    const admin = currentProfile?.isMaster !== false;

    const onLogout = useCallback(() => {
        core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'Logout'
            }
        });
    }, []);

    const identityHint = () => {
        if (profile.auth === null) return t('SETTINGS_ACCOUNT_GUEST_HINT');
        if (!admin) return installed ? t('SETTINGS_ACCOUNT_MEMBER_HINT_ON_DEVICE') : t('SETTINGS_ACCOUNT_MEMBER_HINT_IN_BROWSER');
        if (multi) return installed ? t('SETTINGS_LOG_OUT_ALL_PROFILES_ON_DEVICE') : t('SETTINGS_LOG_OUT_ALL_PROFILES_IN_BROWSER');
        return null;
    };

    const hint = identityHint();

    return (
        <React.Fragment>
            <Group>
                <div className={styles['identity']}>
                    <Avatar className={styles['avatar']} src={avatarUrl} />
                    <div className={styles['text']}>
                        {
                            profile.hasPremium &&
                                <SupporterBadge />
                        }
                        <div className={styles['name']} title={name}>
                            {name}
                        </div>
                        {
                            hint &&
                                <div className={styles['hint']}>{hint}</div>
                        }
                    </div>
                    {
                        profile.auth !== null ?
                            <div className={styles['actions']}>
                                {
                                    switchable &&
                                        <RowButton icon={'replay'} label={t('USER_PROFILES_SWITCH_PROFILE')} href={'#/user-profiles'} />
                                }
                                <RowButton icon={'exit'} label={t('LOG_OUT')} onClick={onLogout} />
                            </div>
                            :
                            <RowButton variant={'primary'} label={`${t('LOG_IN')} / ${t('SIGN_UP')}`} href={'#/intro'} />
                    }
                </div>
            </Group>
            {
                profile?.auth?.user && admin &&
                    <Group title={t('SETTINGS_GROUP_PLAN_SECURITY')}>
                        <Row
                            rowId={'plan'}
                            label={profile.hasPremium ? t('SETTINGS_PLAN_SUPPORTERS') : t('SETTINGS_PLAN_FREE')}
                            description={profile.hasPremium ? t('SETTINGS_PLAN_SUPPORTERS_DESC') : t('SETTINGS_PLAN_FREE_DESC')}
                            stackOnPhone={true}
                        >
                            <RowButton
                                label={profile.hasPremium ? t('SETTINGS_MANAGE_SUBSCRIPTION') : t('SETTINGS_ACCOUNT_SETTINGS')}
                                href={ACCOUNT_SETTINGS_URL}
                                external={true}
                            />
                        </Row>
                        {
                            profile.auth.user.email &&
                                <Row rowId={'password'} label={t('PASSWORD')} description={t('SETTINGS_PASSWORD_DESC')} stackOnPhone={true}>
                                    <RowButton
                                        label={t('SETTINGS_CHANGE_PASSWORD')}
                                        href={`https://www.strem.io/reset-password/${profile.auth.user.email}`}
                                        external={true}
                                    />
                                </Row>
                        }
                    </Group>
            }
            {
                profile?.auth?.user &&
                    <Group title={t('SETTINGS_GROUP_YOUR_DATA')}>
                        <Row
                            rowId={'export'}
                            label={t('SETTINGS_DATA_EXPORT')}
                            description={multi ? t('SETTINGS_DATA_EXPORT_PROFILE_DESC', { name: currentProfile?.name ?? '' }) : t('WEBSITE_DATA_EXPORT_DESCRIPTION')}
                            stackOnPhone={true}
                        >
                            <RowButton label={t('SETTINGS_DATA_EXPORT_BUTTON')} disabled={dataExport.loading} onClick={dataExport.start} />
                        </Row>
                    </Group>
            }
            {
                profile?.auth?.user && admin &&
                    <Group className={styles['danger']}>
                        <Row
                            rowId={'deletion'}
                            label={t('SETTINGS_ACCOUNT_DELETION')}
                            description={profile.hasPremium ? t('SETTINGS_ACCOUNT_DELETION_SUPPORTERS_DESC') : t('SETTINGS_ACCOUNT_DELETION_DESC')}
                            stackOnPhone={true}
                        >
                            <RowButton
                                variant={'danger'}
                                label={t('SETTINGS_DELETE_ACCOUNT')}
                                href={ACCOUNT_SETTINGS_URL}
                                external={true}
                            />
                        </Row>
                    </Group>
            }
        </React.Fragment>
    );
};

export default Account;
