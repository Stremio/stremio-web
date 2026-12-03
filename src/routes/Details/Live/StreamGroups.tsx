// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useProfile } from 'stremio/common';
import useStreamingServer from 'stremio/common/useStreamingServer';
import { Stream } from '../Streams';
import OfflineNotice from '../Streams/OfflineNotice';
import LiveFlag from 'stremio/components/LiveFlag';
import styles from './StreamGroups.less';

type Props = {
    streams: MetaDetails['streams'],
    live: boolean,
    programmeTitle: string | null,
    channelName: string,
    onClose: () => void,
};

type ReadyGroupsProps = {
    streams: MetaDetails['streams'],
    playerType: Settings['playerType'],
    downloadsEnabled: boolean,
    onClose: () => void,
};

const ReadyGroups = ({ streams, playerType, downloadsEnabled, onClose }: ReadyGroupsProps) => {
    const streamingServer = useStreamingServer();
    return (
        <React.Fragment>
            {
                streams.map((resource) => (
                    resource.content.type === 'Ready' && resource.content.content.length > 0 ?
                        <div key={resource.addon.transportUrl} className={styles['group']}>
                            <div className={styles['group-label']}>
                                <div className={styles['addon-name']}>{resource.addon.manifest.name}</div>
                                <div>{resource.content.content.length}</div>
                            </div>
                            {
                                resource.content.content.map((stream, index) => (
                                    <Stream
                                        key={index}
                                        card={true}
                                        stream={stream}
                                        playerType={playerType}
                                        downloadsEnabled={downloadsEnabled}
                                        streamingServer={streamingServer}
                                        addonName={resource.addon.manifest.name}
                                        onPlay={onClose}
                                    />
                                ))
                            }
                        </div>
                        :
                        null
                ))
            }
        </React.Fragment>
    );
};

const StreamGroups = ({ streams, live, programmeTitle, channelName, onClose }: Props) => {
    const { t } = useTranslation();
    const profile = useProfile();
    const hasReadyStreams = streams.some((resource) => resource.content.type === 'Ready' && resource.content.content.length > 0);
    const subtitle = [programmeTitle, channelName].filter((part) => typeof part === 'string' && part.length > 0).join(' · ');

    return (
        <div className={styles['stream-groups']}>
            <div className={styles['subtitle']}>
                {
                    live ?
                        <LiveFlag />
                        :
                        null
                }
                <div className={styles['subtitle-text']}>{subtitle}</div>
            </div>
            <div className={styles['groups']} aria-label={t('STREAMS')}>
                <OfflineNotice />
                {
                    hasReadyStreams ?
                        <ReadyGroups
                            streams={streams}
                            playerType={profile.settings.playerType}
                            downloadsEnabled={profile.features.downloads}
                            onClose={onClose}
                        />
                        :
                        null
                }
            </div>
        </div>
    );
};

export default StreamGroups;
