import React, { useMemo, useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Crown,
  Minus,
  Plus,
  Search,
  Shield,
  Sliders,
  Smartphone,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { COMPETENCIES } from '../data/competencies';
import { AppData, CompetencyKey, Student, Teacher } from '../types';
import { StudentAvatar } from './StudentAvatar';

interface AdminRemotePanelProps {
  appData: AppData;
  onRemoteAdjustStudentPoints: (
    student: Student,
    competency: CompetencyKey,
    delta: number,
    ownerId: string
  ) => void;
  onToggleUserDisabled: (teacher: Teacher) => void;
  onToggleUserRole: (teacher: Teacher) => void;
  onAddStudentForUser: (teacher: Teacher, classId: string, teamId: string, name: string) => void;
}

export const AdminRemotePanel: React.FC<AdminRemotePanelProps> = ({
  appData,
  onRemoteAdjustStudentPoints,
  onToggleUserDisabled,
  onToggleUserRole,
  onAddStudentForUser,
}) => {
  const [searchUser, setSearchUser] = useState('');
  const [selectedUserId, setSelectedUserId] = useState<string>(
    appData.teachers[0]?.id || appData.currentTeacherId
  );
  const [selectedComp, setSelectedComp] = useState<CompetencyKey>('K');
  const [customDelta, setCustomDelta] = useState<number>(1);
  const [newStudentName, setNewStudentName] = useState('');
  const [feedback, setFeedback] = useState('');

  const filteredUsers = useMemo(() => {
    const q = searchUser.trim().toLowerCase();
    return appData.teachers.filter(
      t =>
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.username.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q)
    );
  }, [appData.teachers, searchUser]);

  const selectedUser =
    appData.teachers.find(t => t.id === selectedUserId) || appData.teachers[0];

  const userClasses = useMemo(() => {
    if (!selectedUser) return [];
    return appData.classes.filter(
      c => c.teacherId === selectedUser.id || c.ownerId === selectedUser.id
    );
  }, [appData.classes, selectedUser]);

  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const activeClassId =
    userClasses.find(c => c.id === selectedClassId)?.id || userClasses[0]?.id || '';

  const userGroups = appData.teams.filter(t => t.classId === activeClassId);
  const userStudents = appData.students.filter(s => s.classId === activeClassId);

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 2000);
  };

  const handleQuickAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser || !activeClassId || !newStudentName.trim()) return;
    const defaultTeamId = userGroups[0]?.id || '';
    onAddStudentForUser(selectedUser, activeClassId, defaultTeamId, newStudentName.trim());
    showToast(`تمت إضافة ${newStudentName.trim()} لحساب ${selectedUser.name}`);
    setNewStudentName('');
  };

  return (
    <div className="space-y-5">
      {/* Banner */}
      <div className="bg-[#7A2035] text-white rounded-3xl p-5 sm:p-6 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
            <Smartphone className="w-6 h-6 text-[#E5967E]" />
          </div>
          <div>
            <h2 className="text-xl font-black font-cairo">
              ريموت كونترول التحكم بالمستخدمين عن بُعد
            </h2>
            <p className="text-xs text-white/85">
              ادخل من الجوال أو الكمبيوتر واختر أي مستخدم لإضافة أو إنقاص النقاط أو التحكم بحسابه مباشرة
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-white/10 px-3.5 py-2 rounded-2xl text-xs font-bold">
          <Users className="w-4 h-4 text-[#87C6B5]" />
          <span>إجمالي المستخدمين:</span>
          <span className="font-poppins font-extrabold text-sm">{appData.teachers.length}</span>
        </div>
      </div>

      {feedback && (
        <div className="bg-[#87C6B5] text-white px-4 py-2.5 rounded-2xl text-xs font-extrabold flex items-center gap-2 shadow-sm">
          <CheckCircle2 className="w-4 h-4" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left / Right Sidebar: Users List */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-[#E5DDD5] p-4 shadow-xs space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#545454]/60 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchUser}
              onChange={e => setSearchUser(e.target.value)}
              placeholder="ابحث بالاسم أو اليوزرنيم أو الإيميل..."
              className="w-full pr-9 pl-3 py-2 text-xs bg-[#FAF8F5] border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035]"
            />
          </div>

          <div className="space-y-2 max-h-[460px] overflow-y-auto">
            {filteredUsers.map(teacher => {
              const isSelected = teacher.id === selectedUser?.id;
              const tStudents = appData.students.filter(
                s =>
                  s.ownerId === teacher.id ||
                  appData.classes.some(c => c.id === s.classId && c.teacherId === teacher.id)
              );
              const tPoints = tStudents.reduce((sum, s) => sum + (s.points.total || 0), 0);

              return (
                <button
                  key={teacher.id}
                  type="button"
                  onClick={() => {
                    setSelectedUserId(teacher.id);
                    setSelectedClassId('');
                  }}
                  className={`w-full text-right p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                    isSelected
                      ? 'bg-[#7A2035] text-white border-[#7A2035] shadow-md'
                      : 'bg-[#FAF8F5] text-[#545454] border-[#E5DDD5] hover:border-[#7A2035]/40'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-sm truncate">{teacher.name}</span>
                      {(teacher.role === 'admin' || teacher.role === 'supervisor') && (
                        <Crown className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-[#E5967E]' : 'text-[#7A2035]'}`} />
                      )}
                      {teacher.isDisabled && (
                        <span className="px-1.5 py-0.5 rounded bg-red-500 text-white text-[9px] font-bold">
                          موقوف
                        </span>
                      )}
                    </div>
                    <div className={`text-[11px] font-poppins truncate ${isSelected ? 'text-white/80' : 'text-[#545454]/70'}`}>
                      @{teacher.username} • {teacher.email}
                    </div>
                  </div>
                  <div className="text-left shrink-0">
                    <div className="font-poppins font-bold text-sm">{tPoints}</div>
                    <div className={`text-[10px] ${isSelected ? 'text-white/75' : 'text-[#545454]/70'}`}>
                      {tStudents.length} طالب
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected User Remote Control Area */}
        <div className="lg:col-span-8 space-y-4">
          {selectedUser ? (
            <>
              {/* Account Controls Card */}
              <div className="bg-white rounded-3xl border border-[#E5DDD5] p-5 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-black text-[#7A2035] font-cairo">
                        {selectedUser.name}
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-poppins font-bold bg-[#FAF8F5] border border-[#E5DDD5] text-[#545454]">
                        @{selectedUser.username}
                      </span>
                    </div>
                    <p className="text-xs text-[#545454]/80">
                      {selectedUser.email} • {selectedUser.school}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onToggleUserRole(selectedUser);
                        showToast(`تم تحديث صلاحية ${selectedUser.name}`);
                      }}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-[#FAF8F5] border border-[#E5DDD5] text-[#545454] hover:border-[#7A2035] cursor-pointer"
                    >
                      <Shield className="w-3.5 h-3.5 text-[#7A2035]" />
                      <span>
                        {selectedUser.role === 'admin' ? 'إرجاع لصلاحية معلم' : 'ترقية إلى أدمن'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onToggleUserDisabled(selectedUser);
                        showToast(
                          selectedUser.isDisabled
                            ? `تم تفعيل حساب ${selectedUser.name}`
                            : `تم إيقاف حساب ${selectedUser.name}`
                        );
                      }}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                        selectedUser.isDisabled
                          ? 'bg-[#87C6B5] text-white'
                          : 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100'
                      }`}
                    >
                      {selectedUser.isDisabled ? (
                        <>
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>تفعيل الحساب</span>
                        </>
                      ) : (
                        <>
                          <Ban className="w-3.5 h-3.5" />
                          <span>إيقاف مؤقت</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Remote Step Amount & Competency */}
                <div className="bg-[#FAF8F5] rounded-2xl p-3.5 border border-[#E5DDD5] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-[#7A2035]" />
                    <span className="text-xs font-bold text-[#545454]">الكفاءة والمقدار:</span>
                    <div className="flex items-center gap-1">
                      {(['K', 'A', 'F', 'O'] as CompetencyKey[]).map(k => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => setSelectedComp(k)}
                          className={`w-8 h-8 rounded-full font-poppins font-bold text-xs text-white transition-transform cursor-pointer ${
                            selectedComp === k ? 'ring-2 ring-[#7A2035] scale-110' : 'opacity-65'
                          }`}
                          style={{ backgroundColor: COMPETENCIES[k].color }}
                        >
                          {k}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-[#545454]">قيمة الضغطة:</span>
                    {[1, 2, 5, 10].map(amt => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setCustomDelta(amt)}
                        className={`px-2.5 py-1 rounded-lg font-poppins font-bold text-xs cursor-pointer ${
                          customDelta === amt
                            ? 'bg-[#7A2035] text-white'
                            : 'bg-white border border-[#E5DDD5] text-[#545454]'
                        }`}
                      >
                        {amt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Class Selector + Remote Add Student + Students +/- Grid */}
              <div className="bg-white rounded-3xl border border-[#E5DDD5] p-5 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-[#545454]">الصف:</span>
                    {userClasses.length > 0 ? (
                      <select
                        value={activeClassId}
                        onChange={e => setSelectedClassId(e.target.value)}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#FAF8F5] border border-[#E5DDD5] focus:outline-none focus:border-[#7A2035]"
                      >
                        {userClasses.map(c => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-xs text-[#545454]/70">لا توجد صفوف لهذا المستخدم</span>
                    )}
                  </div>

                  {activeClassId && (
                    <form onSubmit={handleQuickAddStudent} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={newStudentName}
                        onChange={e => setNewStudentName(e.target.value)}
                        placeholder="إضافة طالب سريع..."
                        className="px-3 py-1.5 text-xs bg-[#FAF8F5] border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035]"
                      />
                      <button
                        type="submit"
                        className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#7A2035] text-white hover:bg-[#5C1627] cursor-pointer"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>إضافة</span>
                      </button>
                    </form>
                  )}
                </div>

                {/* Students +/- List */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {userStudents.map(student => {
                    const grp = userGroups.find(g => g.id === student.teamId);
                    return (
                      <div
                        key={student.id}
                        className="bg-[#FAF8F5] rounded-2xl p-3 border border-[#E5DDD5] flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <StudentAvatar
                            gender={student.gender}
                            variant={student.avatarVariant}
                            size={40}
                          />
                          <div className="min-w-0">
                            <div className="font-extrabold text-xs text-[#545454] truncate">
                              {student.name}
                            </div>
                            <div className="flex items-center gap-1.5 text-[11px]">
                              <span
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: grp?.color || '#7A2035' }}
                              />
                              <span className="font-poppins font-bold text-[#7A2035]">
                                {student.points.total}
                              </span>
                              <span className="text-[10px] font-poppins text-[#545454]/70">
                                (K:{student.points.K} A:{student.points.A} F:{student.points.F} O:{student.points.O})
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              onRemoteAdjustStudentPoints(
                                student,
                                selectedComp,
                                -customDelta,
                                selectedUser.id
                              );
                              showToast(`-${customDelta} (${selectedComp}) من ${student.name}`);
                            }}
                            className="w-8 h-8 rounded-xl bg-white border border-[#E5DDD5] text-[#D95046] flex items-center justify-center hover:bg-red-50 cursor-pointer active:scale-90"
                            title={`إنقاص ${customDelta}`}
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onRemoteAdjustStudentPoints(
                                student,
                                selectedComp,
                                customDelta,
                                selectedUser.id
                              );
                              showToast(`+${customDelta} (${selectedComp}) لـ ${student.name}`);
                            }}
                            className="w-8 h-8 rounded-xl text-white flex items-center justify-center shadow-xs cursor-pointer active:scale-90"
                            style={{ backgroundColor: COMPETENCIES[selectedComp].color }}
                            title={`إضافة ${customDelta}`}
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-3xl border border-[#E5DDD5] p-10 text-center text-xs text-[#545454]">
              اختر مستخدماً من القائمة للتحكم بحسابه ونقاط طلابه عن بُعد
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
