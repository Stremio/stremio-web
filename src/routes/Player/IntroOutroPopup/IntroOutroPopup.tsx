// Copyright (C) 2017-2024 Smart code 203358507

import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from 'stremio/common';
import classNames from 'classnames';
import styles from './styles.less';

type Props = {
    onClick: () => void,
    className?: string,
    video: Video,
    player: Player,
};


const IntroOutroPopup = (props: Props) => {
    const { t } = useTranslation();
    // const [introOutroType, setIntroOutroType] = React.useState<string | null>(null);

    // useEffect(() => {
    //     if (props.video.time !== null && video.duration !== null && player.introOutro !== null) {
    //         const from = player.introOutro?.intro?.from;
    //         const to = player.introOutro?.intro?.to;
    //         const outro = player.introOutro?.outro;
    //         const time = video.state.time;

    //         if (from !== null && (time >= from && time < to)) {
    //             !introOutroPopupOpen && openIntroOutroPopup();
    //         } else if (from !== null && (time >= to && time < outro)) {
    //             introOutroPopupOpen && closeIntroOutroPopup();
    //         } else if (outro !== null && (time >= outro) && player.nextVideo !== null) {
    //             openNextVideoPopup();
    //         } else if (outro !== null && (time >= outro) && player.nextVideo === null) {
    //             !introOutroPopupOpen && !nextVideoPopupOpen && openIntroOutroPopup();
    //         } else {
    //             introOutroPopupOpen && closeIntroOutroPopup();
    //         }
    //     }
    // }), [props.video.time];

    return (
        <Button
            className={classNames(styles['intro-outro-popup'], props.className)}
            onClick={props.onClick}
        >
            <div className={styles['label']}>{ t('SKIP_INTRO') }</div>
        </Button>
    );
};

export default IntroOutroPopup;