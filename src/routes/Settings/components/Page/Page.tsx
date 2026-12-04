// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { Avatar, Button } from 'stremio/components';
import styles from './Page.less';

type Props = {
    title: string,
    scope?: string | null,
    scopeAvatar?: string | null,
    scopeIcon?: string,
    back?: {
        href: string,
        label: string,
    },
    onBack?: (event: React.MouseEvent<HTMLDivElement>) => void,
    children?: React.ReactNode,
};

const Page = ({ title, scope, scopeAvatar, scopeIcon, back, onBack, children }: Props) => {
    const { t } = useTranslation();

    return (
        <div className={styles['page']}>
            {
                (onBack || back) &&
                    <Button className={styles['back']} href={back?.href ?? '#/settings'} title={back?.label ?? t('SETTINGS')} data-back={true} onClick={onBack}>
                        <Icon className={styles['icon']} name={'chevron-back'} />
                        <div className={styles['label']}>{back?.label ?? t('SETTINGS')}</div>
                    </Button>
            }
            <div className={styles['head']}>
                <h1 className={styles['title']}>{title}</h1>
                {
                    scope && scopeAvatar &&
                        <div className={styles['scope-line']}>
                            <Avatar className={styles['scope-avatar']} src={scopeAvatar} />
                            <p className={styles['scope']}>{scope}</p>
                        </div>
                }
                {
                    scope && !scopeAvatar && scopeIcon &&
                        <div className={styles['scope-line']}>
                            <Icon className={styles['scope-icon']} name={scopeIcon} />
                            <p className={styles['scope']}>{scope}</p>
                        </div>
                }
                {
                    scope && !scopeAvatar && !scopeIcon &&
                        <p className={styles['scope']}>{scope}</p>
                }
            </div>
            {children}
        </div>
    );
};

export default Page;
