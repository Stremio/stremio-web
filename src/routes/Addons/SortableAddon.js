// Copyright (C) 2017-2026 Smart code 203358507

const React = require('react');
const PropTypes = require('prop-types');
const classnames = require('classnames');
const { useSortable } = require('@dnd-kit/sortable');
const { CSS } = require('@dnd-kit/utilities');
const styles = require('./styles');

const SortableAddon = ({ id, className, disabled, children }) => {
    const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id, disabled });
    const style = React.useMemo(() => ({
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 1 : undefined
    }), [transform, transition, isDragging]);
    const dragHandle = React.useMemo(() => ({
        attributes,
        listeners,
        setActivatorNodeRef
    }), [attributes, listeners, setActivatorNodeRef]);
    return (
        <div
            ref={setNodeRef}
            className={classnames(styles['sortable-addon'], className, { [styles['dragging']]: isDragging })}
            style={style}
        >
            {children(dragHandle)}
        </div>
    );
};

SortableAddon.propTypes = {
    id: PropTypes.string.isRequired,
    className: PropTypes.string,
    disabled: PropTypes.bool,
    children: PropTypes.func.isRequired
};

module.exports = SortableAddon;
