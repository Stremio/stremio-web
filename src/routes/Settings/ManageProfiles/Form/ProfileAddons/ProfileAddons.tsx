// Copyright (C) 2017-2025 Smart code 203358507

import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useServices } from 'stremio/services';
import { Button, Image } from 'stremio/components';
import Icon from '@stremio/stremio-icons/react';
import AddAddonItem from './AddAddonItem';
import styles from './ProfileAddons.less';

type Props = {
    profileId: string;
    addons: Addon[];
};

const ProfileAddons = ({ profileId, addons }: Props) => {
    const { t } = useTranslation();
    const { core } = useServices();
    const [addMode, setAddMode] = useState(false);

    const onAdd = () => {
        setAddMode(true);
    };

    const onCancel = () => {
        setAddMode(false);
    };

    const handleAddUrl = useCallback((addon: Addon) => {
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
    }, [profileId]);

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
                    <div key={addon.transportUrl} className={styles['item']}>
                        <div className={styles['content']}>
                            {
                                addon.manifest.logo ?
                                    <Image
                                        className={styles['icon']}
                                        src={addon.manifest.logo}
                                        alt={addon.manifest.name}
                                    />
                                    :
                                    <Icon className={styles['icon']} name={'addons'} />
                            }
                            <div className={styles['title']}>{addon.manifest.name}</div>
                        </div>
                        {!addon.flags?.protected && (
                            <Button
                                className={styles['action']}
                                onClick={() => handleUninstall(addon)}
                            >
                                <Icon className={styles['icon']} name={'bin'} />
                            </Button>
                        )}
                    </div>
                ))}
                {addMode && (
                    <AddAddonItem onCancel={onCancel} onAddUrl={handleAddUrl} />
                )}
            </div>
            <div className={styles['footer']}>
                <Button
                    className={styles['add-addon']}
                    onClick={onAdd}
                >
                    <Icon name={'add'} className={styles['icon']} />
                    {t('ADD_ADDON')}
                </Button>
            </div>
        </div>
    );
};

export default ProfileAddons;
