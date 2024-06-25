// Copyright (C) 2017-2024 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from 'stremio/common';
import classNames from 'classnames';
import styles from './styles.less';

type Props = {
    onClick: () => void,
    className?: string,
};


const IntroOutroPopup = (props: Props) => {
    const { t } = useTranslation();
    // const [introOutroType, setIntroOutroType] = React.useState<string | null>(null);

    return (
        <Button
            className={classNames(styles['intro-outro-popup'], props.className)}
            onClick={props.onClick}
        >
            <div className={styles['label']}>{ t('SKIP_INTRO') }</div>
        </Button>
    );
};

export default IntroOutroPopup;