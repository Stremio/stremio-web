// Copyright (C) 2017-2026 Smart code 203358507

import type React from 'react';
import type ActionMenu from 'stremio/components/ActionMenu';

type Props = React.HTMLAttributes<HTMLElement> & {
    type: string,
    name: string,
    caption?: string,
    poster?: string | null | {
        src: string | null,
        shape: PosterShape,
        changeCursor?: boolean,
        overlay?: React.ReactNode,
    },
    posterShape?: PosterShape,
    posterChangeCursor?: boolean,
    progress?: number,
    newVideos?: number,
    options?: React.ComponentProps<typeof ActionMenu>['options'],
    actionMenu?: boolean,
    href?: string | null,
    deepLinks?: MetaItemDeepLinks | null,
    optionOnSelect?: (event: { value: string }) => void,
    onDismissClick?: React.MouseEventHandler,
    onPlayClick?: React.MouseEventHandler,
    downloaded?: boolean,
    dimmed?: boolean,
    watched?: boolean,
    live?: boolean,
};

declare const MetaItem: React.ComponentType<Props>;
export = MetaItem;
