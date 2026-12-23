// Copyright (C) 2017-2026 Smart code 203358507

import { useEffect, useRef } from 'react';
import { EMPTY_DISCORD_TIMESTAMPS, getPlaybackDiscordActivity, useDiscord } from 'stremio/common';
import { subscribeTime } from './clock';
import type { VideoController } from './useVideo';

const useDiscordActivity = (player: Player, video: VideoController, transportUrl?: string) => {
    const { setActivity } = useDiscord();
    const timestamps = useRef(EMPTY_DISCORD_TIMESTAMPS);
    const { title } = player;
    const meta = player.metaItem?.type === 'Ready' ? player.metaItem.content : null;
    const { clock } = video;
    const { stream, duration, paused } = video.state;

    useEffect(() => {
        if (stream === null || typeof title !== 'string') {
            timestamps.current = EMPTY_DISCORD_TIMESTAMPS;
            setActivity(null);
            return;
        }

        const image = [meta?.poster, meta?.background].find((url) => url && (!transportUrl || !url.startsWith(transportUrl))) ?? null;
        return subscribeTime(clock, (time) => {
            const result = getPlaybackDiscordActivity({ title, image, paused, time, duration, timestamps: timestamps.current });
            timestamps.current = result.timestamps;
            setActivity(result.activity);
        });
    }, [clock, duration, meta, paused, setActivity, stream, title, transportUrl]);

    useEffect(() => () => setActivity(null), [setActivity]);
};

export default useDiscordActivity;
