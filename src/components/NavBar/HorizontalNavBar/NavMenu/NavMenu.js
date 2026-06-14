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
const { default: SimplifiedMenuContent } = require('./SimplifiedMenuContent');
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
        userAvatar: profile.auth?.user?.avatar,
        anonymous: !profile.auth
    });
    const renderLabel = React.useMemo(() => ({ ref, className, children }) => (
        props.renderLabel({
            ref,
            className: classnames(className, { 'active': menuOpen }),
            onClick: popupLabelOnClick,
            children,
            profile,
            avatar: avatarUrl,
            menuOpen
        })
    ), [menuOpen, popupLabelOnClick, props.renderLabel, avatarUrl]);
    const renderMenu = React.useCallback(() => {
        return props.simplified ?
            <SimplifiedMenuContent onClick={popupMenuOnClick} />
            : <NavMenuContent onClick={popupMenuOnClick} />;
    }, [props.simplified]);
    React.useEffect(() => {
        if (!routeFocused) {
            closeMenu();
        }
    }, [routeFocused]);
    return (
        <Popup
            open={menuOpen}
            direction={'bottom-left'}
            onCloseRequest={closeMenu}
            renderLabel={renderLabel}
            renderMenu={renderMenu}
            className={styles['nav-menu-popup-label']}
        />
    );
};

NavMenu.propTypes = {
    renderLabel: PropTypes.func,
    simplified: PropTypes.bool,
};

module.exports = NavMenu;
