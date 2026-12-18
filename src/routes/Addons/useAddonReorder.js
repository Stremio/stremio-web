// Copyright (C) 2017-2026 Smart code 203358507

const React = require('react');
const { arrayMove } = require('@dnd-kit/sortable');
const { useCore } = require('stremio/core');
const useProfile = require('stremio/common/useProfile');

// Reorders the visible addons and maps the result back onto the full addon
// collection before dispatching, so addons hidden by filters keep their place.
const useAddonReorder = (addons) => {
    const core = useCore();
    const profile = useProfile();
    const [optimisticOrder, setOptimisticOrder] = React.useState(null);

    // Drop the optimistic order once the core state catches up.
    React.useEffect(() => {
        setOptimisticOrder(null);
    }, [addons]);

    const orderedAddons = React.useMemo(() => {
        if (optimisticOrder === null) {
            return addons;
        }
        const addonsByTransportUrl = new Map(addons.map((addon) => [addon.transportUrl, addon]));
        const ordered = optimisticOrder.flatMap((transportUrl) => {
            const addon = addonsByTransportUrl.get(transportUrl);
            if (addon === undefined) {
                return [];
            }
            addonsByTransportUrl.delete(transportUrl);
            return [addon];
        });
        return ordered.concat(Array.from(addonsByTransportUrl.values()));
    }, [addons, optimisticOrder]);

    const onDragEnd = React.useCallback((event) => {
        const { active, over } = event;
        if (over === null || active.id === over.id) {
            return;
        }

        const oldIndex = orderedAddons.findIndex((addon) => addon.transportUrl === active.id);
        const newIndex = orderedAddons.findIndex((addon) => addon.transportUrl === over.id);
        if (oldIndex === -1 || newIndex === -1) {
            return;
        }

        const reordered = arrayMove(orderedAddons, oldIndex, newIndex);
        setOptimisticOrder(reordered.map((addon) => addon.transportUrl));

        const reorderedTransportUrls = new Set(reordered.map((addon) => addon.transportUrl));
        let index = 0;
        const merged = profile.addons.map((addon) => (
            reorderedTransportUrls.has(addon.transportUrl) ? reordered[index++] : addon
        ));
        const position = merged.findIndex((addon) => addon.transportUrl === active.id);
        if (position === -1) {
            return;
        }

        core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'UpdateAddonPosition',
                args: {
                    transport_url: active.id,
                    position
                }
            }
        });
    }, [orderedAddons, profile.addons, core.transport]);

    return {
        addons: orderedAddons,
        onDragEnd,
        disabled: profile.addonsLocked
    };
};

module.exports = useAddonReorder;
