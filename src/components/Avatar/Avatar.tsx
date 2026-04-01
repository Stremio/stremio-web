// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import classnames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import useProfile from 'stremio/common/useProfile';
import styles from './Avatar.less';

type Props = {
    className?: string;
    style?: React.CSSProperties;
    src?: string | null;
    small?: boolean;
    children?: React.ReactNode;
    onClick?: () => void;
};

const AVATAR_FALLBACK = require('/assets/images/avatar_fallback.png');
const DEFAULT_AVATAR = require('/assets/images/default_avatar.png');

const Avatar = ({ className, style = {}, src, small, children, onClick }: Props) => {
    const { hasPremium } = useProfile();
    const onErrorSrc = hasPremium ? AVATAR_FALLBACK : DEFAULT_AVATAR;

    if (src) {
        return (
            <div
                className={classnames(styles['avatar'], className)}
                style={style}
                onClick={onClick}
            >
                <img className={styles['img']} src={src} onError={(e) => e.currentTarget.src = onErrorSrc } />
                {children}
            </div>
        );
    }

    return (
        <div
            className={classnames(styles['avatar'], styles['placeholder'], { [styles['small']]: small }, className)}
            style={style}
            onClick={onClick}
        >
            <Icon className={styles['icon']} name={'person-outline'} />
            {children}
        </div>
    );
};

export default Avatar;
