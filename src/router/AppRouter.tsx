// Copyright (C) 2017-2026 Smart code 203358507

import React, { useLayoutEffect, useRef, useState } from 'react';
import { NavigationType, Router, createPath, matchPath, parsePath } from 'react-router';
import type { Location, Navigator, Path, To } from 'react-router';
import screenSizes from 'stremio/common/screen-sizes.less';

export const PLAYER_PATH = '/player/:stream/:streamTransportUrl?/:metaTransportUrl?/:type?/:id?/:videoId?';
export const META_DETAILS_PATH = '/metadetails/:type?/:id?/:videoId?';
export const LEGACY_META_DETAILS_PATH = '/detail/:type?/:id?/:videoId?';

type DetailsKind = 'videos' | 'episode';

type AppMeta = {
    parent?: {
        title: string,
        kind: DetailsKind,
    },
    enteredVideoId?: string,
};

type HistoryEnvelope = {
    usr?: unknown,
    key?: string,
    idx?: number,
    app?: AppMeta,
} | null;

type RouteInfo =
    | { level: 0, tier: 'browse', title: null, kind?: undefined, type?: undefined, id?: undefined, videoId?: undefined }
    | { level: 1 | 2, tier: 'details', title: string, kind: DetailsKind, type: string, id: string, videoId?: string }
    | { level: 3, tier: 'player', title: string | null, kind?: undefined, type?: string, id?: string, videoId?: string };

type QueuedNavigation = {
    to: To,
    state: unknown,
    replace: boolean,
};

type PendingReplace = {
    title: string,
    kind: DetailsKind,
    anyDetails: boolean,
    path: Path,
    state: unknown,
    queued: QueuedNavigation | null,
};

type HistoryUpdate = {
    action: NavigationType,
    location: Location,
};

type AppHistory = Navigator & {
    readonly action: NavigationType,
    readonly location: Location,
    listen: (listener: (update: HistoryUpdate) => void) => () => void,
};

const MOBILE_MEDIA_QUERY = `(max-width: ${screenSizes.xxsmall})`;

const decodeSafe = (value: string): string => {
    try {
        return decodeURIComponent(value);
    } catch {
        return value;
    }
};

const sameCanonicalPathname = (a: string, b: string): boolean => {
    const aParts = a.split('/');
    const bParts = b.split('/');
    if (aParts.length !== bParts.length) {
        return false;
    }
    return aParts.every((part, index) => {
        const normA = decodeSafe(part);
        const normB = decodeSafe(bParts[index]);
        if (index === 1) {
            return (normA === 'metadetails' ? 'detail' : normA) === (normB === 'metadetails' ? 'detail' : normB);
        }
        return normA === normB;
    });
};

const sameCanonicalLocation = (a: Path, b: Path): boolean => {
    return sameCanonicalPathname(a.pathname, b.pathname) && a.search === b.search && a.hash === b.hash;
};

const normalizePath = (to: To): Path => {
    const parsed = typeof to === 'string' ? parsePath(to) : to;
    const rawPathname = parsed.pathname || '/';
    return {
        pathname: rawPathname.startsWith('/') ? rawPathname : `/${rawPathname}`,
        search: parsed.search || '',
        hash: parsed.hash || '',
    };
};

const isMobileViewport = (win: Window): boolean => {
    return typeof win.matchMedia === 'function' && win.matchMedia(MOBILE_MEDIA_QUERY).matches;
};

const getVideoSeason = (id: string, videoId: string): string | null => {
    const prefix = `${id}:`;
    if (!videoId.startsWith(prefix)) {
        return null;
    }
    const parts = videoId.slice(prefix.length).split(':');
    return parts.length >= 2 && parts[0].length > 0 ? parts[0] : null;
};

export const buildDetailsPathname = (type: string, id: string, videoId?: string): string => {
    const base = `/detail/${encodeURIComponent(type)}/${encodeURIComponent(id)}`;
    return videoId ? `${base}/${encodeURIComponent(videoId)}` : base;
};

export const classifyRoute = (pathname: string, win: Window = window): RouteInfo => {
    const player = matchPath({ path: PLAYER_PATH, end: true }, pathname);
    if (player) {
        const type = player.params.type ? decodeSafe(player.params.type) : undefined;
        const id = player.params.id ? decodeSafe(player.params.id) : undefined;
        const videoId = player.params.videoId ? decodeSafe(player.params.videoId) : undefined;
        return {
            level: 3,
            tier: 'player',
            title: type && id ? `${type}:${id}` : null,
            type,
            id,
            videoId,
        };
    }

    const details = matchPath({ path: META_DETAILS_PATH, end: true }, pathname)
        ?? matchPath({ path: LEGACY_META_DETAILS_PATH, end: true }, pathname);
    if (details?.params.type && details?.params.id) {
        const type = decodeSafe(details.params.type);
        const id = decodeSafe(details.params.id);
        const videoId = details.params.videoId ? decodeSafe(details.params.videoId) : undefined;
        const isSeriesEpisode = Boolean(videoId) && type !== 'movie' && type !== 'tv' && videoId !== id;
        const kind: DetailsKind = isSeriesEpisode ? 'episode' : 'videos';
        const level = isSeriesEpisode && isMobileViewport(win) ? 2 : 1;
        return {
            level,
            tier: 'details',
            title: `${type}:${id}`,
            kind,
            type,
            id,
            videoId,
        };
    }

    return { level: 0, tier: 'browse', title: null };
};

const createKey = (): string => Math.random().toString(36).slice(2, 10);

export const createAppHistory = (win: Window = window): AppHistory => {
    const readEnvelope = (): HistoryEnvelope => (win.history.state as HistoryEnvelope) ?? null;

    const readLocation = (): Location => {
        const raw = win.location.hash.startsWith('#') ? win.location.hash.slice(1) : win.location.hash;
        const envelope = readEnvelope();
        return {
            ...normalizePath(raw),
            state: envelope?.usr ?? null,
            key: envelope?.key ?? 'default',
        };
    };

    const createHref = (to: To): string => `#${typeof to === 'string' ? to : createPath(to)}`;

    const encodeLocation = (to: To): Path => {
        const base = win.location.origin !== 'null' ? win.location.origin : win.location.href;
        const href = (typeof to === 'string' ? to : createPath(to)).replace(/ $/, '%20');
        const url = new URL(href, base);
        return { pathname: url.pathname, search: url.search, hash: url.hash };
    };

    const initialEnvelope = readEnvelope();
    let currentIdx = typeof initialEnvelope?.idx === 'number' ? initialEnvelope.idx : 0;
    if (typeof initialEnvelope?.idx !== 'number') {
        win.history.replaceState({ ...initialEnvelope, idx: currentIdx }, '');
    }

    let action: NavigationType = NavigationType.Pop;
    let currentLocation = readLocation();
    let currentAppMeta = initialEnvelope?.app;
    let lastHistoryLength = win.history.length;
    let pendingReplace: PendingReplace | null = null;
    let listener: ((update: HistoryUpdate) => void) | null = null;

    const syncSnapshot = () => {
        currentLocation = readLocation();
        currentAppMeta = readEnvelope()?.app;
        lastHistoryLength = win.history.length;
    };

    const notify = (nextAction: NavigationType) => {
        action = nextAction;
        syncSnapshot();
        listener?.({ action, location: currentLocation });
    };

    const writeReplace = (path: Path, userState: unknown, app: AppMeta | undefined) => {
        const envelope = readEnvelope();
        const idx = typeof envelope?.idx === 'number' ? envelope.idx : currentIdx;
        win.history.replaceState({ usr: userState ?? null, key: createKey(), idx, ...(app ? { app } : {}) }, '', createHref(path));
        currentIdx = idx;
    };

    const writePush = (path: Path, userState: unknown, app: AppMeta | undefined) => {
        const envelope = readEnvelope();
        const idx = (typeof envelope?.idx === 'number' ? envelope.idx : currentIdx) + 1;
        const url = createHref(path);
        try {
            win.history.pushState({ usr: userState ?? null, key: createKey(), idx, ...(app ? { app } : {}) }, '', url);
        } catch (error) {
            if (error instanceof DOMException && error.name === 'DataCloneError') {
                throw error;
            }
            win.location.assign(url);
        }
        currentIdx = idx;
    };

    const navigate = (to: To, userState: unknown, forceReplace: boolean) => {
        const path = normalizePath(to);

        if (pendingReplace !== null) {
            if (pendingReplace.queued === null && sameCanonicalLocation(pendingReplace.path, path)) {
                return;
            }
            pendingReplace.queued = { to, state: userState, replace: forceReplace };
            return;
        }

        if (sameCanonicalLocation(currentLocation, path) && userState === undefined) {
            return;
        }

        const from = classifyRoute(currentLocation.pathname, win);
        const target = classifyRoute(path.pathname, win);
        const envelope = readEnvelope();
        const currentApp = envelope?.app;

        if (!from.title || from.title !== target.title) {
            const nextApp = target.tier === 'player' && target.videoId ? { enteredVideoId: target.videoId } : undefined;
            if (forceReplace) {
                writeReplace(path, userState, nextApp);
                notify(NavigationType.Replace);
            } else {
                writePush(path, userState, nextApp);
                notify(NavigationType.Push);
            }
            return;
        }

        const idx = typeof envelope?.idx === 'number' ? envelope.idx : currentIdx;
        const parent = currentApp?.parent;
        const anyDetails = from.tier === 'player' && !isMobileViewport(win);
        if (idx > 0 && target.tier === 'details' && parent?.title === target.title && (parent.kind === target.kind || anyDetails)) {
            pendingReplace = {
                title: target.title,
                kind: target.kind,
                anyDetails,
                path,
                state: userState,
                queued: null,
            };
            win.history.go(-1);
            return;
        }

        if (target.level > from.level && !forceReplace && from.tier === 'details') {
            const nextApp: AppMeta = {
                parent: { title: from.title, kind: from.kind },
                ...(target.tier === 'player' && target.videoId ? { enteredVideoId: target.videoId } : {}),
            };
            writePush(path, userState, nextApp);
            notify(NavigationType.Push);
            return;
        }

        const nextApp = target.level === from.level ? currentApp : (currentApp?.parent ? { parent: currentApp.parent } : undefined);
        writeReplace(path, userState, nextApp);
        notify(NavigationType.Replace);
    };

    const handlePop = () => {
        const prevLocation = currentLocation;
        const prevApp = currentAppMeta;
        const envelope = readEnvelope();

        if (pendingReplace !== null) {
            const pending = pendingReplace;
            pendingReplace = null;
            const landed = classifyRoute(readLocation().pathname, win);
            const landedMatches = landed.title === pending.title && landed.tier === 'details' && (pending.anyDetails || landed.kind === pending.kind);
            const settledAction = landedMatches ? NavigationType.Replace : NavigationType.Push;
            if (landedMatches) {
                writeReplace(pending.path, pending.state, envelope?.app);
            } else {
                writePush(pending.path, pending.state, undefined);
            }
            if (pending.queued !== null) {
                const queuedPath = normalizePath(pending.queued.to);
                if (sameCanonicalLocation(readLocation(), queuedPath) && pending.queued.state === undefined) {
                    notify(settledAction);
                    return;
                }
                syncSnapshot();
                navigate(pending.queued.to, pending.queued.state, pending.queued.replace);
                return;
            }
            notify(settledAction);
            return;
        }

        if (typeof envelope?.idx !== 'number') {
            const nextIdx = win.history.length > lastHistoryLength ? currentIdx + 1 : currentIdx;
            win.history.replaceState({ ...envelope, idx: nextIdx }, '');
            currentIdx = nextIdx;
        } else {
            currentIdx = envelope.idx;
        }

        const nextLocation = readLocation();
        const prev = classifyRoute(prevLocation.pathname, win);
        const next = classifyRoute(nextLocation.pathname, win);

        if (prev.tier === 'player' && next.tier === 'details' && prev.title !== null && prev.title === next.title) {
            if (next.videoId && prev.videoId && next.videoId !== prev.videoId && prev.type && prev.id) {
                writeReplace(
                    { pathname: buildDetailsPathname(prev.type, prev.id, prev.videoId), search: '', hash: '' },
                    nextLocation.state,
                    envelope?.app,
                );
            } else if (!next.videoId && nextLocation.search && prevApp?.enteredVideoId && prev.videoId && prevApp.enteredVideoId !== prev.videoId) {
                const params = new URLSearchParams(nextLocation.search);
                const selectedSeason = params.get('season');
                const currentSeason = prev.id ? getVideoSeason(prev.id, prev.videoId) : null;
                if (selectedSeason !== null && selectedSeason !== currentSeason && (currentSeason !== null || selectedSeason !== '0')) {
                    params.delete('season');
                    const search = params.toString();
                    writeReplace(
                        { pathname: nextLocation.pathname, search: search ? `?${search}` : '', hash: '' },
                        nextLocation.state,
                        envelope?.app,
                    );
                }
            }
        }

        notify(NavigationType.Pop);
    };

    const handleHashChange = () => {
        const nextLocation = readLocation();
        if (
            nextLocation.pathname === currentLocation.pathname &&
            nextLocation.search === currentLocation.search &&
            nextLocation.hash === currentLocation.hash
        ) {
            return;
        }
        handlePop();
    };

    return {
        get action() {
            return action;
        },
        get location() {
            return currentLocation;
        },
        listen(fn) {
            listener = fn;
            win.addEventListener('popstate', handlePop);
            win.addEventListener('hashchange', handleHashChange);
            return () => {
                win.removeEventListener('popstate', handlePop);
                win.removeEventListener('hashchange', handleHashChange);
                listener = null;
            };
        },
        createHref,
        encodeLocation,
        push(to, state) {
            navigate(to, state, false);
        },
        replace(to, state) {
            navigate(to, state, true);
        },
        go(delta) {
            pendingReplace = null;
            win.history.go(delta);
        },
    };
};

type Props = {
    children?: React.ReactNode,
};

const AppRouter = ({ children }: Props) => {
    const historyRef = useRef<AppHistory | null>(null);
    if (historyRef.current === null) {
        historyRef.current = createAppHistory(window);
    }
    const history = historyRef.current;
    const [state, setState] = useState<HistoryUpdate>(() => ({
        action: history.action,
        location: history.location,
    }));

    useLayoutEffect(() => history.listen(setState), [history]);

    return (
        <Router
            location={state.location}
            navigationType={state.action}
            navigator={history}
        >
            {children}
        </Router>
    );
};

export default AppRouter;
