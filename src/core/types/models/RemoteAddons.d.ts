type RemoteAddons = {
    catalog: Catalog<Loadable<Addon[]>> | null,
    selectable: {
        catalogs: SelectableCatalog<AddonsDeepLinks>[],
        types: SelectableType<AddonsDeepLinks>[],
    },
    selected: {
        request: ResourceRequest,
    } | null,
};
