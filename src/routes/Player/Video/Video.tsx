// Copyright (C) 2017-2026 Smart code 203358507

import React, { forwardRef } from 'react';
import classNames from 'classnames';
import styles from './styles.less';

const Video = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ className, ...events }, ref) => (
    <div className={classNames(className, styles['video-container'])} {...events}>
        <div ref={ref} className={styles['video']} />
    </div>
));

Video.displayName = 'Video';

export default Video;
