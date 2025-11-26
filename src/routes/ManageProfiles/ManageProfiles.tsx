// Copyright (C) 2017-2025 Smart code 203358507

import classNames from 'classnames';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { useBinaryState, useModelState, usePlatform, useProfiles } from 'stremio/common';
import { Button, Image, MainNavBars, PinCode, TextInput, Toggle, UserProfile } from 'stremio/components';
import DeleteProfileModal from './DeleteProfileModal';
import styles from './ManageProfiles.less';

type Props = {
    urlParams: {
        id: string | null,
    }
};

const ManageProfiles = ({ urlParams }: Props) => {
    const { t } = useTranslation();
    const profileId = urlParams.id;
    const platform = usePlatform();
    const ctx = useModelState({ model: 'ctx' });
    const { userProfiles, deleteProfile, createProfile } = useProfiles(ctx);
    const isAddNewProfile = React.useMemo(() => profileId === 'add', [profileId]);
    const profile = React.useMemo(() => userProfiles.find((acc) => acc._id === profileId), [userProfiles, profileId]);

    const [name, setName] = useState(profile?.name || '');
    const [pin, setPin] = useState('');
    const [confirmPin, setConfirmPin] = useState('');
    const [cloneAddonsChecked,,, toggleCloneAddonsChecked] = useBinaryState(true);
    const [canManageAddonsChecked,,, toggleCanManageAddonsChecked] = useBinaryState(true);
    const [confirmModal, openConfirmModal, closeConfirmModal] = useBinaryState(false);
    const [selectedAvatar, setSelectedAvatar] = useState(0);

    const avatar = React.useMemo(() => profile?.avatar ?? require('/images/default_avatar.png'), [profile?.avatar]);

    const handleCreateProfile = () => {
        if (pin && pin !== confirmPin) {
            console.error('Pins do not match');
            return;
        }

        createProfile(cloneAddonsChecked, name, pin);
    };

    useEffect(() => {
        if (!profileId && userProfiles.length > 0) {
            navigateToProfile(userProfiles[0]._id);
        }
    }, [urlParams, userProfiles]);

    useEffect(() => {
        if (profile) {
            setName(profile.name);
        } else {
            setName('');
        }
        setPin('');
        setConfirmPin('');
    }, [profileId]);

    const navigateToProfile = (id: string) => {
        window.location.replace(`#/manage-profiles/${id}`);
    };

    return (
        <MainNavBars
            className={styles['manage-profiles-container']}
            route={'manage-profiles'}
        >
            <div className={styles['content-wrapper']}>
                <div className={styles['title-container']}>{t('PREMIUM_MANAGE_PROFILES')}</div>
                <div className={styles['content']}>
                    <div className={styles['profiles-wrapper']}>
                        {userProfiles.map((profile) => <UserProfile
                            key={profile._id}
                            {...profile}
                            selected={profile._id === profileId}
                            onClick={() => navigateToProfile(profile._id)}
                            layout={platform.isMobile ? 'vertical' : 'horizontal'}
                        />)}
                        {
                            userProfiles.length < 6 ?
                                <UserProfile
                                    id="add"
                                    name={t('PREMIUM_ADD_PROFILE')}
                                    selected={profileId === 'add'}
                                    onClick={() => navigateToProfile('add')}
                                    layout={platform.isMobile ? 'vertical' : 'horizontal'}
                                />
                                : null
                        }
                    </div>
                    <div className={styles['settings-wrapper']}>
                        <div className={styles['settings-header']}>
                            <div className={styles['settings-title']}>{isAddNewProfile? t('PREMIUM_ADD_PROFILE_TITLE') : t('PREMIUM_MANAGE_PROFILE_TITLE')}</div>
                        </div>
                        <div className={styles['settings-row']}>
                            <div className={styles['settings-col']}>
                                <div className={styles['settings-box']}>
                                    <div className={styles['name-row']}>
                                        <div className={styles['avatar-wrapper']}>
                                            <Image
                                                className={styles['avatar']}
                                                src={avatar}
                                            />
                                            <Button className={styles['edit']}>
                                                <Icon name="edit" />
                                            </Button>
                                        </div>
                                        <div className={styles['settings-col']}>
                                            <div className={styles['label']}>{t('PREMIUM_PROFILE_NAME')}</div>
                                            <TextInput className={styles['name-input']} value={name} onChange={(e) => setName(e.target.value)} />
                                        </div>
                                    </div>
                                    <div className={styles['avatar-gallery']}>
                                        <div className={styles['header']}>
                                            <div className={styles['title']}>{t('PREMIUM_SELECT_AVATAR')}</div>
                                        </div>
                                        <div className={styles['content']}>
                                            <Image
                                                className={classNames(styles['avatar'], { [styles['selected']]: selectedAvatar === 0})}
                                                src={require('/images/default_avatar.png')}
                                                alt={' '}
                                                onClick={() => setSelectedAvatar(0)}
                                            />
                                            <Image
                                                className={classNames(styles['avatar'], { [styles['selected']]: selectedAvatar === 1})}
                                                src={require('/images/default_avatar.png')}
                                                alt={' '}
                                                onClick={() => setSelectedAvatar(1)}
                                            />
                                            <Image
                                                className={classNames(styles['avatar'], { [styles['selected']]: selectedAvatar === 2})}
                                                src={require('/images/default_avatar.png')}
                                                alt={' '}
                                                onClick={() => setSelectedAvatar(2)}
                                            />
                                            <Image
                                                className={classNames(styles['avatar'], { [styles['selected']]: selectedAvatar === 3})}
                                                src={require('/images/default_avatar.png')}
                                                alt={' '}
                                                onClick={() => setSelectedAvatar(3)}
                                            />
                                            <Image
                                                className={classNames(styles['avatar'], { [styles['selected']]: selectedAvatar === 4})}
                                                src={require('/images/default_avatar.png')}
                                                alt={' '}
                                                onClick={() => setSelectedAvatar(4)}
                                            />
                                        </div>
                                    </div>
                                </div>
                                {
                                    isAddNewProfile ?
                                        <div className={styles['settings-box']}>
                                            <div className={styles['addons-row']}>
                                                <div className={styles['title']}>{t('PREMIUM_CLONE_ADDONS')}</div>
                                                <Toggle checked={cloneAddonsChecked} onClick={toggleCloneAddonsChecked} />
                                            </div>
                                            <div className={styles['description']}>{t('PREMIUM_CLONE_ADDONS_P1')}</div>
                                            <div className={styles['addons-row']}>
                                                <div className={styles['title']}>{t('PREMIUM_ALLOW_MANAGE_ADDONS')}</div>
                                                <Toggle checked={canManageAddonsChecked} onClick={toggleCanManageAddonsChecked} />
                                            </div>
                                        </div>
                                        : null
                                }
                            </div>
                            <div className={classNames(styles['settings-box'], styles['code-wrapper'])}>
                                <div className={classNames(styles['title'], styles['text-center'])}>{t('PREMIUM_SET_PIN')}</div>
                                <div className={classNames(styles['description'], styles['text-center'])}>{t('PREMIUM_SET_PIN_P1')}</div>
                                <PinCode value={pin} size={'small'} onChange={setPin} />
                                <div className={classNames(styles['title'], styles['text-center'])}>{t('PREMIUM_CONFIRM_PIN')}</div>
                                <PinCode value={confirmPin} size={'small'} onChange={setConfirmPin} />
                            </div>
                        </div>
                        {
                            !isAddNewProfile ?
                                <Button className={styles['action-profile']} onClick={openConfirmModal}>
                                    <Icon className={styles['icon']} name={'bin'} />
                                    <div className={styles['label']}>{t('PREMIUM_DELETE_PROFILE_BUTTON')}</div>
                                </Button>
                                : null
                        }
                        {
                            isAddNewProfile ?
                                <Button className={styles['action-profile']} onClick={handleCreateProfile}>
                                    <Icon className={styles['icon']} name={'save'} />
                                    <div className={styles['label']}>{t('PREMIUM_SAVE_PROFILE_BUTTON')}</div>
                                </Button>
                                : null
                        }
                    </div>
                </div>
            </div>
            {
                confirmModal ?
                    <DeleteProfileModal
                        onCancel={closeConfirmModal}
                        deleteProfile={deleteProfile}
                        profile={profile}
                    />
                    : null
            }
        </MainNavBars>
    );
};

export default ManageProfiles;
