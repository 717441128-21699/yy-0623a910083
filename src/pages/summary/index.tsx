import React, { useMemo, useState } from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import styles from './index.module.scss';
import classnames from 'classnames';
import { useClinicStore } from '@/store';
import SummaryReport from '@/components/SummaryReport';

const SummaryPage: React.FC = () => {
  const patients = useClinicStore((s) => s.patients);
  const saveArchive = useClinicStore((s) => s.saveArchive);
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
    }, 600);
  };

  const handleSaveArchive = () => {
    Taro.showModal({
      title: '保存归档',
      content: '将当前质控小结归档保存？归档后可按日期翻看历史记录。同一日期重复保存会覆盖。',
      confirmText: '保存',
      confirmColor: '#1677FF',
      success: (res) => {
        if (res.confirm) {
          const archive = saveArchive();
          if (archive) {
            Taro.showToast({ title: '归档成功', icon: 'success' });
            console.log('[SummaryPage] Archive saved:', archive.date);
          }
        }
      }
    });
  };

  return (
    <ScrollView scrollY className={styles.pageWrap}>
      <View className={styles.pageHeader}>
        <View className={styles.headerRow}>
          <View className={styles.headerTitle}>
            <Text className={styles.titleMain}>晚间质控小结</Text>
            <Text className={styles.titleSub}>{formatDate}</Text>
          </View>
          <View className={styles.headerActions}>
            <Button className={styles.generateBtn} onClick={handleRegenerate}>
              🔄 重新生成
            </Button>
          </View>
        </View>
        <View className={styles.actionRow}>
          <Button className={classnames(styles.saveBtn)} onClick={handleSaveArchive}>
            📁 保存归档
          </Button>
          <Text className={styles.tipText}>
            💡 小结基于实时数据自动生成，处理风险和补录后点击「重新生成」即可更新。归档后可按日期翻看历史记录。
          </Text>
        </View>
      </View>

      <SummaryReport key={refreshKey} patients={patients} />
    </ScrollView>
  );
};

export default SummaryPage;
