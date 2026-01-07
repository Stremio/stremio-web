// Copyright (C) 2017-2025 Smart code 203358507

import classNames from 'classnames';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { useBinaryState } from 'stremio/common';
import { Button, Image, PinCode, TextInput, Toggle } from 'stremio/components';
import ConfirmDeletion from './ConfirmDeletion';
import Box from './Box';
import Row from './Row';
import Column from './Column';
import AvatarGallery from './AvatarGallery';
import ProfileAddons from './ProfileAddons';
import ProfileContentSettings from './ProfileContentSettings';
import { useFormState } from './useFormState';
import { useFormActions } from './useFormActions';
import styles from './Form.less';

type Props = {
    profile: UserProfile | undefined;
    isAddNewProfile: boolean;
    profileId?: string;
    contentSettings?: ContentSettings;
};

const Form = ({ profile, isAddNewProfile, profileId, contentSettings }: Props) => {
    const { t } = useTranslation();

    const [showDeleteConfirmation, openDeleteConfirmation, closeDeleteConfirmation] = useBinaryState(false);

    const {
        formData,
        hasChanges,
        selectedAvatar,
        handleFieldChange,
        handleToggle,
        handleTextInputChange,
        handleAvatarSelect,
        clearPinFields,
        resetForm,
    } = useFormState({ profile, isAddNewProfile, profileId });

    const { handleSave, handleDeleteConfirm } = useFormActions({
        formData,
        isAddNewProfile,
        profile,
        clearPinFields,
        resetForm,
        closeDeleteConfirmation,
    });

    const addons = useMemo(() => {
        return profile?.addons;
    }, [profile?.addons]);

    React.useEffect(() => {
        closeDeleteConfirmation();
    }, [profileId, closeDeleteConfirmation]);

    return (
        <div className={styles['form']}>
            <div className={styles['header']}>
                <div className={styles['title']}>{isAddNewProfile ? t('USER_PROFILES_ADD_PROFILE_TITLE') : t('USER_PROFILES_MANAGE_PROFILE_TITLE')}</div>
            </div>
            <Row settings>
                <Column>
                    <Box>
                        <div className={styles['name-row']}>
                            <div className={styles['avatar-wrapper']}>
                                <Image
                                    className={styles['avatar']}
                                    src={selectedAvatar}
                                    alt=""
                                />
                                <Button className={styles['edit']}>
                                    <Icon name={'edit'} />
                                </Button>
                            </div>
                            <Column>
                                <div className={styles['label']}>{t('USER_PROFILES_PROFILE_NAME')}</div>
                                <TextInput
                                    className={styles['name-input']}
                                    value={formData.name}
                                    onChange={handleTextInputChange('name')}
                                />
                            </Column>
                        </div>
                        <AvatarGallery
                            selectedAvatar={formData.selectedAvatar}
                            onAvatarSelect={handleAvatarSelect}
                        />
                    </Box>
                    {
                        isAddNewProfile ?
                            <Box>
                                <Row addons>
                                    <div className={styles['title']}>{t('USER_PROFILES_CLONE_ADDONS')}</div>
                                    <Toggle
                                        checked={formData.cloneAddons}
                                        onClick={handleToggle('cloneAddons')}
                                    />
                                </Row>
                                <div className={styles['description']}>{t('USER_PROFILES_CLONE_ADDONS_DESCRIPTION')}</div>
                                <Row addons>
                                    <div className={styles['title']}>{t('USER_PROFILES_ALLOW_MANAGE_ADDONS')}</div>
                                    <Toggle
                                        checked={formData.canManageAddons}
                                        onClick={handleToggle('canManageAddons')}
                                    />
                                </Row>
                            </Box>
                            : null
                    }
                    {
                        !isAddNewProfile && !profile?.isMaster ?
                            <Box>
                                <Row addons>
                                    <div className={styles['title']}>{t('USER_PROFILES_ALLOW_MANAGE_ADDONS')}</div>
                                    <Toggle
                                        checked={formData.canManageAddons}
                                        onClick={handleToggle('canManageAddons')}
                                    />
                                </Row>
                            </Box>
                            : null
                    }
                </Column>
                <Box>
                    <div className={classNames(styles['title'], styles['text-center'])}>{profile?.hasPin ? t('USER_PROFILES_CHANGE_PIN') : t('USER_PROFILES_SET_PIN')}</div>
                    <div className={classNames(styles['description'], styles['text-center'])}>{profile?.hasPin ? t('USER_PROFILES_CHANGE_PIN_DESCRIPTION') : t('USER_PROFILES_SET_PIN_DESCRIPTION')}</div>
                    <PinCode value={formData.pin} size={'small'} onChange={handleFieldChange('pin')} />
                    <div className={classNames(styles['title'], styles['text-center'])}>{t('USER_PROFILES_CONFIRM_PIN')}</div>
                    <PinCode value={formData.confirmPin} size={'small'} onChange={handleFieldChange('confirmPin')} />
                </Box>
            </Row>
            {
                !isAddNewProfile && !profile?.isMaster && profile?._id ?
                    <Box className={styles['management-section']}>
                        <ProfileAddons
                            profileId={profile._id}
                            addons={addons}
                        />
                        <ProfileContentSettings
                            profileId={profile._id}
                            contentSettings={contentSettings}
                        />
                    </Box>
                    : null
            }
            {
                !isAddNewProfile && !profile?.isMaster && !showDeleteConfirmation ?
                    <Button className={styles['action-profile']} onClick={openDeleteConfirmation}>
                        <Icon className={styles['icon']} name={'bin'} />
                        <div className={styles['label']}>{t('USER_PROFILES_DELETE_PROFILE_BUTTON')}</div>
                    </Button>
                    : null
            }
            {
                !isAddNewProfile && showDeleteConfirmation ?
                    <ConfirmDeletion
                        onCancel={closeDeleteConfirmation}
                        onConfirm={handleDeleteConfirm}
                    />
                    : null
            }
            {
                hasChanges ?
                    <Button className={styles['action-profile']} onClick={handleSave}>
                        <Icon className={styles['icon']} name={'save'} />
                        <div className={styles['label']}>{t('USER_PROFILES_SAVE_PROFILE_BUTTON')}</div>
                    </Button>
                    : null
            }
        </div>
    );
};

export default Form;
