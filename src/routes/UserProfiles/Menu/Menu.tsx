// Copyright (C) 2017-2025 Smart code 203358507

import React, { useMemo } from 'react';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import { useBinaryState } from 'stremio/common';
import { Button, Image, Popup } from 'stremio/components';
import { useRouteFocused } from 'stremio/router';
import MenuContent from './MenuContent';
import styles from './Menu.less';

type Props = {
    profile: UserProfile | null,
};

const NavMenu = ({ profile }: Props) => {
    const routeFocused = useRouteFocused();
    const [menuOpen, , closeMenu, toggleMenu] = useBinaryState(false);

    const avatar = useMemo(() => {
        return profile?.avatar || require('/images/avatar-0.png');
    }, [profile]);

    const renderLabelComponent = React.useCallback(({ ref, className, onClick, children, }) => (
        <Button ref={ref} className={classNames(className, styles['menu-toggle'], styles['menu-button-container'])} tabIndex={-1} onClick={onClick}>
            <Image src={avatar} alt={profile?.name || ''} className={styles['avatar']} />
            <Icon name={'caret-down'} className={classNames(styles['icon'], { [styles['open']]: menuOpen })} />
            {children}
        </Button>
    ), [menuOpen]);
    const popupLabelOnClick = React.useCallback((event) => {
        if (!event.nativeEvent.togglePopupPrevented) {
            toggleMenu();
        }
    }, [toggleMenu]);
    const popupMenuOnClick = React.useCallback((event) => {
        event.nativeEvent.togglePopupPrevented = true;
    }, []);
    const renderLabel = React.useMemo(() => ({ ref, className, children }) => (
        renderLabelComponent({
            ref,
            className: classNames(className, { 'active': menuOpen }),
            onClick: popupLabelOnClick,
            children,
        })
    ), [menuOpen, popupLabelOnClick, renderLabelComponent]);
    const renderMenu = React.useCallback(() => (
        <MenuContent onClick={popupMenuOnClick} />
    ), []);
    React.useEffect(() => {
        if (!routeFocused) {
            closeMenu();
        }
    }, [routeFocused]);
    return (
        <div className={styles['menu-holder']}>
            <Popup
                open={menuOpen}
                direction={'bottom-left'}
                onCloseRequest={closeMenu}
                renderLabel={renderLabel}
                renderMenu={renderMenu}
            />
        </div>
    );
};

export default NavMenu;
