// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import styles from './Item.less';
import Icon from '@stremio/stremio-icons/react';
import { Button } from 'stremio/components';
import Image from 'stremio/components/Image';

type Props = Addon & {
    handleUninstall?: (addon: Addon) => void;
};

const Item = ({ handleUninstall, ...addon }: Props) => {
    return (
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
            {handleUninstall && !addon.flags?.protected && (
                <Button
                    className={styles['action']}
                    onClick={() => handleUninstall(addon)}
                >
                    <Icon className={styles['icon']} name={'bin'} />
                </Button>
            )}
        </div>
    );
};

export default Item;
