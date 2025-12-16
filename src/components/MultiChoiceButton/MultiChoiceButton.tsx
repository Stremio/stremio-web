// Copyright (C) 2017-2024 Smart code 203358507

import React from 'react';
import classNames from 'classnames';
import { Button } from 'stremio/components';
import Dropdown from './Dropdown';
import useBinaryState from 'stremio/common/useBinaryState';
import useOutsideClick from 'stremio/common/useOutsideClick';
import Icon from '@stremio/stremio-icons/react';
import styles from './MultiChoiceButton.less';

type Option = {
    label: string;
    value: string | number;
    onClick?: () => void;
};

type Props = {
    className?: string;
    label: string;
    onClick: () => void;
    options: Option[];
    disabled?: boolean;
};

const MultiChoiceButton = ({ className, label, onClick, options, disabled }: Props) => {
    const [menuOpen, , closeMenu, toggleMenu] = useBinaryState(false);
    const containerRef = useOutsideClick(() => closeMenu());

    const onOptionSelect = (value: any) => {
        closeMenu();
    };

    return (
        <div className={classNames(styles['multi-choice-button'], className)} ref={containerRef}>
            <Button
                className={styles['main-button']}
                onClick={onClick}
                disabled={disabled}
                title={label}
            >
                {label}
            </Button>

            <Button
                className={styles['trigger-button']}
                onClick={toggleMenu}
                disabled={disabled}
                title={'More options'}
            >
                <Icon name={'caret-down'} className={classNames(styles['icon'], { [styles['open']]: menuOpen })} />
            </Button>

            <Dropdown
                options={options}
                isOpen={menuOpen}
                onClose={closeMenu}
                onSelect={onOptionSelect}
            />
        </div>
    );
};

export default MultiChoiceButton;
