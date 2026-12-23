// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import useMediaQuery from 'stremio/common/useMediaQuery';
import useRouteFocused, { useRouteActive } from 'stremio/common/useRouteFocused';
import screenSizes from 'stremio/common/screen-sizes.less';
import { useGamepad } from 'stremio/services/GamepadContext';
import SidePanel from 'stremio/components/SidePanel';
import BottomSheet from 'stremio/components/BottomSheet';
import Button from 'stremio/components/Button';
import AddAddonForm from './AddAddonForm';
import AddonDetailsContent from './AddonDetailsContent';
import AddonDetailsView, { type ViewProps, Loading } from './AddonDetailsView';
import styles from './AddonDetailsPanel.less';

const PORTRAIT_SHEET_QUERY = `(max-width: ${screenSizes.minimum}) and (orientation: portrait)`;

type Props = {
    open: boolean,
    mode?: 'add' | 'details',
    transportUrl?: string | null,
    initialUrl?: string,
    initialError?: boolean,
    openerRef: React.RefObject<HTMLElement>,
    onOpenUrl?: (url: string) => void,
    onEditUrl?: (url: string) => void,
    onInstall?: (url: string) => void,
    onCloseRequest: () => void,
};

const AddonDetailsPanel = ({
    open, mode = 'details', transportUrl, initialUrl = '', initialError = false,
    openerRef, onOpenUrl, onEditUrl, onInstall, onCloseRequest,
}: Props) => {
    const { t } = useTranslation();
    const isPortraitSheet = useMediaQuery(PORTRAIT_SHEET_QUERY);
    const routeActive = useRouteActive();
    const routeFocused = useRouteFocused();
    const gamepad = useGamepad();
    const id = useId();
    const [urlDraft, setUrlDraft] = useState(initialUrl);
    const [invalid, setInvalid] = useState(initialError);
    const [resolvedTitle, setResolvedTitle] = useState<string>();
    const snapshot = useRef<ViewProps | null>(null);
    const lastOpen = useRef<{ mode: Props['mode'], title: string, transportUrl: Props['transportUrl'] } | null>(null);
    const [sheet, setSheet] = useState<HTMLDivElement | null>(null);
    const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
    const scrollTop = useRef(0);

    const onSnapshot = useCallback((view: ViewProps) => {
        snapshot.current = view;
        setResolvedTitle(view.title);
    }, []);

    const onExited = useCallback(() => {
        snapshot.current = null;
        setResolvedTitle(undefined);
    }, []);

    useLayoutEffect(() => {
        if (open || sheet || !lastOpen.current) return;
        lastOpen.current = null;
        if (!isPortraitSheet) onExited();
        const opener = openerRef.current;
        if (!routeActive || !opener) return;
        const frame = requestAnimationFrame(() => {
            if (opener.isConnected) opener.focus({ preventScroll: true });
        });
        return () => cancelAnimationFrame(frame);
    }, [open, sheet, isPortraitSheet, onExited, openerRef, routeActive]);

    useLayoutEffect(() => {
        if (!open) return;
        setUrlDraft(initialUrl);
        setInvalid(initialError);
        scrollTop.current = 0;
    }, [open, mode, initialUrl, initialError, transportUrl]);

    useEffect(() => {
        if (!isPortraitSheet || !open || !routeFocused) return;
        gamepad?.on('buttonB', id, onCloseRequest);
        return () => gamepad?.off('buttonB', id, onCloseRequest);
    }, [isPortraitSheet, open, routeFocused, gamepad, id, onCloseRequest]);

    useLayoutEffect(() => {
        if (!open || !sheet || reducedMotion) return;
        let height = sheet.offsetHeight;
        let animation: Animation | undefined;
        const observer = new ResizeObserver(() => {
            const next = sheet.offsetHeight;
            if (Math.abs(height - next) <= 1) return;
            animation?.cancel();
            animation = sheet.parentElement?.animate?.(
                [{ height: `${height}px` }, { height: `${next}px` }],
                { duration: 250, easing: 'ease-out' }
            );
            height = next;
        });
        observer.observe(sheet);
        return () => {
            observer.disconnect();
            animation?.cancel();
        };
    }, [open, sheet, reducedMotion]);

    const currentMode = open ? mode : lastOpen.current?.mode;
    const url = open ? transportUrl : lastOpen.current?.transportUrl;
    const detailsTitle = snapshot.current?.transportUrl === url && resolvedTitle ? resolvedTitle : t('ADDON_ADDON');
    const liveTitle = currentMode === 'add' ? t('ADD_ADDON') : detailsTitle;
    const title = open ? liveTitle : lastOpen.current?.title ?? liveTitle;

    useLayoutEffect(() => {
        if (open) {
            lastOpen.current = { mode, title, transportUrl };
        } else if (sheet) {
            const body = sheet.querySelector<HTMLElement>(`.${styles['body']}`);
            if (body) body.scrollTop = scrollTop.current;
        }
    }, [open, mode, title, transportUrl, sheet]);

    const renderContent = () => {
        if (currentMode === 'add' && onOpenUrl) {
            return (
                <AddAddonForm
                    url={urlDraft}
                    invalid={invalid}
                    onChange={(value, error) => {
                        setUrlDraft(value);
                        setInvalid(error);
                    }}
                    onSubmit={onOpenUrl}
                    onCancel={onCloseRequest}
                />
            );
        }
        if (!open || !url) {
            if (snapshot.current) return <AddonDetailsView {...snapshot.current} />;
            return <Loading transportUrl={url ?? undefined} />;
        }
        return (
            <AddonDetailsContent
                key={url}
                transportUrl={url}
                onSnapshot={onSnapshot}
                onEditUrl={onEditUrl}
                onInstall={onInstall}
                onCloseRequest={onCloseRequest}
            />
        );
    };

    if (!isPortraitSheet) {
        return open ? <SidePanel title={title} onCloseRequest={onCloseRequest}>{renderContent()}</SidePanel> : null;
    }

    return (
        <BottomSheet
            show={open}
            flush
            ariaLabel={title}
            closeOnContentClick={false}
            closeOnOrientationChange={false}
            onCloseRequest={onCloseRequest}
            onExited={onExited}
        >
            <div>
                <div
                    ref={setSheet}
                    className={styles['sheet']}
                    {...(!open && { inert: '' })}
                    onScrollCapture={(event) => {
                        if (open) scrollTop.current = (event.target as HTMLElement).scrollTop;
                    }}
                >
                    <div className={styles['heading']}>
                        <h2>{title}</h2>
                        <Button className={styles['close']} role={'button'} aria-label={t('BUTTON_CLOSE')} activateOnSpace onClick={onCloseRequest}>
                            <Icon className={styles['icon']} name={'close'} />
                        </Button>
                    </div>
                    {renderContent()}
                </div>
            </div>
        </BottomSheet>
    );
};

export default AddonDetailsPanel;
