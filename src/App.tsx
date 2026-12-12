import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  COMPETENCIES,
  DEFAULT_BADGE_THRESHOLDS,
  getHighestShield,
  SHIELD_METADATA,
} from './data/competencies';
import {
  AppData,
  BadgeThresholds,
  ClassGroup,
  CompetencyKey,
  PointLog,
  RecoveryMission,
  Student,
  Teacher,
  Team,
} from './types';
import { loadAppData, saveAppData } from './utils/storage';
import { playFanfareSound, playPointSound, playUndoSound } from './utils/audio';
import {
  getFirebaseInstances,
  isFirebaseConfigured,
  logoutFromFirebase,
} from './services/firebase';
import {
  broadcastLocalUpdate,
  cloudAddPointLog,
  cloudBulkAddPointLogs,
  cloudBulkUpsertStudents,
  cloudDeleteClassCascade,
  cloudDeleteGroup,
  cloudDeletePointLog,
  cloudDeleteStudent,
  cloudUpdateUser,
  cloudUpsertClass,
  cloudUpsertGroup,
  cloudUpsertStudent,
  subscribeLocalBroadcast,
  subscribeToCloudClassroom,
} from './services/cloudSync';
import { AuthScreen } from './components/AuthScreen';
import { Navbar, MainTab } from './components/Navbar';
import { TeacherDashboard } from './components/TeacherDashboard';
import { MobileRemoteView } from './components/MobileRemoteView';
import { AdminRemotePanel } from './components/AdminRemotePanel';
import { ReportsView } from './components/ReportsView';
import { ManageClassModal } from './components/ManageClassModal';
import { RecoveryMissionModal } from './components/RecoveryMissionModal';
import { AmbassadorCardModal } from './components/AmbassadorCardModal';
import { RemoteControlModal } from './components/RemoteControlModal';
import { FirebaseConfigModal } from './components/FirebaseConfigModal';
import { QuickScoreModal } from './components/QuickScoreModal';
import { StudentProfileModal } from './components/StudentProfileModal';
import { BaselineHub } from './components/BaselineHub';
import { ImpactAnalytics } from './components/ImpactAnalytics';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function App() {
  const [appData, setAppData] = useState<AppData>(() => loadAppData());
  const [activeTab, setActiveTab] = useState<MainTab>('dashboard');
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [isRemoteMode, setIsRemoteMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('mode') === 'remote';
  });

  // Cloud & PWA states
  const [firebaseVersion, setFirebaseVersion] = useState(0);
  const [cloudConnected, setCloudConnected] = useState<boolean>(() => isFirebaseConfigured());
  const [deferredInstallPrompt, setDeferredInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  // Modals state
  const [isManageClassOpen, setIsManageClassOpen] = useState(false);
  const [manageInitialTab, setManageInitialTab] = useState<
    'students' | 'paste' | 'groups' | 'classes' | 'badges'
  >('students');
  const [isRemoteModalOpen, setIsRemoteModalOpen] = useState(false);
  const [isFirebaseModalOpen, setIsFirebaseModalOpen] = useState(false);
  const [recoveryStudent, setRecoveryStudent] = useState<Student | null>(null);
  const [ambassadorStudent, setAmbassadorStudent] = useState<Student | null>(null);
  const [profileStudent, setProfileStudent] = useState<Student | null>(null);
  const [quickScoreState, setQuickScoreState] = useState<{
    isOpen: boolean;
    student: Student | null;
    initialCompetency: CompetencyKey;
  }>({ isOpen: false, student: null, initialCompetency: 'K' });

  // Effects, Undo & Shield Celebration state
  const [floatingEffects, setFloatingEffects] = useState<
    { id: string; studentId: string; comp: CompetencyKey; pts: number }[]
  >([]);
  const [shieldUnlockBanner, setShieldUnlockBanner] = useState<{
    studentName: string;
    shieldName: string;
  } | null>(null);
  const [lastUndoAction, setLastUndoAction] = useState<{
    label: string;
    logIds: string[];
    affected: { studentId: string; comp: CompetencyKey; delta: number }[];
  } | null>(null);

  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tabSenderIdRef = useRef(`tab-${Math.random().toString(36).slice(2, 9)}`);

  // Update state + persist locally + broadcast to sibling tabs
  const handleUpdateData = useCallback((updater: (prev: AppData) => AppData) => {
    setAppData(prev => {
      const next = updater(prev);
      saveAppData(next);
      broadcastLocalUpdate(next, tabSenderIdRef.current);
      return next;
    });
  }, []);

  // Ensure RTL direction on load
  useEffect(() => {
    document.documentElement.setAttribute('dir', 'rtl');
    document.documentElement.setAttribute('lang', 'ar');
  }, []);

  // Capture PWA install prompt
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Pick initial class from URL ?classId=... if present
  useEffect(() => {
    const urlClassId = new URLSearchParams(window.location.search).get('classId');
    if (urlClassId) {
      setSelectedClassId(urlClassId);
    }
  }, []);

  // Local BroadcastChannel sync when Firebase is not active
  useEffect(() => {
    if (isFirebaseConfigured()) return;
    return subscribeLocalBroadcast(tabSenderIdRef.current, syncedData => {
      saveAppData(syncedData);
      setAppData(syncedData);
    });
  }, [firebaseVersion]);

  // Firebase Auth & Real-Time Firestore Listeners
  useEffect(() => {
    const configured = isFirebaseConfigured();
    setCloudConnected(configured);
    if (!configured) return;

    const instances = getFirebaseInstances();
    if (!instances) return;

    let unsubClassroom: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(instances.auth, async user => {
      if (unsubClassroom) {
        unsubClassroom();
        unsubClassroom = null;
      }

      if (!user) {
        setAppData(prev => {
          const next = { ...prev, isLoggedIn: false };
          saveAppData(next);
          return next;
        });
        return;
      }

      // Load teacher profile from Firestore
      let teacherProfile: Teacher = {
        id: user.uid,
        uid: user.uid,
        name: user.displayName || user.email?.split('@')[0] || 'معلم كفو',
        username: user.email?.split('@')[0] || user.uid.slice(0, 6),
        email: user.email || '',
        role: 'teacher',
        school: 'مدرسة قطر الابتدائية',
        subject: 'المهارات القيادية',
      };

      try {
        const snap = await getDoc(doc(instances.db, 'users', user.uid));
        if (snap.exists()) {
          teacherProfile = { ...(snap.data() as Teacher), id: user.uid, uid: user.uid };
        }
      } catch {
        // Use fallback profile if offline
      }

      if (teacherProfile.isDisabled) {
        await logoutFromFirebase();
        return;
      }

      setAppData(prev => {
        const exists = prev.teachers.some(t => t.id === teacherProfile.id);
        const next: AppData = {
          ...prev,
          teachers: exists
            ? prev.teachers.map(t => (t.id === teacherProfile.id ? teacherProfile : t))
            : [...prev.teachers, teacherProfile],
          currentTeacherId: teacherProfile.id,
          isLoggedIn: true,
        };
        saveAppData(next);
        return next;
      });

      const isAdminMode =
        teacherProfile.role === 'admin' || teacherProfile.role === 'supervisor';

      unsubClassroom = subscribeToCloudClassroom(user.uid, isAdminMode, {
        onClasses: classes => {
          setAppData(prev => {
            const next = { ...prev, classes };
            saveAppData(next);
            return next;
          });
        },
        onGroups: teams => {
          setAppData(prev => {
            const next = { ...prev, teams };
            saveAppData(next);
            return next;
          });
        },
        onStudents: students => {
          setAppData(prev => {
            const next = { ...prev, students };
            saveAppData(next);
            return next;
          });
        },
        onPointLogs: pointLogs => {
          setAppData(prev => {
            const next = { ...prev, pointLogs };
            saveAppData(next);
            return next;
          });
        },
        onUsers: users => {
          setAppData(prev => {
            const next = { ...prev, teachers: users };
            saveAppData(next);
            return next;
          });
        },
        onCurrentUser: updatedUser => {
          if (updatedUser.isDisabled) {
            logoutFromFirebase().catch(console.error);
            return;
          }
          setAppData(prev => {
            const exists = prev.teachers.some(t => t.id === updatedUser.id);
            const next = {
              ...prev,
              teachers: exists
                ? prev.teachers.map(t => (t.id === updatedUser.id ? updatedUser : t))
                : [...prev.teachers, updatedUser],
            };
            saveAppData(next);
            return next;
          });
        },
      });
    });

    return () => {
      unsubAuth();
      if (unsubClassroom) unsubClassroom();
    };
  }, [firebaseVersion]);

  const currentTeacher = useMemo(
    () => appData.teachers.find(t => t.id === appData.currentTeacherId) || appData.teachers[0],
    [appData.teachers, appData.currentTeacherId]
  );

  const isAdmin = currentTeacher?.role === 'admin' || currentTeacher?.role === 'supervisor';

  const teacherClasses = useMemo(() => {
    if (isAdmin) return appData.classes;
    const filtered = appData.classes.filter(
      c => c.teacherId === currentTeacher?.id || c.ownerId === currentTeacher?.id
    );
    return filtered.length > 0 ? filtered : appData.classes;
  }, [appData.classes, currentTeacher, isAdmin]);

  const activeClassId = useMemo(() => {
    if (selectedClassId && teacherClasses.some(c => c.id === selectedClassId)) {
      return selectedClassId;
    }
    return teacherClasses[0]?.id || appData.classes[0]?.id || '';
  }, [selectedClassId, teacherClasses, appData.classes]);

  // Trigger floating badge & confetti
  const triggerCelebration = useCallback(
    (student: Student, comp: CompetencyKey, delta: number, newTotal: number) => {
      const effectId = `${student.id}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      setFloatingEffects(prev => [...prev, { id: effectId, studentId: student.id, comp, pts: delta }]);
      setTimeout(() => {
        setFloatingEffects(prev => prev.filter(e => e.id !== effectId));
      }, 950);

      if (delta > 0) {
        const cls = appData.classes.find(c => c.id === student.classId);
        const thresholds =
          cls?.badgeThresholds || appData.settings.badgeThresholds || DEFAULT_BADGE_THRESHOLDS;
        const prevShield = getHighestShield(student.points.total, thresholds);
        const nextShield = getHighestShield(newTotal, thresholds);

        if (nextShield && nextShield !== prevShield) {
          playFanfareSound(appData.settings.soundEnabled);
          setShieldUnlockBanner({
            studentName: student.name,
            shieldName: SHIELD_METADATA[nextShield].nameAr,
          });
          setTimeout(() => setShieldUnlockBanner(null), 4000);
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#7A2035', '#E5967E', '#D95046', '#87C6B5'],
          });
        } else {
          playPointSound(comp, appData.settings.soundEnabled);
          confetti({
            particleCount: 28,
            spread: 50,
            origin: { y: 0.7 },
            colors: [COMPETENCIES[comp].color, '#7A2035', '#FAF8F5'],
          });
        }
      } else {
        playUndoSound(appData.settings.soundEnabled);
      }
    },
    [appData.classes, appData.settings.badgeThresholds, appData.settings.soundEnabled]
  );

  // Award or deduct points for a student
  const handleAwardStudentPoints = useCallback(
    (
      student: Student,
      comp: CompetencyKey,
      delta: number,
      customReason?: string,
      overrideOwnerId?: string
    ) => {
      const ownerId = overrideOwnerId || student.ownerId || currentTeacher?.id || 'teacher-1';
      const nextCompVal = Math.max(0, (student.points[comp] || 0) + delta);
      const actualDelta = nextCompVal - (student.points[comp] || 0);
      const updatedPoints = {
        ...student.points,
        [comp]: nextCompVal,
        total: Math.max(
          0,
          (comp === 'K' ? nextCompVal : student.points.K) +
            (comp === 'A' ? nextCompVal : student.points.A) +
            (comp === 'F' ? nextCompVal : student.points.F) +
            (comp === 'O' ? nextCompVal : student.points.O)
        ),
      };

      const updatedStudent: Student = {
        ...student,
        ownerId,
        points: updatedPoints,
      };

      const logId = `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const newLog: PointLog = {
        id: logId,
        studentId: student.id,
        studentName: student.name,
        classId: student.classId,
        teamId: student.teamId,
        ownerId,
        competency: comp,
        points: actualDelta,
        reason:
          customReason ||
          (actualDelta >= 0
            ? `تعزيز في ${COMPETENCIES[comp].nameAr}`
            : `تعديل نقاط (${COMPETENCIES[comp].shortAr})`),
        timestamp: new Date().toISOString(),
        teacherId: currentTeacher?.id || ownerId,
        teacherName: currentTeacher?.name || 'المعلم',
        type: overrideOwnerId ? 'remote_admin' : 'individual',
      };

      handleUpdateData(prev => ({
        ...prev,
        students: prev.students.map(s => (s.id === student.id ? updatedStudent : s)),
        pointLogs: [newLog, ...prev.pointLogs],
      }));

      triggerCelebration(student, comp, delta, updatedPoints.total);

      if (isFirebaseConfigured()) {
        cloudUpsertStudent(updatedStudent, ownerId).catch(console.error);
        cloudAddPointLog(newLog, ownerId).catch(console.error);
      }

      if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
      setLastUndoAction({
        label: `${actualDelta >= 0 ? `+${actualDelta}` : actualDelta} (${COMPETENCIES[comp].shortAr}) لـ ${student.name}`,
        logIds: [logId],
        affected: [{ studentId: student.id, comp, delta: actualDelta }],
      });
      undoTimerRef.current = setTimeout(() => setLastUndoAction(null), 5000);
    },
    [currentTeacher, handleUpdateData, triggerCelebration]
  );

  // Bulk award for a group ("+ كفو للمجموعة")
  const handleAwardGroupBulk = useCallback(
    (team: Team, comp: CompetencyKey, delta: number = 1) => {
      const groupStudents = appData.students.filter(
        s => s.classId === team.classId && s.teamId === team.id
      );
      if (groupStudents.length === 0) return;

      const ownerId = team.ownerId || currentTeacher?.id || 'teacher-1';
      const nowIso = new Date().toISOString();
      const updatedStudents: Student[] = [];
      const newLogs: PointLog[] = [];
      const affected: { studentId: string; comp: CompetencyKey; delta: number }[] = [];

      groupStudents.forEach((student, idx) => {
        const nextCompVal = Math.max(0, (student.points[comp] || 0) + delta);
        const actualDelta = nextCompVal - (student.points[comp] || 0);
        const updatedPoints = {
          ...student.points,
          [comp]: nextCompVal,
          total: Math.max(
            0,
            (comp === 'K' ? nextCompVal : student.points.K) +
              (comp === 'A' ? nextCompVal : student.points.A) +
              (comp === 'F' ? nextCompVal : student.points.F) +
              (comp === 'O' ? nextCompVal : student.points.O)
          ),
        };
        updatedStudents.push({ ...student, points: updatedPoints });
        affected.push({ studentId: student.id, comp, delta: actualDelta });

        newLogs.push({
          id: `log-bulk-${Date.now()}-${idx}`,
          studentId: student.id,
          studentName: student.name,
          classId: student.classId,
          teamId: team.id,
          ownerId,
          competency: comp,
          points: actualDelta,
          reason: `كفو جماعي لـ ${team.name} (${COMPETENCIES[comp].nameAr})`,
          timestamp: nowIso,
          teacherId: currentTeacher?.id || ownerId,
          teacherName: currentTeacher?.name || 'المعلم',
          type: 'team_bulk',
        });
      });

      const updatedMap = new Map(updatedStudents.map(s => [s.id, s]));

      handleUpdateData(prev => ({
        ...prev,
        students: prev.students.map(s => updatedMap.get(s.id) || s),
        pointLogs: [...newLogs, ...prev.pointLogs],
      }));

      if (delta > 0) {
        playFanfareSound(appData.settings.soundEnabled);
        confetti({
          particleCount: 65,
          spread: 75,
          origin: { y: 0.6 },
          colors: [team.color, COMPETENCIES[comp].color, '#7A2035'],
        });
      } else {
        playUndoSound(appData.settings.soundEnabled);
      }

      if (isFirebaseConfigured()) {
        cloudBulkUpsertStudents(updatedStudents, ownerId).catch(console.error);
        cloudBulkAddPointLogs(newLogs, ownerId).catch(console.error);
      }

      if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
      setLastUndoAction({
        label: `+${delta} (${COMPETENCIES[comp].shortAr}) لكل طلاب ${team.name}`,
        logIds: newLogs.map(l => l.id),
        affected,
      });
      undoTimerRef.current = setTimeout(() => setLastUndoAction(null), 5000);
    },
    [appData.settings.soundEnabled, appData.students, currentTeacher, handleUpdateData]
  );

  // Undo last action
  const handleUndoLast = useCallback(() => {
    if (!lastUndoAction) return;
    playUndoSound(appData.settings.soundEnabled);

    const affectedMap = new Map<
      string,
      { studentId: string; comp: CompetencyKey; delta: number }
    >(lastUndoAction.affected.map(a => [a.studentId, a]));
    const updatedStudentsToSync: Student[] = [];

    handleUpdateData(prev => ({
      ...prev,
      students: prev.students.map(s => {
        const aff = affectedMap.get(s.id);
        if (!aff) return s;
        const revertedComp = Math.max(0, (s.points[aff.comp] || 0) - aff.delta);
        const nextPoints = {
          ...s.points,
          [aff.comp]: revertedComp,
          total: Math.max(
            0,
            (aff.comp === 'K' ? revertedComp : s.points.K) +
              (aff.comp === 'A' ? revertedComp : s.points.A) +
              (aff.comp === 'F' ? revertedComp : s.points.F) +
              (aff.comp === 'O' ? revertedComp : s.points.O)
          ),
        };
        const updated = { ...s, points: nextPoints };
        updatedStudentsToSync.push(updated);
        return updated;
      }),
      pointLogs: prev.pointLogs.filter(l => !lastUndoAction.logIds.includes(l.id)),
    }));

    if (isFirebaseConfigured()) {
      cloudBulkUpsertStudents(
        updatedStudentsToSync,
        currentTeacher?.id || 'teacher-1'
      ).catch(console.error);
      lastUndoAction.logIds.forEach(id => cloudDeletePointLog(id).catch(console.error));
    }

    setLastUndoAction(null);
  }, [appData.settings.soundEnabled, currentTeacher, handleUpdateData, lastUndoAction]);

  // Create Recovery Mission (-1 temporary + mission task)
  const handleCreateRecoveryMission = (
    student: Student,
    comp: CompetencyKey,
    note: string,
    missionText: string
  ) => {
    const ownerId = student.ownerId || currentTeacher?.id || 'teacher-1';
    const missionId = `mis-${Date.now()}`;
    const newMission: RecoveryMission = {
      id: missionId,
      studentId: student.id,
      note,
      missionText,
      competency: comp,
      deductedPoints: 1,
      status: 'active',
      createdAt: new Date().toISOString(),
      createdBy: currentTeacher?.name || 'المعلم',
    };

    const nextCompVal = Math.max(0, (student.points[comp] || 0) - 1);
    const updatedStudent: Student = {
      ...student,
      points: {
        ...student.points,
        [comp]: nextCompVal,
        total: Math.max(0, student.points.total - 1),
      },
      activeRecoveryMissions: [...(student.activeRecoveryMissions || []), newMission],
    };

    const log: PointLog = {
      id: `log-rec-${Date.now()}`,
      studentId: student.id,
      studentName: student.name,
      classId: student.classId,
      teamId: student.teamId,
      ownerId,
      competency: comp,
      points: -1,
      reason: `مهمة تعويض: ${note}`,
      timestamp: new Date().toISOString(),
      teacherId: currentTeacher?.id || ownerId,
      teacherName: currentTeacher?.name || 'المعلم',
      type: 'recovery_deduct',
      recoveryMissionId: missionId,
      recoveryMissionText: missionText,
      recoveryStatus: 'active',
    };

    handleUpdateData(prev => ({
      ...prev,
      students: prev.students.map(s => (s.id === student.id ? updatedStudent : s)),
      pointLogs: [log, ...prev.pointLogs],
    }));

    playUndoSound(appData.settings.soundEnabled);

    if (isFirebaseConfigured()) {
      cloudUpsertStudent(updatedStudent, ownerId).catch(console.error);
      cloudAddPointLog(log, ownerId).catch(console.error);
    }
  };

  // Complete Recovery Mission (+1 restored)
  const handleCompleteRecoveryMission = (student: Student, mission: RecoveryMission) => {
    const ownerId = student.ownerId || currentTeacher?.id || 'teacher-1';
    const comp = mission.competency;
    const restoredPts = mission.deductedPoints || 1;
    const nextCompVal = (student.points[comp] || 0) + restoredPts;

    const updatedStudent: Student = {
      ...student,
      points: {
        ...student.points,
        [comp]: nextCompVal,
        total: student.points.total + restoredPts,
      },
      activeRecoveryMissions: (student.activeRecoveryMissions || []).map(m =>
        m.id === mission.id
          ? { ...m, status: 'completed' as const, completedAt: new Date().toISOString() }
          : m
      ),
    };

    const log: PointLog = {
      id: `log-rec-ok-${Date.now()}`,
      studentId: student.id,
      studentName: student.name,
      classId: student.classId,
      teamId: student.teamId,
      ownerId,
      competency: comp,
      points: restoredPts,
      reason: `إتمام مهمة التعويض: ${mission.missionText}`,
      timestamp: new Date().toISOString(),
      teacherId: currentTeacher?.id || ownerId,
      teacherName: currentTeacher?.name || 'المعلم',
      type: 'recovery_restore',
      recoveryMissionId: mission.id,
      recoveryMissionText: mission.missionText,
      recoveryStatus: 'completed',
    };

    handleUpdateData(prev => ({
      ...prev,
      students: prev.students.map(s => (s.id === student.id ? updatedStudent : s)),
      pointLogs: [log, ...prev.pointLogs],
    }));

    triggerCelebration(student, comp, restoredPts, updatedStudent.points.total);

    if (isFirebaseConfigured()) {
      cloudUpsertStudent(updatedStudent, ownerId).catch(console.error);
      cloudAddPointLog(log, ownerId).catch(console.error);
    }
  };

  // Logout
  const handleLogout = async () => {
    if (isFirebaseConfigured()) {
      await logoutFromFirebase().catch(console.error);
    }
    handleUpdateData(prev => ({ ...prev, isLoggedIn: false }));
  };

  // PWA Install
  const handleInstallPwa = async () => {
    if (!deferredInstallPrompt) return;
    await deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    setDeferredInstallPrompt(null);
  };

  // Gatekeeper: Auth Screen
  if (!appData.isLoggedIn) {
    return (
      <>
        <AuthScreen
          appData={appData}
          onUpdateData={handleUpdateData}
          onOpenFirebaseSetup={() => setIsFirebaseModalOpen(true)}
        />
        <FirebaseConfigModal
          isOpen={isFirebaseModalOpen}
          onClose={() => setIsFirebaseModalOpen(false)}
          onConnected={() => setFirebaseVersion(v => v + 1)}
        />
      </>
    );
  }

  // Mobile Remote Mode (?mode=remote or toggled)
  if (isRemoteMode) {
    return (
      <>
        <MobileRemoteView
          appData={appData}
          selectedClassId={activeClassId}
          onSelectClass={setSelectedClassId}
          onAwardPoints={(st, comp, delta, reason) =>
            handleAwardStudentPoints(st, comp, delta, reason)
          }
          onAwardGroupBulk={handleAwardGroupBulk}
          onOpenRecovery={st => setRecoveryStudent(st)}
          onExitRemote={() => setIsRemoteMode(false)}
          isCloudConnected={cloudConnected}
        />
        <RecoveryMissionModal
          isOpen={!!recoveryStudent}
          onClose={() => setRecoveryStudent(null)}
          student={
            recoveryStudent
              ? appData.students.find(s => s.id === recoveryStudent.id) || recoveryStudent
              : null
          }
          onCreateMission={handleCreateRecoveryMission}
          onCompleteMission={handleCompleteRecoveryMission}
        />
      </>
    );
  }

  const currentClassObj = appData.classes.find(c => c.id === activeClassId);
  const currentProfileStudent = profileStudent
    ? appData.students.find(s => s.id === profileStudent.id) || null
    : null;

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col">
      {/* Top Maroon Header (#7A2035) */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        appData={appData}
        teacherClasses={teacherClasses}
        selectedClassId={activeClassId}
        onSelectClass={setSelectedClassId}
        onOpenNewClassModal={() => {
          setManageInitialTab('classes');
          setIsManageClassOpen(true);
        }}
        onOpenManageClass={() => {
          setManageInitialTab('students');
          setIsManageClassOpen(true);
        }}
        onOpenRemoteModal={() => setIsRemoteModalOpen(true)}
        onOpenFirebaseModal={() => setIsFirebaseModalOpen(true)}
        onToggleSound={() =>
          handleUpdateData(prev => ({
            ...prev,
            settings: { ...prev.settings, soundEnabled: !prev.settings.soundEnabled },
          }))
        }
        onLogout={handleLogout}
        isCloudConnected={cloudConnected}
        canInstallPwa={!!deferredInstallPrompt}
        onInstallPwa={handleInstallPwa}
      />

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-6">
        {activeTab === 'dashboard' && (
          <TeacherDashboard
            appData={appData}
            selectedClassId={activeClassId}
            onAwardPoints={(st, comp, delta, reason) =>
              handleAwardStudentPoints(st, comp, delta, reason)
            }
            onAwardGroupBulk={handleAwardGroupBulk}
            onOpenRecoveryModal={st => setRecoveryStudent(st)}
            onCompleteRecoveryMission={handleCompleteRecoveryMission}
            onOpenAmbassadorCard={st => setAmbassadorStudent(st)}
            onOpenStudentProfile={st => setProfileStudent(st)}
            onOpenManageClass={() => {
              setManageInitialTab('students');
              setIsManageClassOpen(true);
            }}
            floatingEffects={floatingEffects}
            lastUndoInfo={lastUndoAction ? { label: lastUndoAction.label } : null}
            onUndoLast={handleUndoLast}
            shieldUnlockBanner={shieldUnlockBanner}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsView
            appData={appData}
            selectedClassId={activeClassId}
            onCompleteRecoveryMission={handleCompleteRecoveryMission}
            onOpenAmbassadorCard={st => setAmbassadorStudent(st)}
            onOpenBaseline={() => setActiveTab('baseline')}
            onOpenImpactAnalytics={() => setActiveTab('analytics')}
          />
        )}

        {activeTab === 'remote_admin' && (
          <AdminRemotePanel
            appData={appData}
            onRemoteAdjustStudentPoints={(st, comp, delta, ownerId) =>
              handleAwardStudentPoints(
                st,
                comp,
                delta,
                `تحكم عن بُعد (${delta >= 0 ? `+${delta}` : delta})`,
                ownerId
              )
            }
            onToggleUserDisabled={teacher => {
              const updated: Teacher = { ...teacher, isDisabled: !teacher.isDisabled };
              handleUpdateData(prev => ({
                ...prev,
                teachers: prev.teachers.map(t => (t.id === teacher.id ? updated : t)),
              }));
              if (isFirebaseConfigured()) {
                cloudUpdateUser(teacher.id, { isDisabled: updated.isDisabled }).catch(console.error);
              }
            }}
            onToggleUserRole={teacher => {
              const nextRole: Teacher['role'] =
                teacher.role === 'admin' ? 'teacher' : 'admin';
              handleUpdateData(prev => ({
                ...prev,
                teachers: prev.teachers.map(t =>
                  t.id === teacher.id ? { ...t, role: nextRole } : t
                ),
              }));
              if (isFirebaseConfigured()) {
                cloudUpdateUser(teacher.id, { role: nextRole }).catch(console.error);
              }
            }}
            onAddStudentForUser={(teacher, classId, teamId, name) => {
              const newStudent: Student = {
                id: `std-${Date.now()}`,
                studentIdNumber: `${Date.now().toString().slice(-3)}`,
                name,
                classId,
                teamId,
                ownerId: teacher.id,
                gender: 'male',
                avatarVariant: Math.floor(Math.random() * 4),
                points: { K: 0, A: 0, F: 0, O: 0, total: 0 },
              };
              handleUpdateData(prev => ({
                ...prev,
                students: [...prev.students, newStudent],
              }));
              if (isFirebaseConfigured()) {
                cloudUpsertStudent(newStudent, teacher.id).catch(console.error);
              }
            }}
          />
        )}

        {activeTab === 'baseline' && (
          <BaselineHub appData={appData} onUpdateData={handleUpdateData} isAr={true} />
        )}

        {activeTab === 'analytics' && (
          <ImpactAnalytics appData={appData} isAr={true} />
        )}
      </main>

      {/* Modals */}
      <ManageClassModal
        isOpen={isManageClassOpen}
        onClose={() => setIsManageClassOpen(false)}
        initialTab={manageInitialTab}
        classId={activeClassId}
        appData={appData}
        onSelectClass={setSelectedClassId}
        onSaveClass={cls => {
          const ownerId = cls.ownerId || currentTeacher?.id || 'teacher-1';
          handleUpdateData(prev => {
            const exists = prev.classes.some(c => c.id === cls.id);
            return {
              ...prev,
              classes: exists
                ? prev.classes.map(c => (c.id === cls.id ? cls : c))
                : [...prev.classes, cls],
            };
          });
          if (isFirebaseConfigured()) {
            cloudUpsertClass(cls, ownerId).catch(console.error);
          }
        }}
        onDeleteClass={clsId => {
          const groupIds = appData.teams.filter(t => t.classId === clsId).map(t => t.id);
          const studentIds = appData.students.filter(s => s.classId === clsId).map(s => s.id);
          const logIds = appData.pointLogs.filter(l => l.classId === clsId).map(l => l.id);

          handleUpdateData(prev => ({
            ...prev,
            classes: prev.classes.filter(c => c.id !== clsId),
            teams: prev.teams.filter(t => t.classId !== clsId),
            students: prev.students.filter(s => s.classId !== clsId),
            pointLogs: prev.pointLogs.filter(l => l.classId !== clsId),
          }));
          if (isFirebaseConfigured()) {
            cloudDeleteClassCascade(clsId, groupIds, studentIds, logIds).catch(console.error);
          }
        }}
        onSaveGroup={group => {
          const ownerId = group.ownerId || currentTeacher?.id || 'teacher-1';
          handleUpdateData(prev => {
            const exists = prev.teams.some(t => t.id === group.id);
            return {
              ...prev,
              teams: exists
                ? prev.teams.map(t => (t.id === group.id ? group : t))
                : [...prev.teams, group],
            };
          });
          if (isFirebaseConfigured()) {
            cloudUpsertGroup(group, ownerId).catch(console.error);
          }
        }}
        onDeleteGroup={groupId => {
          handleUpdateData(prev => ({
            ...prev,
            teams: prev.teams.filter(t => t.id !== groupId),
          }));
          if (isFirebaseConfigured()) {
            cloudDeleteGroup(groupId).catch(console.error);
          }
        }}
        onSaveStudent={student => {
          const ownerId = student.ownerId || currentTeacher?.id || 'teacher-1';
          handleUpdateData(prev => {
            const exists = prev.students.some(s => s.id === student.id);
            return {
              ...prev,
              students: exists
                ? prev.students.map(s => (s.id === student.id ? student : s))
                : [...prev.students, student],
            };
          });
          if (isFirebaseConfigured()) {
            cloudUpsertStudent(student, ownerId).catch(console.error);
          }
        }}
        onBulkCreateStudents={students => {
          const ownerId = currentTeacher?.id || 'teacher-1';
          handleUpdateData(prev => ({
            ...prev,
            students: [...prev.students, ...students],
          }));
          if (isFirebaseConfigured()) {
            cloudBulkUpsertStudents(students, ownerId).catch(console.error);
          }
        }}
        onDeleteStudent={studentId => {
          handleUpdateData(prev => ({
            ...prev,
            students: prev.students.filter(s => s.id !== studentId),
          }));
          if (isFirebaseConfigured()) {
            cloudDeleteStudent(studentId).catch(console.error);
          }
        }}
        onSaveBadgeThresholds={(clsId, thresholds: BadgeThresholds) => {
          const targetClass = appData.classes.find(c => c.id === clsId);
          handleUpdateData(prev => ({
            ...prev,
            classes: prev.classes.map(c =>
              c.id === clsId ? { ...c, badgeThresholds: thresholds } : c
            ),
            settings: { ...prev.settings, badgeThresholds: thresholds },
          }));
          if (isFirebaseConfigured() && targetClass) {
            cloudUpsertClass(
              { ...targetClass, badgeThresholds: thresholds },
              targetClass.ownerId || currentTeacher?.id || 'teacher-1'
            ).catch(console.error);
          }
        }}
      />

      <RecoveryMissionModal
        isOpen={!!recoveryStudent}
        onClose={() => setRecoveryStudent(null)}
        student={
          recoveryStudent
            ? appData.students.find(s => s.id === recoveryStudent.id) || recoveryStudent
            : null
        }
        onCreateMission={handleCreateRecoveryMission}
        onCompleteMission={handleCompleteRecoveryMission}
      />

      <AmbassadorCardModal
        isOpen={!!ambassadorStudent}
        onClose={() => setAmbassadorStudent(null)}
        student={
          ambassadorStudent
            ? appData.students.find(s => s.id === ambassadorStudent.id) || ambassadorStudent
            : null
        }
        classNameLabel={currentClassObj?.name || 'الصف الخامس - 1'}
      />

      <RemoteControlModal
        isOpen={isRemoteModalOpen}
        onClose={() => setIsRemoteModalOpen(false)}
        selectedClassId={activeClassId}
        onSwitchToMobileRemote={() => setIsRemoteMode(true)}
        onOpenAdminRemote={() => setActiveTab('remote_admin')}
        onOpenFirebaseSetup={() => setIsFirebaseModalOpen(true)}
        isAdmin={isAdmin}
      />

      <FirebaseConfigModal
        isOpen={isFirebaseModalOpen}
        onClose={() => setIsFirebaseModalOpen(false)}
        onConnected={() => setFirebaseVersion(v => v + 1)}
      />

      <QuickScoreModal
        isOpen={quickScoreState.isOpen}
        onClose={() => setQuickScoreState(prev => ({ ...prev, isOpen: false }))}
        student={quickScoreState.student}
        initialCompetency={quickScoreState.initialCompetency}
        isAr={true}
        onAward={(studentId, comp, pts, reason) => {
          const st = appData.students.find(s => s.id === studentId);
          if (st) handleAwardStudentPoints(st, comp, pts, reason);
        }}
      />

      <StudentProfileModal
        isOpen={!!currentProfileStudent}
        onClose={() => setProfileStudent(null)}
        student={currentProfileStudent}
        appData={appData}
        isAr={true}
        onOpenQuickScore={(st, compKey = 'K') =>
          setQuickScoreState({ isOpen: true, student: st, initialCompetency: compKey })
        }
        onOpenAmbassadorCard={st => setAmbassadorStudent(st)}
      />
    </div>
  );
}
