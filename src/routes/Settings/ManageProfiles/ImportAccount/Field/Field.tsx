// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import styles from './Field.less';

const CredentialsTextInput = require('../../../../Intro/CredentialsTextInput');

type Props = React.InputHTMLAttributes<HTMLInputElement> & {
    label: string,
    onSubmit?: () => void,
};

const Field = ({ label, ...props }: Props) => {
    return (
        <label className={styles['field']}>
            <div className={styles['label']}>{label}</div>
            <CredentialsTextInput {...props} className={styles['input']} />
        </label>
    );
};

export default Field;
