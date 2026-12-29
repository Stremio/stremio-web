
type StreamDeepLinks = {
    player: string,
    externalPlayer: ExternalPlayerLinks,
};

type StreamBadge = {
    image?: string,
    icon?: string,
    label?: string,
};

type Stream = {
    ytId?: string,
    name: string,
    description: string,
    infoHash?: string,
    fileIdx?: number,
    url?: string,
    externalUrl?: string,
    thumbnail?: string | null,
    badges?: StreamBadge[],
    progress?: number | null,
    lastUsed?: boolean | null,
    behaviorHints?: {
        bingeGroup?: string,
        filename?: string,
    },
    deepLinks?: StreamDeepLinks,
};
