import React from 'react';
import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import classnames from 'classnames';
import {
  Patient,
  CheckItemType,
  CHECK_ITEM_LABEL,
  RISK_TYPE_LABEL,
  TREATMENT_CATEGORY_COLOR,
  RiskItem
} from '@/types';

interface PatientItemProps {
  patient: Patient;
  compact?: boolean;
  onClick?: () => void;
}

const STATUS_ICON: Record<string, string> = {
  completed: '✓',
  pending: '●',
  tomorrow: '○'
};

const PatientItem: React.FC<PatientItemProps> = ({ patient, compact = false, onClick }) => {
  const categoryColor = TREATMENT_CATEGORY_COLOR[patient.treatmentCategory];
  const unresolvedRisks = patient.risks.filter((r: RiskItem) => !r.resolved);
  const hasRisk = unresolvedRisks.length > 0;

  const checkStatuses = (Object.keys(patient.checkItems) as CheckItemType[]).map((k) => ({
    key: k,
    label: CHECK_ITEM_LABEL[k],
    status: patient.checkItems[k].status
  }));

  const pendingCount = checkStatuses.filter((s) => s.status === 'pending').length;
  const tomorrowCount = checkStatuses.filter((s) => s.status === 'tomorrow').length;

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      Taro.navigateTo({
        url: `/pages/case-detail/index?id=${patient.id}`
      });
    }
  };

  return (
    <View
      className={classnames(
        styles.patientItem,
        hasRisk && styles.hasRisk
      )}
      onClick={handleClick}
    >
      <View className={styles.header}>
        <View className={styles.avatarRow}>
          <View
            className={styles.avatar}
            style={{ backgroundColor: categoryColor }}
          >
            <Text className={styles.avatarText}>{patient.name[0]}</Text>
          </View>
          <View className={styles.info}>
            <View className={styles.nameRow}>
              <Text className={styles.name}>{patient.name}</Text>
              <Text className={styles.ageGender}>{patient.gender} · {patient.age}岁</Text>
            </View>
            <Text className={styles.treatmentName}>{patient.treatmentName}</Text>
          </View>
        </View>
        <View className={styles.rightCol}>
          <Text className={styles.time}>{patient.completedTime}</Text>
          <Text className={styles.dentist}>{patient.dentist}</Text>
        </View>
      </View>

      {!compact && (
        <View className={styles.checkList}>
          {checkStatuses.map((s) => (
            <View
              key={s.key}
              className={classnames(
                styles.checkDot,
                styles[s.status]
              )}
            >
              <Text className={styles.dotIcon}>{STATUS_ICON[s.status]}</Text>
              <Text className={styles.dotLabel}>{s.label.slice(0, 2)}</Text>
            </View>
          ))}
        </View>
      )}

      <View className={styles.footer}>
        {(pendingCount > 0 || tomorrowCount > 0) && (
          <View className={styles.pendingTag}>
            {pendingCount > 0 && <Text className={styles.pendingText}>待补{pendingCount}</Text>}
            {tomorrowCount > 0 && <Text className={styles.tomorrowText}>明日{tomorrowCount}</Text>}
          </View>
        )}
        <View className={styles.riskRow}>
          {unresolvedRisks.map((r: RiskItem) => (
            <Text key={r.type} className={styles.riskTag}>
              ⚠️ {RISK_TYPE_LABEL[r.type]}
            </Text>
          ))}
        </View>
      </View>

      {!compact && (
        <View className={styles.feeRow}>
          <Text className={styles.fee}>应收 ¥{patient.fee}</Text>
          <Text className={classnames(
            styles.chargedFee,
            patient.fee !== patient.chargedFee && styles.feeMismatch
          )}>
            实收 ¥{patient.chargedFee}
          </Text>
        </View>
      )}
    </View>
  );
};

export default PatientItem;
