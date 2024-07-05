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
};

type AddonsDeepLinks = {
    addons: string,
};

type AddonOptions = {
    icon: string,
    label: string,
    visibility: boolean,
    onMove: (newPosition: number) => void,
    onChangeVisibility: () => void,
};

type AddonsOptions = AddonOptions[];

type AddonSettings = {
    addon: Addon,
    catalog: Catalog<object>,
    position: number,
    hidden: boolean,
};

type AddonSelect = {
    options: { label: string, value: string }[],
    selected: string[],
    renderLabelText: () => string,
    onSelect: ({ value }: { value: string }) => void,
};
