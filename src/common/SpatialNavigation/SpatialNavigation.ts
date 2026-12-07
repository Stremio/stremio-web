// Copyright (C) 2017-2026 Smart code 203358507

// Arrow key (D-pad, TV remote) navigation, the way a TV app does it:
//
// - An arrow moves focus to the next item that way anywhere in the active
//   scope (the shown route, or an open modal / dropdown / player menu),
//   chosen by Android's FocusFinder rules (./focusFinder). Items off screen
//   count while they are in the scroll box focus is in, so Down walks a
//   list or the page past what is visible.
// - The navigation bars (<nav>) and the content are sections: arrows stay
//   in one and leave it only for a section lying wholly that way, landing on
//   what was focused there last (a bar: its selected tab).
// - The focused item is scrolled just into view, with a margin that keeps
//   a row's title visible.
// - With nothing focused, the first arrow focuses the page's first item.
//   A page opened from the keyboard gets its first item focused; a page
//   gone back to gets back what was focused on it; when the focused item
//   is re-rendered away, focus moves to the nearest one.
// - Text fields keep Left/Right while the caret can move.
// - Backspace first closes an open dropdown, menu or modal.
// - A route marked [data-spatial-navigation-off] (the player while its
//   controls aren't focused) keeps the arrows for its own shortcuts.
//
// This replaces the arrow key handling of spatial-navigation-polyfill,
// which looks only at items already on screen: from the first row Up
// scrolled the page a little per press instead of reaching the buttons
// above, and every move scrolled the focused item to the top.

import { Box, Direction, isBetter, isToDirectionOf } from './focusFinder';

type Candidate = {
    element: HTMLElement,
    rect: DOMRect,
    hiddenIn: HTMLElement | null,
};

type Departed = {
    element: HTMLElement,
    href: string | null,
    rect: DOMRect,
};

const DIRECTIONS: Record<string, Direction> = {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ArrowUp: 'up',
    ArrowDown: 'down',
};
const FOCUSABLE = '[tabindex]:not([data-focus-guard]):not([data-gamepad-skip]), a[href], button, input:not([type="hidden"]), select, textarea';
// tabIndex -1 keeps these out of the Tab order, not out of reach of the arrows.
const ARROW_ONLY = '[class*="button"], a[href], [role="button"], [role="link"], [role="option"], [role="radio"], [role="menuitem"]';
const SECTIONS = 'nav';
const OPEN_DROPDOWN = '[class*="dropdown"][class*="open"]';
const PLAYER_MENUS = '[class*="menu-layer"], [class*="side-drawer-layer"]';
const OFF = '[data-spatial-navigation-off]';
const SELECTED = '.selected, [aria-current="page"], [aria-selected="true"]';
// Room kept between the focused item and the edges of what scrolls it.
const MARGIN_Y = 0.16;
const MARGIN_X = 0.06;
const SETTLE_MS = 2500;

const currentRoute = (): HTMLElement => {
    const routes = document.querySelector('.routes-container');
    return (routes?.lastElementChild as HTMLElement | null) ?? document.body;
};

const isTextField = (element: Element | null) => element instanceof HTMLTextAreaElement ||
    (element instanceof HTMLInputElement && !/^(button|checkbox|radio|range|submit|reset|color|file|image)$/.test(element.type)) ||
    (element instanceof HTMLElement && element.isContentEditable);

// A text field or slider still has a use for this arrow.
const keepsArrow = (element: Element | null, dir: Direction) => {
    if (element instanceof HTMLInputElement && element.type === 'range') return dir === 'left' || dir === 'right';
    if (!isTextField(element)) return false;
    if (dir === 'up' || dir === 'down') return element instanceof HTMLTextAreaElement;
    if (!(element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement)) return true;
    try {
        const { selectionStart: start, selectionEnd: end } = element;
        if (start === null || end === null || start !== end) return true;
        return dir === 'left' ? start > 0 : end < element.value.length;
    } catch {
        return true;
    }
};

// An element marked --spatial-navigation-contain: contain (the dropdowns,
// the player's menus) keeps focus inside while it has it.
const containing = (element: Element) => {
    for (let e: Element | null = element; e && e !== document.body; e = e.parentElement) {
        if (getComputedStyle(e).getPropertyValue('--spatial-navigation-contain').trim() === 'contain') return e as HTMLElement;
    }
    return null;
};

const activeScope = (from: Element | null): HTMLElement => {
    const route = currentRoute();
    for (const modals of Array.from(route.querySelectorAll('.modals-container'))) {
        if (modals.lastElementChild) return modals.lastElementChild as HTMLElement;
    }
    const dropdown = route.querySelector<HTMLElement>(`[class*="portal-layer"] ${OPEN_DROPDOWN}`) ??
        document.querySelector<HTMLElement>(`[class*="portal-layer"] ${OPEN_DROPDOWN}`) ??
        route.querySelector<HTMLElement>(OPEN_DROPDOWN);
    if (dropdown) return dropdown;
    const menus = Array.from(route.querySelectorAll<HTMLElement>(PLAYER_MENUS)).filter((menu) => menu.querySelector(FOCUSABLE));
    if (menus.length > 0) return menus[menus.length - 1];
    const contain = from && containing(from);
    if (contain && route.contains(contain)) return contain;
    return route;
};

type Overflow = { x: string, y: string };

// Still in the page and shown (a hidden element loses focus too).
const isLive = (element: Element) => element.isConnected && element.checkVisibility({ visibilityProperty: true });
const scrolls = (value: string) => value === 'auto' || value === 'scroll' || value === 'overlay';

const SpatialNavigation = () => {
    let lastInput: 'key' | 'pointer' = 'pointer';
    let lastRect: DOMRect | null = null;
    let lastRoute: HTMLElement | null = null;
    let settleTimer = 0;
    // Back on a page: MainNavBars may focus the side bar's tab after the
    // restore (sidebarFocused can be stale); until the next key, focus goes
    // back to what was restored.
    let guard: { target: HTMLElement, until: number } | null = null;
    const remembered = new WeakMap<HTMLElement, HTMLElement>(); // route -> last focused
    const departed = new WeakMap<HTMLElement, Departed>(); // route -> focused when left
    const sectionMemory = new WeakMap<HTMLElement, HTMLElement>(); // section or route -> last focused
    const overflowCache = new Map<Element, Overflow>();

    const overflowOf = (element: Element): Overflow => {
        let overflow = overflowCache.get(element);
        if (!overflow) {
            const style = getComputedStyle(element);
            // display: contents has no box, so it clips nothing.
            overflow = style.display === 'contents' ? { x: 'visible', y: 'visible' } : { x: style.overflowX, y: style.overflowY };
            overflowCache.set(element, overflow);
        }
        return overflow;
    };

    // Whether the element can be reached and, when it is off screen, the
    // scroll box that would bring it in.
    const reach = (element: HTMLElement, rect: DOMRect): { hiddenIn: HTMLElement | null } | null => {
        if (rect.width < 2 || rect.height < 2) return null;
        if (!element.checkVisibility({ visibilityProperty: true, opacityProperty: true })) return null;
        if (element.closest('[inert], [aria-hidden="true"]')) return null;
        let hiddenIn: HTMLElement | null = null;
        for (let e = element.parentElement; e && e !== document.body; e = e.parentElement) {
            const overflow = overflowOf(e);
            if (overflow.x === 'visible' && overflow.y === 'visible') continue;
            const r = e.getBoundingClientRect();
            const outX = rect.right <= r.left || rect.left >= r.right;
            const outY = rect.bottom <= r.top || rect.top >= r.bottom;
            if (!outX && !outY) continue;
            // Clipped by a box that can't be scrolled to it (a carousel's
            // other slides, a collapsed panel): out of reach.
            if ((outX && !(scrolls(overflow.x) && e.scrollWidth > e.clientWidth)) ||
                (outY && !(scrolls(overflow.y) && e.scrollHeight > e.clientHeight))) return null;
            hiddenIn = hiddenIn ?? e;
        }
        return { hiddenIn };
    };

    const candidates = (scope: HTMLElement): Candidate[] => {
        overflowCache.clear();
        const found: Candidate[] = [];
        for (const element of Array.from(scope.querySelectorAll<HTMLElement>(FOCUSABLE))) {
            if (element.matches(':disabled, [aria-disabled="true"], .disabled')) continue;
            if (element.getAttribute('tabindex') === '-1' && !element.matches(ARROW_ONLY)) continue;
            const rect = element.getBoundingClientRect();
            const reached = reach(element, rect);
            if (reached) found.push({ element, rect, hiddenIn: reached.hiddenIn });
        }
        // Leaves only: a focusable box holding focusable items is skipped for them.
        const all = new Set(found.map(({ element }) => element));
        const holders = new Set<Element>();
        for (const { element } of found) {
            for (let e = element.parentElement; e && e !== scope; e = e.parentElement) {
                if (all.has(e as HTMLElement)) holders.add(e);
            }
        }
        return found.filter(({ element }) => !holders.has(element) || element.matches('input, textarea, select'));
    };

    // Off screen items count only inside the scroll box focus is in; another
    // list's hidden part is out of reach, as on Android TV.
    const reachableFrom = (list: Candidate[], source: Element | null) =>
        list.filter(({ hiddenIn }) => !hiddenIn || (source !== null && hiddenIn.contains(source)));

    const findNext = (list: Candidate[], source: Element | null, rect: Box, dir: Direction) => {
        let best: Candidate | null = null;
        for (const c of list) {
            if (c.element !== source && isBetter(dir, rect, c.rect, best?.rect ?? null)) best = c;
        }
        return best;
    };

    const sectionOf = (element: Element) => element.closest<HTMLElement>(SECTIONS);

    const findAcross = (list: Candidate[], source: Element | null, rect: Box, dir: Direction): HTMLElement | null => {
        const here = source ? sectionOf(source) : null;
        const groups = new Map<HTMLElement | null, Candidate[]>();
        for (const c of list) {
            const section = sectionOf(c.element);
            groups.set(section, [...(groups.get(section) ?? []), c]);
        }
        const inside = findNext(groups.get(here) ?? [], source, rect, dir);
        if (inside) return inside.element;
        let best: { section: HTMLElement | null, items: Candidate[], candidate: Candidate } | null = null;
        // Array.from: the build targets ES5, where for...of over a Map runs no loop.
        for (const [section, items] of Array.from(groups)) {
            if (section === here) continue;
            const box = items.reduce((b, { rect: r }) => ({
                top: Math.min(b.top, r.top),
                bottom: Math.max(b.bottom, r.bottom),
                left: Math.min(b.left, r.left),
                right: Math.max(b.right, r.right),
            }), { top: Infinity, bottom: -Infinity, left: Infinity, right: -Infinity });
            if (!isToDirectionOf(dir, rect, box)) continue;
            const candidate = findNext(items, source, rect, dir);
            if (candidate && (!best || isBetter(dir, rect, candidate.rect, best.candidate.rect))) best = { section, items, candidate };
        }
        if (!best) return null;
        const saved = sectionMemory.get(best.section ?? currentRoute());
        if (saved && best.items.some(({ element }) => element === saved)) return saved;
        const selected = best.section && best.items.find(({ element }) => element.matches(SELECTED));
        if (selected) return selected.element;
        // From the side bar into a page not visited yet: its first item.
        if (here && !best.section && (dir === 'left' || dir === 'right')) return firstItem(best.items) ?? best.candidate.element;
        return best.candidate.element;
    };

    // The page's first item: the top left one on screen, outside the bars.
    const firstItem = (list: Candidate[]) => {
        const onScreen = list.filter(({ rect }) => rect.bottom > 0 && rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth);
        const pool = onScreen.length > 0 ? onScreen : list;
        const content = pool.filter(({ element }) => !sectionOf(element));
        // Not a text field: there Backspace edits instead of going back.
        const plain = content.filter(({ element }) => !isTextField(element));
        let best: Candidate | null = null;
        for (const c of plain.length > 0 ? plain : content.length > 0 ? content : pool) {
            // Reading order, the top first: a row's own link (See All, top
            // right) sits a little above its first card, a title's streams
            // (right) well above its other buttons. The left counts a quarter.
            if (!best || c.rect.top + c.rect.left / 4 < best.rect.top + best.rect.left / 4) best = c;
        }
        return best?.element ?? null;
    };

    const nearest = (all: Candidate[], rect: DOMRect) => {
        const plain = all.filter(({ element }) => !isTextField(element));
        const list = plain.length > 0 ? plain : all;
        let best: Candidate | null = null;
        let distance = Infinity;
        for (const c of list) {
            const d = Math.hypot(
                (c.rect.left + c.rect.right - rect.left - rect.right) / 2,
                (c.rect.top + c.rect.bottom - rect.top - rect.bottom) / 2,
            );
            if (d < distance) {
                distance = d;
                best = c;
            }
        }
        return best?.element ?? null;
    };

    const scrollBoxes = (element: Element) => {
        const boxes: { element: Element, x: boolean, y: boolean }[] = [];
        for (let e = element.parentElement; e; e = e.parentElement) {
            const style = getComputedStyle(e);
            const y = scrolls(style.overflowY) && e.scrollHeight > e.clientHeight;
            const x = scrolls(style.overflowX) && e.scrollWidth > e.clientWidth;
            if (x || y) boxes.push({ element: e, x, y });
        }
        return boxes;
    };

    // Scroll the item just into view with a margin. Through scrollIntoView
    // and a scroll-margin, which the interface scale's CSS zoom doesn't
    // upset (setting scrollTop under zoom drew the box off by 1/zoom in
    // WebKitGTK 2.54).
    const reveal = (element: HTMLElement) => {
        const r = element.getBoundingClientRect();
        const box = scrollBoxes(element).find(({ y }) => y)?.element.getBoundingClientRect() ??
            { top: 0, bottom: window.innerHeight, left: 0, right: window.innerWidth };
        const height = box.bottom - box.top;
        const width = box.right - box.left;
        const my = Math.min(height * MARGIN_Y, Math.max(0, (height - r.height) / 2));
        const mx = Math.min(width * MARGIN_X, Math.max(0, (width - r.width) / 2));
        const zoom = element.offsetWidth > 0 ? r.width / element.offsetWidth : 1;
        const previous = element.style.scrollMargin;
        element.style.scrollMargin = `${Math.floor(my / zoom)}px ${Math.floor(mx / zoom)}px`;
        element.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
        element.style.scrollMargin = previous;
    };

    const focus = (element: HTMLElement) => {
        element.focus({ preventScroll: true, focusVisible: true } as FocusOptions);
        reveal(element);
        lastRect = element.getBoundingClientRect();
    };

    // Nothing more that way: scroll, so that lazily loaded rows show up.
    const scrollTowards = (from: Element, dir: Direction) => {
        const vertical = dir === 'up' || dir === 'down';
        const box = scrollBoxes(from).find(({ x, y }) => (vertical ? y : x))?.element;
        if (!box) return;
        const step = (dir === 'up' || dir === 'left' ? -0.4 : 0.4) * (vertical ? box.clientHeight : box.clientWidth);
        box.scrollBy({ top: vertical ? step : 0, left: vertical ? 0 : step, behavior: 'instant' });
    };

    const move = (dir: Direction) => {
        let source = document.activeElement;
        if (source === document.body || source === document.documentElement || (source && !source.isConnected)) source = null;
        const scope = activeScope(source);
        if (source && !scope.contains(source)) source = null;
        const list = reachableFrom(candidates(scope), source);
        if (list.length === 0) return false;
        let target: HTMLElement | null;
        if (source) {
            target = findAcross(list, source, source.getBoundingClientRect(), dir);
            if (!target) scrollTowards(source, dir);
        } else {
            // Carry on from where focus was (its item re-rendered away), or
            // start at the page's first item.
            target = (lastRect && lastRoute === currentRoute() && scope === currentRoute() ?
                findAcross(list, null, lastRect, dir) : null) ?? firstItem(list);
        }
        if (target) focus(target);
        return true;
    };

    // What had focus when focus first went into an open dropdown, menu or
    // modal: when that closes, focus goes back there.
    const openers = new WeakMap<HTMLElement, HTMLElement>();
    let previousFocus: HTMLElement | null = null;

    // Close the topmost open thing: a dropdown, a menu, a modal.
    const closeOpen = () => {
        const route = currentRoute();
        const active = document.activeElement;
        const scope = activeScope(active);
        if (scope === route || scope.matches(PLAYER_MENUS)) return false; // the player closes its own
        const target = active && scope.contains(active) ? active : scope;
        target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true, cancelable: true }));
        // Still open a frame later (React closes on its next render): a
        // dropdown closes on its toggle, a modal on its close button.
        requestAnimationFrame(() => {
            if (!scope.isConnected) return;
            const close = scope.matches(OPEN_DROPDOWN) ?
                scope.parentElement?.querySelector<HTMLElement>('[aria-expanded="true"]') :
                scope.closest('.modals-container') ? scope.querySelector<HTMLElement>('[class*="close-button"]') : null;
            close?.click();
        });
        return true;
    };

    // Put focus back once the page has something to focus: what was focused
    // there, the same link, the item nearest to where focus was, else the
    // page's first item. Retried while the page loads its content.
    const settle = (rect: DOMRect | null, back: boolean, href: string | null) => {
        clearInterval(settleTimer);
        if (lastInput !== 'key' || currentRoute().querySelector(OFF)) return;
        const route = currentRoute();
        const started = Date.now();
        const attempt = () => {
            if (currentRoute() !== route) return true;
            const late = Date.now() - started > SETTLE_MS;
            const active = document.activeElement;
            const saved = remembered.get(route);
            const focused = active && active !== document.body && route.contains(active) && isLive(active);
            // Something got focus already: leave it, unless this is a page
            // gone back to and that is only the side bar's tab (which
            // MainNavBars focuses when the bar had focus before).
            if (focused && !(back && sectionOf(active) && saved && !sectionOf(saved))) return true;
            const list = candidates(activeScope(null));
            const content = list.filter(({ element }) => !sectionOf(element));
            let target: HTMLElement | null = saved && list.some(({ element }) => element === saved) ? saved : null;
            if (!target && href) target = content.find(({ element }) => element.getAttribute('href') === href)?.element ?? null;
            // Not the bars while the page's content isn't shown yet (it fades in
            // when gone back to): wait for it.
            if (!target && rect && (content.length > 0 || late)) target = nearest(content.length > 0 ? content : list, rect);
            // A page still loading has only its bars: wait for its content.
            if (!target) target = firstItem(content.length > 0 || late ? list : content);
            if (!target) return late;
            focus(target);
            if (back) guard = { target, until: Date.now() + 1000 };
            return true;
        };
        requestAnimationFrame(() => {
            if (!attempt()) {
                settleTimer = window.setInterval(() => {
                    if (attempt()) clearInterval(settleTimer);
                }, 100);
            }
        });
    };

    const onKeyDownCapture = () => {
        lastInput = 'key';
        guard = null;
    };

    // Before the shortcuts (document): Backspace closes what is open
    // instead of going back.
    const onBackspace = (event: KeyboardEvent) => {
        if (event.key !== 'Backspace' || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (isTextField(document.activeElement)) return;
        if (closeOpen()) {
            event.preventDefault();
            event.stopImmediatePropagation();
        }
    };

    // Bubble phase on the window: a component that handles an arrow itself
    // (a slider, a list box) has called preventDefault by now.
    const onKeyDown = (event: KeyboardEvent) => {
        if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.isComposing) return;
        const dir = DIRECTIONS[event.key];
        if (!dir) return;
        const active = document.activeElement;
        if (activeScope(active) === currentRoute() && currentRoute().querySelector(OFF)) return;
        if (keepsArrow(active, dir)) return;
        if (move(dir)) event.preventDefault();
    };

    const onPointer = (event: Event) => {
        if (event.isTrusted) lastInput = 'pointer';
    };

    const onFocusIn = (event: FocusEvent) => {
        const route = currentRoute();
        const target = event.target as HTMLElement;
        if (guard && target !== guard.target) {
            const restored = guard;
            guard = null;
            if (Date.now() < restored.until && sectionOf(target) && !sectionOf(restored.target) && isLive(restored.target)) {
                requestAnimationFrame(() => focus(restored.target));
            }
        }
        if (!route.contains(target)) return;
        remembered.set(route, target);
        sectionMemory.set(sectionOf(target) ?? route, target);
        lastRoute = route;
        lastRect = target.getBoundingClientRect();
    };

    // The focused item went away (a list re-rendered, a page loaded its
    // data, an episode opened its streams, a menu closed): back to what
    // opened the menu, else the nearest item. WebKit fires no focusout for
    // a removed element, so the page's mutations are watched for it.
    let focused: { element: HTMLElement, rect: DOMRect, route: HTMLElement, scope: HTMLElement } | null = null;
    let lostCheck = false;
    const checkLost = () => {
        lostCheck = false;
        if (!focused || isLive(focused.element)) return;
        const { element, rect, route, scope } = focused;
        focused = null;
        const active = document.activeElement;
        // (A hidden element can stay the active one for a while.)
        if (active && active !== document.body && active !== element) return;
        if (currentRoute() !== route) return; // the route watcher handles a page change
        const opener = openers.get(scope);
        if (opener && isLive(opener) && lastInput === 'key') {
            focus(opener);
            return;
        }
        remembered.delete(route);
        settle(rect, false, null);
    };
    const lostObserver = new MutationObserver(() => {
        if (focused && !lostCheck) {
            lostCheck = true;
            setTimeout(checkLost);
        }
    });
    lostObserver.observe(document.body, { childList: true, subtree: true });

    const onFocusTracking = (event: FocusEvent) => {
        const target = event.target as HTMLElement;
        const route = currentRoute();
        const scope = activeScope(target);
        if (scope !== route && scope.contains(target) && previousFocus && !scope.contains(previousFocus) && !openers.has(scope)) {
            openers.set(scope, previousFocus);
        }
        previousFocus = target;
        focused = route.contains(target) ? { element: target, rect: target.getBoundingClientRect(), route, scope } : null;
    };

    // A page shown: a new one gets its first item, one gone back to what
    // was focused on it.
    let routesObserver: MutationObserver | null = null;
    const watchRoutes = () => {
        const routes = document.querySelector('.routes-container');
        if (!routes) return false;
        let shown = routes.lastElementChild as HTMLElement | null;
        const seen = new WeakSet<Element>(shown ? [shown] : []);
        routesObserver = new MutationObserver(() => {
            if (routes.lastElementChild === shown) return;
            const leaving = shown && shown.isConnected ? remembered.get(shown) : undefined;
            if (shown && leaving) departed.set(shown, { element: leaving, href: leaving.getAttribute('href'), rect: leaving.getBoundingClientRect() });
            shown = routes.lastElementChild as HTMLElement | null;
            if (!shown) return;
            const back = seen.has(shown);
            seen.add(shown);
            const left = back ? departed.get(shown) : undefined;
            if (left) remembered.set(shown, left.element);
            lastRect = null;
            settle(left?.rect ?? null, back, left?.href ?? null);
        });
        routesObserver.observe(routes, { childList: true });
        return true;
    };
    const appObserver = new MutationObserver(() => {
        if (watchRoutes()) appObserver.disconnect();
    });
    if (!watchRoutes()) appObserver.observe(document.body, { childList: true, subtree: true });

    // The polyfill would act on the arrows first; it stays for the
    // --spatial-navigation-contain marks.
    const polyfill = (window as Window & { __spatialNavigation__?: { keyMode: string } }).__spatialNavigation__;
    const polyfillMode = polyfill?.keyMode;
    if (polyfill) polyfill.keyMode = 'NONE';

    window.addEventListener('keydown', onKeyDownCapture, true);
    document.addEventListener('keydown', onBackspace, true);
    window.addEventListener('keydown', onKeyDown);
    for (const type of ['pointerdown', 'mousedown', 'wheel', 'touchstart']) {
        window.addEventListener(type, onPointer, { capture: true, passive: true });
    }
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusin', onFocusTracking);

    return () => {
        clearInterval(settleTimer);
        appObserver.disconnect();
        routesObserver?.disconnect();
        if (polyfill && polyfillMode) polyfill.keyMode = polyfillMode;
        window.removeEventListener('keydown', onKeyDownCapture, true);
        document.removeEventListener('keydown', onBackspace, true);
        window.removeEventListener('keydown', onKeyDown);
        for (const type of ['pointerdown', 'mousedown', 'wheel', 'touchstart']) {
            window.removeEventListener(type, onPointer, { capture: true });
        }
        document.removeEventListener('focusin', onFocusIn);
        document.removeEventListener('focusin', onFocusTracking);
        lostObserver.disconnect();
    };
};

export default SpatialNavigation;
