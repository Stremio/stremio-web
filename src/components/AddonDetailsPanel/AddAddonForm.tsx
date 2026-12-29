// Copyright (C) 2017-2026 Smart code 203358507

import React, { useId, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import classNames from 'classnames';
import Button from 'stremio/components/Button';
import TextInput from 'stremio/components/TextInput';
import { parseAddonUrl } from './addonUrl';
import styles from './AddonDetailsPanel.less';

type Props = {
    url: string,
    invalid: boolean,
    onChange: (value: string, invalid: boolean) => void,
    onSubmit: (url: string) => void,
    onCancel: () => void,
};

const AddAddonForm = ({ url, invalid, onChange, onSubmit, onCancel }: Props) => {
    const { t } = useTranslation();
    const input = useRef<HTMLInputElement>(null);
    const helpId = useId();
    const errorId = useId();

    const submit = (event: React.SyntheticEvent) => {
        event.preventDefault();
        const parsed = parseAddonUrl(url);
        if (!parsed) {
            onChange(url, true);
            input.current?.focus();
            return;
        }
        onSubmit(parsed);
    };

    return (
        <form className={styles['picker']} noValidate onSubmit={submit}>
            <div className={styles['body']}>
                <p className={styles['description']} id={helpId}>{t('ADD_ADDON_DESCRIPTION')}</p>
                <label className={classNames(styles['search-pill'], { [styles['invalid']]: invalid })}>
                    <Icon className={styles['icon']} name={'link'} />
                    <TextInput
                        ref={input}
                        inputMode={'url'}
                        autoFocus
                        aria-label={t('PASTE_ADDON_URL')}
                        aria-describedby={`${helpId} ${errorId}`}
                        aria-invalid={invalid}
                        placeholder={t('PASTE_ADDON_URL')}
                        value={url}
                        onChange={(event) => onChange(event.currentTarget.value, false)}
                        onSubmit={submit}
                    />
                </label>
                <p className={styles['error']} id={errorId} role={'alert'}>
                    {invalid && <><Icon className={styles['icon']} name={'warning'} />{t('ERR_NOT_ADDON_URL')}</>}
                </p>
            </div>
            <div className={styles['footer']}>
                <div className={styles['buttons']}>
                    <Button className={styles['pill']} role={'button'} activateOnSpace onClick={onCancel}>
                        {t('BUTTON_CANCEL')}
                    </Button>
                    <Button className={classNames(styles['pill'], styles['action'])} role={'button'} activateOnSpace onClick={submit}>
                        {t('ADDON_ADD')}
                    </Button>
                </div>
            </div>
        </form>
    );
};

export default AddAddonForm;
