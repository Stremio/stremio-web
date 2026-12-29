// Copyright (C) 2017-2026 Smart code 203358507

import React, { useMemo } from 'react';
import { CONSTANTS } from 'stremio/common';
import MetaPreview from 'stremio/components/MetaPreview';
import styles from './SideDrawer.less';

type Props = {
    metaItem: MetaItem,
    seriesInfo: SeriesInfo | null,
};

const Info = ({ metaItem, seriesInfo }: Props) => {
    const links = useMemo(() => seriesInfo !== null ?
        metaItem.links.filter(({ category }) => category === CONSTANTS.SHARE_LINK_CATEGORY)
        :
        metaItem.links, [metaItem.links, seriesInfo]);

    return (
        <MetaPreview
            className={styles['info']}
            name={metaItem.name}
            logo={metaItem.logo}
            runtime={metaItem.runtime}
            releaseInfo={metaItem.releaseInfo}
            released={metaItem.released}
            description={metaItem.description}
            links={links}
        />
    );
};

export default Info;
