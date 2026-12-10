// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Group, RowButton } from '../../../components';
import ProfileStrip from '../../ProfileStrip';
import Actions from '../Actions';
import Field from '../Field';
import { NEW_PROFILE } from '../useImportFlow';
import styles from './Target.less';

type Props = {
    profiles: UserProfile[],
    canAdd: boolean,
    target: string,
    name: string,
    onPick: (id: string) => void,
    onName: (name: string) => void,
    onContinue: () => void,
};

const Target = ({ profiles, canAdd, target, name, onPick, onName, onContinue }: Props) => {
    const { t } = useTranslation();
    const canContinue = target !== '' && (target !== NEW_PROFILE || name.trim() !== '');

    const onNameChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => onName(event.target.value), [onName]);

    return (
        <React.Fragment>
            <Group title={t('SETTINGS_IMPORT_ACCOUNT_TARGET')}>
                <div className={styles['profiles']}>
                    <ProfileStrip
                        profiles={profiles}
                        selected={target}
                        canAdd={canAdd}
                        addLocked={false}
                        addLabel={t('SETTINGS_GROUP_NEW_PROFILE')}
                        onPick={onPick}
                    />
                </div>
                {
                    target === NEW_PROFILE &&
                        <div className={styles['name']}>
                            <Field label={t('USER_PROFILES_PROFILE_NAME')} value={name} onChange={onNameChange} onSubmit={canContinue ? onContinue : undefined} />
                        </div>
                }
            </Group>
            <Actions>
                <RowButton variant={'primary'} label={t('BUTTON_CONTINUE')} disabled={!canContinue} onClick={onContinue} />
            </Actions>
        </React.Fragment>
    );
};

export default Target;
