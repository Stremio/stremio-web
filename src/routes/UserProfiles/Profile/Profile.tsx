// Copyright (C) 2017-2025 Smart code 203358507

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { Avatar, BottomSheet, PinCodeModal, SupporterBadge } from 'stremio/components';
import ModalDialog from 'stremio/components/ModalDialog';
import useToast from 'stremio/common/Toast/useToast';
import { useAvatar } from 'stremio/common/useAvatar';
import classNames from 'classnames';
import styles from './Profile.less';

const MOBILE_BREAKPOINT = 768;

type Props = UserProfile & {
    unavailable: boolean;
    onClick: (profileId?: string, pin?: string) => void;
};

const Profile = (props: Props) => {
    const { t } = useTranslation();
    const toast = useToast();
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
        profileGravatar: props.gravatar,
    });

    const onClick = () => {
        if (props.locked) {
            return;
        }
        if (props.unavailable) {
            toast.show({ type: 'info', title: t('NOTIFICATION_OFFLINE'), timeout: 4000 });
            return;
        }
        if (props.selected && !props.hasPin) {
            props.onClick(props._id);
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
            className={classNames(styles['profile'], { [styles['selected']]: props.selected, [styles['locked']]: props.locked || props.unavailable })}
            onClick={onClick}
        >
            <div className={styles['avatar-wrapper']}>
                <Avatar src={avatarUrl} className={styles['avatar']} small />
                {
                    props.hasPin ?
                        <div className={styles['lock-badge']}>
                            <Icon className={styles['lock-icon']} name={'lock'} />
                        </div>
                        : null
                }
            </div>
            <div className={styles['content']}>
                <div className={styles['header']}>{props.name}</div>
                {
                    props.locked ?
                        <SupporterBadge className={styles['supporter-badge']} size={'icon-only'} />
                        : null
                }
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
            <BottomSheet title='Input Pin' show={props.hasPin && pinModal && isMobileViewport} onCloseRequest={onCloseRequest} closeOnContentClick={false}>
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
