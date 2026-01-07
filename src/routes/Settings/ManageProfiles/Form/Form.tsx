// Copyright (C) 2017-2025 Smart code 203358507

import classNames from 'classnames';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { useBinaryState, useProfiles } from 'stremio/common';
import { Button, Image, PinCode, TextInput, Toggle } from 'stremio/components';
import ConfirmDeletion from './ConfirmDeletion';
import Box from './Box';
import Row from './Row';
import Column from './Column';
import AvatarGallery from './AvatarGallery';
import ProfileAddons from './ProfileAddons';
import ProfileContentSettings from './ProfileContentSettings';
import styles from './Form.less';

type FormData = {
    name: string;
    pin: string;
    confirmPin: string;
    selectedAvatar: string | number;
    cloneAddons: boolean;
    canManageAddons: boolean;
};

const initialFormData: FormData = {
    name: '',
    pin: '',
    confirmPin: '',
    selectedAvatar: 0,
    cloneAddons: true,
    canManageAddons: true,
};

type Props = {
    profile: UserProfile | undefined;
    isAddNewProfile: boolean;
    profileId?: string;
    contentSettings?: ContentSettings;
};

const Form = ({ profile, isAddNewProfile, profileId, contentSettings }: Props) => {
    const { t } = useTranslation();
    const { deleteProfile, createProfile, updateProfile, userProfiles } = useProfiles();

    const [formData, setFormData] = useState<FormData>(() =>
        profile && !isAddNewProfile
            ? { ...initialFormData, name: profile.name, selectedAvatar: profile.avatar || 0, canManageAddons: profile.canManageAddons ?? true }
            : initialFormData
    );
    const [showDeleteConfirmation, openDeleteConfirmation, closeDeleteConfirmation] = useBinaryState(false);

    const hasChanges = React.useMemo(() => {
        if (isAddNewProfile) {
            return formData.name.trim() !== '';
        }
        if (!profile) return false;

        return (
            formData.name !== profile.name ||
            formData.selectedAvatar !== 0 || // TODO: fix this when avatar logic is confirmed
            formData.pin !== '' ||
            formData.confirmPin !== '' ||
            formData.canManageAddons !== (profile.canManageAddons ?? true)
        );
    }, [formData, profile, isAddNewProfile]);

    const selectedAvatar = React.useMemo(() => {
        const chosenAvatar = require(`/images/avatar-${formData.selectedAvatar}.png`);
        return typeof profile?.avatar === 'string' && profile.avatar === chosenAvatar ? profile.avatar : chosenAvatar;
    }, [formData.selectedAvatar]);

    const updateFormField = useCallback(<K extends keyof FormData>(field: K, value: FormData[K]) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    }, []);

    const handleFieldChange = useCallback(<K extends keyof FormData>(field: K) => {
        return (value: FormData[K]) => {
            updateFormField(field, value);
        };
    }, [updateFormField]);

    const handleToggle = useCallback(<K extends keyof FormData>(field: K) => {
        return () => {
            setFormData((prev) => ({ ...prev, [field]: !prev[field] as FormData[K] }));
        };
    }, []);

    const handleTextInputChange = useCallback((field: keyof FormData) => {
        return (e: React.ChangeEvent<HTMLInputElement>) => {
            updateFormField(field, e.target.value as FormData[typeof field]);
        };
    }, [updateFormField]);

    const handleAvatarSelect = useCallback((idx: number) => {
        return () => updateFormField('selectedAvatar', idx);
    }, [updateFormField]);

    const handleSave = useCallback(() => {
        if (formData.pin && formData.pin !== formData.confirmPin) {
            console.error('Pins do not match');
            return;
        }

        if (isAddNewProfile) {
            createProfile(formData.cloneAddons, formData.canManageAddons, formData.name, formData.pin);
            const master = userProfiles.find((p: UserProfile) => p.isMaster);
            if (master) {
                window.location.hash = `#/settings/manage-profiles/${master._id}`;
            }
        } else if (profile) {
            updateProfile(profile._id, formData.canManageAddons, formData.name, formData.pin);
        }
    }, [formData, isAddNewProfile, profile, userProfiles, createProfile, updateProfile]);

    const handleDeleteConfirm = useCallback(() => {
        if (profile) {
            deleteProfile(profile._id);
            closeDeleteConfirmation();
        }
    }, [profile, closeDeleteConfirmation]);

    useEffect(() => {
        if (profile && !isAddNewProfile) {
            // TODO: fix avatar in ManageProfiles
            setFormData((prev) => ({ ...prev, name: profile.name, selectedAvatar: 0, pin: '', confirmPin: '', canManageAddons: profile.canManageAddons ?? true }));
        } else {
            setFormData(initialFormData);
        }
        closeDeleteConfirmation();
    }, [profileId, profile, isAddNewProfile, closeDeleteConfirmation]);

    const addons = useMemo(() => {
        return profile?.addons;
    }, [profile?.addons]);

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

