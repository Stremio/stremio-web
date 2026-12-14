type MultiselectMenuOption = {
    id?: number;
    label: string;
    badgeIcon?: string;
    value: string | number | null;
    destination?: string;
    default?: boolean;
    hidden?: boolean;
    level?: MultiselectMenuOption[];
};
