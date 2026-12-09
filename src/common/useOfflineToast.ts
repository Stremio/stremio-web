// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import useToast from 'stremio/common/Toast/useToast';

let toastId: number | null = null;

const useOfflineToast = () => {
    const { t } = useTranslation();
    const toast = useToast();

    return useCallback(() => {
        toast.remove(toastId);
        toastId = toast.show({ type: 'info', icon: 'cloud-off', title: t('NOTIFICATION_OFFLINE'), timeout: 4000 });
    }, [toast, t]);
};

export default useOfflineToast;
