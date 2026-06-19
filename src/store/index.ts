import { create } from 'zustand';
import {
  Patient,
  CheckItemType,
  CheckStatus,
  RiskType,
  SummaryArchive,
  TomorrowTodoItem,
  TomorrowTodoGroup,
  CHECK_ITEM_LABEL
} from '@/types';
import { mockPatients } from '@/data/mockPatients';
import { calculateSummary, generateSummaryText } from '@/utils/summaryGenerator';

interface ClinicStore {
  patients: Patient[];
  archives: SummaryArchive[];
  tomorrowResolvedIds: Set<string>;

  updateCheckStatus: (patientId: string, itemType: CheckItemType, status: CheckStatus, extra?: { photoUrls?: string[]; signedAt?: string }) => void;
  resolveRisk: (patientId: string, riskType: RiskType, note?: string) => void;
  updateFeeNote: (patientId: string, note: string) => void;
  updateConsentSigned: (patientId: string) => void;
  saveArchive: () => SummaryArchive | null;
  getStats: () => ReturnType<typeof calculateSummary>;
  getSummaryText: () => string;
  getTomorrowTodos: () => TomorrowTodoGroup[];
  resolveTomorrowTodo: (id: string) => void;
  resetToMock: () => void;
}

const createTodoId = (patientId: string, checkType: CheckItemType) =>
  `${patientId}__${checkType}`;

export const useClinicStore = create<ClinicStore>((set, get) => ({
  patients: mockPatients,
  archives: [],
  tomorrowResolvedIds: new Set<string>(),

  updateCheckStatus: (patientId, itemType, status, extra) => {
    set((state) => ({
      patients: state.patients.map((p) =>
        p.id === patientId
          ? {
              ...p,
              checkItems: {
                ...p.checkItems,
                [itemType]: {
                  ...p.checkItems[itemType],
                  status,
                  completedAt: status === 'completed' ? new Date().toISOString() : p.checkItems[itemType].completedAt,
                  photoUrls: extra?.photoUrls ?? p.checkItems[itemType].photoUrls,
                  signedAt: extra?.signedAt ?? p.checkItems[itemType].signedAt,
                }
              }
            }
          : p
      )
    }));
  },

  resolveRisk: (patientId, riskType, note) => {
    set((state) => ({
      patients: state.patients.map((p) =>
        p.id === patientId
          ? {
              ...p,
              risks: p.risks.map((r) =>
                r.type === riskType
                  ? { ...r, resolved: true, resolvedAt: new Date().toISOString(), resolveNote: note }
                  : r
              ),
              consentSigned: riskType === 'noConsent' ? true : p.consentSigned,
              consentSignedAt: riskType === 'noConsent' ? new Date().toISOString() : p.consentSignedAt,
              followUpDate: riskType === 'noFollowUp'
                ? new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)
                : p.followUpDate
            }
          : p
      )
    }));
  },

  updateFeeNote: (patientId, note) => {
    set((state) => ({
      patients: state.patients.map((p) =>
        p.id === patientId ? { ...p, feeNote: note } : p
      )
    }));
  },

  updateConsentSigned: (patientId) => {
    set((state) => ({
      patients: state.patients.map((p) =>
        p.id === patientId
          ? { ...p, consentSigned: true, consentSignedAt: new Date().toISOString() }
          : p
      )
    }));
  },

  saveArchive: () => {
    const { patients, archives } = get();
    const stats = calculateSummary(patients);
    const text = generateSummaryText(patients);
    const today = new Date().toISOString().slice(0, 10);
    const existing = archives.findIndex((a) => a.date === today);
    const archive: SummaryArchive = {
      date: today,
      totalPatients: stats.totalPatients,
      totalIssues: stats.totalIssues,
      riskCount: stats.riskCount,
      incompleteItems: stats.incompleteItems,
      issuesByRole: stats.issuesByRole,
      summaryText: text,
      savedAt: new Date().toISOString()
    };
    if (existing >= 0) {
      const newArchives = [...archives];
      newArchives[existing] = archive;
      set({ archives: newArchives });
    } else {
      set({ archives: [...archives, archive] });
    }
    return archive;
  },

  getStats: () => {
    return calculateSummary(get().patients);
  },

  getSummaryText: () => {
    return generateSummaryText(get().patients);
  },

  getTomorrowTodos: () => {
    const { patients, tomorrowResolvedIds } = get();
    const items: TomorrowTodoItem[] = [];
    patients.forEach((p) => {
      (Object.keys(p.checkItems) as CheckItemType[]).forEach((k) => {
        if (p.checkItems[k].status === 'tomorrow') {
          const id = createTodoId(p.id, k);
          items.push({
            patientId: p.id,
            patientName: p.name,
            treatmentName: p.treatmentName,
            dentist: p.dentist,
            checkType: k,
            checkLabel: CHECK_ITEM_LABEL[k],
            resolved: tomorrowResolvedIds.has(id),
          });
        }
      });
    });

    const groupMap: Record<string, TomorrowTodoItem[]> = {};
    items.forEach((item) => {
      if (!groupMap[item.dentist]) groupMap[item.dentist] = [];
      groupMap[item.dentist].push(item);
    });

    return Object.entries(groupMap)
      .map(([dentist, items]) => ({
        dentist,
        items,
        totalCount: items.length,
        resolvedCount: items.filter((i) => i.resolved).length,
      }))
      .sort((a, b) => b.totalCount - a.totalCount);
  },

  resolveTomorrowTodo: (id) => {
    set((state) => {
      const newSet = new Set(state.tomorrowResolvedIds);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return { tomorrowResolvedIds: newSet };
    });
  },

  resetToMock: () => {
    set({ patients: mockPatients, tomorrowResolvedIds: new Set<string>() });
  }
}));
