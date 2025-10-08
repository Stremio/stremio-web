// Copyright (C) 2017-2025 Smart code 203358507

import React, { useEffect, useState } from 'react';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import { useBinaryState } from 'stremio/common';
import { Button, Image, MainNavBars, PinCode, TextInput, Toggle, UserProfile } from 'stremio/components';
import { USER_PROFILES } from 'stremio/common/CONSTANTS';
import DeleteProfileModal from './DeleteProfileModal';
import styles from './ManageProfiles.less';

type Props = {
    urlParams: {
        id: string | null,
    }
};

const ManageProfiles = ({ urlParams }: Props) => {
    const profileId = urlParams.id;
    const isAddNewProfile = React.useMemo(() => profileId === 'add', [profileId]);
    const profile = React.useMemo(() => USER_PROFILES.find((acc) => acc.id === profileId), [profileId]);

    const [name, setName] = useState(profile?.name || '');
    const [cloneAddonsChecked,,, toggleCloneAddonsChecked] = useBinaryState(true);
    const [confirmModal, openConfirmModal, closeConfirmModal] = useBinaryState(false);

    const avatar = React.useMemo(() => profile?.avatar ?? require('/images/default_avatar.png'), [profile?.avatar]);

    useEffect(() => {
        if (!profileId) {
            navigateToProfile(USER_PROFILES[0].id);
        }
    }, [urlParams]);

    useEffect(() => {
        if (profile) {
            setName(profile.name);
        } else {
            setName('');
        }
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
                <div className={styles['title-container']}>Manage Profiles</div>
                <div className={styles['content']}>
                    <div className={styles['profiles-wrapper']}>
                        {USER_PROFILES.map((profile) => <UserProfile
                            key={profile.id}
                            {...profile}
                            selected={profile.id === profileId}
                            onClick={() => navigateToProfile(profile.id)}
                            layout='horizontal'
                        />)}
                        {
                            USER_PROFILES.length < 5 ?
                                <UserProfile
                                    id="add"
                                    name={'Add profile'}
                                    selected={profileId === 'add'}
                                    onClick={() => navigateToProfile('add')}
                                    layout='horizontal'
                                />
                                : null
                        }
                    </div>
                    <div className={styles['settings-wrapper']}>
                        <div className={styles['settings-title']}>{isAddNewProfile? 'Add New Profile' : 'Manage profile'}</div>
                        <div className={styles['settings-row']}>
                            <div className={styles['settings-col']}>
                                <div className={styles['settings-box']}>
                                    <div className={styles['name-row']}>
                                        <Image
                                            className={styles['avatar']}
                                            src={avatar}
                                            alt={' '} />
                                        <div className={styles['settings-col']}>
                                            <div className={styles['label']}>Profile name</div>
                                            <TextInput className={styles['name-input']} value={name} onChange={(e) => setName(e.target.value)} />
                                        </div>
                                    </div>
                                </div>
                                <div className={styles['settings-box']}>
                                    <div className={styles['addons-row']}>
                                        <div className={styles['title']}>Clone addons</div>
                                        <Toggle checked={cloneAddonsChecked} onClick={toggleCloneAddonsChecked} />
                                    </div>
                                    <div className={styles['description']}>Choose whether to copy the addons from the Master account for easier setup and then make customizations</div>
                                </div>
                            </div>
                            <div className={styles['settings-box']}>
                                <div className={classNames(styles['title'], styles['text-center'])}>Set a PIN</div>
                                <div className={classNames(styles['description'], styles['text-center'])}>Lorem ipsum</div>
                                <PinCode size={'small'} />
                                <div className={classNames(styles['title'], styles['text-center'])}>Repeat PIN</div>
                                <PinCode size={'small'} />
                            </div>
                        </div>
                        {
                            !isAddNewProfile ?
                                <Button className={styles['delete-profile']} onClick={openConfirmModal}>
                                    <Icon className={styles['icon']} name="bin" />
                                    <div className={styles['label']}>Delete profile</div>
                                </Button>
                                : null
                        }
                    </div>
                </div>
            </div>
            {
                confirmModal ?
                    <DeleteProfileModal onCancel={closeConfirmModal} profile={profile} />
                    : null
            }
        </MainNavBars>
    );
};

export default ManageProfiles;
