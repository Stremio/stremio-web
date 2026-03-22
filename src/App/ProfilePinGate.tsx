// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import { UserProfiles } from 'stremio/routes';
import { useProfile, useProfiles, useProfileSessionAuth, withCoreSuspender } from 'stremio/common';
import { ModalsContainerProvider } from 'stremio/router/ModalsContainerContext';
import styles from './styles';

const ProfilePinGate = ({ children }: { children: React.ReactNode }) => {
    const profile = useProfile();
    const { currentProfile } = useProfiles();
    const { isProfileSessionAuthed, resetProfileSessionAuth } = useProfileSessionAuth();

    React.useEffect(() => {
        if (profile?.auth === null || profile?.auth === undefined) {
            resetProfileSessionAuth();
        }
    }, [profile?.auth]);

    const needsPinSession =
        profile?.auth !== null && profile?.auth !== undefined &&
        profile?.hasPremium === true &&
        currentProfile?.hasPin === true;

    if (!needsPinSession || isProfileSessionAuthed) {
        return <>{children}</>;
    }

    return (
        <div className={styles['router']}>
            <ModalsContainerProvider>
                <UserProfiles />
            </ModalsContainerProvider>
        </div>
    );
};

export default withCoreSuspender(ProfilePinGate);
