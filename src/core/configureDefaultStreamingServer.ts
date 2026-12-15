import CONSTANTS from 'stremio/common/CONSTANTS';

const localDefaults = new Set([
    CONSTANTS.DEFAULT_STREAMING_SERVER_URL,
    'http://localhost:11470/',
]);

function parseServerUrl(value: string, base?: string) {
    try {
        const url = new URL(value, base);
        return (url.protocol === 'http:' || url.protocol === 'https:') && !url.username && !url.password
            ? url
            : null;
    } catch {
        return null;
    }
}

export default async function configureDefaultStreamingServer(transport: CoreTransport, value?: string | null) {
    if (!value) return;

    const server = parseServerUrl(value, value === '/' ? window.location.origin : undefined);
    if (!server) return;

    const { profile: { settings }, streamingServerUrls } = await transport.getState('ctx') as Ctx;
    const selected = parseServerUrl(settings.streamingServerUrl);
    if (selected && (selected.href === server.href || !localDefaults.has(selected.href))) return;

    if (!streamingServerUrls.some(({ url }) => parseServerUrl(url)?.href === server.href)) {
        await transport.dispatch({ action: 'Ctx', args: { action: 'AddServerUrl', args: server.href } });
    }

    await transport.dispatch({
        action: 'Ctx',
        args: { action: 'UpdateSettings', args: { ...settings, streamingServerUrl: server.href } },
    });
}
