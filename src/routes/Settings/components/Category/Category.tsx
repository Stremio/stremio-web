import React from 'react';
import { t } from 'i18next';
import Icon from '@stremio/stremio-icons/react';
import SupporterBadge from 'stremio/components/SupporterBadge';
import styles from './Category.less';

type Props = {
    icon: string,
    label: string,
    supporters?: boolean,
    children: React.ReactNode,
};

const Category = ({ icon, label, supporters, children }: Props) => {
    return (
        <div className={styles['category']}>
            <div className={styles['heading']}>
                <Icon className={styles['icon']} name={icon} />
                <div className={styles['label']}>
                    {t(label)}
                </div>
                {supporters ? <SupporterBadge size={'icon-only'} className={styles['supporters-badge']} /> : null}
            </div>
            {children}
        </div>
    );
};

export default Category;
