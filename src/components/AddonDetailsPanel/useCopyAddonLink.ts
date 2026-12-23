// Copyright (C) 2017-2026 Smart code 203358507

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import useToast from 'stremio/common/Toast/useToast';
import { copyToClipboard } from './addonUrl';

const useCopyAddonLink = (transportUrl: string) => {
    const { t } = useTranslation();
    const toast = useToast();
    const [copiedAt, setCopiedAt] = useState<number | null>(null);

    useEffect(() => {
        if (copiedAt === null) return;
        const timer = window.setTimeout(() => setCopiedAt(null), 2000);
        return () => window.clearTimeout(timer);
    }, [copiedAt]);

    const copy = async () => {
        if (!await copyToClipboard(transportUrl)) return;
        setCopiedAt(Date.now());
        toast.show({
            type: 'success',
            title: t('ADDON_LINK_COPIED', { defaultValue: 'Copied to clipboard' }),
            timeout: 3000,
        });
    };

    return { copy, copied: copiedAt !== null };
};

export default useCopyAddonLink;
