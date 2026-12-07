// Copyright (C) 2017-2026 Smart code 203358507

// Which item an arrow key moves focus to, by the rules of Android's
// FocusFinder (what Android TV apps use): an item in the beam of the current
// one (overlapping it across the direction of travel) beats one outside it;
// otherwise the closest wins by 13 * major² + minor², major being the gap
// along the direction and minor the offset of the centres across it.

export type Direction = 'left' | 'right' | 'up' | 'down';

export type Box = {
    top: number,
    bottom: number,
    left: number,
    right: number,
};

const isHorizontal = (dir: Direction) => dir === 'left' || dir === 'right';

// Boxes that overlap are beside each other, not one past the other (a
// card's small menu button over the card's edge).
const overlaps = (s: Box, d: Box) => d.left < s.right - 1 && d.right > s.left + 1 && d.top < s.bottom - 1 && d.bottom > s.top + 1;

const isCandidate = (dir: Direction, s: Box, d: Box) => {
    if (overlaps(s, d)) return false;
    switch (dir) {
        case 'left': return (s.right > d.right || s.left >= d.right) && s.left > d.left;
        case 'right': return (s.left < d.left || s.right <= d.left) && s.right < d.right;
        case 'up': return (s.bottom > d.bottom || s.top >= d.bottom) && s.top > d.top;
        case 'down': return (s.top < d.top || s.bottom <= d.top) && s.bottom < d.bottom;
    }
};

const beamsOverlap = (dir: Direction, s: Box, d: Box) => isHorizontal(dir) ?
    d.bottom > s.top && d.top < s.bottom :
    d.right > s.left && d.left < s.right;

export const isToDirectionOf = (dir: Direction, s: Box, d: Box) => {
    switch (dir) {
        case 'left': return s.left >= d.right;
        case 'right': return s.right <= d.left;
        case 'up': return s.top >= d.bottom;
        case 'down': return s.bottom <= d.top;
    }
};

const majorAxisDistance = (dir: Direction, s: Box, d: Box) => {
    switch (dir) {
        case 'left': return Math.max(0, s.left - d.right);
        case 'right': return Math.max(0, d.left - s.right);
        case 'up': return Math.max(0, s.top - d.bottom);
        case 'down': return Math.max(0, d.top - s.bottom);
    }
};

const majorAxisDistanceToFarEdge = (dir: Direction, s: Box, d: Box) => {
    switch (dir) {
        case 'left': return Math.max(1, s.left - d.left);
        case 'right': return Math.max(1, d.right - s.right);
        case 'up': return Math.max(1, s.top - d.top);
        case 'down': return Math.max(1, d.bottom - s.bottom);
    }
};

const minorAxisDistance = (dir: Direction, s: Box, d: Box) => isHorizontal(dir) ?
    Math.abs((s.top + s.bottom) / 2 - (d.top + d.bottom) / 2) :
    Math.abs((s.left + s.right) / 2 - (d.left + d.right) / 2);

const weightedDistance = (dir: Direction, s: Box, d: Box) => {
    const major = majorAxisDistance(dir, s, d);
    const minor = minorAxisDistance(dir, s, d);
    return 13 * major * major + minor * minor;
};

const beamBeats = (dir: Direction, s: Box, r1: Box, r2: Box) => {
    if (beamsOverlap(dir, s, r2) || !beamsOverlap(dir, s, r1)) return false;
    if (!isToDirectionOf(dir, s, r2)) return true;
    if (isHorizontal(dir)) return true;
    return majorAxisDistance(dir, s, r1) < majorAxisDistanceToFarEdge(dir, s, r2);
};

// Whether r1 is a better place to go from s than r2 (null: none yet).
export const isBetter = (dir: Direction, s: Box, r1: Box, r2: Box | null) => {
    if (!isCandidate(dir, s, r1)) return false;
    if (!r2 || !isCandidate(dir, s, r2)) return true;
    if (beamBeats(dir, s, r1, r2)) return true;
    if (beamBeats(dir, s, r2, r1)) return false;
    return weightedDistance(dir, s, r1) < weightedDistance(dir, s, r2);
};
