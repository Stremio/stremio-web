// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import Button from 'stremio/components/Button';
import type { VideoError } from '../types';
import styles from './Error.less';

type Props = {
    error: VideoError | string,
    stream: Stream | null,
    serverUnavailable: boolean,
};

const Error = ({ error, stream, serverUnavailable }: Props) => {
    const { t } = useTranslation();
    const { playlist, fileName } = stream?.deepLinks?.externalPlayer ?? {};
    let message: string;
    if (typeof error === 'string') message = error;
    else if (serverUnavailable) message = t('SETTINGS_SERVER_UNAVAILABLE');
    else message = t('PLAYER_VIDEO_ERROR_' + error.code, { defaultValue: error.message });

    return (
        <React.Fragment>
            <h3 role={'alert'} title={message}>{message}</h3>
            {typeof error !== 'string' && error.code === 2 && <p className={styles['hint']}>{t('EXTERNAL_PLAYER_HINT')}</p>}
            {playlist && fileName &&
                <Button className={styles['playlist']} role={'button'} href={playlist} download={fileName} target={'_blank'}>
                    <Icon name={'download'} />
                    {t('PLAYER_OPEN_IN_EXTERNAL')}
                </Button>
            }
        </React.Fragment>
    );
};

export default Error;
