// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useProfile } from 'stremio/common';
import { useProfiles } from 'stremio/common/useProfiles';
import { MultiselectMenu, PinCode } from 'stremio/components';
import { Group, Row, RowButton } from '../../components';
import useInstalled from '../../useInstalled';
import useProfileLockTimeout from '../useProfileLockTimeout';
import styles from './Security.less';

type Props = {
    addMode: boolean,
    hasPin: boolean,
    pin: string[],
    confirmPin: string[],
    onPinChange: (value: string[]) => void,
    onConfirmPinChange: (value: string[]) => void,
    onSave: () => boolean,
    onRemove: () => void,
    onCancel: () => void,
};

const Security = ({ addMode, hasPin, pin, confirmPin, onPinChange, onConfirmPinChange, onSave, onRemove, onCancel }: Props) => {
    const { t } = useTranslation();
    const account = useProfile();
    const { userProfiles } = useProfiles();
    const installed = useInstalled();
    const profileLockTimeoutSelect = useProfileLockTimeout(account);
    const [open, setOpen] = useState(false);

    const complete = pin.join('').length === 4 && confirmPin.join('').length === 4;
    const setLabel = hasPin && !addMode ? t('USER_PROFILES_CHANGE_PIN') : t('USER_PROFILES_SET_PIN');

    const description = () => {
        if (addMode) return t('SETTINGS_PIN_OPTIONAL');
        return hasPin ? t('SETTINGS_PIN_LOCKED') : t('USER_PROFILES_SET_PIN_DESCRIPTION');
    };

    const onOpen = useCallback(() => setOpen(true), []);

    const onClose = useCallback(() => {
        onCancel();
        setOpen(false);
    }, [onCancel]);

    const onSubmit = useCallback(() => {
        if (onSave()) {
            setOpen(false);
        }
    }, [onSave]);

    return (
        <Group rowId={'pin'} title={t('SETTINGS_GROUP_SECURITY')}>
            <Row label={t('SETTINGS_PIN')} description={description()} stackOnPhone={true}>
                {
                    !addMode && !open &&
                        <div className={styles['actions']}>
                            {
                                hasPin &&
                                    <RowButton label={t('USER_PROFILES_REMOVE_PIN')} onClick={onRemove} />
                            }
                            <RowButton label={setLabel} onClick={onOpen} />
                        </div>
                }
            </Row>
            {
                (open || addMode) &&
                    <div className={styles['fields']}>
                        <div className={styles['pin']} role={'group'} aria-label={setLabel}>
                            <div className={styles['label']}>{setLabel}</div>
                            <PinCode className={styles['code']} value={pin} size={'small'} autoFocus={open} onChange={onPinChange} />
                        </div>
                        <div className={styles['pin']} role={'group'} aria-label={t('USER_PROFILES_CONFIRM_PIN')}>
                            <div className={styles['label']}>{t('USER_PROFILES_CONFIRM_PIN')}</div>
                            <PinCode className={styles['code']} value={confirmPin} size={'small'} onChange={onConfirmPinChange} />
                        </div>
                        {
                            !addMode &&
                                <div className={styles['actions']}>
                                    <RowButton label={t('BUTTON_CANCEL')} onClick={onClose} />
                                    <RowButton variant={'primary'} label={t('USER_PROFILES_SAVE_PIN')} disabled={!complete} onClick={onSubmit} />
                                </div>
                        }
                    </div>
            }
            {
                !addMode && (hasPin || (userProfiles?.length ?? 0) > 1) &&
                    <Row
                        rowId={'profileLock'}
                        label={t('SETTINGS_PROFILE_LOCK_TIMEOUT')}
                        description={installed ? t('SETTINGS_SCOPE_SHARED_ON_DEVICE') : t('SETTINGS_SCOPE_SHARED_IN_BROWSER')}
                        control={'wide'}
                    >
                        <MultiselectMenu className={'multiselect'} portal={true} {...profileLockTimeoutSelect} />
                    </Row>
            }
        </Group>
    );
};

export default Security;
