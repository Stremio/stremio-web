// Copyright (C) 2017-2026 Smart code 203358507

const twoDigits = (n: number) => n < 10 ? `0${n}` : String(n);

const formatTime = (time: number | null) => {
    if (time === null || !Number.isFinite(time)) return '--:--';
    const seconds = Math.max(0, Math.floor(time / 1000));
    const hours = Math.floor(seconds / 3600);
    const minutes = twoDigits(Math.floor(seconds / 60) % 60);
    return `${hours ? hours + ':' : ''}${minutes}:${twoDigits(seconds % 60)}`;
};

export const formatRate = (rate: number) => `${Number(rate.toFixed(2))}×`;

export default formatTime;
