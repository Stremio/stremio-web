// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback, useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

type DocumentPictureInPicture = {
    requestWindow: (options: { width: number, height: number }) => Promise<Window>,
};

type Video = {
    containerRef: RefObject<HTMLElement>,
    state: {
        pictureInPicturePossible: boolean | null,
        pictureInPictureActive: boolean | null,
    },
    setPictureInPicture: (state: boolean) => void,
};

type Options = {
    video: Video,
    shell: Shell,
    error: unknown,
    onWindowOpened: () => void,
};

const getDocumentPictureInPicture = () => {
    return (window as Window & { documentPictureInPicture?: DocumentPictureInPicture }).documentPictureInPicture;
};

const usePictureInPicture = ({ video, shell, error, onWindowOpened }: Options) => {
    const { active: shellActive, capabilities: shellCapabilities, send: shellSend, on: shellOn, off: shellOff } = shell;
    const setVideoPictureInPicture = video.setPictureInPicture;
    const [shellPictureInPicture, setShellPictureInPicture] = useState(false);
    const [pictureInPictureWindow, setPictureInPictureWindow] = useState<Window | null>(null);
    const [focused, setFocused] = useState(false);
    const pending = useRef(false);
    const shellSupported = shellActive && shellCapabilities.pictureInPicture;
    const documentSupported = !shellActive && typeof getDocumentPictureInPicture()?.requestWindow === 'function';
    const supported = shellSupported || video.state.pictureInPicturePossible === true || pictureInPictureWindow !== null;
    const active = shellPictureInPicture || pictureInPictureWindow !== null || (!documentSupported && video.state.pictureInPictureActive === true);

    const openWindow = useCallback(() => {
        const documentPictureInPicture = getDocumentPictureInPicture();
        if (pending.current || !documentPictureInPicture) {
            return;
        }

        pending.current = true;
        const videoRect = video.containerRef.current?.getBoundingClientRect();
        const height = 360;
        const width = videoRect && videoRect.height > 0 ? Math.round(height * videoRect.width / videoRect.height) : 640;
        documentPictureInPicture.requestWindow({ width, height })
            .then((newWindow) => {
                document.querySelectorAll('style, link[rel="stylesheet"]').forEach((node) => {
                    newWindow.document.head.appendChild(node.cloneNode(true));
                });
                const root = newWindow.document.documentElement;
                root.style.cssText = document.documentElement.style.cssText;
                root.dataset.colorScheme = document.documentElement.dataset.colorScheme;
                root.toggleAttribute('data-seasonal', document.documentElement.hasAttribute('data-seasonal'));
                newWindow.addEventListener('pagehide', () => {
                    setPictureInPictureWindow((currentWindow) => currentWindow === newWindow ? null : currentWindow);
                });
                setPictureInPictureWindow(newWindow);
            })
            .catch((error) => console.error(error))
            .finally(() => {
                pending.current = false;
            });
    }, [video.containerRef]);

    const toggle = useCallback(() => {
        if (shellSupported) {
            shellSend('win-set-pip', { enabled: !active });
        } else if (pictureInPictureWindow !== null) {
            pictureInPictureWindow.close();
        } else if (documentSupported) {
            openWindow();
        } else {
            setVideoPictureInPicture(!active);
        }
    }, [shellSupported, documentSupported, active, pictureInPictureWindow, openWindow, shellSend, setVideoPictureInPicture]);

    useEffect(() => {
        if (pictureInPictureWindow === null) {
            return;
        }

        onWindowOpened();
        const onFocus = () => setFocused(true);
        const onBlur = () => setFocused(false);
        setFocused(pictureInPictureWindow.document.hasFocus());
        pictureInPictureWindow.addEventListener('focus', onFocus);
        pictureInPictureWindow.addEventListener('blur', onBlur);
        return () => {
            pictureInPictureWindow.removeEventListener('focus', onFocus);
            pictureInPictureWindow.removeEventListener('blur', onBlur);
            setFocused(false);
            pictureInPictureWindow.close();
        };
    }, [pictureInPictureWindow, onWindowOpened]);

    useEffect(() => {
        if (!shellSupported) {
            return;
        }

        const onPictureInPictureChanged = (data: { enabled?: boolean } | null) => setShellPictureInPicture(data?.enabled === true);
        shellOn('win-pip-changed', onPictureInPictureChanged);
        return () => {
            shellOff('win-pip-changed', onPictureInPictureChanged);
            shellSend('win-set-pip', { enabled: false });
            setShellPictureInPicture(false);
        };
    }, [shellSupported, shellSend, shellOn, shellOff]);

    useEffect(() => {
        if (error !== null && pictureInPictureWindow !== null) {
            pictureInPictureWindow.close();
        }
    }, [error, pictureInPictureWindow]);

    return {
        active,
        supported,
        focused,
        window: pictureInPictureWindow,
        toggle,
    };
};

export default usePictureInPicture;
