// Copyright (C) 2017-2025 Smart code 203358507

import React, { useCallback, useMemo, useRef, useState } from 'react';
import classnames from 'classnames';
import { useTranslation } from 'react-i18next';
import { useBinaryState, useToast } from 'stremio/common';
import { Avatar, Button, TextInput } from 'stremio/components';
import ModalDialog from 'stremio/components/ModalDialog';
import { getAvatarUrl, getGravatarUrl, hashGravatarEmail } from 'stremio/common/useAvatar';
import styles from './Avatars.less';
import Icon from '@stremio/stremio-icons/react';

type Props = {
    selectedAvatar: number | null;
    selectedGravatarHash: string | null;
    defaultGravatarEmail?: string;
    onAvatarSelect: (avatarIdx: number) => () => void;
    onGravatarSelect: (hash: string) => void;
};

const avatarIndices = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

const gravatarExists = (url: string) => new Promise<boolean>((resolve) => {
    const image = new Image();
    image.onload = () => resolve(true);
    image.onerror = () => resolve(false);
    image.src = url;
});

const Avatars = ({ selectedAvatar, selectedGravatarHash, defaultGravatarEmail, onAvatarSelect, onGravatarSelect }: Props) => {
    const { t } = useTranslation();
    const toast = useToast();
    const [collapsed, setCollapsed] = useState(true);
    const [gravatarDialogOpen, openGravatarDialog, closeGravatarDialog] = useBinaryState(false);
    const emailInputRef = useRef<HTMLInputElement>(null);
    const gravatarUrl = getGravatarUrl(selectedGravatarHash);

    const showGravatarError = useCallback((messageKey: string) => {
        toast.show({
            type: 'error',
            title: t('USER_PROFILES_SELECT_GRAVATAR'),
            message: t(messageKey),
            timeout: 4000,
        });
    }, [toast, t]);

    const selectGravatar = useCallback(async () => {
        const input = emailInputRef.current;
        if (!input?.checkValidity()) {
            showGravatarError('INVALID_EMAIL');
            return;
        }

        try {
            const hash = await hashGravatarEmail(input.value);
            const url = getGravatarUrl(hash);
            if (url && await gravatarExists(url)) {
                onGravatarSelect(hash);
                closeGravatarDialog();
            } else {
                showGravatarError('USER_PROFILES_GRAVATAR_NOT_FOUND');
            }
        } catch {
            showGravatarError('GENERIC_ERROR_MESSAGE');
        }
    }, [closeGravatarDialog, onGravatarSelect, showGravatarError]);

    const gravatarDialogButtons = useMemo(() => [
        {
            className: styles['cancel-button'],
            label: t('BUTTON_CANCEL'),
            props: {
                onClick: closeGravatarDialog,
            },
        },
        {
            label: t('SELECT'),
            props: {
                onClick: selectGravatar,
            },
        },
    ], [closeGravatarDialog, selectGravatar, t]);

    return (
        <div className={styles['avatar-gallery']}>
            <div className={styles['header']}>
                <div className={styles['title']}>{t('USER_PROFILES_SELECT_AVATAR')}</div>
            </div>
            <div className={classnames(styles['content'], { [styles['collapsed']]: collapsed })}>
                {
                    gravatarUrl ?
                        <Avatar
                            className={classnames(styles['avatar'], styles['gravatar'], styles['selected'])}
                            src={gravatarUrl}
                            onClick={openGravatarDialog}
                        />
                        :
                        <Button
                            className={classnames(styles['avatar'], styles['gravatar'])}
                            title={'Gravatar'}
                            onClick={openGravatarDialog}
                        >
                            <span>G</span>
                        </Button>
                }
                {avatarIndices.map((idx) => (
                    <Avatar
                        key={idx}
                        className={classnames(styles['avatar'], { [styles['selected']]: !selectedGravatarHash && selectedAvatar === idx })}
                        src={getAvatarUrl(idx)}
                        onClick={onAvatarSelect(idx)}
                    />
                ))}
            </div>
            <div className={classnames(styles['button-wrapper'], { [styles['collapsed']]: collapsed })}>
                <Button aria-expanded={!collapsed} title={t('USER_PROFILES_SELECT_AVATAR')} onClick={() => setCollapsed(!collapsed)}>
                    <Icon name={'chevron-up'} />
                </Button>
            </div>
            {
                gravatarDialogOpen ?
                    <ModalDialog className={styles['gravatar-modal-container']} title={t('USER_PROFILES_SELECT_GRAVATAR')} buttons={gravatarDialogButtons} onCloseRequest={closeGravatarDialog}>
                        <div className={styles['gravatar-dialog']}>
                            <div className={styles['gravatar-label']}>{t('EMAIL')}</div>
                            <TextInput
                                ref={emailInputRef}
                                className={styles['gravatar-input']}
                                type={'email'}
                                required={true}
                                placeholder={t('EMAIL')}
                                defaultValue={defaultGravatarEmail}
                                data-autofocus={true}
                                onSubmit={selectGravatar}
                            />
                        </div>
                    </ModalDialog>
                    : null
            }
        </div>
    );
};

export default Avatars;
