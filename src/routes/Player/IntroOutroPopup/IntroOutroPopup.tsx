// Copyright (C) 2017-2024 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from 'stremio/common';

type Props = {
    onIntroOutroButtonClicked: () => void,
    className?: string,
};


const IntroOutroPopup = (props: Props) => {
    const { t } = useTranslation();
    // const [introOutroType, setIntroOutroType] = React.useState<string | null>(null);

    return (
        <Button
            className={props.className}
            onClick={props.onIntroOutroButtonClicked}
        >
            { t('SKIP_INTRO') }
        </Button>
    );
};

export default IntroOutroPopup;