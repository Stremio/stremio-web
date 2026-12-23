// Copyright (C) 2017-2026 Smart code 203358507

import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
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
import { normalizeAddonUrl } from './addonUrl';
import styles from './AddonDetailsPanel.less';

const PORTRAIT_SHEET_QUERY = `(max-width: ${screenSizes.minimum}) and (orientation: portrait)`;

type Props = {
    open: boolean,
    mode?: 'add' | 'details',
    transportUrl?: string | null,
    initialUrl?: string,
    initialError?: boolean,
    openerRef: React.RefObject<HTMLElement>,
    getFallbackFocus?: (url?: string | null) => HTMLElement | null,
    onOpenUrl?: (url: string) => void,
    onEditUrl?: (url: string) => void,
    onInstall?: (url: string) => void,
    onCloseRequest: () => void,
};

const AddonDetailsPanel = ({
    open, mode = 'details', transportUrl, initialUrl = '', initialError = false,
    openerRef, getFallbackFocus, onOpenUrl, onEditUrl, onInstall, onCloseRequest,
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
    const lastOpen = useRef<Pick<Props, 'mode' | 'transportUrl'> | null>(null);
    const [sheet, setSheet] = useState<HTMLDivElement | null>(null);
    const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

    useLayoutEffect(() => {
        if (open || sheet || !lastOpen.current) return;
        const url = lastOpen.current.transportUrl;
        lastOpen.current = null;
        setSnapshot(null);
        const opener = openerRef.current;
        if (!routeActive) return;
        const focusFallback = () => getFallbackFocus?.(url)?.focus({ preventScroll: true });
        const frame = requestAnimationFrame(() => {
            if (!opener?.isConnected) return focusFallback();
            opener.focus({ preventScroll: true });
        });
        return () => cancelAnimationFrame(frame);
    }, [open, sheet, openerRef, getFallbackFocus, routeActive]);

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
    ) : open && <SidePanel title={title} onCloseRequest={onCloseRequest}>{renderContent()}</SidePanel>;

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
