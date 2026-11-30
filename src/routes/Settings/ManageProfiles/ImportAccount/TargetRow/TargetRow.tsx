// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useAvatar } from 'stremio/common/useAvatar';
import { Avatar } from 'stremio/components';
import { RowButton } from '../../../components';
import styles from './TargetRow.less';

type Props = {
    name: string,
    profile?: UserProfile,
    onChange: () => void,
};

const TargetRow = ({ name, profile, onChange }: Props) => {
    const { t } = useTranslation();
    const { avatarUrl } = useAvatar({
        profileAvatar: profile?.avatar,
        profileGravatar: profile?.gravatar,
    });

    return (
        <div className={styles['target-row']}>
            <Avatar className={styles['avatar']} src={avatarUrl} />
            <div className={styles['name']} title={name}>{name}</div>
            <RowButton label={t('BACK')} onClick={onChange} />
        </div>
    );
};

export default TargetRow;
