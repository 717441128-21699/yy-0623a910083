import React, { useMemo } from 'react';
import { View, Text, Button, ScrollView, Input } from '@tarojs/components';
import Taro, { useDidShow, useRouter } from '@tarojs/taro';
import styles from './index.module.scss';
import classnames from 'classnames';
import {
  CheckItemType,
  CheckStatus,
  CHECK_ITEM_LABEL,
  RISK_TYPE_LABEL,
  RiskType,
  RiskItem,
  TREATMENT_CATEGORY_LABEL,
  TREATMENT_CATEGORY_COLOR
} from '@/types';
import { useClinicStore } from '@/store';

const RISK_ICONS: Record<RiskType, string> = {
  noConsent: '📋',
  feeMismatch: '💰',
  noFollowUp: '📅'
};

const RISK_HINTS: Record<RiskType, string> = {
  noConsent: '请立即联系患者补签知情同意书，并在系统中上传签署凭证',
  feeMismatch: '请核对收费明细，联系患者补收差价或做好折扣备案记录',
  noFollowUp: '请通过电话/微信联系患者，预约合适的复诊时间'
};

const STATUS_TEXT: Record<CheckStatus, string> = {
  completed: '✓ 已完成',
  pending: '● 待补齐',
  tomorrow: '○ 明日处理'
};

const CaseDetailPage: React.FC = () => {
  const router = useRouter();
  const patientId = router.params?.id || '';
  const patients = useClinicStore((s) => s.patients);
  const updateCheckStatus = useClinicStore((s) => s.updateCheckStatus);
  const resolveRisk = useClinicStore((s) => s.resolveRisk);
  const updateFeeNote = useClinicStore((s) => s.updateFeeNote);

  const patient = useMemo(
    () => patients.find((p) => p.id === patientId) || patients[0],
    [patients, patientId]
  );

  useDidShow(() => {
    console.log('[CaseDetail] Page loaded, patientId:', patientId);
  });

  if (!patient) return null;

  const categoryColor = TREATMENT_CATEGORY_COLOR[patient.treatmentCategory];

  const checkItems = (Object.keys(patient.checkItems) as CheckItemType[]).map((k) => ({
    type: k,
    label: CHECK_ITEM_LABEL[k],
    status: patient.checkItems[k].status,
    item: patient.checkItems[k]
  }));

  const unresolvedRisks = patient.risks.filter((r: RiskItem) => !r.resolved);
  const allCompleted = checkItems.every((c) => c.status === 'completed') && unresolvedRisks.length === 0;

  const handleStatusChange = (itemType: CheckItemType, status: CheckStatus) => {
    const extra: { photoUrls?: string[]; signedAt?: string } = {};
    if (status === 'completed' && itemType === 'signature') {
      extra.signedAt = new Date().toISOString();
    }
    if (status === 'completed' && itemType === 'photos') {
      Taro.chooseImage({
        count: 2,
        sourceType: ['camera', 'album'],
        success: (res) => {
          updateCheckStatus(patient.id, itemType, 'completed', { photoUrls: res.tempFilePaths });
          Taro.showToast({ title: '照片上传成功', icon: 'success' });
        },
        fail: (err) => {
          if (err.errMsg?.includes('cancel')) return;
          updateCheckStatus(patient.id, itemType, 'completed');
          Taro.showToast({ title: '已标记完成', icon: 'success' });
        }
      });
      return;
    }
    updateCheckStatus(patient.id, itemType, status, extra);
    Taro.showToast({
      title: status === 'completed' ? '已标记完成' : status === 'tomorrow' ? '明日处理' : '待补齐',
      icon: status === 'completed' ? 'success' : 'none'
    });
  };

  const handleResolveRisk = (riskType: RiskType) => {
    Taro.showModal({
      title: '确认处理',
      content: `确认「${RISK_TYPE_LABEL[riskType]}」问题已解决？`,
      confirmText: '已处理',
      success: (res) => {
        if (res.confirm) {
          resolveRisk(patient.id, riskType);
          Taro.showToast({ title: '已处理', icon: 'success' });
        }
      }
    });
  };

  const handleFeeNoteInput = (e: any) => {
    updateFeeNote(patient.id, e.detail.value);
  };

  const handleQuickComplete = () => {
    Taro.showModal({
      title: '一键完成所有自查',
      content: '将当前病例所有待办项标记为「已完成」，确认操作？',
      success: (res) => {
        if (res.confirm) {
          (Object.keys(patient.checkItems) as CheckItemType[]).forEach((k) => {
            if (patient.checkItems[k].status !== 'completed') {
              const extra: { signedAt?: string } = {};
              if (k === 'signature') extra.signedAt = new Date().toISOString();
              updateCheckStatus(patient.id, k, 'completed', extra);
            }
          });
          Taro.showToast({ title: '全部完成', icon: 'success' });
        }
      }
    });
  };

  const feeDiff = patient.fee - patient.chargedFee;

  return (
    <ScrollView scrollY className={styles.pageWrap}>
      <View
        className={styles.patientInfoCard}
        style={{ background: `linear-gradient(135deg, ${categoryColor}CC 0%, ${categoryColor} 100%)` }}
      >
        <View className={styles.infoTop}>
          <View className={styles.avatarBig}>
            <Text className={styles.avatarText}>{patient.name[0]}</Text>
          </View>
          <View className={styles.infoTexts}>
            <View className={styles.nameRow}>
              <Text className={styles.nameBig}>{patient.name}</Text>
              <Text className={styles.demographic}>{patient.gender} · {patient.age}岁</Text>
            </View>
            <View className={styles.categoryBadge}>
              {TREATMENT_CATEGORY_LABEL[patient.treatmentCategory]} · {patient.treatmentName}
            </View>
          </View>
        </View>
        <View className={styles.infoGrid}>
          <View className={styles.gridItem}>
            <Text className={styles.gridLabel}>主治医生</Text>
            <Text className={styles.gridValue}>{patient.dentist}</Text>
          </View>
          <View className={styles.gridItem}>
            <Text className={styles.gridLabel}>护士助理</Text>
            <Text className={styles.gridValue}>{patient.assistant}</Text>
          </View>
          <View className={styles.gridItem}>
            <Text className={styles.gridLabel}>完成时间</Text>
            <Text className={styles.gridValue}>{patient.completedTime}</Text>
          </View>
          <View className={styles.gridItem}>
            <Text className={styles.gridLabel}>复诊时间</Text>
            <Text className={styles.gridValue}>{patient.followUpDate || '未预约'}</Text>
          </View>
        </View>
      </View>

      <View className={styles.sectionCard}>
        <View className={styles.cardTitle}>
          <Text className={styles.cardTitleText}>📋 四项自查清单</Text>
          <View className={styles.cardCountBadge}>
            {checkItems.filter((c) => c.status === 'completed').length} / {checkItems.length}
          </View>
        </View>
        <View className={styles.checkGrid}>
          {checkItems.map((item) => (
            <View key={item.type} className={styles.checkRow}>
              <View className={classnames(styles.checkIcon, styles[item.status])}>
                {item.status === 'completed' ? '✓' : item.status === 'pending' ? '!' : '○'}
              </View>
              <View className={styles.checkInfo}>
                <Text className={styles.checkLabel}>{item.label}</Text>
                <Text className={classnames(styles.checkStatus, styles[item.status])}>
                  {STATUS_TEXT[item.status]}
                  {item.type === 'signature' && item.item.signedAt && (
                    <Text style={{ marginLeft: '12rpx', fontSize: '20rpx', opacity: 0.7 }}>
                      补签于 {new Date(item.item.signedAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                  )}
                </Text>
                {item.type === 'photos' && item.item.photoUrls && item.item.photoUrls.length > 0 && (
                  <View className={styles.photoThumbnails}>
                    {item.item.photoUrls.map((url, idx) => (
                      <View key={idx} className={styles.thumbnail}>
                        <Text className={styles.thumbnailText}>📷{idx + 1}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
              {item.status !== 'completed' && (
                <View className={styles.checkActions}>
                  <Button
                    className={classnames(styles.miniBtn, styles.primary)}
                    onClick={() => handleStatusChange(item.type, 'completed')}
                  >
                    {item.type === 'photos' ? '📷补拍' : '✏️补录'}
                  </Button>
                  <Button
                    className={classnames(styles.miniBtn, styles.warning)}
                    onClick={() => handleStatusChange(item.type, 'tomorrow')}
                  >
                    明日
                  </Button>
                </View>
              )}
            </View>
          ))}
        </View>
      </View>

      <View className={styles.sectionCard}>
        <View className={styles.cardTitle}>
          <Text className={styles.cardTitleText}>⚠️ 风险提醒</Text>
          <View
            className={styles.cardCountBadge}
            style={{ background: unresolvedRisks.length > 0 ? '#F53F3F' : '#00B42A' }}
          >
            {unresolvedRisks.length} 项
          </View>
        </View>
        {patient.risks.length === 0 ? (
          <View className={styles.noRisk}>
            <Text className={styles.noRiskIcon}>✅</Text>
            <Text className={styles.noRiskText}>无风险项，病例合格！</Text>
          </View>
        ) : (
          <View className={styles.riskList}>
            {patient.risks.map((risk: RiskItem) => (
              <View
                key={risk.type}
                className={classnames(styles.riskItem, risk.resolved && styles.riskResolved)}
              >
                <Text className={styles.riskIcon}>{RISK_ICONS[risk.type]}</Text>
                <View className={styles.riskInfo}>
                  <Text className={classnames(styles.riskTitle, risk.resolved && styles.riskTitleResolved)}>
                    {RISK_TYPE_LABEL[risk.type]}
                    {risk.resolved && ' ✓ 已处理'}
                  </Text>
                  <Text className={styles.riskHint}>
                    {risk.resolved
                      ? `处理于 ${risk.resolvedAt ? new Date(risk.resolvedAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) : ''}${risk.resolveNote ? ' · ' + risk.resolveNote : ''}`
                      : RISK_HINTS[risk.type]
                    }
                  </Text>
                </View>
                {!risk.resolved && (
                  <View className={styles.riskAction}>
                    <Button className={styles.resolveBtn} onClick={() => handleResolveRisk(risk.type)}>
                      已处理
                    </Button>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}
      </View>

      <View className={styles.sectionCard}>
        <View className={styles.cardTitle}>
          <Text className={styles.cardTitleText}>💰 收费核对</Text>
        </View>
        <View className={styles.feeSection}>
          <View className={styles.feeInfo}>
            <Text className={styles.feeLabel}>应收金额</Text>
            <Text className={styles.feeValue}>¥ {patient.fee}</Text>
          </View>
          <View className={styles.feeInfo} style={{ textAlign: 'right', alignItems: 'flex-end' }}>
            <Text className={styles.feeLabel}>实收金额</Text>
            <Text className={styles.feeValue}>¥ {patient.chargedFee}</Text>
          </View>
        </View>
        {feeDiff !== 0 && (
          <View>
            <View className={styles.feeDiff}>
              ⚠️ 差额 ¥{feeDiff > 0 ? feeDiff : -feeDiff}
              {feeDiff > 0 ? '（少收）' : '（多收）'}
            </View>
            <View className={styles.feeNoteSection}>
              <Text className={styles.feeNoteLabel}>处理备注：</Text>
              <Input
                className={styles.feeNoteInput}
                placeholder="请输入差额处理原因（如：折扣、免单、待补收…）"
                value={patient.feeNote || ''}
                onInput={handleFeeNoteInput}
              />
            </View>
          </View>
        )}
        {feeDiff === 0 && patient.feeNote && (
          <View className={styles.feeNoteSection}>
            <Text className={styles.feeNoteLabel}>处理备注：</Text>
            <Text className={styles.feeNoteSaved}>{patient.feeNote}</Text>
          </View>
        )}
      </View>

      <View className={styles.bottomBar}>
        <Button
          className={classnames(styles.barBtn, styles.outline)}
          onClick={() => Taro.navigateBack()}
        >
          返回列表
        </Button>
        <Button
          className={classnames(styles.barBtn, styles.primary)}
          onClick={handleQuickComplete}
          disabled={allCompleted}
        >
          {allCompleted ? '✓ 全部合格' : '⚡ 一键完成'}
        </Button>
      </View>
    </ScrollView>
  );
};

export default CaseDetailPage;
