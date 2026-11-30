// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { useProfile } from 'stremio/common';
import { Button, Toggle } from 'stremio/components';
import { Group, Row, RowButton } from '../../components';
import { ACCOUNT_SETTINGS_URL } from '../../Account/Account';
import { useFormState } from '../useFormState';
import { useFormActions } from '../useFormActions';
import Avatars from '../Avatars';
import NameField from './NameField';
import Security from './Security';
import DeleteProfile from './DeleteProfile';
import styles from './ProfileForm.less';

type Props = {
    profile?: UserProfile,
    addMode: boolean,
    addLocked: boolean,
};

const ProfileForm = ({ profile, addMode, addLocked }: Props) => {
    const { t } = useTranslation();
    const account = useProfile();

    const {
        data,
        handleFieldChange,
        handleToggle,
        handleAvatar,
        handleInput,
        clearPinFields,
        resetForm,
        avatarUrl,
    } = useFormState({ profile, addMode });

    const { handleCreateProfile, handleSavePin, handleRemovePin, handleDelete } = useFormActions({
        data,
        addMode,
        profile,
        clearPinFields,
        resetForm,
    });

    const pinLength = data.pin.join('').length;
    const confirmLength = data.confirmPin.join('').length;
    const pinPartial = (pinLength > 0 || confirmLength > 0) && (pinLength !== 4 || confirmLength !== 4);
    const child = !addMode && profile?.isMaster === false;

    if ((child && profile?.locked) || (addMode && addLocked)) {
        return (
            <React.Fragment>
                <Group rowId={'locked'}>
                    <Row label={profile?.name ?? t('USER_PROFILES_ADD_PROFILE')} supporters>
                        <RowButton label={t('SETTINGS_MANAGE_SUBSCRIPTION')} href={ACCOUNT_SETTINGS_URL} external={true} />
                    </Row>
                </Group>
                {
                    profile &&
                        <DeleteProfile name={profile.name} onDelete={handleDelete} />
                }
            </React.Fragment>
        );
    }

    return (
        <React.Fragment>
            <Group rowId={'identity'} title={addMode ? t('SETTINGS_GROUP_NEW_PROFILE') : t('SETTINGS_GROUP_NAME_AVATAR')}>
                <NameField avatarUrl={avatarUrl} value={data.name} onChange={handleInput('name')} />
                <Avatars
                    onAvatarSelect={handleAvatar}
                    onGravatarSelect={handleFieldChange('gravatarHash')}
                    selectedAvatar={data.selectedAvatar}
                    selectedGravatarHash={data.gravatarHash}
                    defaultGravatarEmail={profile?.isMaster ? account.auth?.user.email : undefined}
                />
            </Group>
            <Security
                addMode={addMode}
                hasPin={profile?.hasPin === true}
                pin={data.pin}
                confirmPin={data.confirmPin}
                onPinChange={handleFieldChange('pin')}
                onConfirmPinChange={handleFieldChange('confirmPin')}
                onSave={handleSavePin}
                onRemove={handleRemovePin}
                onCancel={clearPinFields}
            />
            {
                addMode &&
                    <Group title={t('ADDONS')}>
                        <Row rowId={'clone'} label={t('USER_PROFILES_CLONE_ADDONS')} description={t('USER_PROFILES_CLONE_ADDONS_DESCRIPTION')}>
                            <Toggle aria-label={t('USER_PROFILES_CLONE_ADDONS')} checked={data.cloneAddons} onClick={handleToggle('cloneAddons')} />
                        </Row>
                        <Row rowId={'allowAddons'} label={t('USER_PROFILES_ALLOW_MANAGE_ADDONS')}>
                            <Toggle aria-label={t('USER_PROFILES_ALLOW_MANAGE_ADDONS')} checked={data.canManageAddons} onClick={handleToggle('canManageAddons')} />
                        </Row>
                    </Group>
            }
            {
                addMode &&
                    <div className={styles['submit']}>
                        <RowButton
                            variant={'primary'}
                            icon={'add'}
                            label={t('USER_PROFILES_ADD_PROFILE')}
                            disabled={data.name.trim() === '' || pinPartial}
                            onClick={handleCreateProfile}
                        />
                    </div>
            }
            {
                !addMode && profile &&
                    <Group title={t('Library')}>
                        <Row rowId={'import'} label={t('SETTINGS_IMPORT_ACCOUNT')} description={t('SETTINGS_IMPORT_ACCOUNT_DESC')} stackOnPhone={true}>
                            <RowButton label={t('SETTINGS_IMPORT_ACCOUNT_ACTION')} href={`#/settings/manage-profiles/import/${profile._id}`} />
                        </Row>
                    </Group>
            }
            {
                child && profile &&
                    <Group title={t('SETTINGS_GROUP_ADDONS_CATALOGS')}>
                        <Row rowId={'allowAddons'} label={t('USER_PROFILES_ALLOW_MANAGE_ADDONS')}>
                            <Toggle aria-label={t('USER_PROFILES_ALLOW_MANAGE_ADDONS')} checked={data.canManageAddons} onClick={handleToggle('canManageAddons')} />
                        </Row>
                        <Row rowId={'customize'} label={t('USER_PROFILES_CUSTOMIZE_ADDONS_CATALOGS')} control={'wide'}>
                            <Button className={styles['value']} href={`#/settings/manage-profiles/${profile._id}/addons`}>
                                <div className={styles['label']}>{t('SETTINGS_ADDONS_COUNT', { count: profile.addons?.length ?? 0 })}</div>
                                <Icon className={styles['icon']} name={'chevron-forward'} />
                            </Button>
                        </Row>
                    </Group>
            }
            {
                child && profile &&
                    <DeleteProfile name={profile.name} onDelete={handleDelete} />
            }
        </React.Fragment>
    );
};

export default ProfileForm;
