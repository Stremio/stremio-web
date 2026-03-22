// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';

type ProfileSessionAuthValue = {
    isProfileSessionAuthed: boolean,
    markProfileSessionAuthed: () => void,
    resetProfileSessionAuth: () => void,
};

const ProfileSessionAuthContext = React.createContext<ProfileSessionAuthValue>({
    isProfileSessionAuthed: false,
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    markProfileSessionAuthed: () => {},
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    resetProfileSessionAuth: () => {},
});

export const ProfileSessionAuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [isProfileSessionAuthed, setIsProfileSessionAuthed] = React.useState(false);
    const markProfileSessionAuthed = React.useCallback(() => {
        setIsProfileSessionAuthed(true);
    }, []);
    const resetProfileSessionAuth = React.useCallback(() => {
        setIsProfileSessionAuthed(false);
    }, []);
    const value = React.useMemo(() => ({
        isProfileSessionAuthed,
        markProfileSessionAuthed,
        resetProfileSessionAuth,
    }), [isProfileSessionAuthed, markProfileSessionAuthed, resetProfileSessionAuth]);
    return (
        <ProfileSessionAuthContext.Provider value={value}>
            {children}
        </ProfileSessionAuthContext.Provider>
    );
};

export const useProfileSessionAuth = () => React.useContext(ProfileSessionAuthContext);
