type Auth = {
    key: string,
    user: {
        _id: string,
        avatar: string,
        email: string,
        trakt: {
            access_token: string,
            created_at: number,
            expires_in: number,
        },
        isNewUser: boolean,
        premium_expire: Date | null,
        parent_id: string,
        features?: {
            profiles: number,
            catalogWeights: boolean,
            streamPresets: boolean,
            downloads: boolean,
        },
    },
};

type Settings = {
    audioLanguage: string,
    audioPassthrough: boolean,
    autoFrameRateMatching: boolean,
    bingeWatching: boolean,
    discordRpcEnabled: boolean,
    hardwareDecoding: boolean,
    gpuVideoProcessing: boolean,
    videoMode: string | null,
    escExitFullscreen: boolean,
    interfaceLanguage: string,
    interfaceTheme: string | null,
    interfaceScale: number,
    quitOnClose: boolean,
    hideSpoilers: boolean,
    gamepadSupport: boolean,
    nextVideoNotificationDuration: number,
    playInBackground: boolean,
    playerLoadingStatistics: boolean,
    playerType: string | null,
    playerLandscapeLock: boolean,
    secondaryAudioLanguage: string | null,
    secondarySubtitlesLanguage: string | null,
    seekTimeDuration: number,
    seekShortTimeDuration: number,
    streamingServerUrl: string,
    remoteHttps: string | null,
    streamingServerWarningDismissed: Date | null,
    subtitlesBackgroundColor: string,
    subtitlesBold: boolean,
    subtitlesFont: string,
    subtitlesHideOtherLangs: boolean,
    subtitlesShowReleaseDetails: boolean,
    subtitlesLanguage: string | null,
    subtitlesOffset: number,
    subtitlesOutlineColor: string,
    subtitlesSize: number,
    subtitlesTextColor: string,
    assSubtitlesStyling: boolean,
    surroundSound: boolean,
    pauseOnMinimize: boolean,
    profileLockTimeout: number | null,
    profileLockLastActivity: string | null,
    showClockInPlayer: boolean,
    supportersWelcomeDismissed: string | null,
    appearance: AppearanceSettings,
    boardSpotlight: BoardSpotlight,
    audioDeviceDelays?: Record<string, number>,
};

type AppearanceSettings = {
    navigationStyle: string,
};

type BoardSpotlight = {
    enabled: boolean,
    catalogs: ResourceRequest[],
    showCatalogRows: boolean,
};

type Profile = {
    auth: Auth | null,
    masterKey?: string | null,
    settings: Settings,
    addons: Addon[],
    hasPremium: boolean,
    features: {
        profiles: boolean,
        catalogWeights: boolean,
        streamPresets: boolean,
        downloads: boolean,
    },
    addonsLocked: boolean,
};

type Notifications = {
    uid: string,
    created: string,
    items: Record<string, NotificationItem[]>,
};

type NotificationItem = {
    metaId: string,
    videoId: string,
    videoReleased: string,
};

type SearchHistoryItem = {
    query: string,
    deepLinks: {
        search: string,
    },
};

type SearchHistory = SearchHistoryItem[];

type ContentSetting = {
    key: string,
    addon: Addon,
    catalog: ResourceRequestPath,
    group: string,
    position: number,
    hidden: boolean,
    title: string | null,
};

type ContentSettings = ContentSetting[];

type StreamingServerUrl = {
    url: string,
    mtime: Date,
};

type StreamPreset = {
    id: string,
    name: string,
    include: string[],
    exclude: string[],
    selected?: boolean,
};

type StreamPresets = StreamPreset[];

type StreamingServerUrls = StreamingServerUrl[];

type UserProfile = {
    _id: string;
    name: string;
    avatar?: number;
    gravatar?: string;
    hasPin: boolean;
    isMaster?: boolean;
    selected?: boolean;
    canManageAddons: boolean;
    locked: boolean;
    addons?: Addon[];
    contentSettings?: ContentSettings;
};

type UserProfiles = UserProfile[];

type RemoteNotificationButton = {
    id: string,
    label: string,
    style: string,
    openUrl: string | null,
    navigate: string | null,
};

type RemoteNotification = {
    id: string,
    rev: number,
    template: string,
    title: string,
    body: string | null,
    image: string | null,
    buttons: RemoteNotificationButton[],
};

type ExperimentAssignment = {
    variant: string,
    payload: unknown,
};

type RemoteConfig = {
    notifications: RemoteNotification[],
    experiments: Record<string, ExperimentAssignment>,
};

type Ctx = {
    profile: Profile,
    notifications: Notifications,
    searchHistory: SearchHistory,
    streamingServerUrls: StreamingServerUrls,
    contentSettings: ContentSettings,
    userProfiles: UserProfiles,
    streamPresets: StreamPresets,
    remoteConfig: RemoteConfig,
};
