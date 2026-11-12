// Copyright (C) 2017-2025 Smart code 203358507

import classNames from 'classnames';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useBinaryState, useProfile, useProfiles } from 'stremio/common';
import { Button, MultiselectMenu, PinCode, TextInput, Toggle } from 'stremio/components';
import { Avatar } from 'stremio/components';
import { useFormState } from './useFormState';
import { useFormActions } from './useFormActions';
import Icon from '@stremio/stremio-icons/react';
import DeleteConfirmation from './DeleteConfirmation';
import Box from './Box';
import Avatars from './Avatars';
import Addons from './Addons';
import ContentSettings from './ContentSettings';
import useProfileLockTimeout from './useProfileLockTimeout';
import useInstalled from '../../Settings/useInstalled';
import styles from './Form.less';

type Props = {
    profile?: UserProfile;
    addMode: boolean;
    contentSettings?: ContentSettings;
};

const Form = ({ profile, addMode, contentSettings }: Props) => {
    const { t } = useTranslation();
    const account = useProfile();
    const { userProfiles } = useProfiles();
    const installed = useInstalled();
    const profileLockTimeoutSelect = useProfileLockTimeout(account);

    const [showDeleteConfirmation, openDeleteConfirmation, closeDeleteConfirmation] = useBinaryState(false);

    const {
        data,
        hasProfileChanges,
        hasPinChanges,
        handleFieldChange,
        handleToggle,
        handleAvatar,
        handleInput,
        clearPinFields,
        resetForm,
        avatarUrl,
    } = useFormState({ profile, addMode });

    const { handleCreateProfile, handleSavePin, handleRemovePin, handleDelete } = useFormActions({
        data,
        addMode,
        profile,
        clearPinFields,
        resetForm,
        closeDeleteConfirmation,
    });

    const addons = useMemo(() => {
        return profile?.addons;
    }, [profile?.addons]);

    return (
        <div className={styles['form']}>
            <div className={styles['header']}>
                <div className={styles['title']}>{addMode ? t('USER_PROFILES_ADD_PROFILE_TITLE') : t('USER_PROFILES_MANAGE_PROFILE_TITLE')}</div>
            </div>
            <Box row settings transparent>
                <Box column transparent>
                    <Box>
                        <div className={styles['name-row']}>
                            <div className={styles['avatar-wrapper']}>
                                <Avatar
                                    className={styles['avatar']}
                                    src={avatarUrl}
                                />
                            </div>
                            <Box column transparent>
                                <div className={styles['label']}>{t('USER_PROFILES_PROFILE_NAME')}</div>
                                <TextInput
                                    className={styles['name-input']}
                                    value={data.name}
                                    onChange={handleInput('name')}
                                />
                            </Box>
                        </div>
                        <Avatars
                            onAvatarSelect={handleAvatar}
                            onGravatarSelect={handleFieldChange('gravatarHash')}
                            selectedAvatar={data.selectedAvatar}
                            selectedGravatarHash={data.gravatarHash}
                            defaultGravatarEmail={profile?.isMaster ? account.auth?.user.email : undefined}
                        />
                    </Box>
                </Box>
                <Box>
                    <div className={classNames(styles['title'], styles['text-center'])}>
                        {!addMode && profile?.hasPin ? t('USER_PROFILES_CHANGE_PIN') : t('USER_PROFILES_SET_PIN')}
                    </div>
                    <div className={classNames(styles['description'], styles['text-center'])}>
                        {!addMode && profile?.hasPin ? t('USER_PROFILES_CHANGE_PIN_DESCRIPTION') : t('USER_PROFILES_SET_PIN_DESCRIPTION')}
                    </div>
                    <PinCode value={data.pin} size={'small'} onChange={handleFieldChange('pin')} />
                    <div className={classNames(styles['title'], styles['text-center'])}>
                        {t('USER_PROFILES_CONFIRM_PIN')}
                    </div>
                    <PinCode value={data.confirmPin} size={'small'} onChange={handleFieldChange('confirmPin')} />
                    {
                        !addMode ?
                            <div className={styles['pin-actions']}>
                                <Button onClick={handleSavePin} disabled={!hasPinChanges}>
                                    {profile?.hasPin ? t('USER_PROFILES_CHANGE_PIN') : t('USER_PROFILES_SET_PIN')}
                                </Button>
                                {
                                    profile?.hasPin ?
                                        <Button onClick={handleRemovePin}>{t('USER_PROFILES_REMOVE_PIN')}</Button>
                                        : null
                                }
                            </div>
                            : null
                    }
                    {
                        !addMode && (profile?.hasPin || (userProfiles?.length ?? 0) > 1) ?
                            <div className={styles['lock-timeout']}>
                                <div className={classNames(styles['title'], styles['text-center'])}>
                                    {t('SETTINGS_PROFILE_LOCK_TIMEOUT')}
                                </div>
                                <div className={classNames(styles['description'], styles['text-center'])}>
                                    {installed ? t('SETTINGS_SCOPE_SHARED_ON_DEVICE') : t('SETTINGS_SCOPE_SHARED_IN_BROWSER')}
                                </div>
                                <MultiselectMenu className={styles['multiselect']} portal={true} {...profileLockTimeoutSelect} />
                            </div>
                            : null
                    }
                </Box>
            </Box>
            {
                addMode ?
                    <Box>
                        <Box addons transparent>
                            <div className={styles['clone-addons']}>
                                <div className={styles['title']}>{t('USER_PROFILES_CLONE_ADDONS')}</div>
                                <div className={styles['description']}>{t('USER_PROFILES_CLONE_ADDONS_DESCRIPTION')}</div>
                            </div>
                            <Toggle
                                className={styles['toggle']}
                                checked={data.cloneAddons}
                                onClick={handleToggle('cloneAddons')}
                            />
                        </Box>
                        <Box addons transparent>
                            <div className={styles['title']}>{t('USER_PROFILES_ALLOW_MANAGE_ADDONS')}</div>
                            <Toggle
                                className={styles['toggle']}
                                checked={data.canManageAddons}
                                onClick={handleToggle('canManageAddons')}
                            />
                        </Box>
                    </Box>
                    : null
            }
            {
                !addMode && !profile?.isMaster ?
                    <Box>
                        <Box addons transparent>
                            <div className={styles['title']}>{t('USER_PROFILES_ALLOW_MANAGE_ADDONS')}</div>
                            <Toggle
                                checked={data.canManageAddons}
                                onClick={handleToggle('canManageAddons')}
                            />
                        </Box>
                    </Box>
                    : null
            }

            {
                addMode ?
                    <div className={styles['button-container']}>
                        <Button className={styles['button']} onClick={handleCreateProfile} disabled={!hasProfileChanges}>
                            <Icon className={styles['icon']} name={'add'} />
                            <div className={styles['label']}>{t('USER_PROFILES_ADD_PROFILE')}</div>
                        </Button>
                    </div>
                    : null
            }

            {
                !profile?.isMaster && !addMode ?
                    <div className={styles['header']}>
                        <div className={styles['title']}>{t('USER_PROFILES_CUSTOMIZE_ADDONS_CATALOGS')}</div>
                    </div>
                    : null
            }
            {
                !addMode && !profile?.isMaster && profile?._id ?
                    <Box row>
                        <Addons
                            profileId={profile._id}
                            addons={addons as Addon[]}
                        />
                        <hr />
                        <ContentSettings
                            profileId={profile._id}
                            contentSettings={contentSettings as ContentSettings}
                        />
                    </Box>
                    : null
            }
            {
                !addMode && !profile?.isMaster && !showDeleteConfirmation ?
                    <Button className={styles['action-profile']} onClick={openDeleteConfirmation}>
                        <Icon className={styles['icon']} name={'bin'} />
                        <div className={styles['label']}>{t('USER_PROFILES_DELETE_PROFILE_BUTTON')}</div>
                    </Button>
                    : null
            }
            {
                !addMode && showDeleteConfirmation ?
                    <DeleteConfirmation
                        onCancel={closeDeleteConfirmation}
                        onConfirm={handleDelete}
                    />
                    : null
            }
        </div>
    );
};

export default Form;
