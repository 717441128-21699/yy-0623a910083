import React from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import classnames from 'classnames';
import {
  Patient,
  CheckItemType,
  CHECK_ITEM_LABEL,
  CheckStatus
} from '@/types';
import { useClinicStore } from '@/store';

interface CheckListItemProps {
  patient: Patient;
  itemType: CheckItemType;
}

const CheckListItem: React.FC<CheckListItemProps> = ({ patient, itemType }) => {
  const updateCheckStatus = useClinicStore((s) => s.updateCheckStatus);
  const item = patient.checkItems[itemType];
  const label = CHECK_ITEM_LABEL[itemType];

  const handleMarkComplete = () => {
    const extra: { signedAt?: string } = {};
    if (itemType === 'signature') {
      extra.signedAt = new Date().toISOString();
    }
    updateCheckStatus(patient.id, itemType, 'completed', extra);
    Taro.showToast({ title: '已标记完成', icon: 'success' });
    console.log('[CheckList] Mark complete:', patient.id, itemType);
  };

  const handleTakePhoto = async () => {
    try {
      if (itemType === 'photos') {
        const res = await Taro.chooseImage({
          count: 2,
          sizeType: ['compressed'],
          sourceType: ['camera', 'album']
        });
        console.log('[CheckList] Photos selected:', res.tempFilePaths.length);
        updateCheckStatus(patient.id, itemType, 'completed', { photoUrls: res.tempFilePaths });
        Taro.showToast({ title: '照片已上传', icon: 'success' });
      } else {
        updateCheckStatus(patient.id, itemType, 'completed');
        Taro.showToast({ title: '补录成功', icon: 'success' });
      }
    } catch (err) {
      console.error('[CheckList] Take photo failed:', err);
    }
  };

  const handleMarkTomorrow = () => {
    updateCheckStatus(patient.id, itemType, 'tomorrow');
    Taro.showToast({ title: '已标记明日处理', icon: 'none' });
    console.log('[CheckList] Mark tomorrow:', patient.id, itemType);
  };

  const getStatusText = () => {
    switch (item.status) {
      case 'completed': return '✓ 已完成';
      case 'pending': return '● 待补齐';
      case 'tomorrow': return '○ 明日处理';
    }
  };

  return (
    <View className={classnames(styles.checkItem, styles[item.status])}>
      <View className={styles.patientBrief}>
        <View className={styles.patientHeader}>
          <Text className={styles.patientName}>{patient.name}</Text>
          <Text className={styles.treatmentTag}>{patient.treatmentName}</Text>
        </View>
        <Text className={styles.timeText}>完成于 {patient.completedTime} · {patient.dentist}</Text>
      </View>

      <View className={styles.itemRow}>
        <View className={styles.itemLabel}>
          <Text className={classnames(styles.statusDot, styles[item.status])}>
            {item.status === 'completed' ? '✓' : item.status === 'pending' ? '●' : '○'}
          </Text>
          <Text className={styles.labelText}>{label}</Text>
          <Text className={classnames(styles.statusText, styles[item.status])}>
            {getStatusText()}
          </Text>
        </View>

        {item.status !== 'completed' && (
          <View className={styles.actionRow}>
            <Button
              className={classnames(styles.actionBtn, styles.btnPhoto)}
              onClick={handleTakePhoto}
            >
              {itemType === 'photos' ? '📷 拍照补录' : '✏️ 补录'}
            </Button>
            <Button
              className={classnames(styles.actionBtn, styles.btnDone)}
              onClick={handleMarkComplete}
            >
              标记完成
            </Button>
            <Button
              className={classnames(styles.actionBtn, styles.btnTomorrow)}
              onClick={handleMarkTomorrow}
            >
              明日处理
            </Button>
          </View>
        )}
      </View>
    </View>
  );
};

export default CheckListItem;
