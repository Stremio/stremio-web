// Copyright (C) 2017-2025 Smart code 203358507

import React, { useState } from 'react';
import classnames from 'classnames';
import { useTranslation } from 'react-i18next';
import { Avatar, Button } from 'stremio/components';
import { getAvatarUrl } from 'stremio/common/useAvatar';
import styles from './Avatars.less';
import Icon from '@stremio/stremio-icons/react';

type Props = {
    selectedAvatar: number | null;
    onAvatarSelect: (avatarIdx: number) => () => void;
};

const avatarIndices = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

const Avatars = ({ selectedAvatar, onAvatarSelect }: Props) => {
    const { t } = useTranslation();
    const [collapsed, setCollapsed] = useState(true);

    return (
        <div className={styles['avatar-gallery']}>
            <div className={styles['header']}>
                <div className={styles['title']}>{t('USER_PROFILES_SELECT_AVATAR')}</div>
            </div>
            <div className={classnames(styles['content'], { [styles['collapsed']]: collapsed })}>
                {avatarIndices.map((idx) => (
                    <Avatar
                        key={idx}
                        className={classnames(styles['avatar'], { [styles['selected']]: selectedAvatar === idx })}
                        src={getAvatarUrl(idx)}
                        onClick={onAvatarSelect(idx)}
                    />
                ))}
                { collapsed && <div className={styles['fade-overlay']} /> }
            </div>
            <div className={classnames(styles['button-wrapper'], { [styles['collapsed']]: collapsed })}>
                <Button onClick={() => setCollapsed(!collapsed)}>
                    <Icon name={'chevron-up'} />
                </Button>
            </div>
        </div>
    );
};

export default Avatars;
