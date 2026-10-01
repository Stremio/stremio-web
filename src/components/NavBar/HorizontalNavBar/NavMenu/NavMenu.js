// Copyright (C) 2017-2023 Smart code 203358507

const React = require('react');
const PropTypes = require('prop-types');
const classnames = require('classnames');
const { default: useRouteFocused } = require('stremio/common/useRouteFocused');
const Popup = require('stremio/components/Popup');
const useBinaryState = require('stremio/common/useBinaryState');
const useProfile = require('stremio/common/useProfile');
const { useAvatar } = require('stremio/common/useAvatar');
const { useProfiles } = require('stremio/common/useProfiles');
const NavMenuContent = require('./NavMenuContent');
const styles = require('./styles.less');

const NavMenu = (props) => {
    const routeFocused = useRouteFocused();
    const profile = useProfile();
    const { currentProfile } = useProfiles();
    const [menuOpen, , closeMenu, toggleMenu] = useBinaryState(false);
    const popupLabelOnClick = React.useCallback((event) => {
        if (!event.nativeEvent.togglePopupPrevented) {
            toggleMenu();
        }
    }, [toggleMenu]);
    const popupMenuOnClick = React.useCallback((event) => {
        event.nativeEvent.togglePopupPrevented = true;
    }, []);
    const { avatarUrl } = useAvatar({
        profileAvatar: currentProfile?.avatar,
        profileGravatar: currentProfile?.gravatar,
        userAvatar: profile.auth?.user?.avatar,
        anonymous: !profile.auth
    });
    const renderLabel = React.useMemo(() => ({ ref, className, children }) => (
        props.renderLabel({
            ref,
            className: classnames(className, { 'active': menuOpen }),
            onClick: props.hidden ? undefined : popupLabelOnClick,
            children,
            profile,
            avatar: avatarUrl,
            menuOpen,
            hidden: props.hidden
        })
    ), [menuOpen, popupLabelOnClick, props.renderLabel, avatarUrl, props.hidden, profile]);
    const renderMenu = React.useCallback(() => {
        return props.renderMenu ?
            props.renderMenu({ onClose: closeMenu, onClick: popupMenuOnClick }) :
            <NavMenuContent onClick={popupMenuOnClick} onClose={closeMenu} />;
    }, [props.renderMenu, popupMenuOnClick, closeMenu]);
    React.useEffect(() => {
        if (!routeFocused || props.hidden) {
            closeMenu();
        }
    }, [routeFocused, props.hidden, closeMenu]);
    return (
        <Popup
            open={menuOpen && routeFocused && !props.hidden}
            direction={'bottom-left'}
            portal={props.portal}
            menuClassName={props.menuClassName}
            onCloseRequest={closeMenu}
            renderLabel={renderLabel}
            renderMenu={renderMenu}
            className={props.className || styles['nav-menu-popup-label']}
        />
    );
};

NavMenu.propTypes = {
    renderLabel: PropTypes.func,
    renderMenu: PropTypes.func,
    className: PropTypes.string,
    portal: PropTypes.bool,
    menuClassName: PropTypes.string,
    hidden: PropTypes.bool,
};

module.exports = NavMenu;
