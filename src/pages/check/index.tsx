import React, { useMemo, useState } from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import styles from './index.module.scss';
import classnames from 'classnames';
import {
  Patient,
  CheckItemType,
  CheckStatus,
  CHECK_ITEM_LABEL,
  TREATMENT_CATEGORY_LABEL,
  TREATMENT_CATEGORY_COLOR,
  TreatmentCategory
} from '@/types';
import { mockPatients } from '@/data/mockPatients';
import CheckListItem from '@/components/CheckListItem';

type FilterType = 'all' | 'pending' | 'tomorrow' | CheckItemType;

const FILTERS: Array<{ key: FilterType; label: string }> = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待补齐' },
  { key: 'tomorrow', label: '明日处理' },
  { key: 'medicalRecord', label: '病历缺失' },
  { key: 'photos', label: '照片缺失' },
  { key: 'instructions', label: '医嘱缺失' },
  { key: 'signature', label: '签字缺失' }
];

const CheckPage: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>(mockPatients);
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  useDidShow(() => {
    console.log('[CheckPage] Page shown, filter:', activeFilter);
  });

  const { totalItems, completedCount, pendingCount, tomorrowCount, progressPercent } = useMemo(() => {
    let total = 0;
    let completed = 0;
    let pending = 0;
    let tomorrow = 0;
    patients.forEach((p) => {
      (Object.keys(p.checkItems) as CheckItemType[]).forEach((k) => {
        total++;
        const status = p.checkItems[k].status;
        if (status === 'completed') completed++;
        else if (status === 'pending') pending++;
        else if (status === 'tomorrow') tomorrow++;
      });
    });
    return {
      totalItems: total,
      completedCount: completed,
      pendingCount: pending,
      tomorrowCount: tomorrow,
      progressPercent: total > 0 ? Math.round((completed / total) * 100) : 100
    };
  }, [patients]);

  const filterCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: 0,
      pending: 0,
      tomorrow: 0,
      medicalRecord: 0,
      photos: 0,
      instructions: 0,
      signature: 0
    };
    patients.forEach((p) => {
      (Object.keys(p.checkItems) as CheckItemType[]).forEach((k) => {
        const status = p.checkItems[k].status;
        if (status !== 'completed') {
          counts.all++;
          if (status === 'pending') counts.pending++;
          if (status === 'tomorrow') counts.tomorrow++;
          counts[k]++;
        }
      });
    });
    return counts;
  }, [patients]);

  const filteredItems = useMemo(() => {
    const items: Array<{ patient: Patient; itemType: CheckItemType }> = [];
    patients.forEach((p) => {
      (Object.keys(p.checkItems) as CheckItemType[]).forEach((k) => {
        const item = p.checkItems[k];
        if (activeFilter === 'all') {
          if (item.status !== 'completed') items.push({ patient: p, itemType: k });
        } else if (activeFilter === 'pending') {
          if (item.status === 'pending') items.push({ patient: p, itemType: k });
        } else if (activeFilter === 'tomorrow') {
          if (item.status === 'tomorrow') items.push({ patient: p, itemType: k });
        } else {
          if (k === activeFilter && item.status !== 'completed') {
            items.push({ patient: p, itemType: k });
          }
        }
      });
    });
    return items.sort((a, b) => {
      const orderA = a.patient.checkItems[a.itemType].status === 'pending' ? 0 : 1;
      const orderB = b.patient.checkItems[b.itemType].status === 'pending' ? 0 : 1;
      return orderA - orderB;
    });
  }, [patients, activeFilter]);

  const groupedByCategory = useMemo(() => {
    const groups: Record<TreatmentCategory, typeof filteredItems> = {
      cleaning: [],
      filling: [],
      extraction: [],
      pediatric: [],
      other: []
    };
    filteredItems.forEach((item) => {
      groups[item.patient.treatmentCategory].push(item);
    });
    return groups;
  }, [filteredItems]);

  const handleStatusChange = (
    patientId: string,
    itemType: CheckItemType,
    status: CheckStatus
  ) => {
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? {
              ...p,
              checkItems: {
                ...p.checkItems,
                [itemType]: { ...p.checkItems[itemType], status }
              }
            }
          : p
      )
    );
  };

  const handleQuickCheck = () => {
    const pendingItems = filteredItems.filter(
      (i) => i.patient.checkItems[i.itemType].status === 'pending'
    );
    if (pendingItems.length === 0) {
      Taro.showToast({ title: '无待处理项', icon: 'none' });
      return;
    }
    Taro.showModal({
      title: '一键自查',
      content: `当前有 ${pendingItems.length} 项待补齐，是否全部标记为「明日处理」？`,
      confirmText: '全部标记',
      confirmColor: '#FF7D00',
      success: (res) => {
        if (res.confirm) {
          pendingItems.forEach(({ patient, itemType }) => {
            handleStatusChange(patient.id, itemType, 'tomorrow');
          });
          Taro.showToast({ title: `已标记 ${pendingItems.length} 项`, icon: 'success' });
          console.log('[CheckPage] Quick check marked:', pendingItems.length);
        }
      }
    });
  };

  return (
    <ScrollView
      scrollY
      className={styles.pageWrap}
      refresherEnabled
      onRefresherRefresh={() => {
        Taro.showLoading({ title: '刷新中...' });
        setTimeout(() => {
          Taro.stopPullDownRefresh();
          Taro.hideLoading();
          console.log('[CheckPage] Refreshed');
        }, 500);
      }}
    >
      <View className={styles.progressHeader}>
        <View className={styles.progressTopRow}>
          <View className={styles.progressLeft}>
            <Text className={styles.progressValue}>{progressPercent}%</Text>
            <Text className={styles.progressUnit}>自查完成度</Text>
          </View>
          <Button
            className={styles.progressActionBtn}
            onClick={handleQuickCheck}
          >
            ⚡ 一键自查
          </Button>
        </View>
        <View className={styles.progressBarWrap}>
          <View
            className={styles.progressBarFill}
            style={{ width: `${progressPercent}%` }}
          />
        </View>
        <View className={styles.progressStats}>
          <View className={styles.statItem}>
            <Text className={classnames(styles.statNum, styles.completed)}>
              {completedCount}
            </Text>
            <Text className={styles.statLabel}>
              已完成 / {totalItems}
            </Text>
          </View>
          <View className={styles.statItem}>
            <Text className={classnames(styles.statNum, styles.pending)}>
              {pendingCount}
            </Text>
            <Text className={styles.statLabel}>待补齐</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={classnames(styles.statNum, styles.tomorrow)}>
              {tomorrowCount}
            </Text>
            <Text className={styles.statLabel}>明日处理</Text>
          </View>
        </View>
      </View>

      <View className={styles.filterTabs}>
        {FILTERS.map((f) => (
          <Button
            key={f.key}
            className={classnames(
              styles.filterTab,
              activeFilter === f.key && styles.active
            )}
            onClick={() => setActiveFilter(f.key)}
          >
            {f.label}
            <Text className={styles.tabCount}>({filterCounts[f.key]})</Text>
          </Button>
        ))}
      </View>

      {filteredItems.length === 0 ? (
        <View className={styles.emptyState}>
          <Text className={styles.emptyIcon}>🎉</Text>
          <Text className={styles.emptyTitle}>太棒了！</Text>
          <Text className={styles.emptyDesc}>
            当前筛选条件下无待处理项，继续保持~
          </Text>
        </View>
      ) : (
        (Object.keys(groupedByCategory) as TreatmentCategory[]).map(
          (cat) =>
            groupedByCategory[cat].length > 0 && (
              <View key={cat} className={styles.listSection}>
                <View className={styles.categoryHeader}>
                  <View className={styles.categoryTitle}>
                    <View
                      className={styles.categoryColor}
                      style={{ backgroundColor: TREATMENT_CATEGORY_COLOR[cat] }}
                    />
                    {TREATMENT_CATEGORY_LABEL[cat]}
                  </View>
                  <View className={styles.categoryCount}>
                    {groupedByCategory[cat].length}项
                  </View>
                </View>
                {groupedByCategory[cat].map(({ patient, itemType }) => (
                  <CheckListItem
                    key={`${patient.id}-${itemType}`}
                    patient={patient}
                    itemType={itemType}
                    onStatusChange={handleStatusChange}
                  />
                ))}
              </View>
            )
        )
      )}
    </ScrollView>
  );
};

export default CheckPage;
