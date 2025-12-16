// Copyright (C) 2017-2024 Smart code 203358507

import React, { useRef, useEffect } from 'react';
import classNames from 'classnames';
import styles from './Dropdown.less';

type Option = {
    label: string;
    value: string | number;
    onClick?: () => void;
};

type Props = {
    options: Option[];
    isOpen: boolean;
    onClose: () => void;
    onSelect: (value: any) => void;
};

const Dropdown = ({ options, isOpen, onClose, onSelect }: Props) => {
    return (
        <div className={classNames(styles['dropdown'], 'multichoice-dropdown-menu', { [styles['open']]: isOpen })}>
            {options.map((option, index) => (
                <div
                    key={index}
                    className={styles['dropdown-option']}
                    onClick={(e) => {
                        e.stopPropagation();
                        if (option.onClick) option.onClick();
                        onSelect(option.value);
                        onClose();
                    }}
                >
                    {option.label}
                </div>
            ))}
        </div>
    );
};

export default Dropdown;
