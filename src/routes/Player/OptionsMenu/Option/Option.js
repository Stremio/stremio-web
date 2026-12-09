// Copyright (C) 2017-2023 Smart code 203358507

const React = require('react');
const PropTypes = require('prop-types');
const classnames = require('classnames');
const { default: Icon } = require('@stremio/stremio-icons/react');
const { Button } = require('stremio/components');
const styles = require('./styles');

const Option = ({ icon, label, deviceId, disabled, expanded, onClick, onKeyDown }) => {
    const onButtonClick = React.useCallback(() => {
        if (typeof onClick === 'function') {
            onClick(deviceId);
        }
    }, [onClick, deviceId]);
    return (
        <Button className={classnames(styles['option-container'], { 'disabled': disabled })} disabled={disabled} role={typeof expanded === 'boolean' ? 'button' : undefined} activateOnSpace={typeof expanded === 'boolean'} aria-expanded={expanded} onClick={onButtonClick} onKeyDown={onKeyDown}>
            <Icon className={styles['icon']} name={icon} />
            <div className={styles['label']}>{ label }</div>
        </Button>
    );
};

Option.propTypes = {
    icon: PropTypes.string,
    label: PropTypes.string,
    deviceId: PropTypes.string,
    disabled: PropTypes.bool,
    expanded: PropTypes.bool,
    onClick: PropTypes.func,
    onKeyDown: PropTypes.func,
};

module.exports = Option;
