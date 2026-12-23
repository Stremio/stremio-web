// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import useProfile from 'stremio/common/useProfile';
import { useProfiles } from 'stremio/common/useProfiles';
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
    const profile = useProfile();
    const { currentProfile, installAddonForProfile, uninstallAddonForProfile } = useProfiles();
    const locked = profile.addonsLocked || currentProfile?.canManageAddons === false;
    const [addMode, setAddMode] = useState(false);

    const onAdd = () => {
        setAddMode(true);
    };

    const onCancel = () => {
        setAddMode(false);
    };

    const handleAddUrl = useCallback((addon: Addon) => {
        if (locked) return;
        installAddonForProfile(profileId, addon);
        setAddMode(false);
    }, [locked, profileId, installAddonForProfile]);

    const handleUninstall = useCallback((addon: Addon) => {
        if (locked) return;
        uninstallAddonForProfile(profileId, addon);
    }, [locked, profileId, uninstallAddonForProfile]);

    return (
        <div className={styles['addons']}>
            <div className={styles['list']}>
                {addons?.map((addon) => (
                    <Item key={addon.transportUrl} {...addon} handleUninstall={locked ? undefined : handleUninstall} />
                ))}
            </div>
            {!locked &&
                <div className={styles['footer']}>
                    {addMode ?
                        <Add key={profileId} onCancel={onCancel} onAddUrl={handleAddUrl} />
                        :
                        <Button className={styles['add-button']} onClick={onAdd}>
                            <Icon name={'add'} className={styles['icon']} />
                            {t('ADD_ADDON')}
                        </Button>
                    }
                </div>
            }
        </div>
    );
};

export default Addons;
