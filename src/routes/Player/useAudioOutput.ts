// Copyright (C) 2017-2026 Smart code 203358507

import { useEffect, useRef, useState } from 'react';
import { usePlatform } from 'stremio/common';

const useAudioOutput = () => {
    const { shell } = usePlatform();
    const shellRef = useRef(shell);
    shellRef.current = shell;
    const [name, setName] = useState<string | null>(null);

    useEffect(() => {
        if (!shell.active) return;

        const onChanged = (data: { name?: string | null }) => {
            setName(typeof data?.name === 'string' && data.name.length > 0 ? data.name : null);
        };

        shellRef.current.on('audio-output-changed', onChanged);
        shellRef.current.send('audio-output-get', {});

        return () => {
            shellRef.current.off('audio-output-changed', onChanged);
        };
    }, [shell.active]);

    return name;
};

export default useAudioOutput;
