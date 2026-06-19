import { Patient, TreatmentCategory, RiskItem } from '@/types';

const now = () => new Date().toISOString();

export const mockPatients: Patient[] = [
  {
    id: 'P001',
    name: '王女士',
    age: 32,
    gender: '女',
    treatmentCategory: 'cleaning',
    treatmentName: '超声波洁牙+抛光',
    dentist: '李医生',
    assistant: '张护士',
    completedTime: '09:30',
    fee: 380,
    chargedFee: 380,
    checkItems: {
      medicalRecord: { type: 'medicalRecord', status: 'completed', completedAt: now() },
      photos: { type: 'photos', status: 'completed', completedAt: now() },
      instructions: { type: 'instructions', status: 'completed', completedAt: now() },
      signature: { type: 'signature', status: 'completed', completedAt: now() }
    },
    risks: [],
    consentSigned: true
  },
  {
    id: 'P002',
    name: '李先生',
    age: 45,
    gender: '男',
    treatmentCategory: 'cleaning',
    treatmentName: '深度洁治+牙周上药',
    dentist: '李医生',
    assistant: '刘护士',
    completedTime: '10:15',
    fee: 680,
    chargedFee: 680,
    checkItems: {
      medicalRecord: { type: 'medicalRecord', status: 'completed', completedAt: now() },
      photos: { type: 'photos', status: 'pending' },
      instructions: { type: 'instructions', status: 'completed', completedAt: now() },
      signature: { type: 'signature', status: 'completed', completedAt: now() }
    },
    risks: [{ type: 'noFollowUp', resolved: false }],
    consentSigned: true
  },
  {
    id: 'P003',
    name: '张小朋友',
    age: 7,
    gender: '男',
    treatmentCategory: 'pediatric',
    treatmentName: '窝沟封闭（4颗）',
    dentist: '陈医生',
    assistant: '张护士',
    completedTime: '09:00',
    fee: 400,
    chargedFee: 400,
    checkItems: {
      medicalRecord: { type: 'medicalRecord', status: 'completed', completedAt: now() },
      photos: { type: 'photos', status: 'completed', completedAt: now() },
      instructions: { type: 'instructions', status: 'pending' },
      signature: { type: 'signature', status: 'completed', completedAt: now() }
    },
    risks: [],
    consentSigned: true,
    followUpDate: '2026-12-20'
  },
  {
    id: 'P004',
    name: '刘奶奶',
    age: 68,
    gender: '女',
    treatmentCategory: 'extraction',
    treatmentName: '左下后牙拔除',
    dentist: '王医生',
    assistant: '赵护士',
    completedTime: '11:00',
    fee: 450,
    chargedFee: 450,
    checkItems: {
      medicalRecord: { type: 'medicalRecord', status: 'completed', completedAt: now() },
      photos: { type: 'photos', status: 'pending' },
      instructions: { type: 'instructions', status: 'completed', completedAt: now() },
      signature: { type: 'signature', status: 'pending' }
    },
    risks: [
      { type: 'noConsent', resolved: false },
      { type: 'noFollowUp', resolved: false }
    ],
    consentSigned: false
  },
  {
    id: 'P005',
    name: '赵先生',
    age: 38,
    gender: '男',
    treatmentCategory: 'filling',
    treatmentName: '3M树脂补牙（2颗）',
    dentist: '李医生',
    assistant: '张护士',
    completedTime: '14:00',
    fee: 960,
    chargedFee: 800,
    checkItems: {
      medicalRecord: { type: 'medicalRecord', status: 'pending' },
      photos: { type: 'photos', status: 'pending' },
      instructions: { type: 'instructions', status: 'completed', completedAt: now() },
      signature: { type: 'signature', status: 'completed', completedAt: now() }
    },
    risks: [{ type: 'feeMismatch', resolved: false }],
    consentSigned: true,
    followUpDate: '2026-07-20'
  },
  {
    id: 'P006',
    name: '陈女士',
    age: 29,
    gender: '女',
    treatmentCategory: 'filling',
    treatmentName: '纳米树脂补牙',
    dentist: '陈医生',
    assistant: '刘护士',
    completedTime: '14:45',
    fee: 480,
    chargedFee: 480,
    checkItems: {
      medicalRecord: { type: 'medicalRecord', status: 'completed', completedAt: now() },
      photos: { type: 'photos', status: 'completed', completedAt: now() },
      instructions: { type: 'instructions', status: 'completed', completedAt: now() },
      signature: { type: 'signature', status: 'completed', completedAt: now() }
    },
    risks: [],
    consentSigned: true,
    followUpDate: '2026-12-20'
  },
  {
    id: 'P007',
    name: '孙先生',
    age: 52,
    gender: '男',
    treatmentCategory: 'extraction',
    treatmentName: '智齿拔除（水平阻生）',
    dentist: '王医生',
    assistant: '赵护士',
    completedTime: '15:30',
    fee: 1500,
    chargedFee: 1500,
    checkItems: {
      medicalRecord: { type: 'medicalRecord', status: 'completed', completedAt: now() },
      photos: { type: 'photos', status: 'pending' },
      instructions: { type: 'instructions', status: 'pending' },
      signature: { type: 'signature', status: 'completed', completedAt: now() }
    },
    risks: [{ type: 'noFollowUp', resolved: false }],
    consentSigned: true
  },
  {
    id: 'P008',
    name: '周小朋友',
    age: 5,
    gender: '女',
    treatmentCategory: 'pediatric',
    treatmentName: '乳牙拔除',
    dentist: '陈医生',
    assistant: '张护士',
    completedTime: '16:15',
    fee: 150,
    chargedFee: 150,
    checkItems: {
      medicalRecord: { type: 'medicalRecord', status: 'completed', completedAt: now() },
      photos: { type: 'photos', status: 'tomorrow' },
      instructions: { type: 'instructions', status: 'completed', completedAt: now() },
      signature: { type: 'signature', status: 'completed', completedAt: now() }
    },
    risks: [],
    consentSigned: true,
    followUpDate: '2026-09-20'
  },
  {
    id: 'P009',
    name: '吴女士',
    age: 41,
    gender: '女',
    treatmentCategory: 'cleaning',
    treatmentName: '常规洁牙',
    dentist: '李医生',
    assistant: '刘护士',
    completedTime: '16:45',
    fee: 280,
    chargedFee: 280,
    checkItems: {
      medicalRecord: { type: 'medicalRecord', status: 'completed', completedAt: now() },
      photos: { type: 'photos', status: 'completed', completedAt: now() },
      instructions: { type: 'instructions', status: 'completed', completedAt: now() },
      signature: { type: 'signature', status: 'completed', completedAt: now() }
    },
    risks: [],
    consentSigned: true,
    followUpDate: '2026-12-20'
  },
  {
    id: 'P010',
    name: '郑先生',
    age: 35,
    gender: '男',
    treatmentCategory: 'other',
    treatmentName: '临时牙冠修复',
    dentist: '王医生',
    assistant: '赵护士',
    completedTime: '17:20',
    fee: 600,
    chargedFee: 500,
    checkItems: {
      medicalRecord: { type: 'medicalRecord', status: 'pending' },
      photos: { type: 'photos', status: 'pending' },
      instructions: { type: 'instructions', status: 'pending' },
      signature: { type: 'signature', status: 'pending' }
    },
    risks: [
      { type: 'noConsent', resolved: false },
      { type: 'feeMismatch', resolved: false },
      { type: 'noFollowUp', resolved: false }
    ],
    consentSigned: false
  }
];

export const getPatientsByCategory = (
  patients: Patient[],
  category: TreatmentCategory
): Patient[] => {
  return patients.filter((p) => p.treatmentCategory === category);
};

export const getRiskPatients = (patients: Patient[]): Patient[] => {
  return patients.filter((p) => p.risks.some((r) => !r.resolved));
};
