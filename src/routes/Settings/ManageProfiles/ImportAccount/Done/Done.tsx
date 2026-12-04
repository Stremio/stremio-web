// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Group, Row, RowButton } from '../../../components';
import Actions from '../Actions';
import type { ImportResult } from '../useAccountImport';
import styles from './Done.less';

type Props = {
    result: ImportResult,
    canSwitch: boolean,
    onSwitch: () => void,
};

const Done = ({ result, canSwitch, onSwitch }: Props) => {
    const { t } = useTranslation();

    return (
        <React.Fragment>
            <Group title={t('SUMMARY')}>
                <Row label={t('SETTINGS_IMPORT_ACCOUNT_LIBRARY')}>
                    <div className={styles['count']}>{result.imported.libraryItems}</div>
                </Row>
                <Row label={t('ADDONS')}>
                    <div className={styles['count']}>{result.imported.addons}</div>
                </Row>
            </Group>
            <Actions>
                <RowButton label={t('DONE')} href={`#/settings/manage-profiles/${result.profileId}`} />
                {canSwitch && <RowButton variant={'primary'} label={t('USER_PROFILES_SWITCH_PROFILE')} onClick={onSwitch} />}
            </Actions>
        </React.Fragment>
    );
};

export default Done;
