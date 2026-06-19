export type TreatmentCategory = 'cleaning' | 'filling' | 'extraction' | 'pediatric' | 'other';

export const TREATMENT_CATEGORY_LABEL: Record<TreatmentCategory, string> = {
  cleaning: '洁牙',
  filling: '补牙',
  extraction: '拔牙',
  pediatric: '儿牙',
  other: '其他'
};

export type CheckItemType = 'medicalRecord' | 'photos' | 'instructions' | 'signature';

export const CHECK_ITEM_LABEL: Record<CheckItemType, string> = {
  medicalRecord: '病历书写',
  photos: '术前术后照片',
  instructions: '处置医嘱',
  signature: '患者签字'
};

export type CheckStatus = 'completed' | 'pending' | 'tomorrow';

export interface CheckItem {
  type: CheckItemType;
  status: CheckStatus;
  note?: string;
  photoUrls?: string[];
  signedAt?: string;
  completedAt?: string;
}

export type RiskType = 'noConsent' | 'feeMismatch' | 'noFollowUp';

export const RISK_TYPE_LABEL: Record<RiskType, string> = {
  noConsent: '未签知情同意',
  feeMismatch: '收费与项目不匹配',
  noFollowUp: '复诊时间未约'
};

export interface RiskItem {
  type: RiskType;
  resolved: boolean;
  resolvedAt?: string;
  resolveNote?: string;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: '男' | '女';
  treatmentCategory: TreatmentCategory;
  treatmentName: string;
  dentist: string;
  assistant: string;
  completedTime: string;
  fee: number;
  chargedFee: number;
  feeNote?: string;
  checkItems: Record<CheckItemType, CheckItem>;
  risks: RiskItem[];
  followUpDate?: string;
  consentSigned: boolean;
  consentSignedAt?: string;
}

export interface CheckProgress {
  total: number;
  completed: number;
  pending: number;
  tomorrow: number;
}

export interface SummaryArchive {
  date: string;
  totalPatients: number;
  totalIssues: number;
  riskCount: number;
  incompleteItems: Record<CheckItemType, number>;
  issuesByRole: Record<string, number>;
  summaryText: string;
  savedAt: string;
}

export interface SummaryStats {
  totalPatients: number;
  totalIssues: number;
  riskCount: number;
  incompleteItems: Record<CheckItemType, number>;
  issuesByRole: Record<string, number>;
  generatedAt: string;
}

export const TREATMENT_CATEGORY_COLOR: Record<TreatmentCategory, string> = {
  cleaning: '#13C2C2',
  filling: '#722ED1',
  extraction: '#EB2F96',
  pediatric: '#FA8C16',
  other: '#8C8C8C'
};

export interface TomorrowTodoItem {
  patientId: string;
  patientName: string;
  treatmentName: string;
  dentist: string;
  checkType: CheckItemType;
  checkLabel: string;
  resolved: boolean;
  resolvedAt?: string;
}

export interface TomorrowTodoGroup {
  dentist: string;
  items: TomorrowTodoItem[];
  totalCount: number;
  resolvedCount: number;
}
