// Copyright (C) 2017-2026 Smart code 203358507

import { precacheAndRoute } from 'workbox-precaching';
import { clientsClaim } from 'workbox-core';
import { registerRoute } from 'workbox-routing';
import { StaleWhileRevalidate } from 'workbox-strategies';
import { CacheableResponsePlugin } from 'workbox-cacheable-response';
import { ExpirationPlugin } from 'workbox-expiration';

clientsClaim();

// Precache all assets from the webpack build
precacheAndRoute(self.__WB_MANIFEST);

registerRoute(
    /^https:\/\/(?:www\.)?gravatar\.com\/avatar\//,
    new StaleWhileRevalidate({
        cacheName: 'gravatar-images',
        plugins: [
            new CacheableResponsePlugin({ statuses: [0, 200] }),
            new ExpirationPlugin({
                maxEntries: 20,
                maxAgeSeconds: 30 * 24 * 60 * 60,
                purgeOnQuotaError: true,
            }),
        ],
    })
);

// Handle notification requests from the main thread
self.addEventListener('message', (event) => {
    if (event.data?.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
    if (event.data?.type === 'SHOW_NOTIFICATION') {
        const { title, body, icon, tag, data } = event.data.payload;
        event.waitUntil(
            self.registration.showNotification(title, {
                body,
                icon,
                tag,
                data,
                badge: '/images/icon_196x196.png',
            })
        );
    }
});

// Handle notification clicks — deep link into the app
self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const deepLink = event.notification.data?.deepLink;
    if (!deepLink) return;

    event.waitUntil(
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
            for (const client of windowClients) {
                if (client.url.includes(self.location.origin)) {
                    return client.focus().then((focusedClient) => {
                        focusedClient.navigate(deepLink);
                    });
                }
            }
            return self.clients.openWindow(deepLink);
        })
    );
});
