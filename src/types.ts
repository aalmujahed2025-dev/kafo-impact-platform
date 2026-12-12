export type CompetencyKey = 'K' | 'A' | 'F' | 'O';

export type ShieldLevel = 'falcon' | 'knight' | 'nakhuda' | 'kafo';

export interface BadgeThresholds {
  falcon: number;  // درع الصقر (default 10)
  knight: number;  // درع الفارس (default 20)
  nakhuda: number; // درع النوخذة (default 30)
  kafo: number;    // درع بصمة كفو (default 40)
}

export interface CompetencyInfo {
  key: CompetencyKey;
  code: string;
  shortAr: string;
  nameAr: string;
  nameEn: string;
  mottoAr: string;
  descriptionAr: string;
  descriptionEn: string;
  color: string;
  bgColor: string;
  borderColor: string;
  textColor: string;
  iconName: string;
  badgeNameAr: string;
  badgeNameEn: string;
}

export interface Teacher {
  id: string;
  uid?: string; // Firebase Auth UID
  name: string;
  email: string;
  username: string;
  password?: string;
  role: 'teacher' | 'admin' | 'supervisor';
  school: string;
  subject: string;
  avatarUrl?: string;
  isDisabled?: boolean;
  createdAt?: string;
  lastActiveAt?: string;
}

export interface ClassGroup {
  id: string;
  name: string;
  grade: string;
  teacherId: string;
  ownerId?: string;
  academicYear: string;
  term: string;
  badgeThresholds?: BadgeThresholds;
}

export interface Team {
  id: string;
  name: string;
  nameEn: string;
  classId: string;
  ownerId?: string;
  color: string;
  mottoAr?: string;
  icon?: string;
  order?: number;
}

export interface RecoveryMission {
  id: string;
  studentId: string;
  note: string;
  missionText: string;
  competency: CompetencyKey;
  deductedPoints: number;
  status: 'active' | 'completed';
  createdAt: string;
  completedAt?: string;
  createdBy: string;
}

export interface Student {
  id: string;
  studentIdNumber: string;
  name: string;
  classId: string;
  teamId: string;
  ownerId?: string;
  gender?: 'male' | 'female';
  avatarVariant?: number; // 0..5 for subtle facial/outfit variations
  points: {
    K: number;
    A: number;
    F: number;
    O: number;
    total: number;
  };
  badges?: ShieldLevel[];
  activeRecoveryMissions?: RecoveryMission[];
  notes?: string;
}

export interface PointLog {
  id: string;
  studentId: string;
  studentName: string;
  classId: string;
  teamId: string;
  ownerId?: string;
  competency: CompetencyKey;
  points: number;
  reason: string;
  timestamp: string;
  teacherId: string;
  teacherName: string;
  type: 'individual' | 'team_bulk' | 'manual_override' | 'recovery_deduct' | 'recovery_restore' | 'remote_admin';
  recoveryMissionId?: string;
  recoveryMissionText?: string;
  recoveryStatus?: 'active' | 'completed';
}

export type StudentSurveyItems = Record<string, number>;

export interface SurveyScore {
  id: string;
  studentId: string;
  studentName: string;
  classId: string;
  preK: number;
  preA: number;
  preF: number;
  preO: number;
  preTotal: number;
  preDate?: string;
  studentSurveyPre?: StudentSurveyItems;
  postK: number;
  postA: number;
  postF: number;
  postO: number;
  postTotal: number;
  postDate?: string;
  studentSurveyPost?: StudentSurveyItems;
  notes?: string;
  submittedAt?: string;
}

export interface FirebaseConfigData {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export interface AppData {
  teachers: Teacher[];
  currentTeacherId: string;
  isLoggedIn?: boolean;
  classes: ClassGroup[];
  teams: Team[];
  students: Student[];
  pointLogs: PointLog[];
  surveyScores: SurveyScore[];
  academicYear: string;
  currentTerm: string;
  settings: {
    soundEnabled: boolean;
    language: 'ar' | 'en';
    defaultPointsPerClick: number;
    schoolName: string;
    badgeThresholds: BadgeThresholds;
  };
}
