import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import {
  Auth,
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  collection,
  doc,
  Firestore,
  getDoc,
  getFirestore,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { DEFAULT_BADGE_THRESHOLDS } from '../data/competencies';
import { ClassGroup, FirebaseConfigData, Student, Teacher, Team } from '../types';

const FIREBASE_CONFIG_STORAGE_KEY = 'kafo_firebase_config_v1';

export function getEnvFirebaseConfig(): FirebaseConfigData | null {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN;
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
  const storageBucket = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET;
  const messagingSenderId = import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID;
  const appId = import.meta.env.VITE_FIREBASE_APP_ID;

  if (apiKey && projectId && appId) {
    return {
      apiKey,
      authDomain: authDomain || `${projectId}.firebaseapp.com`,
      projectId,
      storageBucket: storageBucket || `${projectId}.appspot.com`,
      messagingSenderId: messagingSenderId || '',
      appId,
    };
  }
  return null;
}

export function getStoredFirebaseConfig(): FirebaseConfigData | null {
  const envCfg = getEnvFirebaseConfig();
  if (envCfg) return envCfg;

  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(FIREBASE_CONFIG_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as FirebaseConfigData;
    if (parsed.apiKey && parsed.projectId && parsed.appId) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveFirebaseConfig(config: FirebaseConfigData): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(FIREBASE_CONFIG_STORAGE_KEY, JSON.stringify(config));
}

export function clearFirebaseConfig(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(FIREBASE_CONFIG_STORAGE_KEY);
}

export function isFirebaseConfigured(): boolean {
  return getStoredFirebaseConfig() !== null;
}

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let cachedDb: Firestore | null = null;

export function getFirebaseInstances(): { app: FirebaseApp; auth: Auth; db: Firestore } | null {
  const config = getStoredFirebaseConfig();
  if (!config) return null;

  if (!cachedApp) {
    const existing = getApps();
    cachedApp = existing.length > 0 ? existing[0] : initializeApp(config);
    cachedAuth = getAuth(cachedApp);
    cachedDb = getFirestore(cachedApp);
  }

  return {
    app: cachedApp,
    auth: cachedAuth!,
    db: cachedDb!,
  };
}

export function resetFirebaseInstances(): void {
  cachedApp = null;
  cachedAuth = null;
  cachedDb = null;
}

export interface RegisterPayload {
  name: string;
  username: string;
  email: string;
  password: string;
  school: string;
  subject: string;
  className: string;
  grade: string;
  includeSampleStudents?: boolean;
}

async function seedStarterClassroom(
  db: Firestore,
  uid: string,
  className: string,
  grade: string,
  includeSampleStudents: boolean
) {
  const batch = writeBatch(db);
  const classId = `cls-${uid.slice(0, 6)}-${Date.now()}`;

  const starterClass: ClassGroup = {
    id: classId,
    name: className || 'الصف الخامس - 1',
    grade: grade || 'الصف الخامس',
    teacherId: uid,
    ownerId: uid,
    academicYear: '2026 - 2027',
    term: 'الفصل الأول',
    badgeThresholds: { ...DEFAULT_BADGE_THRESHOLDS },
  };
  batch.set(doc(db, 'classes', classId), starterClass);

  const starterGroups: Team[] = [
    {
      id: `grp-${classId}-1`,
      name: 'مجموعة الأدعم',
      nameEn: 'Al-Adaam Group',
      classId,
      ownerId: uid,
      color: '#E5967E',
      mottoAr: 'همة وعزة وانتماء',
      order: 1,
    },
    {
      id: `grp-${classId}-2`,
      name: 'مجموعة الزبارة',
      nameEn: 'Al-Zubarah Group',
      classId,
      ownerId: uid,
      color: '#7A2035',
      mottoAr: 'أصالة وثبات وإنجاز',
      order: 2,
    },
    {
      id: `grp-${classId}-3`,
      name: 'مجموعة لوسيل',
      nameEn: 'Lusail Group',
      classId,
      ownerId: uid,
      color: '#D95046',
      mottoAr: 'مبادرة ورؤية للمستقبل',
      order: 3,
    },
    {
      id: `grp-${classId}-4`,
      name: 'مجموعة الشقب',
      nameEn: 'Al-Shaqab Group',
      classId,
      ownerId: uid,
      color: '#87C6B5',
      mottoAr: 'فروسية وتعاون وإتقان',
      order: 4,
    },
  ];

  starterGroups.forEach(g => {
    batch.set(doc(db, 'groups', g.id), g);
  });

  if (includeSampleStudents) {
    const sampleNames = [
      { name: 'أحمد المري', gIdx: 0, pts: 12 },
      { name: 'سعود الكواري', gIdx: 0, pts: 8 },
      { name: 'فهد الهاجري', gIdx: 0, pts: 15 },
      { name: 'ناصر النعيمي', gIdx: 0, pts: 4 },
      { name: 'أحمد العطية', gIdx: 1, pts: 12 },
      { name: 'سعود المناعي', gIdx: 1, pts: 8 },
      { name: 'غانم السادة', gIdx: 1, pts: 15 },
      { name: 'ناصر الكعبي', gIdx: 1, pts: 9 },
      { name: 'غانم الخاطر', gIdx: 2, pts: 15 },
      { name: 'سعود الدوسري', gIdx: 2, pts: 8 },
      { name: 'ناصر الجابر', gIdx: 2, pts: 9 },
      { name: 'فهد المسند', gIdx: 3, pts: 15 },
      { name: 'سعود الباكر', gIdx: 3, pts: 8 },
      { name: 'ناصر السويدي', gIdx: 3, pts: 9 },
    ];

    sampleNames.forEach((item, idx) => {
      const stdId = `std-${classId}-${idx + 1}`;
      const base = Math.floor(item.pts / 4);
      const rem = item.pts % 4;
      const student: Student = {
        id: stdId,
        studentIdNumber: `51-${String(idx + 1).padStart(2, '0')}`,
        name: item.name,
        classId,
        teamId: starterGroups[item.gIdx].id,
        ownerId: uid,
        gender: 'male',
        avatarVariant: idx % 4,
        points: {
          K: base + (rem > 0 ? 1 : 0),
          A: base + (rem > 1 ? 1 : 0),
          F: base + (rem > 2 ? 1 : 0),
          O: base,
          total: item.pts,
        },
      };
      batch.set(doc(db, 'students', stdId), student);
    });
  }

  await batch.commit();
}

export async function registerWithFirebase(payload: RegisterPayload): Promise<Teacher> {
  const instances = getFirebaseInstances();
  if (!instances) throw new Error('FIREBASE_NOT_CONFIGURED');

  const { auth, db } = instances;
  const cleanUsername = payload.username.trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '');
  if (!cleanUsername) throw new Error('اسم المستخدم يجب أن يحتوي على أحرف أو أرقام إنجليزية');

  const usernameRef = doc(db, 'usernames', cleanUsername);
  const existingUsername = await getDoc(usernameRef);
  if (existingUsername.exists()) {
    throw new Error('اسم المستخدم مستخدم بالفعل، يرجى اختيار اسم آخر');
  }

  const cred = await createUserWithEmailAndPassword(auth, payload.email.trim(), payload.password);
  await updateProfile(cred.user, { displayName: payload.name.trim() });

  const teacherProfile: Teacher = {
    id: cred.user.uid,
    uid: cred.user.uid,
    name: payload.name.trim(),
    username: cleanUsername,
    email: payload.email.trim().toLowerCase(),
    role: 'teacher',
    school: payload.school.trim() || 'مدرسة قطر الابتدائية',
    subject: payload.subject.trim() || 'المهارات القيادية',
    isDisabled: false,
    createdAt: new Date().toISOString(),
    lastActiveAt: new Date().toISOString(),
  };

  await seedStarterClassroom(
    db,
    cred.user.uid,
    payload.className,
    payload.grade,
    payload.includeSampleStudents !== false
  );

  await setDoc(doc(db, 'users', cred.user.uid), teacherProfile);
  await setDoc(usernameRef, {
    email: teacherProfile.email,
    uid: cred.user.uid,
    username: cleanUsername,
  });

  return teacherProfile;
}

export async function loginWithFirebase(identifier: string, password: string): Promise<Teacher> {
  const instances = getFirebaseInstances();
  if (!instances) throw new Error('FIREBASE_NOT_CONFIGURED');

  const { auth, db } = instances;
  const query = identifier.trim().toLowerCase();
  let emailToUse = query;

  if (!query.includes('@')) {
    const cleanUsername = query.replace(/[^a-z0-9_.-]/g, '');
    const usernameDoc = await getDoc(doc(db, 'usernames', cleanUsername));
    if (!usernameDoc.exists()) {
      throw new Error('لم يتم العثور على حساب بهذا اليوزرنيم');
    }
    emailToUse = (usernameDoc.data().email as string) || '';
  }

  const cred = await signInWithEmailAndPassword(auth, emailToUse, password);
  const userDocRef = doc(db, 'users', cred.user.uid);
  const userSnap = await getDoc(userDocRef);

  if (userSnap.exists()) {
    const data = userSnap.data() as Teacher;
    if (data.isDisabled) {
      await signOut(auth);
      throw new Error('تم إيقاف هذا الحساب مؤقتاً من قِبل الإدارة');
    }
    await setDoc(userDocRef, { lastActiveAt: new Date().toISOString() }, { merge: true });
    return { ...data, id: cred.user.uid, uid: cred.user.uid };
  }

  const fallbackProfile: Teacher = {
    id: cred.user.uid,
    uid: cred.user.uid,
    name: cred.user.displayName || emailToUse.split('@')[0],
    username: emailToUse.split('@')[0],
    email: cred.user.email || emailToUse,
    role: 'teacher',
    school: 'مدرسة قطر الابتدائية',
    subject: 'المهارات القيادية',
    isDisabled: false,
    createdAt: new Date().toISOString(),
    lastActiveAt: new Date().toISOString(),
  };
  await setDoc(userDocRef, fallbackProfile);
  return fallbackProfile;
}

export async function loginWithGoogleFirebase(): Promise<Teacher> {
  const instances = getFirebaseInstances();
  if (!instances) throw new Error('FIREBASE_NOT_CONFIGURED');

  const { auth, db } = instances;
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);

  const userRef = doc(db, 'users', cred.user.uid);
  const snap = await getDoc(userRef);

  if (snap.exists()) {
    const existing = snap.data() as Teacher;
    if (existing.isDisabled) {
      await signOut(auth);
      throw new Error('تم إيقاف هذا الحساب مؤقتاً من قِبل الإدارة');
    }
    await setDoc(userRef, { lastActiveAt: new Date().toISOString() }, { merge: true });
    return { ...existing, id: cred.user.uid, uid: cred.user.uid };
  }

  const baseUsername = (cred.user.email?.split('@')[0] || 'teacher')
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '');
  const username = `${baseUsername}_${cred.user.uid.slice(0, 4)}`;

  const profile: Teacher = {
    id: cred.user.uid,
    uid: cred.user.uid,
    name: cred.user.displayName || 'معلم كفو',
    username,
    email: cred.user.email || '',
    role: 'teacher',
    school: 'مدرسة قطر الابتدائية',
    subject: 'المهارات القيادية',
    avatarUrl: cred.user.photoURL || undefined,
    isDisabled: false,
    createdAt: new Date().toISOString(),
    lastActiveAt: new Date().toISOString(),
  };

  await setDoc(userRef, profile);
  await setDoc(doc(db, 'usernames', username), {
    email: profile.email,
    uid: cred.user.uid,
    username,
  });
  await seedStarterClassroom(db, cred.user.uid, 'الصف الخامس - 1', 'الصف الخامس', true);

  return profile;
}

export async function logoutFromFirebase(): Promise<void> {
  const instances = getFirebaseInstances();
  if (!instances) return;
  await signOut(instances.auth);
}

export async function sendFirebasePasswordReset(email: string): Promise<void> {
  const instances = getFirebaseInstances();
  if (!instances) throw new Error('FIREBASE_NOT_CONFIGURED');
  await sendPasswordResetEmail(instances.auth, email.trim());
}

export function getFirebaseFriendlyError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('auth/email-already-in-use')) return 'البريد الإلكتروني مسجل مسبقاً';
  if (msg.includes('auth/weak-password')) return 'كلمة المرور ضعيفة (يجب أن تكون 6 أحرف على الأقل)';
  if (msg.includes('auth/invalid-email')) return 'صيغة البريد الإلكتروني غير صحيحة';
  if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password'))
    return 'بيانات الدخول غير صحيحة (تأكد من اليوزرنيم/الإيميل وكلمة المرور)';
  if (msg.includes('auth/user-not-found')) return 'الحساب غير موجود';
  if (msg.includes('auth/popup-closed-by-user')) return 'تم إغلاق نافذة تسجيل الدخول عبر Google';
  if (msg.includes('permission-denied')) return 'لا توجد صلاحية كافية في قواعد Firestore';
  return msg;
}

export type { User };
