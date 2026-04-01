// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import { UserProfiles } from 'stremio/routes';
import { useProfile, useProfiles, useProfileSessionAuth, withCoreSuspender } from 'stremio/common';
import { ModalsContainerProvider } from 'stremio/router/ModalsContainerContext';
import styles from './styles';

const ProfilePinGate = ({ children }: { children: React.ReactNode }) => {
    const profile = useProfile();
    const { currentProfile } = useProfiles();
    const { isProfileSessionAuthed, markProfileSessionAuthed, resetProfileSessionAuth } = useProfileSessionAuth();
    const authKeyRef = React.useRef(profile?.auth?.key);

    React.useEffect(() => {
        const prevKey = authKeyRef.current;
        const newKey = profile?.auth?.key;
        authKeyRef.current = newKey;

        if (profile?.auth === null || profile?.auth === undefined) {
            resetProfileSessionAuth();
        } else if (!prevKey && newKey) {
            markProfileSessionAuthed();
        } else if (prevKey && prevKey !== newKey) {
            markProfileSessionAuthed();
        }
    }, [profile?.auth]);

    const needsPinSession =
        profile?.hasPremium === true &&
        currentProfile?.hasPin === true &&
        !isProfileSessionAuthed;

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
