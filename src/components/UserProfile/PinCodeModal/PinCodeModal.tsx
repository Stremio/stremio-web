// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import PinCode from 'stremio/components/PinCode';
import styles from './PinCodeModal.less';
import Image from 'stremio/components/Image';

type Props = {
    name: string,
    avatar: string,
    onChange: (value: string) => void,
    autoFocus: boolean,
};

const PinCodeModal = (props: Props) => {
    const avatar = React.useMemo(() => props.avatar !== '' ? props.avatar : require('/images/default_avatar.png'), [props.avatar]);

    // TODO: remove if we're going to use the default avatar
    const renderAvatarFallback = React.useCallback(() => (
        <div className={styles['avatar-placeholder']}>
            {props.name?.slice(0, 1).toUpperCase()}
        </div>
    ), []);

    return <div className={styles['code-modal']}>
        <Image
            className={styles['avatar']}
            src={avatar}
            renderFallback={renderAvatarFallback}
        />
        <div className={styles['name']}>{props.name}</div>
        <div className={styles['title']}>Enter 4-digit PIN</div>
        <PinCode onChange={props.onChange} autoFocus={props.autoFocus} />
    </div>;
};

export default PinCodeModal;
