// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { Button } from 'stremio/components';
import DeleteConfirmation from '../DeleteConfirmation';
import styles from './DeleteProfile.less';

type Props = {
    name: string,
    onDelete: () => void,
};

const DeleteProfile = ({ name, onDelete }: Props) => {
    const { t } = useTranslation();
    const ref = useRef<HTMLDivElement>(null);
    const touchedRef = useRef(false);
    const [asking, setAsking] = useState(false);

    const onAsk = useCallback(() => {
        touchedRef.current = true;
        setAsking(true);
    }, []);

    const onCancel = useCallback(() => {
        touchedRef.current = true;
        setAsking(false);
    }, []);

    const onKeyDown = useCallback((event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Escape' && asking) {
            event.stopPropagation();
            onCancel();
        }
    }, [asking, onCancel]);

    useEffect(() => {
        if (!touchedRef.current) return;

        const target = ref.current?.querySelector<HTMLElement>(asking ? '[data-cancel]' : '[data-ask]');
        target?.focus({ preventScroll: true, focusVisible: false });
    }, [asking]);

    return (
        <div ref={ref} className={styles['delete-profile']} data-row={'delete'} onKeyDown={onKeyDown}>
            {
                asking ?
                    <DeleteConfirmation name={name} onCancel={onCancel} onConfirm={onDelete} />
                    :
                    <Button className={styles['ask']} data-ask={true} onClick={onAsk}>
                        <Icon className={styles['icon']} name={'bin'} />
                        <div className={styles['label']}>{t('USER_PROFILES_DELETE_PROFILE_BUTTON')}</div>
                    </Button>
            }
        </div>
    );
};

export default DeleteProfile;
