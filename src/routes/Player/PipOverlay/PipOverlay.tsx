// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import Button from 'stremio/components/Button';
import styles from './PipOverlay.less';

const PipOverlay = ({ onExit }: { onExit: () => void }) => {
    const { t } = useTranslation();

    return (
        <React.Fragment>
            <Icon name={'pip-enter'} />
            <h3 className={styles['title']}>{t('PLAYER_PICTURE_IN_PICTURE')}</h3>
            <Button role={'button'} onClick={onExit}>{t('PLAYER_EXIT_PICTURE_IN_PICTURE')}</Button>
        </React.Fragment>
    );
};

export default PipOverlay;
