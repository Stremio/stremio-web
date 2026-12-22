// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import classNames from 'classnames';
import Image from 'stremio/components/Image';
import styles from './StreamBadge.less';

const renderNothing = () => null;

const StreamBadge = ({ image, icon, label }: StreamBadge) => {
    const badge = (
        <div className={classNames(styles['badge'], { [styles['icon-only']]: !label })} title={label}>
            {icon ? <Image className={styles['icon']} src={icon} alt={''} renderFallback={renderNothing} /> : null}
            {label ? <div className={styles['label']}>{label}</div> : null}
        </div>
    );

    return image ?
        <Image className={styles['image']} src={image} alt={label ?? ''} title={label} renderFallback={() => badge} />
        :
        badge;
};

export default StreamBadge;
