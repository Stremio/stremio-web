// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import PinCode from 'stremio/components/PinCode';
import styles from './PinCodeModal.less';
import Image from 'stremio/components/Image';

type Props = {
    name: string,
    onChange: (value: string) => void,
    autoFocus: boolean,
};

const PinCodeModal = (props: Props) => {
    const { t } = useTranslation();

    return (
        <div className={styles['code-modal']}>
            <Image
                className={styles['avatar']}
                src={require('/images/default_avatar.png')}
            />
            <div className={styles['name']}>{props.name}</div>
            <div className={styles['title']}>{t('USER_PROFILES_ENTER_PIN')}</div>
            <PinCode onChange={props.onChange} autoFocus={props.autoFocus} />
        </div>
    )
    ;
};

export default PinCodeModal;
