import React, { useMemo } from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import classnames from 'classnames';
import {
  CheckItemType,
  CHECK_ITEM_LABEL,
  SummaryArchive
} from '@/types';
import { useClinicStore } from '@/store';
import { calculateSummary } from '@/utils/summaryGenerator';

interface SummaryReportProps {
  patients: ReturnType<typeof useClinicStore.getState>['patients'];
}

const SummaryReport: React.FC<SummaryReportProps> = ({ patients }) => {
  const getSummaryText = useClinicStore((s) => s.getSummaryText);
  const archives = useClinicStore((s) => s.archives);

  const stats = useMemo(() => calculateSummary(patients), [patients]);
  const summaryText = useMemo(() => getSummaryText(), [getSummaryText, patients]);

  const handleCopy = async () => {
    try {
      await Taro.setClipboardData({ data: summaryText });
      Taro.showToast({ title: '已复制到剪贴板', icon: 'success' });
    } catch (err) {
      Taro.showToast({ title: '复制失败', icon: 'none' });
    }
  };

  const handleShare = () => {
    Taro.showShareMenu({ withShareTicket: true });
    Taro.showToast({ title: '点击右上角转发', icon: 'none' });
  };

  const incompleteLabels = (Object.keys(stats.incompleteItems) as CheckItemType[])
    .filter((k) => stats.incompleteItems[k] > 0)
    .map((k) => ({
      label: CHECK_ITEM_LABEL[k],
      count: stats.incompleteItems[k]
    }));

  const roleEntries = Object.entries(stats.issuesByRole).sort((a, b) => b[1] - a[1]);

  return (
    <View className={styles.reportWrap}>
      <View className={styles.statsGrid}>
        <View className={classnames(styles.statBox, styles.blue)}>
          <Text className={styles.statValue}>{stats.totalPatients}</Text>
          <Text className={styles.statLabel}>今日患者</Text>
        </View>
        <View className={classnames(styles.statBox, styles.green)}>
          <Text className={styles.statValue}>{stats.totalPatients - stats.riskCount}</Text>
          <Text className={styles.statLabel}>合格病例</Text>
        </View>
        <View className={classnames(styles.statBox, styles.red)}>
          <Text className={styles.statValue}>{stats.riskCount}</Text>
          <Text className={styles.statLabel}>风险病例</Text>
        </View>
        <View className={classnames(styles.statBox, styles.orange)}>
          <Text className={styles.statValue}>{stats.totalIssues}</Text>
          <Text className={styles.statLabel}>待整改项</Text>
        </View>
      </View>

      {incompleteLabels.length > 0 && (
        <View className={styles.sectionCard}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>📋 自查缺项明细</Text>
          </View>
          <View className={styles.incompleteList}>
            {incompleteLabels.map((item, idx) => (
              <View key={item.label} className={styles.incompleteItem}>
                <View className={styles.rankBadge}>{idx + 1}</View>
                <Text className={styles.incompleteLabel}>{item.label}</Text>
                <View className={styles.incompleteCountBar}>
                  <View
                    className={styles.countFill}
                    style={{
                      width: `${Math.min(item.count * 15, 100)}%`,
                      background: item.count >= 4 ? '#F53F3F' : item.count >= 2 ? '#FF7D00' : '#1677FF'
                    }}
                  />
                </View>
                <Text className={styles.incompleteCount}>{item.count}项</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {roleEntries.length > 0 && (
        <View className={styles.sectionCard}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>👥 责任岗位分布</Text>
          </View>
          <View className={styles.roleList}>
            {roleEntries.map(([role, count], idx) => {
              const maxCount = roleEntries[0]?.[1] || 1;
              return (
                <View key={role} className={styles.roleItem}>
                  <View className={styles.roleLeft}>
                    <View className={classnames(
                      styles.roleRank,
                      idx === 0 && styles.rank1,
                      idx === 1 && styles.rank2,
                      idx === 2 && styles.rank3
                    )}>
                      {idx + 1}
                    </View>
                    <Text className={styles.roleName}>{role}</Text>
                  </View>
                  <View className={styles.roleBarWrap}>
                    <View
                      className={styles.roleBarFill}
                      style={{
                        width: `${(count / maxCount) * 100}%`,
                        background: idx === 0
                          ? 'linear-gradient(90deg, #F53F3F 0%, #FF7D00 100%)'
                          : idx === 1 ? '#FF7D00' : idx === 2 ? '#FAAD14' : '#1677FF'
                      }}
                    />
                  </View>
                  <Text className={styles.roleCount}>{count}项</Text>
                </View>
              );
            })}
          </View>
        </View>
      )}

      <View className={styles.sectionCard}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>📝 整改话术（可发群）</Text>
          <Text className={styles.generateTime}>{stats.generatedAt}</Text>
        </View>
        <ScrollView scrollY className={styles.textBox}>
          <Text className={styles.textContent}>{summaryText}</Text>
        </ScrollView>
        <View className={styles.actionRow}>
          <Button className={classnames(styles.actionBtn, styles.btnCopy)} onClick={handleCopy}>
            📋 一键复制
          </Button>
          <Button className={classnames(styles.actionBtn, styles.btnShare)} onClick={handleShare}>
            🔗 转发到群
          </Button>
        </View>
      </View>

      {archives.length > 0 && (
        <View className={styles.sectionCard}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>📁 历史归档</Text>
            <Text className={styles.archiveCount}>{archives.length}份</Text>
          </View>
          <View className={styles.archiveList}>
            {[...archives].reverse().map((archive: SummaryArchive) => (
              <View key={archive.date} className={styles.archiveItem}>
                <View className={styles.archiveDate}>
                  <Text className={styles.archiveDateText}>{archive.date}</Text>
                  <Text className={styles.archiveSavedAt}>
                    保存于 {new Date(archive.savedAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
                <View className={styles.archiveStats}>
                  <Text className={styles.archiveStat}>患者 {archive.totalPatients}</Text>
                  <Text className={classnames(styles.archiveStat, styles.statRed)}>问题 {archive.totalIssues}</Text>
                  <Text className={classnames(styles.archiveStat, styles.statRed)}>风险 {archive.riskCount}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
};

export default SummaryReport;
