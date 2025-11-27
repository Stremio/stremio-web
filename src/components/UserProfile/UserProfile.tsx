// Copyright (C) 2017-2025 Smart code 203358507

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import { usePlatform } from 'stremio/common/Platform';
import BottomSheet from '../BottomSheet';
import Image from '../Image';
import ModalDialog from '../ModalDialog';
import PinCodeModal from './PinCodeModal';
import styles from './UserProfile.less';

type Props = UserProfile & {
    onClick: (profileId?: string, pin?: string) => Promise<void>;
};

const UserProfile = (props: Props) => {
    const { t } = useTranslation();
    const platform = usePlatform();
    const [pinModal, setPinModal] = useState(false);

    const onClick = () => {
        if (props.hasPin && !pinModal) {
            setPinModal(true);
        } else if (props.isMaster) {
            props.onClick();
        } else {
            props.onClick(props._id);
        }
    };

    const onChange = (value: string) => {
        if (value.length === 4) {
            props.onClick(props._id, value);
            setPinModal(false);
        }
    };

    const onCloseRequest = () => {
        setPinModal(false);
    };

    return (
        <div
            className={classNames(styles['user-profile'], { [styles['selected']]: props.selected })}
            onClick={onClick}
        >
            <Image className={styles['avatar']} src={require('/images/default_avatar.png')} />
            <div className={styles['name-wrapper']}>
                <div className={styles['name']}>{props.name}</div>
                {
                    props.isMaster ?
                        <div className={styles['master']}>{t('PREMIUM_ADMIN')}</div>
                        : null
                }
            </div>
            {
                props.hasPin && pinModal && !platform.isMobile ?
                    <ModalDialog className={styles['profile-modal-container']} onCloseRequest={onCloseRequest}>
                        <PinCodeModal
                            name={props.name}
                            onChange={onChange}
                            autoFocus
                        />
                    </ModalDialog>
                    : null
            }
            <BottomSheet show={props.hasPin && pinModal && platform.isMobile} onClose={onCloseRequest}>
                <PinCodeModal
                    name={props.name}
                    onChange={onChange}
                    autoFocus
                />
            </BottomSheet>
        </div>
    );
};

export default UserProfile;
