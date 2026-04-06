export type RawSubtitle = {
    startTime: number;
    endTime: number;
    text: string;
    isCurrent: boolean;
};

export type Subtitle = RawSubtitle & {
    selected: boolean;
    match: boolean;
    currentMatch: boolean;
};

const STRIP_HTML_RE = /<[^>]*>/g;

export const stripHTML = (html: string): string => {
    return html.replace(STRIP_HTML_RE, '');
};
