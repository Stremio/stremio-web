// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import classNames from 'classnames';
import { useTranslation } from 'react-i18next';
import { Avatar } from 'stremio/components';
import { getAvatarUrl } from 'stremio/common/useAvatar';
import styles from './Avatars.less';

type Props = {
    selectedAvatar: number | null;
    onAvatarSelect: (avatarIdx: number) => () => void;
};

const avatarIndices = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

const Avatars = ({ selectedAvatar, onAvatarSelect }: Props) => {
    const { t } = useTranslation();

    return (
        <div className={styles['avatar-gallery']}>
            <div className={styles['header']}>
                <div className={styles['title']}>{t('USER_PROFILES_SELECT_AVATAR')}</div>
            </div>
            <div className={styles['content']}>
                {avatarIndices.map((idx) => (
                    <Avatar
                        key={idx}
                        className={classNames(styles['avatar'], { [styles['selected']]: selectedAvatar === idx })}
                        src={getAvatarUrl(idx)}
                        onClick={onAvatarSelect(idx)}
                    />
                ))}
            </div>
        </div>
    );
};

export default Avatars;
