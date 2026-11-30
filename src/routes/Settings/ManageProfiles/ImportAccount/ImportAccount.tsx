// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import classNames from 'classnames';
import { useTranslation } from 'react-i18next';
import { useProfiles } from 'stremio/common/useProfiles';
import { Page } from '../../components';
import Done from './Done';
import Importing from './Importing';
import SignIn from './SignIn';
import Target from './Target';
import useImportFlow, { NEW_PROFILE } from './useImportFlow';
import styles from './ImportAccount.less';

type Props = {
    target?: string,
};

const ImportAccount = ({ target: initialTarget }: Props) => {
    const { t } = useTranslation();
    const { userProfiles, maxProfiles } = useProfiles();
    const profiles: UserProfile[] = userProfiles ?? [];
    const canAdd = profiles.length < maxProfiles;
    const flow = useImportFlow({ profiles, canAdd, initialTarget });
    const backId = initialTarget && initialTarget !== NEW_PROFILE ? initialTarget : '';
    const importing = flow.step === 'importing';

    return (
        <div className={classNames(styles['import-account'], { [styles['importing']]: importing })}>
            <Page
                title={t('SETTINGS_IMPORT_ACCOUNT')}
                scope={flow.lead}
                back={importing ? undefined : { href: `#/settings/manage-profiles/${backId}`, label: t('USER_PROFILES_MANAGE_PROFILES') }}
            >
                {
                    flow.step === 'target' &&
                        <Target
                            profiles={profiles}
                            canAdd={canAdd}
                            target={flow.target}
                            name={flow.name}
                            onPick={flow.onPick}
                            onName={flow.onName}
                            onContinue={flow.onContinue}
                        />
                }
                {
                    flow.step === 'sign-in' &&
                        <SignIn
                            name={flow.targetName}
                            profile={flow.targetProfile}
                            email={flow.email}
                            password={flow.password}
                            onEmail={flow.onEmail}
                            onPassword={flow.onPassword}
                            onChange={flow.onChange}
                            onSignedIn={flow.onSignedIn}
                            onImport={flow.onImport}
                        />
                }
                {
                    importing &&
                        <Importing email={flow.sourceEmail} name={flow.targetName} profile={flow.targetProfile} />
                }
                {
                    flow.step === 'done' && flow.result &&
                        <Done result={flow.result} canSwitch={flow.canSwitch} onSwitch={flow.onSwitch} />
                }
            </Page>
        </div>
    );
};

export default ImportAccount;
