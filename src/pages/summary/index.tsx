import React, { useState, useMemo } from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import styles from './index.module.scss';
import classnames from 'classnames';
import { Patient } from '@/types';
import { mockPatients } from '@/data/mockPatients';
import SummaryReport from '@/components/SummaryReport';

const SummaryPage: React.FC = () => {
  const [patients] = useState<Patient[]>(mockPatients);
  const [refreshKey, setRefreshKey] = useState(0);

  useDidShow(() => {
    console.log('[SummaryPage] Page shown');
  });

  const formatDate = useMemo(() => {
    const d = new Date();
    const month = d.getMonth() + 1;
    const day = d.getDate();
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    return `${month}月${day}日 ${weekdays[d.getDay()]}`;
  }, []);

  const handleRegenerate = () => {
    Taro.vibrateShort({ type: 'light' });
    Taro.showLoading({ title: '生成中...' });
    setTimeout(() => {
      setRefreshKey((k) => k + 1);
      Taro.hideLoading();
      Taro.showToast({ title: '小结已更新', icon: 'success' });
      console.log('[SummaryPage] Report regenerated');
    }, 600);
  };

  return (
    <ScrollView scrollY className={styles.pageWrap}>
      <View className={styles.pageHeader}>
        <View className={styles.headerRow}>
          <View className={styles.headerTitle}>
            <Text className={styles.titleMain}>晚间质控小结</Text>
            <Text className={styles.titleSub}>{formatDate}</Text>
          </View>
          <Button
            className={styles.generateBtn}
            onClick={handleRegenerate}
          >
            🔄 重新生成
          </Button>
        </View>
        <Text className={styles.tipText}>
          💡 院长专用：本页汇总今日所有质控问题，一键复制话术可直接发至诊所工作群，
          明确责任岗位和整改要求，让每一个漏洞都有人跟进。
        </Text>
      </View>

      <SummaryReport key={refreshKey} patients={patients} />
    </ScrollView>
  );
};

export default SummaryPage;
