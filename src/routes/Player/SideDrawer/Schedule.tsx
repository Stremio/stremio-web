// Copyright (C) 2017-2026 Smart code 203358507

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import useNow from 'stremio/common/useNow';
import { EPG_NOW_REFRESH_INTERVAL } from 'stremio/common/EPG';
import Logo from 'stremio/components/Logo';
import getProgrammeKey from 'stremio/common/EPG/getProgrammeKey';
import useProgrammes from 'stremio/common/EPG/useProgrammes';
import Agenda from 'stremio/components/Agenda';
import Message from 'stremio/components/Message';
import Programme from 'stremio/components/Programme';
import styles from './SideDrawer.less';

type Props = {
    metaItem: MetaItem,
};

const Schedule = ({ metaItem }: Props) => {
    const { t } = useTranslation();
    const now = useNow(true, EPG_NOW_REFRESH_INTERVAL);
    const [selectedKey, setSelectedKey] = useState<string | null>(null);
    const { channel, programmes, selected } = useProgrammes(metaItem, now, selectedKey);

    return (
        <React.Fragment>
            <div className={classNames(styles['info'], styles['programme'])}>
                <Logo className={styles['logo']} logo={channel.logo} name={channel.name} />
                <Programme programme={selected} now={now} compact={true} />
            </div>
            <div className={styles['videos']}>
                {
                    programmes.length > 0 ?
                        <Agenda
                            programmes={programmes}
                            now={now}
                            selectedKey={selected !== null ? getProgrammeKey(selected) : null}
                            onSelect={setSelectedKey}
                        />
                        :
                        <Message label={t('LIVE_TV_NO_SCHEDULE')} />
                }
            </div>
        </React.Fragment>
    );
};

export default Schedule;
