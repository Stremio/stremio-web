// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import { UserProfiles } from 'stremio/routes';
import { useProfile, useProfiles, withCoreSuspender } from 'stremio/common';
import { ModalsContainerProvider } from 'stremio/router/ModalsContainerContext';
import styles from './styles';

type Props = {
    children: React.ReactNode,
    isProfileSessionAuthed: boolean,
    onProfileSessionAuthed: () => void,
};

const ProfilePinGate = ({ children, isProfileSessionAuthed, onProfileSessionAuthed }: Props) => {
    const profile = useProfile();
    const { userProfiles, currentProfile } = useProfiles();

    const needsProfileSession =
        profile?.hasPremium === true &&
        (
            (userProfiles?.length ?? 0) > 1 ||
            currentProfile?.hasPin === true
        ) &&
        !isProfileSessionAuthed;

    if (!needsProfileSession) {
        return <>{children}</>;
    }

    return (
        <div className={styles['router']}>
            <ModalsContainerProvider>
                <UserProfiles onCurrentProfileSelected={onProfileSessionAuthed} />
            </ModalsContainerProvider>
        </div>
    );
};

export default withCoreSuspender(ProfilePinGate);
