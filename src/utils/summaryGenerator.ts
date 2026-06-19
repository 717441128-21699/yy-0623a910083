import {
  Patient,
  CheckItemType,
  RiskType,
  RiskItem,
  CHECK_ITEM_LABEL,
  RISK_TYPE_LABEL,
  SummaryStats
} from '@/types';

export const calculateSummary = (patients: Patient[]): SummaryStats => {
  const totalPatients = patients.length;
  let riskCount = 0;
  const incompleteItems: Record<CheckItemType, number> = {
    medicalRecord: 0,
    photos: 0,
    instructions: 0,
    signature: 0
  };
  const issuesByRole: Record<string, number> = {};

  patients.forEach((p) => {
    const hasUnresolvedRisk = p.risks.some((r: RiskItem) => !r.resolved);
    if (hasUnresolvedRisk) riskCount++;

    (Object.keys(p.checkItems) as CheckItemType[]).forEach((key) => {
      const item = p.checkItems[key];
      if (item.status !== 'completed') {
        incompleteItems[key]++;
        if (!issuesByRole[p.dentist]) issuesByRole[p.dentist] = 0;
        issuesByRole[p.dentist]++;
      }
    });

    p.risks.forEach((risk: RiskItem) => {
      if (risk.resolved) return;
      if (risk.type === 'noConsent') {
        if (!issuesByRole['咨询师/前台']) issuesByRole['咨询师/前台'] = 0;
        issuesByRole['咨询师/前台']++;
      }
      if (risk.type === 'feeMismatch') {
        if (!issuesByRole['收费/前台']) issuesByRole['收费/前台'] = 0;
        issuesByRole['收费/前台']++;
      }
      if (risk.type === 'noFollowUp') {
        if (!issuesByRole['护士/助理']) issuesByRole['护士/助理'] = 0;
        issuesByRole['护士/助理']++;
      }
    });
  });

  const totalIssues =
    Object.values(incompleteItems).reduce((a, b) => a + b, 0) +
    patients.reduce((a, p) => a + p.risks.filter((r: RiskItem) => !r.resolved).length, 0);

  return {
    totalPatients,
    totalIssues,
    riskCount,
    incompleteItems,
    issuesByRole,
    generatedAt: new Date().toLocaleString('zh-CN', { hour12: false })
  };
};

export const generateSummaryText = (patients: Patient[]): string => {
  const stats = calculateSummary(patients);
  const today = new Date();
  const dateStr = `${today.getMonth() + 1}月${today.getDate()}日`;

  const lines: string[] = [];

  lines.push(`【${dateStr} 晚间质控小结】`);
  lines.push('');
  lines.push(`今日共完成治疗 ${stats.totalPatients} 人次`);

  if (stats.totalIssues === 0) {
    lines.push('');
    lines.push('✅ 今日各项检查全部合格，无遗漏项，大家辛苦了！');
    lines.push('继续保持，做好每一个细节，保障医疗质量安全。');
    return lines.join('\n');
  }

  lines.push(`⚠️ 发现问题共 ${stats.totalIssues} 项，涉及风险病例 ${stats.riskCount} 例`);
  lines.push('');

  const incompleteLabels = (Object.keys(stats.incompleteItems) as CheckItemType[])
    .filter((k) => stats.incompleteItems[k] > 0)
    .map((k) => `${CHECK_ITEM_LABEL[k]}缺${stats.incompleteItems[k]}项`);
  if (incompleteLabels.length > 0) {
    lines.push(`【自查缺项】${incompleteLabels.join('，')}`);
  }

  const riskPatients = patients.filter((p) => p.risks.some((r: RiskItem) => !r.resolved));
  if (riskPatients.length > 0) {
    lines.push('');
    lines.push('【风险病例】');
    riskPatients.forEach((p, idx) => {
      const risks = p.risks
        .filter((r: RiskItem) => !r.resolved)
        .map((r: RiskItem) => RISK_TYPE_LABEL[r.type])
        .join('、');
      lines.push(`  ${idx + 1}. ${p.name}（${p.treatmentName}）- ${risks}`);
    });
  }

  const roleEntries = Object.entries(stats.issuesByRole).sort((a, b) => b[1] - a[1]);
  if (roleEntries.length > 0) {
    lines.push('');
    lines.push('【责任岗位】');
    roleEntries.forEach(([role, count]) => {
      lines.push(`  · ${role}：${count} 项待跟进`);
    });
  }

  lines.push('');
  lines.push('【整改要求】');
  lines.push('  1. 病历缺项请明早9:30前补齐，照片缺失请于明日上午联系患者补拍');
  lines.push('  2. 知情同意未签：请前台/咨询师联系患者补签，下次就诊务必先签后做');
  lines.push('  3. 收费不匹配：请收费核对并说明原因，做好登记备案');
  lines.push('  4. 未约复诊：请护士逐一联系患者预约下次复诊时间');
  lines.push('');
  lines.push('请各岗位负责人明早交班时反馈整改进度，谢谢配合！💪');

  return lines.join('\n');
};
