const React = require('react');
const { useTranslate, useModelState } = require('stremio/common');
const { useServices } = require('stremio/services');

const useAddonsSettings = () => {
    const t = useTranslate();
    const { core } = useServices();
    const ctx = useModelState({ model: 'ctx' });

    const [category, setCategory] = React.useState('Board');

    const toOptionLabel = (addon, catalog) => {
        const name = addon.manifest.name;
        const catalogTitle = t.catalogTitle({ addon, ...catalog }, true);
        return name + (catalogTitle ? ` - ${catalogTitle}` : '');
    };

    const updateAddonPosition = React.useCallback((addon, catalog, position) => {
        const key = { ...addon, ...catalog };
        core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'UpdateAddonPosition',
                args: [category, key, position],
            },
        });
    }, [category]);

    const updateAddonVisibility = React.useCallback((addon, catalog, position) => {
        const key = { ...addon, ...catalog };
        core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'UpdateAddonVisibility',
                args: [category, key, position],
            },
        });
    }, [category]);

    const select = React.useMemo(() => ({
        options: Object.keys(ctx.addonsSettings).map((name) => ({
            label: name,
            value: name,
        })),
        selected: [category],
        renderLabelText: () => category,
        onSelect: ({ value }) => setCategory(value),
    }), [category, ctx.addonsSettings]);

    const options = React.useMemo(() => (
        ctx.addonsSettings[category]
            .map(({ addon, catalog, position, hidden }) => ({
                icon: addon.manifest.logo,
                label: toOptionLabel(addon, catalog),
                visibility: !hidden,
                onMoveUp: () => updateAddonPosition(addon, catalog, position - 1),
                onMoveDown: () => updateAddonPosition(addon, catalog, position + 1),
                onChangeVisibility: () => updateAddonVisibility(addon, catalog, hidden),
            }))
    ), [category, ctx.addonsSettings]);

    return [
        select,
        options,
    ];
};

module.exports = useAddonsSettings;
