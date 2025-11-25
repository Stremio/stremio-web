// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import { ModalDialog } from 'stremio/components';
import styles from './DeleteProfileModal.less';

type Props = {
    onCancel: () => void,
    profile: UserProfile,
    deleteProfile: (profileId: string) => void
};

const DeleteProfileModal = (props: Props) => {
    const { t } = useTranslation();

    const confirmDeletion = () => {
        props.deleteProfile(props.profile._id);
    };

    const modalButtons = React.useMemo(() => {
        return [
            {
                className: styles['cancel-button'],
                label: t('BUTTON_CANCEL'),
                props: {
                    onClick: props.onCancel
                }
            },
            {
                className: styles['delete-button'],
                label: t('BUTTON_DELETE'),
                props: {
                    onClick: confirmDeletion
                }
            }
        ];
    }, []);

    return (
        <ModalDialog
            className={styles['delete-profile-modal']}
            title={t('PREMIUM_DELETE_PROFILE_TITLE', { name: props.profile?.name })}
            buttons={modalButtons}
            onCloseRequest={props.onCancel}
        >
            <div className={styles['content']}>
                {t('PREMIUM_DELETE_CONFIRMATION')}
            </div>
        </ModalDialog>
    );
};

export default DeleteProfileModal;
