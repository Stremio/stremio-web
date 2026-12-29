// Copyright (C) 2017-2026 Smart code 203358507

const receivesWatchActivity = (manifest?: AddonManifest) => Array.isArray(manifest?.resources) &&
    manifest.resources.some((resource) => {
        const name = typeof resource === 'string' ? resource : resource?.name;
        return name === 'player' || name === 'library';
    });

export default receivesWatchActivity;
