type ToastOptions = {
    type: string,
    icon?: string,
    title: string,
    message?: string,
    timeout: number,
    action?: { label: string, onClick: () => void },
};

declare const useToast: () => {
    show: (options: ToastOptions) => number | null,
    remove: (id: number | null) => void,
};

export = useToast;
