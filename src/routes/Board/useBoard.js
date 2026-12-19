// Copyright (C) 2017-2023 Smart code 203358507

const React = require('react');
const { useCore } = require('stremio/core');
const { useModelState } = require('stremio/common');

const useBoard = () => {
    const core = useCore();
    const action = React.useMemo(() => ({
        action: 'Load',
        args: {
            model: 'CatalogsWithExtra',
            args: { extra: [] }
        }
    }), []);
    const loadRange = React.useCallback((range) => {
        core.transport.dispatch({
            action: 'CatalogsWithExtra',
            args: {
                action: 'LoadRange',
                args: range
            }
        }, 'board');
    }, [core.transport]);
    const loadNextPage = React.useCallback((index) => {
        core.transport.dispatch({
            action: 'CatalogsWithExtra',
            args: {
                action: 'LoadNextPage',
                args: index
            }
        }, 'board');
    }, [core.transport]);
    const board = useModelState({ model: 'board', action, deps: ['ctx'] });

    return [board, loadRange, loadNextPage];
};

module.exports = useBoard;
