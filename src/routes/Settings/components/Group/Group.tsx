// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import classNames from 'classnames';
import { SupporterBadge } from 'stremio/components';
import styles from './Group.less';

type Props = {
    className?: string,
    rowId?: string,
    title?: string,
    description?: string,
    padded?: boolean,
    supporters?: boolean,
    children: React.ReactNode,
};

const Group = ({ className, rowId, title, description, padded, supporters, children }: Props) => {
    return (
        <section className={classNames(className, styles['group'])} aria-label={title} data-row={rowId}>
            {
                title &&
                    <div className={styles['heading']}>
                        <h2 className={styles['title']}>{title}</h2>
                        {supporters ? <SupporterBadge size={'icon-only'} className={styles['supporters-badge']} /> : null}
                    </div>
            }
            {
                description &&
                    <p className={styles['description']}>{description}</p>
            }
            <div className={classNames(styles['card'], { [styles['padded']]: padded })}>
                {children}
            </div>
        </section>
    );
};

export default Group;
