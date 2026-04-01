// Copyright (C) 2017-2025 Smart code 203358507

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Avatar, BottomSheet, ModalDialog, PinCodeModal } from 'stremio/components';
import { useAvatar } from 'stremio/common/useAvatar';
import classNames from 'classnames';
import styles from './Profile.less';

const MOBILE_BREAKPOINT = 768;

type Props = UserProfile & {
    onClick: (profileId?: string, pin?: string) => void;
};

const Profile = (props: Props) => {
    const { t } = useTranslation();
    const [pinModal, setPinModal] = useState(false);
    const [isMobileViewport, setIsMobileViewport] = useState(window.innerWidth < MOBILE_BREAKPOINT);

    useEffect(() => {
        const handleResize = () => {
            setIsMobileViewport(window.innerWidth < MOBILE_BREAKPOINT);
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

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
                props.hasPin && pinModal && !isMobileViewport ?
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
            <BottomSheet title='Input Pin' show={props.hasPin && pinModal && isMobileViewport} onClose={onCloseRequest}>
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
