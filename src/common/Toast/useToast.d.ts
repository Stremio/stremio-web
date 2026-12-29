// Copyright (C) 2017-2026 Smart code 203358507

type ToastOptions = {
    type: string,
    dataset?: { type?: string },
    icon?: string,
    title: string,
    message?: string,
    timeout: number,
    action?: { label: string, onClick: () => void },
};

type ToastFilter = (item: ToastOptions) => boolean;

declare const useToast: () => {
    addFilter: (filter: ToastFilter) => void,
    removeFilter: (filter: ToastFilter) => void,
    show: (options: ToastOptions) => number | null,
    remove: (id: number | null) => void,
};

export = useToast;
