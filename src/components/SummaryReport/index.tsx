import React, { useMemo } from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import classnames from 'classnames';
import {
  Patient,
  CheckItemType,
  CHECK_ITEM_LABEL,
  SummaryStats
} from '@/types';
import { calculateSummary, generateSummaryText } from '@/utils/summaryGenerator';

interface SummaryReportProps {
  patients: Patient[];
}

const SummaryReport: React.FC<SummaryReportProps> = ({ patients }) => {
  const stats = useMemo(() => calculateSummary(patients), [patients]);
  const summaryText = useMemo(() => generateSummaryText(patients), [patients]);

  const handleCopy = async () => {
    try {
      await Taro.setClipboardData({ data: summaryText });
      Taro.showToast({ title: '已复制到剪贴板', icon: 'success' });
      console.log('[Summary] Text copied to clipboard');
    } catch (err) {
      console.error('[Summary] Copy failed:', err);
      Taro.showToast({ title: '复制失败', icon: 'none' });
    }
  };

  const handleShare = () => {
    Taro.showShareMenu({ withShareTicket: true });
    Taro.showToast({ title: '点击右上角转发', icon: 'none' });
    console.log('[Summary] Share triggered');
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
          <Text className={styles.statValue}>
            {stats.totalPatients - stats.riskCount}
          </Text>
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
                          : idx === 1
                            ? '#FF7D00'
                            : idx === 2
                              ? '#FAAD14'
                              : '#1677FF'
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
          <Button
            className={classnames(styles.actionBtn, styles.btnCopy)}
            onClick={handleCopy}
          >
            📋 一键复制
          </Button>
          <Button
            className={classnames(styles.actionBtn, styles.btnShare)}
            onClick={handleShare}
          >
            🔗 转发到群
          </Button>
        </View>
      </View>
    </View>
  );
};

export default SummaryReport;
