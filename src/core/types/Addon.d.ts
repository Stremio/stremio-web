type AddonManifest = {
    id: string,
    version: string,
    name: string,
    description: string,
    contactEmail: string,
    logo: string,
    background: string,
    types: string[],
};

type Addon = {
    installed: boolean,
    manifest: AddonManifest,
    transportUrl: string,
    flags: Flags,
};

type AddonsDeepLinks = {
    addons: string,
};

type Flags = {
    protected?: boolean,
    official?: boolean,
};
