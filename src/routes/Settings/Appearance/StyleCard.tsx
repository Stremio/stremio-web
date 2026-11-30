// Copyright (C) 2017-2026 Smart code 203358507

import React, { memo } from 'react';
import classnames from 'classnames';
import { default as Icon } from '@stremio/stremio-icons/react';
import Button from 'stremio/components/Button';
import styles from './Appearance.less';

type Props = {
    label: string;
    selected: boolean;
    onClick: () => void;
    children: React.ReactNode;
};

const StyleCard = memo(({ label, selected, onClick, children }: Props) => {
    return (
        <Button
            className={classnames(styles['style-card'], { [styles['style-card-selected']]: selected })}
            role={'radio'}
            aria-checked={selected}
            onClick={onClick}
        >
            <div className={styles['style-card-preview']}>
                {children}
            </div>
            <div className={styles['style-card-footer']}>
                <span className={styles['style-card-label']}>{label}</span>
                {selected && <Icon className={styles['style-card-check']} name={'checkmark'} />}
            </div>
        </Button>
    );
});

StyleCard.displayName = 'StyleCard';

export default StyleCard;
