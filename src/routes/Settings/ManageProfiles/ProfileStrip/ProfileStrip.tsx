// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback } from 'react';
import classNames from 'classnames';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { Button, SupporterBadge } from 'stremio/components';
import ProfileCard from './ProfileCard';
import styles from './ProfileStrip.less';

type Props = {
    profiles: UserProfile[],
    selected: string,
    canAdd: boolean,
    addLocked: boolean,
};

const ProfileStrip = ({ profiles, selected, canAdd, addLocked }: Props) => {
    const { t } = useTranslation();
    const navigate = useNavigate();

    const onSelect = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
            return;
        }

        event.preventDefault();
        navigate(`/settings/manage-profiles/${event.currentTarget.dataset.profile}`, { replace: true });
    }, [navigate]);

    return (
        <nav className={styles['strip']} aria-label={t('USER_PROFILES_MANAGE_PROFILES')}>
            {
                profiles.map((profile) => (
                    <ProfileCard key={profile._id} profile={profile} selected={profile._id === selected} onSelect={onSelect} />
                ))
            }
            {
                canAdd &&
                    <Button
                        className={classNames(styles['card'], { [styles['selected']]: selected === 'add', [styles['locked']]: addLocked })}
                        href={'#/settings/manage-profiles/add'}
                        title={t('USER_PROFILES_ADD_PROFILE')}
                        aria-current={selected === 'add' ? 'page' : undefined}
                        data-profile={'add'}
                        onClick={onSelect}
                    >
                        <div className={styles['add']}>
                            <Icon className={styles['icon']} name={'add'} />
                        </div>
                        <div className={styles['name']}>{t('USER_PROFILES_ADD_PROFILE')}</div>
                        <div className={styles['role']}>
                            {addLocked ? <SupporterBadge size={'icon-only'} /> : null}
                        </div>
                    </Button>
            }
        </nav>
    );
};

export default ProfileStrip;
