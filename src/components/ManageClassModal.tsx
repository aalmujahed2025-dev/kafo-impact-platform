import React, { useEffect, useState } from 'react';
import {
  Check,
  ClipboardPaste,
  Edit2,
  GraduationCap,
  Plus,
  Settings,
  Shield,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  DEFAULT_BADGE_THRESHOLDS,
  GROUP_PRESET_COLORS,
  SHIELD_METADATA,
} from '../data/competencies';
import { AppData, BadgeThresholds, ClassGroup, Student, Team } from '../types';
import { ShieldBadge } from './ShieldBadge';
import { StudentAvatar } from './StudentAvatar';

interface ManageClassModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'students' | 'paste' | 'groups' | 'classes' | 'badges';
  classId: string;
  appData: AppData;
  onSelectClass: (id: string) => void;
  onSaveClass: (cls: ClassGroup) => void;
  onDeleteClass: (classId: string) => void;
  onSaveGroup: (group: Team) => void;
  onDeleteGroup: (groupId: string) => void;
  onSaveStudent: (student: Student) => void;
  onBulkCreateStudents: (students: Student[]) => void;
  onDeleteStudent: (studentId: string) => void;
  onSaveBadgeThresholds: (classId: string, thresholds: BadgeThresholds) => void;
}

export const ManageClassModal: React.FC<ManageClassModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'students',
  classId,
  appData,
  onSelectClass,
  onSaveClass,
  onDeleteClass,
  onSaveGroup,
  onDeleteGroup,
  onSaveStudent,
  onBulkCreateStudents,
  onDeleteStudent,
  onSaveBadgeThresholds,
}) => {
  const [activeTab, setActiveTab] = useState<'students' | 'paste' | 'groups' | 'classes' | 'badges'>(
    initialTab
  );

  // Student form
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [studentName, setStudentName] = useState('');
  const [studentTeamId, setStudentTeamId] = useState('');
  const [studentGender, setStudentGender] = useState<'male' | 'female'>('male');
  const [studentAvatar, setStudentAvatar] = useState<number>(0);

  // Bulk Paste
  const [pasteText, setPasteText] = useState('');
  const [pasteTargetGroup, setPasteTargetGroup] = useState<string>('auto');
  const [pasteGender, setPasteGender] = useState<'male' | 'female'>('male');
  const [pasteDoneMsg, setPasteDoneMsg] = useState('');

  // Group form
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [groupName, setGroupName] = useState('');
  const [groupColor, setGroupColor] = useState('#E5967E');
  const [groupMotto, setGroupMotto] = useState('');

  // Class form
  const [newClassName, setNewClassName] = useState('');
  const [newClassGrade, setNewClassGrade] = useState('الصف الخامس');
  const [editingClassId, setEditingClassId] = useState<string | null>(null);
  const [editClassName, setEditClassName] = useState('');
  const [editClassGrade, setEditClassGrade] = useState('الصف الخامس');

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  const currentTeacher = appData.teachers.find(t => t.id === appData.currentTeacherId);
  const isAdmin = currentTeacher?.role === 'admin' || currentTeacher?.role === 'supervisor';
  const visibleClasses = isAdmin
    ? appData.classes
    : appData.classes.filter(
        c => c.teacherId === currentTeacher?.id || c.ownerId === currentTeacher?.id
      );
  const displayClasses = visibleClasses.length > 0 ? visibleClasses : appData.classes;

  const currentClass = displayClasses.find(c => c.id === classId) || displayClasses[0];
  const classGroups = appData.teams
    .filter(t => t.classId === currentClass?.id)
    .sort((a, b) => (a.order || 99) - (b.order || 99));
  const classStudents = appData.students.filter(s => s.classId === currentClass?.id);

  const [thresholds, setThresholds] = useState<BadgeThresholds>(
    currentClass?.badgeThresholds || appData.settings.badgeThresholds || DEFAULT_BADGE_THRESHOLDS
  );
  const [badgesSaved, setBadgesSaved] = useState(false);

  if (!isOpen) return null;

  const ownerId = appData.currentTeacherId;

  const handleStartAddStudent = () => {
    setEditingStudentId('new');
    setStudentName('');
    setStudentTeamId(classGroups[0]?.id || '');
    setStudentGender('male');
    setStudentAvatar(classStudents.length % 4);
  };

  const handleStartEditStudent = (s: Student) => {
    setEditingStudentId(s.id);
    setStudentName(s.name);
    setStudentTeamId(s.teamId);
    setStudentGender(s.gender || 'male');
    setStudentAvatar(s.avatarVariant ?? 0);
  };

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !currentClass) return;

    if (editingStudentId === 'new') {
      const newStudent: Student = {
        id: `std-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        studentIdNumber: `${classStudents.length + 1}`,
        name: studentName.trim(),
        classId: currentClass.id,
        teamId: studentTeamId || classGroups[0]?.id || '',
        ownerId,
        gender: studentGender,
        avatarVariant: studentAvatar,
        points: { K: 0, A: 0, F: 0, O: 0, total: 0 },
      };
      onSaveStudent(newStudent);
    } else if (editingStudentId) {
      const existing = classStudents.find(s => s.id === editingStudentId);
      if (existing) {
        onSaveStudent({
          ...existing,
          name: studentName.trim(),
          teamId: studentTeamId,
          gender: studentGender,
          avatarVariant: studentAvatar,
        });
      }
    }
    setEditingStudentId(null);
  };

  const handleBulkPasteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentClass || !pasteText.trim()) return;

    const lines = pasteText
      .split(/\r?\n/)
      .map(l => l.trim())
      .filter(Boolean);

    if (lines.length === 0) return;

    const created: Student[] = lines.map((line, idx) => {
      const targetTeamId =
        pasteTargetGroup === 'auto' && classGroups.length > 0
          ? classGroups[(classStudents.length + idx) % classGroups.length].id
          : pasteTargetGroup !== 'auto'
            ? pasteTargetGroup
            : classGroups[0]?.id || '';

      return {
        id: `std-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
        studentIdNumber: `${classStudents.length + idx + 1}`,
        name: line,
        classId: currentClass.id,
        teamId: targetTeamId,
        ownerId,
        gender: pasteGender,
        avatarVariant: idx % 4,
        points: { K: 0, A: 0, F: 0, O: 0, total: 0 },
      };
    });

    onBulkCreateStudents(created);
    setPasteText('');
    setPasteDoneMsg(`تمت إضافة ${created.length} طالب بنجاح!`);
    setTimeout(() => setPasteDoneMsg(''), 3000);
  };

  const handleStartAddGroup = () => {
    setEditingGroupId('new');
    setGroupName('');
    setGroupColor('#E5967E');
    setGroupMotto('');
  };

  const handleStartEditGroup = (g: Team) => {
    setEditingGroupId(g.id);
    setGroupName(g.name);
    setGroupColor(g.color);
    setGroupMotto(g.mottoAr || '');
  };

  const handleGroupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim() || !currentClass) return;

    if (editingGroupId === 'new') {
      const newGroup: Team = {
        id: `grp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        name: groupName.trim(),
        nameEn: groupName.trim(),
        classId: currentClass.id,
        ownerId,
        color: groupColor,
        mottoAr: groupMotto.trim(),
        order: classGroups.length + 1,
      };
      onSaveGroup(newGroup);
    } else if (editingGroupId) {
      const existing = classGroups.find(g => g.id === editingGroupId);
      if (existing) {
        onSaveGroup({
          ...existing,
          name: groupName.trim(),
          color: groupColor,
          mottoAr: groupMotto.trim(),
        });
      }
    }
    setEditingGroupId(null);
  };

  const handleCreateClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim()) return;

    const newClsId = `cls-${Date.now()}`;
    const newCls: ClassGroup = {
      id: newClsId,
      name: newClassName.trim(),
      grade: newClassGrade,
      teacherId: ownerId,
      ownerId,
      academicYear: appData.academicYear,
      term: appData.currentTerm,
      badgeThresholds: { ...DEFAULT_BADGE_THRESHOLDS },
    };
    onSaveClass(newCls);

    // Auto-create the 4 Qatari groups for the new class
    const defaultGroups: Team[] = [
      { id: `grp-${newClsId}-1`, name: 'مجموعة الأدعم', nameEn: 'Al-Adaam', classId: newClsId, ownerId, color: '#E5967E', order: 1 },
      { id: `grp-${newClsId}-2`, name: 'مجموعة الزبارة', nameEn: 'Al-Zubarah', classId: newClsId, ownerId, color: '#7A2035', order: 2 },
      { id: `grp-${newClsId}-3`, name: 'مجموعة لوسيل', nameEn: 'Lusail', classId: newClsId, ownerId, color: '#D95046', order: 3 },
      { id: `grp-${newClsId}-4`, name: 'مجموعة الشقب', nameEn: 'Al-Shaqab', classId: newClsId, ownerId, color: '#87C6B5', order: 4 },
    ];
    defaultGroups.forEach(g => onSaveGroup(g));

    onSelectClass(newClsId);
    setNewClassName('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs">
      <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-[#E5DDD5]">
        {/* Header */}
        <div className="bg-[#7A2035] text-white p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <Settings className="w-6 h-6 text-[#E5967E]" />
            <div>
              <h3 className="text-lg font-extrabold font-cairo">
                إدارة الصف والطلاب — {currentClass?.name || 'الصف'}
              </h3>
              <p className="text-xs text-white/80">
                تعديل المجموعات القطرية، استيراد الطلاب بالنسخ واللصق، وضبط عتبات الدروع
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 px-5 pt-3 pb-2 bg-[#FAF8F5] border-b border-[#E5DDD5] overflow-x-auto shrink-0">
          {[
            { id: 'students' as const, label: `الطلاب (${classStudents.length})`, icon: Users },
            { id: 'paste' as const, label: 'لصق دفعة واحدة', icon: ClipboardPaste },
            { id: 'groups' as const, label: `المجموعات (${classGroups.length})`, icon: Shield },
            { id: 'classes' as const, label: `الصفوف (${appData.classes.length})`, icon: GraduationCap },
            { id: 'badges' as const, label: 'عتبات الدروع', icon: Shield },
          ].map(t => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#7A2035] text-white shadow-xs'
                    : 'bg-white text-[#545454] border border-[#E5DDD5] hover:border-[#7A2035]/40'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {/* TAB 1: STUDENTS */}
          {activeTab === 'students' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#545454]">
                  إجمالي طلاب الصف: <strong className="font-poppins">{classStudents.length}</strong>
                </span>
                <button
                  type="button"
                  onClick={handleStartAddStudent}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold bg-[#7A2035] text-white hover:bg-[#5C1627] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>إضافة طالب جديد</span>
                </button>
              </div>

              {editingStudentId && (
                <form
                  onSubmit={handleStudentSubmit}
                  className="bg-[#FAF8F5] border border-[#E5DDD5] rounded-2xl p-4 space-y-3"
                >
                  <div className="text-xs font-extrabold text-[#7A2035]">
                    {editingStudentId === 'new' ? 'إضافة طالب جديد' : 'تعديل بيانات الطالب'}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      value={studentName}
                      onChange={e => setStudentName(e.target.value)}
                      placeholder="اسم الطالب (مثال: أحمد المري)"
                      className="px-3 py-2 text-xs bg-white border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035]"
                    />
                    <select
                      value={studentTeamId}
                      onChange={e => setStudentTeamId(e.target.value)}
                      className="px-3 py-2 text-xs bg-white border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035]"
                    >
                      {classGroups.map(g => (
                        <option key={g.id} value={g.id}>
                          {g.name}
                        </option>
                      ))}
                    </select>
                    <select
                      value={studentGender}
                      onChange={e => setStudentGender(e.target.value as 'male' | 'female')}
                      className="px-3 py-2 text-xs bg-white border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035]"
                    >
                      <option value="male">طالب (غترة وعقال)</option>
                      <option value="female">طالبة</option>
                    </select>
                  </div>

                  {/* Avatar Variant Picker */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#545454]">شكل الأفاتار:</span>
                    {[0, 1, 2, 3].map(v => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setStudentAvatar(v)}
                        className={`p-1 rounded-xl border-2 cursor-pointer ${
                          studentAvatar === v ? 'border-[#7A2035] bg-white' : 'border-transparent'
                        }`}
                      >
                        <StudentAvatar gender={studentGender} variant={v} size={36} />
                      </button>
                    ))}
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingStudentId(null)}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-white border border-[#E5DDD5] text-[#545454] cursor-pointer"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-xl text-xs font-bold bg-[#7A2035] text-white cursor-pointer"
                    >
                      حفظ الطالب
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {classStudents.map(s => {
                  const grp = classGroups.find(g => g.id === s.teamId);
                  return (
                    <div
                      key={s.id}
                      className="bg-[#FAF8F5] rounded-2xl p-3 border border-[#E5DDD5] flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <StudentAvatar gender={s.gender} variant={s.avatarVariant} size={40} />
                        <div className="min-w-0">
                          <div className="font-extrabold text-xs text-[#2C2C2C] truncate">
                            {s.name}
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px]">
                            <span
                              className="px-2 py-0.5 rounded-full text-white font-bold text-[10px]"
                              style={{ backgroundColor: grp?.color || '#7A2035' }}
                            >
                              {grp?.name || 'بدون مجموعة'}
                            </span>
                            <span className="font-poppins font-bold text-[#7A2035]">
                              {s.points.total} نقطة
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleStartEditStudent(s)}
                          className="p-1.5 rounded-lg bg-white border border-[#E5DDD5] text-[#545454] hover:text-[#7A2035] cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`حذف الطالب ${s.name}؟`)) onDeleteStudent(s.id);
                          }}
                          className="p-1.5 rounded-lg bg-white border border-[#E5DDD5] text-[#D95046] hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: BULK PASTE IMPORT */}
          {activeTab === 'paste' && (
            <form onSubmit={handleBulkPasteSubmit} className="space-y-4">
              <div className="bg-[#FAF8F5] border border-[#E5DDD5] rounded-2xl p-4 space-y-3">
                <h4 className="text-sm font-extrabold text-[#7A2035] font-cairo">
                  استيراد أسماء الطلاب بالنسخ واللصق دفعة واحدة
                </h4>
                <p className="text-xs text-[#545454]">
                  انسخ قائمة أسماء الطلاب من Excel أو Word أو WhatsApp والصقها هنا (كل اسم في سطر مستقل):
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#545454] mb-1">
                      توزيع الطلاب على:
                    </label>
                    <select
                      value={pasteTargetGroup}
                      onChange={e => setPasteTargetGroup(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-white border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035]"
                    >
                      <option value="auto">توزيع تلقائي متوازن على المجموعات الأربع</option>
                      {classGroups.map(g => (
                        <option key={g.id} value={g.id}>
                          {g.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#545454] mb-1">نوع الأفاتار:</label>
                    <select
                      value={pasteGender}
                      onChange={e => setPasteGender(e.target.value as 'male' | 'female')}
                      className="w-full px-3 py-2 text-xs bg-white border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035]"
                    >
                      <option value="male">بنين (غترة وعقال)</option>
                      <option value="female">بنات</option>
                    </select>
                  </div>
                </div>

                <textarea
                  rows={7}
                  value={pasteText}
                  onChange={e => setPasteText(e.target.value)}
                  placeholder={`أحمد راشد المري\nسعود جاسم الكواري\nفهد مبارك الهاجري\nناصر حمد النعيمي`}
                  className="w-full p-3 text-xs bg-white border border-[#E5DDD5] rounded-2xl focus:outline-none focus:border-[#7A2035]"
                />

                {pasteDoneMsg && (
                  <div className="p-2.5 rounded-xl bg-[#87C6B5]/20 border border-[#87C6B5] text-[#3C7C6B] text-xs font-bold flex items-center gap-1.5">
                    <Check className="w-4 h-4" />
                    <span>{pasteDoneMsg}</span>
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-extrabold bg-[#7A2035] text-white hover:bg-[#5C1627] shadow-sm cursor-pointer"
                  >
                    <ClipboardPaste className="w-4 h-4" />
                    <span>استيراد وإضافة الطلاب للصف</span>
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* TAB 3: GROUPS */}
          {activeTab === 'groups' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#545454]">
                  مجموعات {currentClass?.name}
                </span>
                <button
                  type="button"
                  onClick={handleStartAddGroup}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold bg-[#7A2035] text-white hover:bg-[#5C1627] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>إضافة مجموعة</span>
                </button>
              </div>

              {editingGroupId && (
                <form
                  onSubmit={handleGroupSubmit}
                  className="bg-[#FAF8F5] border border-[#E5DDD5] rounded-2xl p-4 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={groupName}
                      onChange={e => setGroupName(e.target.value)}
                      placeholder="اسم المجموعة (مثال: مجموعة الأدعم)"
                      className="px-3 py-2 text-xs bg-white border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035]"
                    />
                    <input
                      type="text"
                      value={groupMotto}
                      onChange={e => setGroupMotto(e.target.value)}
                      placeholder="شعار المجموعة (اختياري)"
                      className="px-3 py-2 text-xs bg-white border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035]"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-[#545454]">اللون:</span>
                    {GROUP_PRESET_COLORS.map(c => (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => setGroupColor(c.hex)}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold text-white cursor-pointer ${
                          groupColor === c.hex ? 'ring-2 ring-[#545454] scale-105' : 'opacity-80'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingGroupId(null)}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-white border border-[#E5DDD5] cursor-pointer"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-xl text-xs font-bold bg-[#7A2035] text-white cursor-pointer"
                    >
                      حفظ المجموعة
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {classGroups.map(g => (
                  <div
                    key={g.id}
                    className="rounded-2xl border border-[#E5DDD5] overflow-hidden bg-white"
                  >
                    <div
                      className="px-4 py-2.5 text-white flex items-center justify-between"
                      style={{ backgroundColor: g.color }}
                    >
                      <span className="font-extrabold text-sm font-cairo">{g.name}</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleStartEditGroup(g)}
                          className="p-1 rounded-lg bg-white/20 hover:bg-white/30 cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`حذف ${g.name}؟`)) onDeleteGroup(g.id);
                          }}
                          className="p-1 rounded-lg bg-white/20 hover:bg-white/30 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="px-4 py-2.5 text-xs text-[#545454]">
                      عدد الطلاب:{' '}
                      <strong className="font-poppins">
                        {classStudents.filter(s => s.teamId === g.id).length}
                      </strong>
                      {g.mottoAr && <span className="block text-[11px] opacity-75 mt-0.5">{g.mottoAr}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: CLASSES */}
          {activeTab === 'classes' && (
            <div className="space-y-4">
              <form
                onSubmit={handleCreateClass}
                className="bg-[#FAF8F5] border border-[#E5DDD5] rounded-2xl p-4 flex flex-wrap items-end gap-3"
              >
                <div className="flex-1 min-w-[180px]">
                  <label className="block text-xs font-bold text-[#545454] mb-1">اسم الصف الجديد</label>
                  <input
                    type="text"
                    required
                    value={newClassName}
                    onChange={e => setNewClassName(e.target.value)}
                    placeholder="مثال: الصف الخامس - 3"
                    className="w-full px-3 py-2 text-xs bg-white border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#545454] mb-1">المرحلة</label>
                  <select
                    value={newClassGrade}
                    onChange={e => setNewClassGrade(e.target.value)}
                    className="px-3 py-2 text-xs bg-white border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035]"
                  >
                    <option value="الصف الأول">الصف الأول</option>
                    <option value="الصف الثاني">الصف الثاني</option>
                    <option value="الصف الثالث">الصف الثالث</option>
                    <option value="الصف الرابع">الصف الرابع</option>
                    <option value="الصف الخامس">الصف الخامس</option>
                    <option value="الصف السادس">الصف السادس</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-extrabold bg-[#7A2035] text-white hover:bg-[#5C1627] cursor-pointer"
                >
                  + إنشاء الصف والمجموعات
                </button>
              </form>

              <div className="space-y-2">
                {displayClasses.map(c => {
                  const isEditingThis = editingClassId === c.id;
                  return (
                    <div
                      key={c.id}
                      className={`p-3.5 rounded-2xl border ${
                        c.id === currentClass?.id
                          ? 'bg-[#7A2035]/5 border-[#7A2035]'
                          : 'bg-[#FAF8F5] border-[#E5DDD5]'
                      }`}
                    >
                      {isEditingThis ? (
                        <form
                          onSubmit={e => {
                            e.preventDefault();
                            if (!editClassName.trim()) return;
                            onSaveClass({
                              ...c,
                              name: editClassName.trim(),
                              grade: editClassGrade,
                            });
                            setEditingClassId(null);
                          }}
                          className="flex flex-wrap items-center gap-2"
                        >
                          <input
                            type="text"
                            required
                            value={editClassName}
                            onChange={e => setEditClassName(e.target.value)}
                            className="flex-1 min-w-[150px] px-3 py-1.5 text-xs bg-white border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035]"
                          />
                          <select
                            value={editClassGrade}
                            onChange={e => setEditClassGrade(e.target.value)}
                            className="px-3 py-1.5 text-xs bg-white border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035]"
                          >
                            <option value="الصف الأول">الصف الأول</option>
                            <option value="الصف الثاني">الصف الثاني</option>
                            <option value="الصف الثالث">الصف الثالث</option>
                            <option value="الصف الرابع">الصف الرابع</option>
                            <option value="الصف الخامس">الصف الخامس</option>
                            <option value="الصف السادس">الصف السادس</option>
                          </select>
                          <button
                            type="submit"
                            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#7A2035] text-white cursor-pointer"
                          >
                            حفظ
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingClassId(null)}
                            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white border border-[#E5DDD5] text-[#545454] cursor-pointer"
                          >
                            إلغاء
                          </button>
                        </form>
                      ) : (
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="font-extrabold text-sm text-[#2C2C2C]">{c.name}</div>
                            <div className="text-[11px] text-[#545454]/80">
                              {c.grade} •{' '}
                              {appData.students.filter(s => s.classId === c.id).length} طالب
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {c.id !== currentClass?.id && (
                              <button
                                type="button"
                                onClick={() => onSelectClass(c.id)}
                                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white border border-[#E5DDD5] text-[#7A2035] cursor-pointer"
                              >
                                تحديد
                              </button>
                            )}
                            <button
                              type="button"
                              title="تعديل اسم الصف"
                              onClick={() => {
                                setEditingClassId(c.id);
                                setEditClassName(c.name);
                                setEditClassGrade(c.grade);
                              }}
                              className="p-1.5 rounded-xl bg-white border border-[#E5DDD5] text-[#545454] hover:text-[#7A2035] cursor-pointer"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            {displayClasses.length > 1 && (
                              <button
                                type="button"
                                title="حذف الصف"
                                onClick={() => {
                                  if (
                                    window.confirm(
                                      `هل أنت متأكد من حذف "${c.name}" مع جميع مجموعاته وطلابه؟`
                                    )
                                  ) {
                                    onDeleteClass(c.id);
                                  }
                                }}
                                className="p-1.5 rounded-xl bg-white border border-[#E5DDD5] text-[#D95046] cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 5: BADGE THRESHOLDS */}
          {activeTab === 'badges' && (
            <div className="space-y-4">
              <p className="text-xs text-[#545454]">
                حدد عدد النقاط اللازمة لترقية الطالب تلقائياً إلى كل درع قيادي في هذا الصف:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(['falcon', 'knight', 'nakhuda', 'kafo'] as const).map(level => {
                  const meta = SHIELD_METADATA[level];
                  return (
                    <div
                      key={level}
                      className="bg-[#FAF8F5] border border-[#E5DDD5] rounded-2xl p-4 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <ShieldBadge level={level} size={36} />
                        <div>
                          <div className="text-sm font-extrabold text-[#2C2C2C]">{meta.nameAr}</div>
                          <div className="text-[11px] text-[#545454]/80">{meta.descriptionAr}</div>
                        </div>
                      </div>
                      <input
                        type="number"
                        min={1}
                        value={thresholds[level]}
                        onChange={e =>
                          setThresholds(prev => ({
                            ...prev,
                            [level]: Math.max(1, Number(e.target.value) || 1),
                          }))
                        }
                        className="w-20 px-3 py-2 text-center font-poppins font-bold text-sm bg-white border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035]"
                      />
                    </div>
                  );
                })}
              </div>
              {badgesSaved && (
                <div className="p-2.5 rounded-xl bg-[#87C6B5]/20 border border-[#87C6B5] text-[#3C7C6B] text-xs font-bold">
                  تم حفظ عتبات الدروع بنجاح!
                </div>
              )}
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    if (currentClass) {
                      onSaveBadgeThresholds(currentClass.id, thresholds);
                      setBadgesSaved(true);
                      setTimeout(() => setBadgesSaved(false), 2500);
                    }
                  }}
                  className="px-5 py-2.5 rounded-xl text-xs font-extrabold bg-[#7A2035] text-white hover:bg-[#5C1627] cursor-pointer"
                >
                  حفظ عتبات الدروع
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
