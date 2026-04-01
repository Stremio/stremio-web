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
