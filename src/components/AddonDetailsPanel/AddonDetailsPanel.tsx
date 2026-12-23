// Copyright (C) 2017-2026 Smart code 203358507

import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import useMediaQuery from 'stremio/common/useMediaQuery';
import useRouteFocused, { useRouteActive } from 'stremio/common/useRouteFocused';
import screenSizes from 'stremio/common/screen-sizes.less';
import { useGamepad } from 'stremio/services/GamepadContext';
import SidePanel from 'stremio/components/SidePanel';
import BottomSheet from 'stremio/components/BottomSheet';
import AddAddonForm from './AddAddonForm';
import AddonDetailsContent from './AddonDetailsContent';
import AddonDetailsView, { type ViewProps, Loading } from './AddonDetailsView';
import { normalizeAddonUrl } from './addonUrl';
import styles from './AddonDetailsPanel.less';

const PORTRAIT_SHEET_QUERY = `(max-width: ${screenSizes.minimum}) and (orientation: portrait)`;

type Props = {
    open: boolean,
    mode?: 'add' | 'details',
    transportUrl?: string | null,
    initialUrl?: string,
    initialError?: boolean,
    getFallbackFocus?: (url?: string | null) => HTMLElement | null,
    onOpenUrl?: (url: string) => void,
    onEditUrl?: (url: string) => void,
    onInstall?: (url: string) => void,
    onCloseRequest: () => void,
};

const AddonDetailsPanel = ({
    open, mode = 'details', transportUrl, initialUrl = '', initialError = false,
    getFallbackFocus, onOpenUrl, onEditUrl, onInstall, onCloseRequest,
}: Props) => {
    const { t } = useTranslation();
    const isPortraitSheet = useMediaQuery(PORTRAIT_SHEET_QUERY);
    const routeActive = useRouteActive();
    const routeFocused = useRouteFocused();
    const gamepad = useGamepad();
    const id = useId();
    const [urlDraft, setUrlDraft] = useState(initialUrl);
    const [invalid, setInvalid] = useState(initialError);
    const [snapshot, setSnapshot] = useState<ViewProps | null>(null);
    const [failedBackground, setFailedBackground] = useState<string>();
    const lastOpen = useRef<Pick<Props, 'mode' | 'transportUrl'> | null>(null);
    const wasOpen = useRef(false);
    const focusedOpener = useRef<HTMLElement | null>(null);
    const closedByPointer = useRef(false);
    const [sheet, setSheet] = useState<HTMLDivElement | null>(null);
    const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

    if (open && !wasOpen.current) {
        const active = document.activeElement;
        focusedOpener.current = active instanceof HTMLElement && active !== document.body && active !== document.documentElement
            ? active
            : null;
        closedByPointer.current = false;
    }
    wasOpen.current = open;

    useEffect(() => {
        if (!open) return;
        const onPointerDown = () => {
            closedByPointer.current = true;
        };
        const onKeyDown = () => {
            closedByPointer.current = false;
        };
        const onClick = (event: MouseEvent) => {
            if (event.detail === 0) closedByPointer.current = false;
        };
        window.addEventListener('pointerdown', onPointerDown, true);
        window.addEventListener('keydown', onKeyDown, true);
        window.addEventListener('click', onClick, true);
        return () => {
            window.removeEventListener('pointerdown', onPointerDown, true);
            window.removeEventListener('keydown', onKeyDown, true);
            window.removeEventListener('click', onClick, true);
        };
    }, [open]);

    useLayoutEffect(() => {
        if (open || sheet || !lastOpen.current) return;
        const url = lastOpen.current.transportUrl;
        lastOpen.current = null;
        setSnapshot(null);
        const opener = focusedOpener.current;
        const pointerClose = closedByPointer.current;
        focusedOpener.current = null;
        closedByPointer.current = false;
        if (!routeActive || !opener || pointerClose) return;
        const focusFallback = () => getFallbackFocus?.(url)?.focus({ preventScroll: true });
        const frame = requestAnimationFrame(() => {
            if (!opener.isConnected) return focusFallback();
            opener.focus({ preventScroll: true });
        });
        return () => cancelAnimationFrame(frame);
    }, [open, sheet, getFallbackFocus, routeActive]);

    useLayoutEffect(() => {
        if (!open) return;
        if (mode === 'add') {
            setUrlDraft(initialUrl);
            setInvalid(initialError);
        }
        if (mode === 'add' || lastOpen.current?.transportUrl !== transportUrl) setSnapshot(null);
        lastOpen.current = { mode, transportUrl };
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
    const view = snapshot && normalizeAddonUrl(snapshot.transportUrl) === normalizeAddonUrl(url) ? snapshot : null;
    const title = currentMode === 'add' ? t('ADD_ADDON') : view?.title ?? t('ADDON_ADDON');
    const background = currentMode === 'details' && view?.state === 'ready' ? view.addon.manifest.background : undefined;
    const hero = typeof background === 'string' && background.length > 0 && background !== failedBackground ? (
        <div className={styles['hero']}>
            <img src={background} alt={''} onError={() => setFailedBackground(background)} />
        </div>
    ) : null;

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
        return view ? <AddonDetailsView {...view} /> : <Loading transportUrl={url ?? undefined} />;
    };

    const panel = isPortraitSheet ? (
        <BottomSheet
            show={open}
            flush
            ariaLabel={title}
            closeOnContentClick={false}
            closeOnOrientationChange={false}
            onCloseRequest={onCloseRequest}
        >
            <div>
                <div ref={setSheet} className={styles['sheet']} {...(!open && { inert: '' })}>
                    {hero}
                    <div className={styles['heading']}>
                        <h2>{title}</h2>
                    </div>
                    {renderContent()}
                </div>
            </div>
        </BottomSheet>
    ) : open && <SidePanel title={title} background={hero} onCloseRequest={onCloseRequest}>{renderContent()}</SidePanel>;

    return (
        <>
            {open && mode === 'details' && transportUrl &&
                <AddonDetailsContent
                    key={transportUrl}
                    transportUrl={transportUrl}
                    onSnapshot={setSnapshot}
                    onEditUrl={onEditUrl}
                    onInstall={onInstall}
                    onCloseRequest={onCloseRequest}
                />
            }
            {panel}
        </>
    );
};

export default AddonDetailsPanel;
