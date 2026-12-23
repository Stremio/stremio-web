// Copyright (C) 2017-2026 Smart code 203358507

type AddonDetails = {
    selected: { transportUrl: string } | null,
    localAddon: Addon | null,
    remoteAddon: {
        transport_url: string,
        content: Exclude<Loadable<Addon>, { type: 'Err' }> | {
            type: 'Err',
            content: string | { message: string },
        },
    } | null,
};
