declare module '@stremio/stremio-core-web/bridge';

declare module '*.less' {
    const resource: Record<string, string>;
    export = resource;
}

declare module 'stremio-router';
declare module 'stremio/components/NavBar';
declare module 'stremio/components/ModalDialog';
declare module 'stremio/components/Toggle';
