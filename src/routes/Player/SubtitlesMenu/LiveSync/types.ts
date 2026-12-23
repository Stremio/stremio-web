// Copyright (C) 2017-2026 Smart code 203358507

import type { SubtitleCue } from '../../types';

export type RawSubtitle = SubtitleCue;

export type Subtitle = RawSubtitle & {
    isCurrent: boolean;
    selected: boolean;
    match: boolean;
    currentMatch: boolean;
};

const STRIP_HTML_RE = /<[^>]*>/g;

export const stripHTML = (html: string): string => {
    return html.replace(STRIP_HTML_RE, '');
};
