import React from 'react';
import { View, Text } from '@tarojs/components';
import styles from './index.module.scss';
import classnames from 'classnames';

interface StatCardProps {
  label: string;
  value: number | string;
  subLabel?: string;
  type?: 'primary' | 'success' | 'warning' | 'error';
  onClick?: () => void;
}

const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subLabel,
  type = 'primary',
  onClick
}) => {
  return (
    <View
      className={classnames(styles.statCard, styles[type])}
      onClick={onClick}
    >
      <Text className={styles.label}>{label}</Text>
      <View className={styles.valueRow}>
        <Text className={styles.value}>{value}</Text>
        {subLabel && <Text className={styles.subLabel}>{subLabel}</Text>}
      </View>
    </View>
  );
};

export default StatCard;
