import React, { useState } from 'react';
import { View, Text } from '@tarojs/components';
import styles from './index.module.scss';
import classnames from 'classnames';
import { Patient, TreatmentCategory, TREATMENT_CATEGORY_LABEL, TREATMENT_CATEGORY_COLOR, CheckItemType, RiskItem } from '@/types';
import PatientItem from '@/components/PatientItem';

interface PatientGroupCardProps {
  category: TreatmentCategory;
  patients: Patient[];
  defaultExpanded?: boolean;
}

const PatientGroupCard: React.FC<PatientGroupCardProps> = ({
  category,
  patients,
  defaultExpanded = true
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const categoryColor = TREATMENT_CATEGORY_COLOR[category];

  const pendingCount = patients.reduce((sum, p) => {
    return sum + (Object.keys(p.checkItems) as CheckItemType[]).filter(
      (k) => p.checkItems[k].status === 'pending'
    ).length;
  }, 0);

  const riskCount = patients.filter((p) => p.risks.some((r: RiskItem) => !r.resolved)).length;

  return (
    <View className={styles.groupCard}>
      <View
        className={styles.groupHeader}
        onClick={() => setExpanded(!expanded)}
      >
        <View className={styles.headerLeft}>
          <View
            className={styles.categoryBadge}
            style={{ backgroundColor: categoryColor }}
          >
            <Text className={styles.badgeText}>
              {TREATMENT_CATEGORY_LABEL[category]}
            </Text>
          </View>
          <Text className={styles.countBadge}>{patients.length}例</Text>
          {pendingCount > 0 && (
            <Text className={styles.pendingBadge}>待补{pendingCount}</Text>
          )}
          {riskCount > 0 && (
            <Text className={styles.riskBadge}>风险{riskCount}</Text>
          )}
        </View>
        <Text className={classnames(styles.arrow, expanded && styles.expanded)}>
          ▾
        </Text>
      </View>

      {expanded && (
        <View className={styles.groupBody}>
          {patients.length === 0 ? (
            <View className={styles.empty}>
              <Text className={styles.emptyText}>今日暂无{TREATMENT_CATEGORY_LABEL[category]}病例</Text>
            </View>
          ) : (
            patients.map((p) => <PatientItem key={p.id} patient={p} />)
          )}
        </View>
      )}
    </View>
  );
};

export default PatientGroupCard;
