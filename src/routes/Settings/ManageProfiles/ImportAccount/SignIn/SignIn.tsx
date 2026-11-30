// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import type { ImportSource } from 'stremio/common/useProfiles';
import { Group, Row, RowButton } from '../../../components';
import Actions from '../Actions';
import Field from '../Field';
import TargetRow from '../TargetRow';
import useImportSignIn from '../useImportSignIn';
import styles from './SignIn.less';

type Props = {
    name: string,
    profile?: UserProfile,
    email: string,
    password: string,
    onEmail: (email: string) => void,
    onPassword: (password: string) => void,
    onChange: () => void,
    onSignedIn: (source: ImportSource) => void,
    onImport: () => void,
};

const SignIn = ({ name, profile, email, password, onEmail, onPassword, onChange, onSignedIn, onImport }: Props) => {
    const { t } = useTranslation();
    const social = useImportSignIn(onSignedIn);
    const canImport = email.trim() !== '' && password !== '';

    const onEmailChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => onEmail(event.target.value), [onEmail]);
    const onPasswordChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => onPassword(event.target.value), [onPassword]);

    return (
        <React.Fragment>
            <Group title={t('SETTINGS_IMPORT_ACCOUNT_TARGET')}>
                <TargetRow name={name} profile={profile} onChange={onChange} />
            </Group>
            {
                social.waiting ?
                    <Group title={t('SETTINGS_IMPORT_ACCOUNT_SIGN_IN_WITH')}>
                        <Row label={t('SETTINGS_IMPORT_ACCOUNT_WAITING')}>
                            <RowButton label={t('BUTTON_CANCEL')} onClick={social.cancel} />
                        </Row>
                    </Group>
                    :
                    <React.Fragment>
                        <Group title={t('SETTINGS_IMPORT_ACCOUNT_SIGN_IN_WITH')}>
                            <Row icon={'facebook'} label={t('WEBSITE_FACEBOOK')}>
                                <RowButton label={t('BUTTON_CONTINUE')} onClick={social.facebook} />
                            </Row>
                            <Row icon={'macos'} label={t('SETTINGS_IMPORT_ACCOUNT_APPLE')}>
                                <RowButton label={t('BUTTON_CONTINUE')} onClick={social.apple} />
                            </Row>
                        </Group>
                        <Group title={t('SETTINGS_IMPORT_ACCOUNT_OR_EMAIL')}>
                            <div className={styles['fields']}>
                                <Field label={t('EMAIL')} type={'email'} autoComplete={'email'} value={email} onChange={onEmailChange} onSubmit={onImport} />
                                <Field label={t('PASSWORD')} type={'password'} autoComplete={'current-password'} value={password} onChange={onPasswordChange} onSubmit={onImport} />
                            </div>
                        </Group>
                        <Actions>
                            <RowButton variant={'primary'} label={t('SETTINGS_IMPORT_ACCOUNT_ACTION')} disabled={!canImport} onClick={onImport} />
                        </Actions>
                    </React.Fragment>
            }
        </React.Fragment>
    );
};

export default SignIn;
