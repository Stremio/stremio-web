// Copyright (C) 2017-2025 Smart code 203358507

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useServices } from 'stremio/services';
import { Button } from 'stremio/components';
import Icon from '@stremio/stremio-icons/react';
import Item from './Item';
import Add from './Add';
import styles from './Addons.less';

type Props = {
    profileId: string;
    addons: Addon[];
};

const Addons = ({ profileId, addons }: Props) => {
    const { t } = useTranslation();
    const { core } = useServices();
    const [addMode, setAddMode] = useState(false);

    const onAdd = () => {
        setAddMode(true);
    };

    const onCancel = () => {
        setAddMode(false);
    };

    const handleAddUrl = (addon: Addon) => {
        core.transport.dispatch({
            action: 'ProfilesManager',
            args: {
                action: 'InstallAddonForProfile',
                args: {
                    profile_id: profileId,
                    addon: addon,
                },
            },
        });
        setAddMode(false);
    };

    const handleUninstall = (addon: Addon) => {
        core.transport.dispatch({
            action: 'ProfilesManager',
            args: {
                action: 'UninstallAddonForProfile',
                args: {
                    profile_id: profileId,
                    addon: addon,
                },
            },
        });
    };

    return (
        <div className={styles['addons']}>
            <div className={styles['header']}>
                <div className={styles['title']}>{t('USER_PROFILES_ADDONS')}</div>
            </div>
            <div className={styles['list']}>
                {addons?.map((addon) => (
                    <Item key={addon.transportUrl} {...addon} handleUninstall={handleUninstall} />
                ))}
            </div>
            <div className={styles['footer']}>
                {addMode ?
                    <Add onCancel={onCancel} onAddUrl={handleAddUrl} />
                    : <Button
                        className={styles['add-button']}
                        onClick={onAdd}
                    >
                        <Icon name={'add'} className={styles['icon']} />
                        {t('ADD_ADDON')}
                    </Button>
                }
            </div>
        </div>
    );
};

export default Addons;
