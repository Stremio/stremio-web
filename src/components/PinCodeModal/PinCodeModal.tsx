// Copyright (C) 2017-2025 Smart code 203358507

import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import PinCode from 'stremio/components/PinCode';
import styles from './PinCodeModal.less';
import Avatar from 'stremio/components/Avatar';

type Props = {
    name: string,
    avatar?: string | null,
    onChange: (value: string) => void,
    autoFocus: boolean,
};

const PinCodeModal = (props: Props) => {
    const { t } = useTranslation();
    const [value, setValue] = useState<string[]>(['', '', '', '']);

    const onChange = useCallback((value: string[]) => {
        setValue(value);
        props.onChange(value.join(''));
    }, [props.onChange]);

    return (
        <div className={styles['code-modal']}>
            <Avatar
                className={styles['avatar']}
                src={props.avatar}
            />
            <div className={styles['name']}>{props.name}</div>
            <div className={styles['title']}>{t('USER_PROFILES_ENTER_PIN')}</div>
            <PinCode value={value} onChange={onChange} autoFocus={props.autoFocus} />
        </div>
    );
};

export default PinCodeModal;
