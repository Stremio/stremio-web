// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import { UserProfiles } from 'stremio/routes';
import { withCoreSuspender } from 'stremio/common';
import { ModalsContainerProvider } from 'stremio/router/ModalsContainerContext';
import styles from './styles';

type Props = {
    children: React.ReactNode,
    active: boolean,
    isOffline: boolean,
    onRequestDownloads: () => void,
    onProfileSessionAuthed: () => void,
};

const ProfilePinGate = ({ children, active, isOffline, onRequestDownloads, onProfileSessionAuthed }: Props) => {
    if (!active) {
        return <>{children}</>;
    }

    return (
        <div className={styles['router']}>
            <ModalsContainerProvider>
                <UserProfiles isOffline={isOffline} onRequestDownloads={onRequestDownloads} onCurrentProfileSelected={onProfileSessionAuthed} />
            </ModalsContainerProvider>
        </div>
    );
};

export default withCoreSuspender(ProfilePinGate);
