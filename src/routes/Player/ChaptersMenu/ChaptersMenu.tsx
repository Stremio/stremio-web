// Copyright (C) 2017-2026 Smart code 203358507

import React, { forwardRef, memo, useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import Button from 'stremio/components/Button';
import formatTime from '../ControlBar/SeekBar/formatTime';
import styles from './ChaptersMenu.less';

type Props = {
    className?: string,
    sheet: boolean,
    panel: boolean,
    chapters: { title: string, time: number }[],
    current: number,
    onSelect: (time: number) => void,
};

const ChaptersMenu = memo(forwardRef<HTMLDivElement, Props>(({ className, sheet, panel, chapters, current, onSelect }, ref) => {
    const { t } = useTranslation();
    const initialRow = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const row = initialRow.current;
        const opener = document.activeElement;
        if (opener !== document.body) row?.focus({ preventScroll: true });
        row?.scrollIntoView({ block: 'center' });

        return () => {
            if (opener instanceof HTMLElement && row?.parentElement?.contains(document.activeElement)) {
                requestAnimationFrame(() => opener.focus({ preventScroll: true }));
            }
        };
    }, []);

    const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key === ' ') event.stopPropagation();
        const row = event.target as HTMLElement;
        let target;
        switch (event.key) {
            case 'ArrowDown': target = row.nextElementSibling; break;
            case 'ArrowUp': target = row.previousElementSibling; break;
            case 'Home': target = event.currentTarget.firstElementChild; break;
            case 'End': target = event.currentTarget.lastElementChild; break;
            default: return;
        }

        event.preventDefault();
        event.stopPropagation();
        if (target instanceof HTMLElement) target.focus();
    };

    return (
        <div ref={ref} className={classNames(className, styles['chapters-menu'], { [styles['sheet']]: sheet, [styles['panel']]: panel })} onMouseDown={(event) => event.stopPropagation()}>
            <div className={styles['header']}>
                <h2>{t('PLAYER_CHAPTERS')}</h2>
                {current >= 0 && <span className={styles['count']} dir={'ltr'}>{current + 1} / {chapters.length}</span>}
            </div>
            <div className={styles['list']} role={'group'} aria-label={t('PLAYER_CHAPTERS')} onKeyDown={onKeyDown}>
                {chapters.map(({ title, time }, index) => (
                    <Button
                        key={time + '-' + index}
                        ref={index === Math.max(current, 0) ? initialRow : undefined}
                        className={styles['chapter']}
                        role={'button'}
                        aria-current={index === current ? 'true' : undefined}
                        activateOnSpace
                        onClick={() => onSelect(time)}
                    >
                        <span className={styles['number']} aria-hidden={'true'}>
                            {index === current ? <span className={styles['playing']}><i /><i /><i /><i /></span> : String(index + 1).padStart(2, '0')}
                        </span>
                        <span className={styles['title']} dir={'auto'} title={title}>{title}</span>
                        <span className={styles['time']} dir={'ltr'}>{formatTime(time).replace(/^00:/, '')}</span>
                    </Button>
                ))}
            </div>
        </div>
    );
}));

export default ChaptersMenu;
