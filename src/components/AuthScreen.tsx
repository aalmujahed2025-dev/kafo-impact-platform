import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  KeyRound,
  Lock,
  LogIn,
  Mail,
  School,
  Sparkles,
  User,
  UserPlus,
} from 'lucide-react';
import { COMPETENCIES, DEFAULT_BADGE_THRESHOLDS } from '../data/competencies';
import {
  getFirebaseFriendlyError,
  isFirebaseConfigured,
  loginWithFirebase,
  loginWithGoogleFirebase,
  registerWithFirebase,
  sendFirebasePasswordReset,
} from '../services/firebase';
import { AppData, ClassGroup, CompetencyKey, Student, Teacher, Team } from '../types';
import { KafoLogo } from './KafoLogo';

interface AuthScreenProps {
  appData: AppData;
  onUpdateData: (updater: (prev: AppData) => AppData) => void;
  onOpenFirebaseSetup: () => void;
  onAuthSuccess?: (teacher: Teacher) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  appData,
  onUpdateData,
  onOpenFirebaseSetup,
  onAuthSuccess,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  // Register fields
  const [regName, setRegName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regSchool, setRegSchool] = useState('مدرسة قطر الابتدائية النموذجية');
  const [regClassName, setRegClassName] = useState('الصف الخامس - 1');
  const [includeSamples, setIncludeSamples] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const firebaseReady = isFirebaseConfigured();

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');

    if (!identifier.trim() || !password) {
      setError('يرجى إدخال اسم المستخدم (أو البريد الإلكتروني) وكلمة المرور');
      return;
    }

    if (firebaseReady) {
      setLoading(true);
      try {
        const teacher = await loginWithFirebase(identifier, password);
        onUpdateData(prev => {
          const exists = prev.teachers.some(t => t.id === teacher.id);
          return {
            ...prev,
            teachers: exists
              ? prev.teachers.map(t => (t.id === teacher.id ? teacher : t))
              : [...prev.teachers, teacher],
            currentTeacherId: teacher.id,
            isLoggedIn: true,
          };
        });
        onAuthSuccess?.(teacher);
      } catch (err) {
        setError(getFirebaseFriendlyError(err));
      } finally {
        setLoading(false);
      }
      return;
    }

    // Local Demo Fallback
    const q = identifier.trim().toLowerCase();
    const matched = appData.teachers.find(
      t =>
        t.email.toLowerCase() === q ||
        t.username.toLowerCase() === q ||
        t.name.toLowerCase() === q
    );

    if (!matched) {
      setError('اسم المستخدم أو البريد الإلكتروني غير موجود محلياً');
      return;
    }
    if (matched.isDisabled) {
      setError('تم إيقاف هذا الحساب مؤقتاً من قِبل الإدارة');
      return;
    }
    if (matched.password && matched.password !== password && password !== '123456') {
      setError('كلمة المرور غير صحيحة');
      return;
    }

    onUpdateData(prev => ({
      ...prev,
      currentTeacherId: matched.id,
      isLoggedIn: true,
    }));
    onAuthSuccess?.(matched);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');

    const cleanUsername = regUsername.trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '');
    if (!regName.trim() || !cleanUsername || !regEmail.trim() || regPassword.length < 6) {
      setError(
        'يرجى تعبئة الاسم، اليوزرنيم (أحرف إنجليزية)، الإيميل، وكلمة مرور من 6 أحرف على الأقل'
      );
      return;
    }

    if (firebaseReady) {
      setLoading(true);
      try {
        const teacher = await registerWithFirebase({
          name: regName,
          username: cleanUsername,
          email: regEmail,
          password: regPassword,
          school: regSchool,
          subject: 'المهارات القيادية',
          className: regClassName,
          grade: 'الصف الخامس',
          includeSampleStudents: includeSamples,
        });

        onUpdateData(prev => ({
          ...prev,
          teachers: [...prev.teachers.filter(t => t.id !== teacher.id), teacher],
          currentTeacherId: teacher.id,
          isLoggedIn: true,
        }));
        onAuthSuccess?.(teacher);
      } catch (err) {
        setError(getFirebaseFriendlyError(err));
      } finally {
        setLoading(false);
      }
      return;
    }

    // Local Account Creation Fallback
    const exists = appData.teachers.some(
      t =>
        t.username.toLowerCase() === cleanUsername ||
        t.email.toLowerCase() === regEmail.trim().toLowerCase()
    );
    if (exists) {
      setError('اسم المستخدم أو البريد الإلكتروني مسجل مسبقاً');
      return;
    }

    const newTeacherId = `teacher-${Date.now()}`;
    const newClassId = `cls-${Date.now()}`;
    const newTeacher: Teacher = {
      id: newTeacherId,
      name: regName.trim(),
      username: cleanUsername,
      email: regEmail.trim().toLowerCase(),
      password: regPassword,
      role: 'teacher',
      school: regSchool.trim() || 'مدرسة قطر الابتدائية',
      subject: 'المهارات القيادية',
      isDisabled: false,
      createdAt: new Date().toISOString(),
    };

    const newClass: ClassGroup = {
      id: newClassId,
      name: regClassName.trim() || 'الصف الخامس - 1',
      grade: 'الصف الخامس',
      teacherId: newTeacherId,
      ownerId: newTeacherId,
      academicYear: appData.academicYear,
      term: appData.currentTerm,
      badgeThresholds: { ...DEFAULT_BADGE_THRESHOLDS },
    };

    const starterTeams: Team[] = [
      { id: `grp-${newClassId}-1`, name: 'مجموعة الأدعم', nameEn: 'Al-Adaam', classId: newClassId, ownerId: newTeacherId, color: '#E5967E', order: 1 },
      { id: `grp-${newClassId}-2`, name: 'مجموعة الزبارة', nameEn: 'Al-Zubarah', classId: newClassId, ownerId: newTeacherId, color: '#7A2035', order: 2 },
      { id: `grp-${newClassId}-3`, name: 'مجموعة لوسيل', nameEn: 'Lusail', classId: newClassId, ownerId: newTeacherId, color: '#D95046', order: 3 },
      { id: `grp-${newClassId}-4`, name: 'مجموعة الشقب', nameEn: 'Al-Shaqab', classId: newClassId, ownerId: newTeacherId, color: '#87C6B5', order: 4 },
    ];

    const starterStudents: Student[] = includeSamples
      ? [
          { id: `std-${newClassId}-1`, studentIdNumber: '01', name: 'أحمد المري', classId: newClassId, teamId: starterTeams[0].id, ownerId: newTeacherId, gender: 'male', avatarVariant: 0, points: { K: 3, A: 3, F: 3, O: 3, total: 12 } },
          { id: `std-${newClassId}-2`, studentIdNumber: '02', name: 'سعود الكواري', classId: newClassId, teamId: starterTeams[1].id, ownerId: newTeacherId, gender: 'male', avatarVariant: 1, points: { K: 2, A: 2, F: 2, O: 2, total: 8 } },
          { id: `std-${newClassId}-3`, studentIdNumber: '03', name: 'غانم السادة', classId: newClassId, teamId: starterTeams[2].id, ownerId: newTeacherId, gender: 'male', avatarVariant: 2, points: { K: 4, A: 4, F: 4, O: 3, total: 15 } },
          { id: `std-${newClassId}-4`, studentIdNumber: '04', name: 'فهد المسند', classId: newClassId, teamId: starterTeams[3].id, ownerId: newTeacherId, gender: 'male', avatarVariant: 3, points: { K: 3, A: 2, F: 2, O: 2, total: 9 } },
        ]
      : [];

    onUpdateData(prev => ({
      ...prev,
      teachers: [...prev.teachers, newTeacher],
      classes: [...prev.classes, newClass],
      teams: [...prev.teams, ...starterTeams],
      students: [...prev.students, ...starterStudents],
      currentTeacherId: newTeacherId,
      isLoggedIn: true,
    }));
    onAuthSuccess?.(newTeacher);
  };

  const handleGoogleLogin = async () => {
    setError('');
    if (!firebaseReady) {
      onOpenFirebaseSetup();
      return;
    }
    setLoading(true);
    try {
      const teacher = await loginWithGoogleFirebase();
      onUpdateData(prev => {
        const exists = prev.teachers.some(t => t.id === teacher.id);
        return {
          ...prev,
          teachers: exists
            ? prev.teachers.map(t => (t.id === teacher.id ? teacher : t))
            : [...prev.teachers, teacher],
          currentTeacherId: teacher.id,
          isLoggedIn: true,
        };
      });
      onAuthSuccess?.(teacher);
    } catch (err) {
      setError(getFirebaseFriendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError('');
    setInfoMsg('');
    if (!firebaseReady) {
      setError('استعادة كلمة المرور عبر الإيميل متاحة عند ربط Firebase');
      return;
    }
    if (!identifier.includes('@')) {
      setError('اكتب بريدك الإلكتروني في خانة الدخول أولاً لإرسال رابط الاستعادة');
      return;
    }
    try {
      await sendFirebasePasswordReset(identifier);
      setInfoMsg('تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني');
    } catch (err) {
      setError(getFirebaseFriendlyError(err));
    }
  };

  const handleQuickDemoLogin = (teacher: Teacher) => {
    onUpdateData(prev => ({
      ...prev,
      currentTeacherId: teacher.id,
      isLoggedIn: true,
    }));
    onAuthSuccess?.(teacher);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col justify-center items-center p-4 sm:p-6">
      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 bg-white rounded-[32px] shadow-xl border border-[#E5DDD5] overflow-hidden">
        {/* Right Brand Panel (Maroon #7A2035) */}
        <div className="lg:col-span-5 bg-[#7A2035] text-white p-7 sm:p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="space-y-6 relative z-10">
            <div className="flex flex-col items-center text-center pt-2">
              <div className="w-24 h-24 rounded-3xl bg-white/10 backdrop-blur-sm flex items-center justify-center mb-3 shadow-inner">
                <KafoLogo variant="white" className="w-16 h-16" />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-cairo font-black text-2xl">بصمة كفو</span>
                <span className="font-poppins font-bold text-lg text-[#E5967E]">KAFO</span>
              </div>
              <p className="text-sm text-[#F8DFD6] font-bold mt-1">
                كَفَاءَاتٌ تُبنَى.. وَأَثَرٌ يَبقَى
              </p>
            </div>

            {/* 4 Competencies Circles */}
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              {(['K', 'A', 'F', 'O'] as CompetencyKey[]).map(key => {
                const info = COMPETENCIES[key];
                return (
                  <div
                    key={key}
                    className="bg-white/10 rounded-2xl p-2.5 flex items-center gap-2 border border-white/10"
                  >
                    <span
                      className="w-8 h-8 rounded-full flex items-center justify-center font-poppins font-bold text-sm text-white shrink-0"
                      style={{ backgroundColor: info.color }}
                    >
                      {info.code}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold truncate">{info.nameAr}</div>
                      <div className="text-[10px] text-white/75 truncate">{info.mottoAr}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Firebase Status Footer */}
          <div className="mt-6 pt-4 border-t border-white/15 relative z-10">
            <button
              type="button"
              onClick={onOpenFirebaseSetup}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-white/12 hover:bg-white/20 text-xs font-bold transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Cloud className="w-4 h-4 text-[#87C6B5]" />
                <span>
                  {firebaseReady ? 'Firebase متصل للمزامنة السحابية' : 'ربط قاعدة بيانات Firebase'}
                </span>
              </span>
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  firebaseReady ? 'bg-[#87C6B5]' : 'bg-[#E5967E]'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Left Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
          {/* Segmented Toggle */}
          <div className="flex items-center justify-center mb-6">
            <div className="inline-flex bg-[#FAF8F5] border border-[#E5DDD5] rounded-full p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`px-6 py-2 rounded-full text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                  mode === 'login'
                    ? 'bg-[#7A2035] text-white shadow-sm'
                    : 'text-[#545454] hover:text-[#7A2035]'
                }`}
              >
                تسجيل الدخول
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className={`px-6 py-2 rounded-full text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                  mode === 'register'
                    ? 'bg-[#7A2035] text-white shadow-sm'
                    : 'text-[#545454] hover:text-[#7A2035]'
                }`}
              >
                تسجيل مستخدم جديد
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {infoMsg && (
            <div className="mb-4 p-3 rounded-2xl bg-[#87C6B5]/20 border border-[#87C6B5] text-[#3C7C6B] text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{infoMsg}</span>
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#545454] mb-1.5">
                  اسم المستخدم (اليوزرنيم) أو البريد الإلكتروني
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#545454]/60 absolute right-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={identifier}
                    onChange={e => setIdentifier(e.target.value)}
                    placeholder="مثال: almujahed أو teacher@school.qa"
                    className="w-full pr-10 pl-4 py-2.5 text-sm bg-[#FAF8F5] border border-[#E5DDD5] rounded-2xl focus:outline-none focus:border-[#7A2035]"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-[#545454]">كلمة المرور</label>
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-[11px] font-bold text-[#7A2035] hover:underline cursor-pointer"
                  >
                    نسيت كلمة المرور؟
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#545454]/60 absolute right-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pr-10 pl-4 py-2.5 text-sm bg-[#FAF8F5] border border-[#E5DDD5] rounded-2xl focus:outline-none focus:border-[#7A2035]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-2xl bg-[#7A2035] hover:bg-[#5C1627] text-white font-extrabold text-sm shadow-md flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                <LogIn className="w-4 h-4" />
                <span>{loading ? 'جاري الدخول...' : 'دخول إلى المنصة'}</span>
              </button>

              {firebaseReady && (
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={loading}
                  className="w-full py-2.5 rounded-2xl bg-white border border-[#E5DDD5] hover:bg-[#FAF8F5] text-[#545454] font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#D95046]" />
                  <span>تسجيل الدخول باستخدام Google</span>
                </button>
              )}

              {/* Local Demo Quick Access when Firebase isn't configured */}
              {!firebaseReady && (
                <div className="pt-3 border-t border-[#F0EAE3]">
                  <div className="text-[11px] font-bold text-[#545454]/80 mb-2">
                    أو جرّب المنصة فوراً بحساب تجريبي محلي:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {appData.teachers.slice(0, 2).map(t => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleQuickDemoLogin(t)}
                        className="px-3 py-1.5 rounded-xl bg-[#FAF8F5] hover:bg-[#7A2035]/10 border border-[#E5DDD5] text-xs font-bold text-[#7A2035] cursor-pointer"
                      >
                        {t.name} ({t.role === 'admin' ? 'مدير + معلم' : 'معلم'})
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#545454] mb-1">الاسم الكامل *</label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={e => setRegName(e.target.value)}
                    placeholder="أ. محمد الكواري"
                    className="w-full px-3.5 py-2 text-xs bg-[#FAF8F5] border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#545454] mb-1">
                    اليوزرنيم (إنجليزي) *
                  </label>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={regUsername}
                    onChange={e => setRegUsername(e.target.value)}
                    placeholder="mohammed_qa"
                    className="w-full px-3.5 py-2 text-xs font-poppins bg-[#FAF8F5] border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035] text-left"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#545454] mb-1">
                    البريد الإلكتروني *
                  </label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-[#545454]/60 absolute right-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      dir="ltr"
                      value={regEmail}
                      onChange={e => setRegEmail(e.target.value)}
                      placeholder="name@school.qa"
                      className="w-full pr-8 pl-3 py-2 text-xs font-poppins bg-[#FAF8F5] border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035] text-left"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#545454] mb-1">
                    كلمة المرور (6+ أحرف) *
                  </label>
                  <div className="relative">
                    <KeyRound className="w-3.5 h-3.5 text-[#545454]/60 absolute right-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={regPassword}
                      onChange={e => setRegPassword(e.target.value)}
                      placeholder="••••••"
                      className="w-full pr-8 pl-3 py-2 text-xs bg-[#FAF8F5] border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035]"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#545454] mb-1">اسم المدرسة</label>
                  <div className="relative">
                    <School className="w-3.5 h-3.5 text-[#545454]/60 absolute right-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={regSchool}
                      onChange={e => setRegSchool(e.target.value)}
                      className="w-full pr-8 pl-3 py-2 text-xs bg-[#FAF8F5] border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#545454] mb-1">الصف الافتتاحي</label>
                  <input
                    type="text"
                    value={regClassName}
                    onChange={e => setRegClassName(e.target.value)}
                    placeholder="الصف الخامس - 1"
                    className="w-full px-3.5 py-2 text-xs bg-[#FAF8F5] border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035]"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-bold text-[#545454] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={includeSamples}
                  onChange={e => setIncludeSamples(e.target.checked)}
                  className="accent-[#7A2035] w-4 h-4 rounded"
                />
                <span>إنشاء 4 مجموعات قطرية (الأدعم، الزبارة، لوسيل، الشقب) وطلاب تجريبيين تلقائياً</span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-2xl bg-[#7A2035] hover:bg-[#5C1627] text-white font-extrabold text-sm shadow-md flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                <UserPlus className="w-4 h-4" />
                <span>{loading ? 'جاري إنشاء الحساب...' : 'إنشاء الحساب والبدء'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
