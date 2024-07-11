// Copyright (C) 2017-2024 Smart code 203358507

import React from 'react'
import { Button } from 'stremio/common';
import { t } from 'i18next';
import classNames from 'classnames';
import styles from './CategoryOption.less';

type Props = {
    selected?: boolean,
    label: string,
    value: string,
    onSelect: (value: string) => void,
};

const CategoryOption = ({ selected, onSelect, label, value }: Props) => {

    return (
        <Button 
            className={classNames(styles['category-option'], {[styles['active']]: selected })}
            onClick={() => onSelect(value)}
        >
            {t(label.toUpperCase())}
        </Button>
    );
};

export default CategoryOption;