// Copyright (C) 2017-2025 Smart code 203358507

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { usePlatform } from 'stremio/common/Platform';
import { Avatar, BottomSheet, ModalDialog, PinCodeModal } from 'stremio/components';
import { useAvatar } from 'stremio/common/useAvatar';
import classNames from 'classnames';
import styles from './Profile.less';

type Props = UserProfile & {
    onClick: (profileId?: string, pin?: string) => Promise<void>;
};

const Profile = (props: Props) => {
    const { t } = useTranslation();
    const platform = usePlatform();
    const [pinModal, setPinModal] = useState(false);

    const { avatarUrl } = useAvatar({
        profileAvatar: props.avatar,
    });

    // this needs to be refactored too many ifs
    // new action from core will always take the id and pin if needed
    const onClick = () => {
        if (props.selected && !props.hasPin) {
            window.location.replace('#/');
            return;
        }
        if (props.hasPin) {
            !pinModal && setPinModal(true);
        } else {
            props.isMaster ? props.onClick() : props.onClick(props._id);
        }
    };

    const onChange = (value: string) => {
        const pinCode = value.trim();
        if (pinCode.length === 4) {
            props.onClick(props._id, pinCode);
            setPinModal(false);
        }
    };

    const onCloseRequest = () => {
        setPinModal(false);
    };

    return (
        <div
            className={classNames(styles['profile'], { [styles['selected']]: props.selected })}
            onClick={onClick}
        >
            <Avatar src={avatarUrl} className={styles['avatar']} small />
            <div className={styles['content']}>
                <div className={styles['header']}>{props.name}</div>
                {
                    props.isMaster ?
                        <div className={styles['label']}>{t('USER_PROFILES_ADMIN')}</div>
                        : null
                }
            </div>
            {
                props.hasPin && pinModal && !platform.isMobile ?
                    <ModalDialog className={styles['profile-modal-container']} onCloseRequest={onCloseRequest}>
                        <PinCodeModal
                            name={props.name}
                            avatar={avatarUrl}
                            onChange={onChange}
                            autoFocus
                        />
                    </ModalDialog>
                    : null
            }
            <BottomSheet title='Input Pin' show={props.hasPin && pinModal && platform.isMobile} onClose={onCloseRequest}>
                <PinCodeModal
                    name={props.name}
                    avatar={avatarUrl}
                    onChange={onChange}
                    autoFocus
                />
            </BottomSheet>
        </div>
    );
};

export default Profile;
