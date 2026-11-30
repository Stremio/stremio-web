// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import classnames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import { useAvatar } from 'stremio/common/useAvatar';
import Image from 'stremio/components/Image';
import styles from './Avatar.less';

type Props = {
    className?: string;
    style?: React.CSSProperties;
    src?: string | null;
    small?: boolean;
    children?: React.ReactNode;
    onClick?: () => void;
};

const Avatar = ({ className, style = {}, src, small, children, onClick }: Props) => {
    const { avatarUrl: fallbackSrc } = useAvatar({});

    if (src) {
        return (
            <div
                className={classnames(styles['avatar'], className)}
                style={style}
                onClick={onClick}
            >
                <Image className={styles['img']} src={src} fallbackSrc={fallbackSrc ?? undefined} alt={''} />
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
