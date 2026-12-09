type ToastOptions = {
    type: string,
    title: string,
    message?: string,
    timeout: number,
    action?: { label: string, onClick: () => void },
};

declare const useToast: () => {
    show: (options: ToastOptions) => void,
};

export = useToast;
