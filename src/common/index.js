// Copyright (C) 2017-2023 Smart code 203358507

const { FileDropProvider, useFileDrop, useFileDropListener } = require('./FileDrop');
const { FullscreenProvider, useFullscreen } = require('./Fullscreen');
const { PlatformProvider, usePlatform } = require('./Platform');
const { ToastProvider, useToast } = require('./Toast');
const { TooltipProvider, Tooltip } = require('./Tooltips');
const { ShortcutsProvider, useShortcuts, useShortcut, getKeyboardShortcutKey, getKeyboardShortcutKeys } = require('./Shortcuts');
const { DiscordProvider, useDiscord, EMPTY_DISCORD_TIMESTAMPS, getPlaybackDiscordActivity } = require('./Discord');
const CONSTANTS = require('./CONSTANTS');
const { withCoreSuspender, useCoreSuspender } = require('./CoreSuspender');
const getVisibleChildrenRange = require('./getVisibleChildrenRange');
const interfaceLanguages = require('./interfaceLanguages.json');
const languageNames = require('./languageNames.json');
const languages = require('./languages');
const routesRegexp = require('./routesRegexp');
const useAnimationFrame = require('./useAnimationFrame');
const useBinaryState = require('./useBinaryState');
const { default: useContentSettings } = require('./useContentSettings');
const { default: useInterval } = require('./useInterval');
const useLiveRef = require('./useLiveRef');
const useModelState = require('./useModelState');
const useNotifications = require('./useNotifications');
const useOnScrollToBottom = require('./useOnScrollToBottom');
const useProfile = require('./useProfile');
const { default: useRouteFocused } = require('./useRouteFocused');
const { default: useSettings } = require('./useSettings');
const useStreamingServer = require('./useStreamingServer');
const { default: useTimeout } = require('./useTimeout');
const { default: usePlayUrl } = require('./usePlayUrl');
const useTorrent = require('./useTorrent');
const useTranslate = require('./useTranslate');
const { default: useSupporters } = require('./useSupporters');
const { default: useOrientation } = require('./useOrientation');
const { default: useMediaQuery } = require('./useMediaQuery');
const { default: useLanguageSorting } = require('./useLanguageSorting');
const { useAvatar, getAvatarUrl, useCurrentProfileAvatar } = require('./useAvatar');
const { useProfiles } = require('./useProfiles');
const { default: useProfileLock } = require('./useProfileLock');

module.exports = {
    FileDropProvider,
    useFileDrop,
    useFileDropListener,
    FullscreenProvider,
    PlatformProvider,
    usePlatform,
    ShortcutsProvider,
    useShortcuts,
    useShortcut,
    getKeyboardShortcutKey,
    getKeyboardShortcutKeys,
    ToastProvider,
    useToast,
    TooltipProvider,
    Tooltip,
    DiscordProvider,
    useDiscord,
    EMPTY_DISCORD_TIMESTAMPS,
    getPlaybackDiscordActivity,
    CONSTANTS,
    withCoreSuspender,
    useCoreSuspender,
    getVisibleChildrenRange,
    interfaceLanguages,
    languageNames,
    languages,
    routesRegexp,
    useAnimationFrame,
    useBinaryState,
    useContentSettings,
    useFullscreen,
    useInterval,
    useLiveRef,
    useModelState,
    useNotifications,
    useOnScrollToBottom,
    useProfile,
    useRouteFocused,
    useSettings,
    useStreamingServer,
    useTimeout,
    usePlayUrl,
    useTorrent,
    useTranslate,
    useSupporters,
    useOrientation,
    useMediaQuery,
    useLanguageSorting,
    useProfiles,
    useProfileLock,
    useAvatar,
    getAvatarUrl,
    useCurrentProfileAvatar,
};
