// Copyright (C) 2017-2026 Smart code 203358507

import { useLayoutEffect, useRef } from 'react';
import { getInterfaceRect } from 'stremio/common/interfaceScale';

const ARTWORK_RATIO = 16 / 9;

const getArtworkRect = (image: HTMLImageElement, box: DOMRect) => {
    const [x, y] = window.getComputedStyle(image).objectPosition.split(' ').map((value) => parseFloat(value) / 100);
    const height = Math.max(box.height, box.width / ARTWORK_RATIO);
    return {
        left: box.left + (box.width - height * ARTWORK_RATIO) * x,
        top: box.top + (box.height - height) * y,
        height,
    };
};

const useFlight = (enabled: boolean) => {
    const artRef = useRef<HTMLImageElement>(null);
    const columnRef = useRef<HTMLDivElement>(null);
    const slotRef = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const art = artRef.current;
        const column = columnRef.current;
        const slot = slotRef.current;
        const poster = slot?.querySelector('img');
        if (!enabled || !art || !column || !slot || !poster) {
            return;
        }

        const observer = new ResizeObserver(() => {
            const slotRect = getInterfaceRect(slot);
            const from = getArtworkRect(art, getInterfaceRect(art));
            const to = getArtworkRect(poster, slotRect);
            const scale = from.height / to.height;
            const left = from.left - slotRect.left - (to.left - slotRect.left) * scale;
            const top = from.top - slotRect.top - (to.top - slotRect.top) * scale;
            slot.style.setProperty('--flight', `translate(${left}px, ${top}px) scale(${scale})`);
        });
        observer.observe(art);
        observer.observe(column);
        return () => observer.disconnect();
    }, [enabled]);

    return { artRef, columnRef, slotRef };
};

export default useFlight;
