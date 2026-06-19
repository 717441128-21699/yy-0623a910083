import React, { useMemo } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import styles from './index.module.scss';
import classnames from 'classnames';
import { useClinicStore } from '@/store';
import { TomorrowTodoGroup } from '@/types';

const TomorrowPage: React.FC = () => {
  const getTomorrowTodos = useClinicStore((s) => s.getTomorrowTodos);
  const resolveTomorrowTodo = useClinicStore((s) => s.resolveTomorrowTodo);

  useDidShow(() => {
    console.log('[TomorrowPage] Page shown');
  });

  const todoGroups = useMemo(() => getTomorrowTodos(), [getTomorrowTodos]);

  const totalItems = useMemo(
    () => todoGroups.reduce((sum, g) => sum + g.totalCount, 0),
    [todoGroups]
  );

  const resolvedItems = useMemo(
    () => todoGroups.reduce((sum, g) => sum + g.resolvedCount, 0),
    [todoGroups]
  );

  const progressPercent = useMemo(
    () => (totalItems > 0 ? Math.round((resolvedItems / totalItems) * 100) : 100),
    [totalItems, resolvedItems]
  );

  const handleToggle = (id: string) => {
    resolveTomorrowTodo(id);
    console.log('[TomorrowPage] Toggled:', id);
  };

  return (
    <ScrollView scrollY className={styles.pageWrap}>
      <View className={styles.header}>
        <View className={styles.headerTop}>
          <View>
            <Text className={styles.headerTitle}>明日待办</Text>
            <Text className={styles.headerSub}>
              昨日标记「明日处理」的病例，按责任人分组，逐条跟进
            </Text>
          </View>
        </View>
        {totalItems > 0 && (
          <View className={styles.progressWrap}>
            <View className={styles.progressInfo}>
              <Text className={styles.progressLabel}>今日跟进进度</Text>
              <Text className={styles.progressNum}>
                {resolvedItems}/{totalItems} 已完成
              </Text>
            </View>
            <View className={styles.progressBar}>
              <View
                className={styles.progressFill}
                style={{ width: `${progressPercent}%` }}
              />
            </View>
          </View>
        )}
      </View>

      {todoGroups.length === 0 ? (
        <View className={styles.emptyState}>
          <Text className={styles.emptyIcon}>✅</Text>
          <Text className={styles.emptyTitle}>暂无待办</Text>
          <Text className={styles.emptyDesc}>
            昨日未标记任何「明日处理」项，继续保持~
          </Text>
        </View>
      ) : (
        todoGroups.map((group: TomorrowTodoGroup) => (
          <View key={group.dentist} className={styles.groupCard}>
            <View className={styles.groupHeader}>
              <View className={styles.groupLeft}>
                <View className={styles.avatarBadge}>
                  <Text className={styles.avatarBadgeText}>
                    {group.dentist[0]}
                  </Text>
                </View>
                <View>
                  <Text className={styles.dentistName}>{group.dentist}</Text>
                  <Text className={styles.groupCount}>
                    {group.totalCount} 项待办
                  </Text>
                </View>
              </View>
              <View className={styles.groupRight}>
                <Text className={styles.groupPercent}>
                  {group.totalCount > 0
                    ? Math.round((group.resolvedCount / group.totalCount) * 100)
                    : 0}%
                </Text>
                <Text className={styles.groupPercentLabel}>完成率</Text>
              </View>
            </View>

            {group.items.map((item) => {
              const id = `${item.patientId}__${item.checkType}`;
              return (
                <View
                  key={id}
                  className={classnames(
                    styles.todoItem,
                    item.resolved && styles.resolved
                  )}
                  onClick={() => handleToggle(id)}
                >
                  <View
                    className={classnames(
                      styles.checkCircle,
                      item.resolved && styles.checked
                    )}
                  >
                    {item.resolved && (
                      <Text className={styles.checkIcon}>✓</Text>
                    )}
                  </View>
                  <View className={styles.todoInfo}>
                    <Text
                      className={classnames(
                        styles.todoLabel,
                        item.resolved && styles.resolved
                      )}
                    >
                      {item.patientName} - {item.checkLabel}
                    </Text>
                    <Text className={styles.todoMeta}>
                      {item.treatmentName}
                    </Text>
                  </View>
                  <Text className={styles.todoTag}>
                    {item.resolved ? '已完成' : '待跟进'}
                  </Text>
                </View>
              );
            })}
          </View>
        ))
      )}
    </ScrollView>
  );
};

export default TomorrowPage;
