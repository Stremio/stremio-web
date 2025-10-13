// Copyright (C) 2017-2025 Smart code 203358507

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import Image from '../Image';
import ModalDialog from '../ModalDialog';
import PinCodeModal from './PinCodeModal';
import styles from './UserProfile.less';

type Props = {
    id: string,
    name: string,
    avatar?: string | null,
    hasPin?: boolean,
    isMaster?: boolean,
    size?: 'large' | 'small',
    layout?: 'horizontal' | 'vertical',
    selected?: boolean,
    onClick?: () => void,
    shouldShowPinModal?: boolean,
};

const UserProfile = (props: Props) => {
    const { t } = useTranslation();
    const [pinModal, setPinModal] = useState(false);

    const avatar = React.useMemo(() => props.avatar ?? require('/images/default_avatar.png'), [props.avatar]);

    const shouldShowEditIcon = React.useMemo(() => props.layout === 'horizontal' && props.id !== 'add' && props.selected, [props]);

    // TODO: remove if we're going to use the default avatar
    const renderAvatarFallback = React.useCallback(() => (
        <div className={styles['avatar-placeholder']}>
            {props.name?.slice(0, 1).toUpperCase()}
        </div>
    ), []);

    const onClick = () => {
        if (props.hasPin && !pinModal) {
            setPinModal(true);
        }
        props.onClick && props.onClick();
    };

    const onChangePin = (value: string) => {
        console.log(value);
    };

    const onCloseRequest = () => {
        setPinModal(false);
    };

    if (props.id === 'add') return <div
        className={
            classNames(
                styles['user-profile'],
                { [styles['horizontal']]: props.layout === 'horizontal'},
                { [styles['selected']]: props.selected }
            )}
        onClick={onClick}
    >
        <div className={styles['avatar-placeholder']}>
            <Icon className={styles['add-icon']} name="add" />
        </div>
        <div className={styles['name-wrapper']}>
            <div className={styles['name']}>{props.name}</div>
        </div>
    </div>;

    return <div
        className={
            classNames(
                styles['user-profile'],
                { [styles['horizontal']]: props.layout === 'horizontal'},
                { [styles['selected']]: props.selected }
            )}
        onClick={onClick}
    >
        <Image
            className={styles['avatar']}
            src={avatar}
            alt={' '}
            renderFallback={renderAvatarFallback}
        />
        <div className={styles['name-wrapper']}>
            <div className={styles['name']}>
                {props.name}
            </div>
            {
                props.isMaster ?
                    <div className={styles['master']}>
                        Admin
                    </div>
                    : null
            }
        </div>
        { shouldShowEditIcon ? <Icon className={styles['edit-icon']} name="edit" /> : null }
        {
            props.shouldShowPinModal && props.hasPin && pinModal ?
                <ModalDialog
                    className={styles['profile-modal-container']}
                    onCloseRequest={onCloseRequest}
                >
                    <PinCodeModal name={props.name} avatar={props.avatar || ''} onChange={onChangePin} autoFocus />
                </ModalDialog>
                :
                null
        }
    </div>;
};

export default UserProfile;
