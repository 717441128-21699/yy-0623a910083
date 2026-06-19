import React from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import classnames from 'classnames';
import {
  Patient,
  RiskType,
  RISK_TYPE_LABEL
} from '@/types';

interface RiskCardProps {
  patient: Patient;
  onResolve?: (patientId: string, riskType: RiskType) => void;
  onViewDetail?: (patientId: string) => void;
}

const RISK_ICONS: Record<RiskType, string> = {
  noConsent: '📋',
  feeMismatch: '💰',
  noFollowUp: '📅'
};

const RISK_SOLUTIONS: Record<RiskType, string> = {
  noConsent: '联系患者补签知情同意书',
  feeMismatch: '核实收费明细并补差价或备案',
  noFollowUp: '联系患者预约复诊时间'
};

const RiskCard: React.FC<RiskCardProps> = ({ patient, onResolve, onViewDetail }) => {
  const handleResolve = (riskType: RiskType) => {
    Taro.showModal({
      title: RISK_TYPE_LABEL[riskType],
      content: `确认已为「${patient.name}」处理【${RISK_TYPE_LABEL[riskType]}】问题？`,
      confirmText: '已处理',
      confirmColor: '#1677FF',
      success: (res) => {
        if (res.confirm) {
          Taro.showToast({ title: '已标记处理', icon: 'success' });
          onResolve?.(patient.id, riskType);
          console.log('[RiskCard] Resolved:', patient.id, riskType);
        }
      }
    });
  };

  const handleViewDetail = () => {
    onViewDetail?.(patient.id) || Taro.navigateTo({
      url: `/pages/case-detail/index?id=${patient.id}`
    });
  };

  return (
    <View className={styles.riskCard}>
      <View className={styles.cardHeader}>
        <View className={styles.avatarRow}>
          <View className={styles.avatar}>
            <Text className={styles.avatarText}>
              {patient.name[0]}
            </Text>
          </View>
          <View className={styles.headerInfo}>
            <View className={styles.nameRow}>
              <Text className={styles.patientName}>{patient.name}</Text>
              <Text className={styles.treatmentBadge}>
                {patient.treatmentName}
              </Text>
            </View>
            <Text className={styles.metaText}>
              {patient.completedTime} · {patient.dentist}
            </Text>
          </View>
        </View>
        <View className={styles.riskCount}>
          <Text className={styles.riskCountNum}>{patient.risks.length}</Text>
          <Text className={styles.riskCountLabel}>项风险</Text>
        </View>
      </View>

      <View className={styles.riskList}>
        {patient.risks.map((risk) => (
          <View key={risk} className={styles.riskItem}>
            <View className={styles.riskInfo}>
              <Text className={styles.riskIcon}>{RISK_ICONS[risk]}</Text>
              <View className={styles.riskTexts}>
                <Text className={styles.riskTitle}>
                  {RISK_TYPE_LABEL[risk]}
                </Text>
                <Text className={styles.riskHint}>
                  {RISK_SOLUTIONS[risk]}
                </Text>
              </View>
            </View>
            <Button
              className={styles.resolveBtn}
              onClick={() => handleResolve(risk)}
            >
              已处理
            </Button>
          </View>
        ))}
      </View>

      <View className={styles.cardFooter}>
        {patient.fee !== patient.chargedFee && (
          <View className={styles.feeAlert}>
            <Text className={styles.feeAlertText}>
              ⚠️ 应收 ¥{patient.fee} / 实收 ¥{patient.chargedFee}
            </Text>
          </View>
        )}
        <Button
          className={styles.detailBtn}
          onClick={handleViewDetail}
        >
          查看完整病例 →
        </Button>
      </View>
    </View>
  );
};

export default RiskCard;
