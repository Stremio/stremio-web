// Copyright (C) 2017-2026 Smart code 203358507

const ensureVideoDownloadUrl = (url: string | null | undefined, streamingServerUrls: (string | null | undefined)[]): string | null | undefined => {
    try {
        const parsedUrl = new URL(url ?? '');
        const isStreamingServerUrl = streamingServerUrls.some((streamingServerUrl) => {
            try {
                return parsedUrl.origin === new URL(streamingServerUrl ?? '').origin;
            } catch {
                return false;
            }
        });

        if (!isStreamingServerUrl) {
            return url;
        }

        parsedUrl.searchParams.set('external', '1');
        parsedUrl.searchParams.set('download', '1');
        return parsedUrl.toString();
    } catch {
        return url;
    }
};

export default ensureVideoDownloadUrl;
