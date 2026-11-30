// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback, useState } from 'react';
import type { ImportSource } from 'stremio/common/useProfiles';
import useAppleLogin from '../../../Intro/useAppleLogin';

const useFacebookLogin = require('../../../Intro/useFacebookLogin');

type Start<T> = () => Promise<T>;

const useImportSignIn = (onSignedIn: (source: ImportSource) => void) => {
    const [startFacebookLogin, stopFacebookLogin] = useFacebookLogin();
    const [startAppleLogin, stopAppleLogin] = useAppleLogin();
    const [waiting, setWaiting] = useState(false);

    const signIn = useCallback(<T,>(start: Start<T>, toSource: (credentials: T) => ImportSource) => {
        setWaiting(true);
        start()
            .then((credentials) => onSignedIn(toSource(credentials)))
            .catch(() => setWaiting(false));
    }, [onSignedIn]);

    const facebook = useCallback(() => {
        stopAppleLogin();
        signIn<{ email: string, password: string }>(startFacebookLogin, ({ email, password }) => ({ type: 'Login', email, password, facebook: true }));
    }, [signIn, startFacebookLogin, stopAppleLogin]);

    const apple = useCallback(() => {
        stopFacebookLogin();
        signIn(startAppleLogin, (credentials) => ({ type: 'Apple', ...credentials }));
    }, [signIn, startAppleLogin, stopFacebookLogin]);

    const cancel = useCallback(() => {
        stopFacebookLogin();
        stopAppleLogin();
        setWaiting(false);
    }, [stopFacebookLogin, stopAppleLogin]);

    return { waiting, facebook, apple, cancel };
};

export default useImportSignIn;
