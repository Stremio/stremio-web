import { RefObject } from 'react';

const SCROLL_SPEED = 3;
const THRESHOLD = 50;

const useHandleReorderScroll = (scrollerRef: RefObject<HTMLDivElement>, itemRef: RefObject<HTMLDivElement>) => {
    const handleDrag = (event: DragEvent) => {
        if (!scrollerRef.current || !itemRef.current) return;

        const { clientY } = event;
        const { top, bottom } = scrollerRef.current.getBoundingClientRect();
        const { scrollTop, scrollHeight, clientHeight } = scrollerRef.current;

        // Scroll down
        if (clientY > bottom - THRESHOLD && scrollTop + clientHeight < scrollHeight) {
            scrollerRef.current.scrollTop += SCROLL_SPEED;
            itemRef.current.style.transform = `translateY(${scrollerRef.current.scrollTop - 50}px)`;
        }

        // Scroll up
        if (clientY < top + THRESHOLD && scrollTop > 0) {
            scrollerRef.current.scrollTop -= SCROLL_SPEED;
            itemRef.current.style.transform = `translateY(${scrollerRef.current.scrollTop + 50}px)`;
        }
    };

    return {
        handleDrag,
    };
};

export default useHandleReorderScroll;