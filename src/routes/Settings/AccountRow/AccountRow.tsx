// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import classNames from 'classnames';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { Avatar, Button } from 'stremio/components';
import { PAGES } from '../constants';
import useIdentity from '../useIdentity';
import styles from './AccountRow.less';

type Props = {
    className?: string,
    profile: Profile,
    card?: boolean,
    selected?: boolean,
    onClick?: (event: React.MouseEvent<HTMLDivElement>) => void,
};

const AccountRow = ({ className, profile, card, selected, onClick }: Props) => {
    const { t } = useTranslation();

    const { avatarUrl, currentProfile, usesProfiles } = useIdentity(profile);
    const guest = profile.auth === null;
    const member = currentProfile?.isMaster === false;

    const label = () => {
        if (profile.auth === null) return { title: t('SETTINGS_ACCOUNT_GUEST'), caption: t('SETTINGS_ACCOUNT_LOG_IN_SIGN_UP') };
        const caption = member ? t('SETTINGS_PROFILE_ON_ACCOUNT') : profile.auth.user.email;
        if (usesProfiles && currentProfile?.name) return { title: currentProfile.name, caption };
        return { title: t('ACCOUNT'), caption };
    };

    const { title, caption } = label();

    return (
        <Button
            className={classNames(className, styles['account-row'], { [styles['card']]: card, [styles['selected']]: selected })}
            href={guest ? '#/intro' : `#/settings/${PAGES.ACCOUNT}`}
            title={profile.auth === null || member ? title : profile.auth.user.email}
            data-page={guest ? undefined : PAGES.ACCOUNT}
            aria-current={selected ? 'page' : undefined}
            onClick={guest ? undefined : onClick}
        >
            <Avatar className={styles['avatar']} src={avatarUrl} />
            <div className={styles['text']}>
                <div className={styles['title']}>{title}</div>
                <div className={styles['caption']}>{caption}</div>
            </div>
            <Icon className={styles['chevron']} name={'chevron-forward'} />
        </Button>
    );
};

export default AccountRow;
