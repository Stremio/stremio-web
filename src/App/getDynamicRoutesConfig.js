// Copyright (C) 2017-2024 Smart code 203358507

const routerViewsConfig = require('./routerViewsConfig');
const routes = require('stremio/routes');
const { routesRegexp } = require('stremio/common');

const getDynamicRouterViewsConfig = (hasPremium) => {
    const updatedConfig = routerViewsConfig.map((group) => [...group]);

    if (hasPremium) {
        updatedConfig[1].push({
            ...routesRegexp.downloads,
            component: routes.Downloads
        });
    }

    return updatedConfig;
};

module.exports = getDynamicRouterViewsConfig;
