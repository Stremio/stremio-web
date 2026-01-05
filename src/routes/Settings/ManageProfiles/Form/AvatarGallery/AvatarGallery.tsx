// Copyright (C) 2017-2025 Smart code 203358507

import classNames from 'classnames';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Image } from 'stremio/components';
import styles from './AvatarGallery.less';

type Props = {
    selectedAvatar: number;
    onAvatarSelect: (idx: number) => () => void;
};

const AvatarGallery = ({ selectedAvatar, onAvatarSelect }: Props) => {
    const { t } = useTranslation();

    return (
        <div className={styles['avatar-gallery']}>
            <div className={styles['header']}>
                <div className={styles['title']}>{t('USER_PROFILES_SELECT_AVATAR')}</div>
            </div>
            <div className={styles['content']}>
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((idx) => (
                    <Image
                        key={idx}
                        className={classNames(styles['avatar'], { [styles['selected']]: selectedAvatar === idx })}
                        src={require(`/images/avatar-${idx}.png`)}
                        alt={' '}
                        onClick={onAvatarSelect(idx)}
                    />
                ))}
            </div>
        </div>
    );
};

export default AvatarGallery;

