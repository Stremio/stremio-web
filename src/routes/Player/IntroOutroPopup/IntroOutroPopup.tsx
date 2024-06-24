// Copyright (C) 2017-2024 Smart code 203358507

import { useTranslation } from 'react-i18next';
import { Button } from 'stremio/common';

type Props = {
    onClick: () => void,
    className?: string,
    introOutroType: string,
};


const IntroOutroPopup = (props: Props) => {
    const { t } = useTranslation();

    return (
        <Button
            className={props.className}
            onClick={props.onClick}
        >
            {
                props.introOutroType === 'intro' ? t('SKIP_INTRO') : t('SKIP_OUTRO')
            }
        </Button>
    );
};

export default IntroOutroPopup;