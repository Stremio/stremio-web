// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback, useEffect, useState } from 'react';

const useCarousel = (ids: string[], initiallyPaused: boolean) => {
    const [activeId, setActiveId] = useState(ids[0]);
    const [direction, setDirection] = useState<'next' | 'prev'>('next');
    const [paused, setPaused] = useState(initiallyPaused);
    const [shown, setShown] = useState(() => new Set([...ids.slice(0, 2), ...ids.slice(-1)]));
    const index = Math.max(ids.indexOf(activeId), 0);
    const currentId = ids[index];
    const previousId = ids[(index + ids.length - 1) % ids.length];
    const nextId = ids[(index + 1) % ids.length];

    useEffect(() => {
        if (currentId === undefined) return;
        setShown((shown) => {
            if (shown.has(currentId) && shown.has(previousId) && shown.has(nextId)) return shown;
            return new Set(shown).add(currentId).add(previousId).add(nextId);
        });
    }, [currentId, previousId, nextId]);

    const go = useCallback((target: number) => {
        if (ids.length > 0) {
            const delta = (target - index) % ids.length;
            const step = Math.abs(delta) > ids.length / 2 ? delta - Math.sign(delta) * ids.length : delta;
            if (step !== 0) {
                setDirection(step > 0 ? 'next' : 'prev');
            }
            setActiveId(ids[(index + step + ids.length) % ids.length]);
        }
    }, [ids, index]);

    const togglePaused = useCallback(() => setPaused((paused) => !paused), []);

    return { index, direction, paused, shown, go, togglePaused };
};

export default useCarousel;
