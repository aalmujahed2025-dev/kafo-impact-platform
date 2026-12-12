import React, { useState } from 'react';
import {
  Check,
  KeyRound,
  Lock,
  Mail,
  School,
  Sparkles,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { AppData, Teacher } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  appData: AppData;
  onUpdateData: (updater: (prev: AppData) => AppData) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  appData,
  onUpdateData,
}) => {
  const [tab, setTab] = useState<'login' | 'register' | 'forgot' | 'switch'>('login');
  
  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Register form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regSchool, setRegSchool] = useState('مدرسة رواد التميز النموذجية');
  const [regSubject, setRegSubject] = useState('المهارات القيادية والعلوم');
  const [regRole, setRegRole] = useState<'teacher' | 'supervisor'>('teacher');
  const [regSuccess, setRegSuccess] = useState(false);

  // Forgot password state
  const [resetEmail, setResetEmail] = useState('');
  const [resetStep, setResetStep] = useState<1 | 2>(1);
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetSuccess, setResetSuccess] = useState(false);

  if (!isOpen) return null;

  const isAr = appData.settings.language === 'ar';
  const currentTeacher = appData.teachers.find(t => t.id === appData.currentTeacherId);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const matched = appData.teachers.find(t => t.email.toLowerCase() === loginEmail.toLowerCase().trim());
    if (matched) {
      onUpdateData(prev => ({
        ...prev,
        currentTeacherId: matched.id,
      }));
      onClose();
    } else {
      setLoginError(isAr ? 'البريد الإلكتروني غير مسجل، يمكنك استخدام أحد الحسابات السريعة أدناه' : 'Email not found. You can use quick demo accounts below.');
    }
  };

  const handleQuickSwitch = (teacherId: string) => {
    onUpdateData(prev => ({
      ...prev,
      currentTeacherId: teacherId,
    }));
    onClose();
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regEmail) return;

    const newTeacher: Teacher = {
      id: `teacher-${Date.now()}`,
      username: regEmail.trim().split('@')[0] || `teacher_${Date.now()}`,
      password: 'password123',
      name: regName.trim(),
      email: regEmail.trim(),
      school: regSchool.trim(),
      subject: regSubject.trim(),
      role: regRole,
    };

    onUpdateData(prev => ({
      ...prev,
      teachers: [...prev.teachers, newTeacher],
      currentTeacherId: newTeacher.id,
    }));

    setRegSuccess(true);
    setTimeout(() => {
      setRegSuccess(false);
      onClose();
    }, 1200);
  };

  const handleSendResetCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail) return;
    setResetStep(2);
    setResetCode('7890'); // simulated code
  };

  const handleCompleteReset = (e: React.FormEvent) => {
    e.preventDefault();
    setResetSuccess(true);
    setTimeout(() => {
      setResetSuccess(false);
      setResetStep(1);
      setTab('login');
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
        
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-900 p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 left-4 rtl:left-4 rtl:right-auto ltr:right-4 ltr:left-auto p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white font-extrabold text-lg">
              كفو
            </div>
            <div>
              <h2 className="text-xl font-black">
                {isAr ? 'نظام الحسابات والمعلمين' : 'Teacher & Account Portal'}
              </h2>
              <p className="text-xs text-blue-100 font-medium">
                {isAr ? 'منصة بصمة كفو لتعزيز الكفاءات القيادية' : 'KAFO Leadership Impact Platform'}
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1.5 mt-4 bg-black/20 p-1 rounded-xl text-xs font-bold">
            <button
              onClick={() => setTab('login')}
              className={`flex-1 py-1.5 rounded-lg transition-all ${
                tab === 'login' ? 'bg-white text-blue-900 shadow-xs' : 'text-blue-100 hover:bg-white/10'
              }`}
            >
              {isAr ? 'تسجيل الدخول' : 'Login'}
            </button>
            <button
              onClick={() => setTab('switch')}
              className={`flex-1 py-1.5 rounded-lg transition-all ${
                tab === 'switch' ? 'bg-white text-blue-900 shadow-xs' : 'text-blue-100 hover:bg-white/10'
              }`}
            >
              {isAr ? 'تبديل المعلم' : 'Switch Account'}
            </button>
            <button
              onClick={() => setTab('register')}
              className={`flex-1 py-1.5 rounded-lg transition-all ${
                tab === 'register' ? 'bg-white text-blue-900 shadow-xs' : 'text-blue-100 hover:bg-white/10'
              }`}
            >
              {isAr ? 'معلم جديد' : 'New Teacher'}
            </button>
            <button
              onClick={() => setTab('forgot')}
              className={`flex-1 py-1.5 rounded-lg transition-all ${
                tab === 'forgot' ? 'bg-white text-blue-900 shadow-xs' : 'text-blue-100 hover:bg-white/10'
              }`}
            >
              {isAr ? 'استعادة المرور' : 'Reset'}
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          
          {/* TAB 1: LOGIN */}
          {tab === 'login' && (
            <div>
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isAr ? 'البريد الإلكتروني للمعلم' : 'Teacher Email'}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute right-3 rtl:right-3 rtl:left-auto ltr:left-3 ltr:right-auto top-3" />
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="teacher@school.edu"
                      className="w-full pr-10 rtl:pr-10 rtl:pl-3 ltr:pl-10 ltr:pr-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 font-sans"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-xs font-bold text-slate-700">
                      {isAr ? 'كلمة المرور' : 'Password'}
                    </label>
                    <button
                      type="button"
                      onClick={() => setTab('forgot')}
                      className="text-xs text-blue-600 hover:underline font-bold"
                    >
                      {isAr ? 'نسيت كلمة المرور؟' : 'Forgot?'}
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute right-3 rtl:right-3 rtl:left-auto ltr:left-3 ltr:right-auto top-3" />
                    <input
                      type="password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pr-10 rtl:pr-10 rtl:pl-3 ltr:pl-10 ltr:pr-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {loginError && (
                  <p className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-lg border border-rose-200">
                    {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-sm shadow-md shadow-blue-500/20 transition-all cursor-pointer"
                >
                  {isAr ? 'دخول للمنصة' : 'Log In'}
                </button>
              </form>

              {/* Fast Demo Accounts */}
              <div className="mt-6 pt-5 border-t border-slate-100">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 mb-3">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>{isAr ? 'الدخول السريع بحسابات تجريبية:' : 'Quick Demo Logins:'}</span>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {appData.teachers.map((teacher) => (
                    <button
                      key={teacher.id}
                      onClick={() => handleQuickSwitch(teacher.id)}
                      className={`flex items-center justify-between p-2.5 rounded-xl border text-xs font-bold transition-all text-right rtl:text-right ltr:text-left ${
                        teacher.id === appData.currentTeacherId
                          ? 'border-blue-500 bg-blue-50 text-blue-900'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-slate-800 text-[10px]">
                          {teacher.name.charAt(0)}
                        </div>
                        <div>
                          <div>{teacher.name}</div>
                          <div className="text-[10px] text-slate-500 font-normal">{teacher.subject} • {teacher.school}</div>
                        </div>
                      </div>
                      {teacher.id === appData.currentTeacherId ? (
                        <span className="px-2 py-0.5 bg-blue-600 text-white text-[10px] rounded-full">
                          {isAr ? 'نشط الآن' : 'Active'}
                        </span>
                      ) : (
                        <span className="text-blue-600 hover:underline">
                          {isAr ? 'دخول' : 'Switch'}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SWITCH ACCOUNT */}
          {tab === 'switch' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-600 mb-4">
                {isAr
                  ? 'اختر المعلم المسجل للتبديل الفوري وإدارة صفوفه ونقاطه:'
                  : 'Select an active teacher to manage their classroom:'}
              </p>
              {appData.teachers.map((teacher) => {
                const isSelected = teacher.id === appData.currentTeacherId;
                return (
                  <div
                    key={teacher.id}
                    onClick={() => handleQuickSwitch(teacher.id)}
                    className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all flex items-center justify-between ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/70 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-xs">
                        {teacher.name.charAt(0)}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-900">{teacher.name}</h4>
                        <p className="text-xs text-slate-500">{teacher.subject} • {teacher.school}</p>
                        <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-bold bg-slate-100 text-slate-600 rounded-md">
                          {teacher.email}
                        </span>
                      </div>
                    </div>
                    {isSelected && (
                      <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center">
                        <Check className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 3: REGISTER NEW TEACHER (SUSTAINABILITY REQUIREMENT) */}
          {tab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3">
              <p className="text-xs text-slate-600 mb-2">
                {isAr
                  ? 'إضافة حساب معلم جديد لدعم التوسع والاستدامة في الفصول القادمة:'
                  : 'Register a new teacher to expand platform usage across classes:'}
              </p>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isAr ? 'اسم المعلم الكامل' : 'Teacher Full Name'}
                </label>
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder={isAr ? 'مثال: أ. محمد الكواري' : 'e.g. Mr. Mohammed'}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isAr ? 'البريد الإلكتروني' : 'Email Address'}
                  </label>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="teacher@school.edu"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isAr ? 'كلمة المرور' : 'Password'}
                  </label>
                  <input
                    type="password"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isAr ? 'المادة / التخصص' : 'Subject'}
                  </label>
                  <input
                    type="text"
                    required
                    value={regSubject}
                    onChange={(e) => setRegSubject(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isAr ? 'المدرسة / المبادرة' : 'School'}
                  </label>
                  <input
                    type="text"
                    required
                    value={regSchool}
                    onChange={(e) => setRegSchool(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isAr ? 'الدور القيادي' : 'Role'}
                </label>
                <select
                  value={regRole}
                  onChange={(e) => setRegRole(e.target.value as 'teacher' | 'supervisor')}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
                >
                  <option value="teacher">{isAr ? 'معلم ميداني (Teacher)' : 'Teacher'}</option>
                  <option value="supervisor">{isAr ? 'مشرف ومنسق المبادرة (Supervisor/Admin)' : 'Supervisor'}</option>
                </select>
              </div>

              {regSuccess ? (
                <div className="p-3 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-xl border border-emerald-200 text-center">
                  {isAr ? 'تم إنشاء حساب المعلم بنجاح وتفعيله!' : 'Teacher account created successfully!'}
                </div>
              ) : (
                <button
                  type="submit"
                  className="w-full mt-2 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm shadow-md shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{isAr ? 'إنشاء حساب وتفعيل' : 'Create & Activate Account'}</span>
                </button>
              )}
            </form>
          )}

          {/* TAB 4: FORGOT PASSWORD */}
          {tab === 'forgot' && (
            <div className="space-y-4">
              {resetStep === 1 ? (
                <form onSubmit={handleSendResetCode} className="space-y-3">
                  <p className="text-xs text-slate-600">
                    {isAr
                      ? 'أدخل بريدك الإلكتروني المسجل لإرسال رمز التحقق واستعادة كلمة المرور:'
                      : 'Enter your email to receive a password reset verification code:'}
                  </p>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {isAr ? 'البريد الإلكتروني' : 'Email Address'}
                    </label>
                    <input
                      type="email"
                      required
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="teacher@school.edu"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-sm shadow-md transition-all cursor-pointer"
                  >
                    {isAr ? 'إرسال رمز التحقق' : 'Send Verification Code'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleCompleteReset} className="space-y-3">
                  <div className="p-2.5 bg-blue-50 text-blue-800 text-xs rounded-xl border border-blue-200">
                    {isAr
                      ? 'تم إرسال رمز تجريبي: استخدم الرمز '
                      : 'Verification code sent. Use test code: '}
                    <strong className="font-mono text-sm font-black text-blue-900">7890</strong>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {isAr ? 'رمز التحقق (4 أرقام)' : 'Verification Code'}
                    </label>
                    <input
                      type="text"
                      required
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value)}
                      placeholder="7890"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm font-mono text-center tracking-widest text-lg font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {isAr ? 'كلمة المرور الجديدة' : 'New Password'}
                    </label>
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {resetSuccess ? (
                    <div className="p-3 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-xl text-center">
                      {isAr ? 'تم إعادة تعيين كلمة المرور بنجاح! جاري تحويلك للوحة الدخول...' : 'Password reset successful! Redirecting...'}
                    </div>
                  ) : (
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm shadow-md transition-all cursor-pointer"
                    >
                      {isAr ? 'حفظ كلمة المرور الجديدة' : 'Save New Password'}
                    </button>
                  )}
                </form>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
