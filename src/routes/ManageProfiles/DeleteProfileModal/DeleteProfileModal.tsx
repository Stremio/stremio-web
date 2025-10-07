// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import { ModalDialog } from 'stremio/components';
import styles from './DeleteProfileModal.less';

type Props = {
    onCancel: () => void,
    profile?: {
        id: string,
        name: string
    }
};

const DeleteProfileModal = (props: Props) => {
    const { t } = useTranslation();

    const confirmDeletion = React.useCallback(() => {
        console.log(`Deleting profile ${props.profile?.name}`);
    }, [props.profile]);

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
                label: t('DELETE'),
                props: {
                    onClick: confirmDeletion
                }
            }
        ];
    }, [confirmDeletion]);

    return <ModalDialog
        className={styles['delete-profile-modal']}
        title={`Deleting profile ${props.profile?.name}`}
        buttons={modalButtons}
        onCloseRequest={props.onCancel}
    >
        <div className={styles['content']}>
            Are you sure you want to delete this profile?
        </div>
    </ModalDialog>;
};

export default DeleteProfileModal;
