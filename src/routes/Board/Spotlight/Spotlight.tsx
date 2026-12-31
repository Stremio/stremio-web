// Copyright (C) 2017-2026 Smart code 203358507

import React, { useId, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import { useCore } from 'stremio/core';
import Image from 'stremio/components/Image';
import useRouteFocused, { useRouteActive } from 'stremio/common/useRouteFocused';
import useMediaQuery from 'stremio/common/useMediaQuery';
import screenSizes from 'stremio/common/screen-sizes.less';
import useCarousel from './useCarousel';
import useSpotlightSwipe from './useSpotlightSwipe';
import Slide from './Slide';
import Pager from './Pager';
import styles from './Spotlight.less';

type Props = {
    className?: string,
    items: MetaItemPreviewCatalogsWithExtra[],
    sentinelRef?: React.Ref<HTMLDivElement>,
};

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const MOBILE_QUERY = `(max-width: ${screenSizes.xxsmall})`;

const renderNothing = () => null;

const Spotlight = ({ className, items, sentinelRef }: Props) => {
    const { t } = useTranslation();
    const core = useCore();
    const id = useId();
    const sectionRef = useRef<HTMLElement>(null);
    const routeActive = useRouteActive();
    const routeFocused = useRouteFocused();
    const isMobile = useMediaQuery(MOBILE_QUERY);
    const [reducedMotion] = useState(() => window.matchMedia(REDUCED_MOTION_QUERY).matches);
    const ids = useMemo(() => items.map((item) => item.id), [items]);
    const { index, direction, paused, shown, go, togglePaused } = useCarousel(ids, reducedMotion);
    const stopped = paused || isMobile || !routeActive;
    const onPrevious = () => go(index - 1);
    const onNext = () => go(index + 1);

    useSpotlightSwipe({ sectionRef, enabled: items.length > 1 && routeFocused, onPrevious, onNext });

    const onToggleLibrary = (item: MetaItemPreviewCatalogsWithExtra) => {
        core.transport.dispatch({
            action: 'Ctx',
            args: item.inLibrary ?
                { action: 'RemoveFromLibrary', args: item.id }
                :
                { action: 'AddToLibrary', args: item }
        });
    };

    return (
        <section
            ref={sectionRef}
            className={classNames(className, styles['spotlight'], { [styles['unfocused']]: !routeFocused })}
            aria-roledescription={'carousel'}
            aria-label={t('BOARD_SPOTLIGHT')}
        >
            <div className={styles['art']} aria-hidden={'true'}>
                {
                    items.map((item, slide) => (
                        shown.has(item.id) ?
                            <div key={item.id} className={classNames(styles['backdrop'], { [styles['on']]: slide === index })}>
                                <Image className={styles['image']} src={item.background ?? undefined} alt={''} renderFallback={renderNothing} />
                            </div>
                            :
                            null
                    ))
                }
                <div className={styles['scrim']} />
            </div>
            {
                items.map((item, slide) => (
                    <Slide
                        key={item.id}
                        id={`${id}-${slide}`}
                        item={item}
                        active={slide === index}
                        direction={direction}
                        onToggleLibrary={onToggleLibrary}
                    />
                ))
            }
            {
                items.length > 1 ?
                    <Pager
                        className={styles['pager']}
                        id={id}
                        labels={items.map(({ name }) => name)}
                        index={index}
                        stopped={stopped}
                        onSelect={go}
                        onPrevious={onPrevious}
                        onNext={onNext}
                        onTogglePause={togglePaused}
                    />
                    :
                    null
            }
            <div ref={sentinelRef} className={styles['sentinel']} aria-hidden={'true'} />
        </section>
    );
};

export default Spotlight;
