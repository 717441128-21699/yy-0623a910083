import React, { useMemo } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import styles from './index.module.scss';
import classnames from 'classnames';
import {
  TreatmentCategory,
  CheckItemType,
  RiskItem
} from '@/types';
import { useClinicStore } from '@/store';
import { getPatientsByCategory, getRiskPatients } from '@/data/mockPatients';
import StatCard from '@/components/StatCard';
import PatientGroupCard from '@/components/PatientGroupCard';
import RiskCard from '@/components/RiskCard';

const CATEGORY_ORDER: TreatmentCategory[] = [
  'cleaning',
  'filling',
  'extraction',
  'pediatric',
  'other'
];

const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

const HomePage: React.FC = () => {
  const patients = useClinicStore((s) => s.patients);

  useDidShow(() => {
    console.log('[HomePage] Page shown, patients count:', patients.length);
  });

  const today = useMemo(() => {
    const d = new Date();
    return {
      month: d.getMonth() + 1,
      day: d.getDate(),
      weekday: WEEKDAYS[d.getDay()]
    };
  }, []);

  const stats = useMemo(() => {
    const total = patients.length;
    const riskCount = patients.filter((p) => p.risks.some((r: RiskItem) => !r.resolved)).length;
    const pendingCount = patients.reduce((sum, p) => {
      return sum + (Object.keys(p.checkItems) as CheckItemType[]).filter(
        (k) => p.checkItems[k].status === 'pending'
      ).length;
    }, 0);
    const completedCount = patients.filter((p) => {
      return (Object.keys(p.checkItems) as CheckItemType[]).every(
        (k) => p.checkItems[k].status === 'completed'
      ) && p.risks.every((r: RiskItem) => r.resolved);
    }).length;
    return { total, riskCount, pendingCount, completedCount };
  }, [patients]);

  const riskPatients = useMemo(() => getRiskPatients(patients), [patients]);

  const handleRefresh = () => {
    Taro.showLoading({ title: '刷新中...' });
    setTimeout(() => {
      Taro.stopPullDownRefresh();
      Taro.hideLoading();
      Taro.showToast({ title: '已刷新', icon: 'success' });
    }, 600);
  };

  return (
    <ScrollView
      scrollY
      className={styles.pageWrap}
      refresherEnabled
      onRefresherRefresh={handleRefresh}
    >
      <View className={styles.dateHeader}>
        <View className={styles.dateMain}>
          <Text className={styles.dateText}>
            {today.month}月{today.day}日
          </Text>
          <Text className={styles.weekdayText}>{today.weekday}</Text>
        </View>
        <View className={styles.weatherBadge}>🌙 晚间质控模式</View>
      </View>

      <View className={styles.statRow}>
        <StatCard label="今日治疗" value={stats.total} subLabel="人次" type="primary" />
        <StatCard label="合格病例" value={stats.completedCount} subLabel="例" type="success" />
      </View>

      <View className={styles.statRow}>
        <StatCard label="待补项" value={stats.pendingCount} subLabel="项" type="warning" />
        <StatCard label="风险病例" value={stats.riskCount} subLabel="例" type="error" />
      </View>

      {riskPatients.length > 0 && (
        <View className={styles.riskSection}>
          <View className={styles.sectionTitle}>
            <Text className={classnames(styles.titleText, styles.riskEmphasis)}>
              ⚠️ 风险病例（优先处理）
            </Text>
            <View className={styles.riskCountBadge}>{riskPatients.length} 例</View>
          </View>
          {riskPatients.map((p) => (
            <RiskCard key={p.id} patient={p} />
          ))}
        </View>
      )}

      <View className={styles.groupSection}>
        <View className={styles.sectionSubTitle}>按治疗项目分组</View>
        {CATEGORY_ORDER.map((cat) => (
          <PatientGroupCard
            key={cat}
            category={cat}
            patients={getPatientsByCategory(patients, cat)}
            defaultExpanded={cat === 'cleaning' || getPatientsByCategory(patients, cat).length > 0}
          />
        ))}
      </View>
    </ScrollView>
  );
};

export default HomePage;
