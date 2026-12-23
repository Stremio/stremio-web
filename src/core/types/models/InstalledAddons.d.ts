type InstalledAddons = {
    catalog: Addon[],
    selectable: {
        catalogs: SelectableCatalog<AddonsDeepLinks>[],
        types: (Omit<SelectableType<AddonsDeepLinks>, 'type'> & { type: string | null })[],
    },
    selected: {
        request: {
            type: string | null,
        }
    } | null,
};
