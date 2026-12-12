import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  GraduationCap,
  Layers,
  Plus,
  School,
  Settings,
  Shield,
  Trash2,
  Users,
} from 'lucide-react';
import { AppData, ClassGroup, Team } from '../types';
import { COMPETENCIES } from '../data/competencies';

interface SystemSettingsProps {
  appData: AppData;
  onUpdateData: (updater: (prev: AppData) => AppData) => void;
  isAr: boolean;
}

export const SystemSettings: React.FC<SystemSettingsProps> = ({
  appData,
  onUpdateData,
  isAr,
}) => {
  // New Class Form State
  const [newClassName, setNewClassName] = useState('');
  const [newClassGrade, setNewClassGrade] = useState('الصف السابع');
  const [newClassTeacherId, setNewClassTeacherId] = useState(appData.teachers[0]?.id || '');

  // New Team Form State
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamClassId, setNewTeamClassId] = useState(appData.classes[0]?.id || '');
  const [newTeamColor, setNewTeamColor] = useState('#2563eb');
  const [newTeamMotto, setNewTeamMotto] = useState('');

  // School Settings
  const [schoolName, setSchoolName] = useState(appData.settings.schoolName);
  const [academicYear, setAcademicYear] = useState(appData.academicYear);
  const [currentTerm, setCurrentTerm] = useState(appData.currentTerm);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Add Class Handler
  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName) return;

    const newClass: ClassGroup = {
      id: `cls-${Date.now()}`,
      name: newClassName.trim(),
      grade: newClassGrade,
      teacherId: newClassTeacherId,
      academicYear: appData.academicYear,
      term: appData.currentTerm,
    };

    onUpdateData(prev => ({
      ...prev,
      classes: [...prev.classes, newClass],
    }));

    setNewClassName('');
  };

  // Add Team Handler
  const handleAddTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName) return;

    const newTeam: Team = {
      id: `team-${Date.now()}`,
      name: newTeamName.trim(),
      nameEn: newTeamName.trim(),
      classId: newTeamClassId,
      color: newTeamColor,
      mottoAr: newTeamMotto.trim() || undefined,
    };

    onUpdateData(prev => ({
      ...prev,
      teams: [...prev.teams, newTeam],
    }));

    setNewTeamName('');
    setNewTeamMotto('');
  };

  // Delete Class Handler
  const handleDeleteClass = (classId: string) => {
    if (window.confirm(isAr ? 'هل أنت متأكد من حذف هذا الصف؟' : 'Delete this class?')) {
      onUpdateData(prev => ({
        ...prev,
        classes: prev.classes.filter(c => c.id !== classId),
      }));
    }
  };

  // Delete Team Handler
  const handleDeleteTeam = (teamId: string) => {
    if (window.confirm(isAr ? 'هل أنت متأكد من حذف هذا الفريق؟' : 'Delete this team?')) {
      onUpdateData(prev => ({
        ...prev,
        teams: prev.teams.filter(t => t.id !== teamId),
      }));
    }
  };

  // Save General Settings
  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateData(prev => ({
      ...prev,
      academicYear,
      currentTerm,
      settings: {
        ...prev.settings,
        schoolName,
      },
    }));

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Header */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-black text-slate-900">
            {isAr ? 'إدارة النظام والصفوف والاستدامة' : 'System Setup & Sustainability'}
          </h2>
          <span className="px-2.5 py-0.5 bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold rounded-full flex items-center gap-1">
            <Settings className="w-3 h-3" />
            <span>{isAr ? 'مرونة وتوسع غير محدود' : 'Scalable Architecture'}</span>
          </span>
        </div>
        <p className="text-xs text-slate-500 font-medium mt-1">
          {isAr
            ? 'هيكلية بيانات مرنة تتيح إضافة معلمين، صفوف ومواد جديدة لكل عام دراسي دون الحاجة لتعديل الكود'
            : 'Modular configuration allowing infinite teachers, classes, teams, and academic terms.'}
        </p>
      </div>

      {/* 2. GENERAL SETTINGS */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
        <h3 className="font-black text-sm text-slate-900 mb-3 flex items-center gap-2">
          <School className="w-4 h-4 text-blue-600" />
          <span>{isAr ? 'إعدادات المدرسة والعام الأكاديمي' : 'School & Academic Year Settings'}</span>
        </h3>

        <form onSubmit={handleSaveGeneral} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {isAr ? 'اسم المدرسة / المبادرة' : 'School / Initiative Name'}
            </label>
            <input
              type="text"
              required
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {isAr ? 'العام الأكاديمي' : 'Academic Year'}
            </label>
            <input
              type="text"
              required
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {isAr ? 'الفصل الدراسي النشط' : 'Current Term'}
            </label>
            <input
              type="text"
              required
              value={currentTerm}
              onChange={(e) => setCurrentTerm(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="sm:col-span-3 flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
            >
              {saveSuccess ? <Check className="w-4 h-4 text-white" /> : null}
              <span>{saveSuccess ? (isAr ? 'تم الحفظ!' : 'Saved!') : (isAr ? 'حفظ الإعدادات' : 'Save Settings')}</span>
            </button>
          </div>
        </form>
      </div>

      {/* 3. MANAGE CLASSES & ROSTERS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Classes Manager */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="font-black text-sm text-slate-900 mb-2 flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-emerald-600" />
              <span>{isAr ? 'إدارة الصفوف الدراسية' : 'Class Groups'}</span>
            </h3>

            {/* Existing Classes List */}
            <div className="space-y-2 mb-4 max-h-48 overflow-y-auto pr-1">
              {appData.classes.map((cls) => {
                const count = appData.students.filter(s => s.classId === cls.id).length;
                const teacher = appData.teachers.find(t => t.id === cls.teacherId);

                return (
                  <div
                    key={cls.id}
                    className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs"
                  >
                    <div>
                      <h4 className="font-bold text-slate-900">{cls.name}</h4>
                      <p className="text-[10px] text-slate-500">
                        {cls.grade} • {teacher?.name || 'معلم'} • {count} {isAr ? 'طلاب' : 'students'}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteClass(cls.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded-md transition-colors cursor-pointer"
                      title={isAr ? 'حذف الصف' : 'Delete Class'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Add New Class Form */}
          <form onSubmit={handleAddClass} className="pt-3 border-t border-slate-100 space-y-2">
            <h4 className="text-xs font-bold text-slate-700">{isAr ? 'إضافة صف جديد:' : 'Add New Class:'}</h4>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={newClassName}
                onChange={(e) => setNewClassName(e.target.value)}
                placeholder={isAr ? 'اسم الصف (مثال: الصف الثامن ب)' : 'Class name'}
                className="px-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500"
              />
              <select
                value={newClassGrade}
                onChange={(e) => setNewClassGrade(e.target.value)}
                className="px-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500"
              >
                <option value="الصف الخامس">الصف الخامس</option>
                <option value="الصف السادس">الصف السادس</option>
                <option value="الصف السابع">الصف السابع</option>
                <option value="الصف الثامن">الصف الثامن</option>
                <option value="الصف التاسع">الصف التاسع</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAr ? 'إضافة الصف' : 'Add Class'}</span>
            </button>
          </form>
        </div>

        {/* Teams Manager */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="font-black text-sm text-slate-900 mb-2 flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-600" />
              <span>{isAr ? 'إدارة الفرق التنافسية (الفزعة، العزوة...)' : 'Competitive Teams'}</span>
            </h3>

            {/* Existing Teams List */}
            <div className="space-y-2 mb-4 max-h-48 overflow-y-auto pr-1">
              {appData.teams.map((team) => {
                const count = appData.students.filter(s => s.teamId === team.id).length;
                const cl = appData.classes.find(c => c.id === team.classId);

                return (
                  <div
                    key={team.id}
                    className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: team.color }} />
                      <div>
                        <h4 className="font-bold text-slate-900">{team.name}</h4>
                        <p className="text-[10px] text-slate-500">
                          {cl?.name} • {count} {isAr ? 'أعضاء' : 'members'}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteTeam(team.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded-md transition-colors cursor-pointer"
                      title={isAr ? 'حذف الفريق' : 'Delete Team'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Add New Team Form */}
          <form onSubmit={handleAddTeam} className="pt-3 border-t border-slate-100 space-y-2">
            <h4 className="text-xs font-bold text-slate-700">{isAr ? 'إضافة فريق تنافسي جديد:' : 'Add New Team:'}</h4>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
                placeholder={isAr ? 'اسم الفريق (مثل: فرسان المجد)' : 'Team name'}
                className="px-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500"
              />
              <select
                value={newTeamClassId}
                onChange={(e) => setNewTeamClassId(e.target.value)}
                className="px-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500"
              >
                {appData.classes.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                value={newTeamMotto}
                onChange={(e) => setNewTeamMotto(e.target.value)}
                placeholder={isAr ? 'شعار الفريق (اختياري)' : 'Team motto'}
                className="col-span-2 px-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="color"
                value={newTeamColor}
                onChange={(e) => setNewTeamColor(e.target.value)}
                className="w-full h-8 p-0.5 border border-slate-300 rounded-xl cursor-pointer"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAr ? 'إضافة الفريق' : 'Add Team'}</span>
            </button>
          </form>
        </div>

      </div>

      {/* 4. KAFO 4 COMPETENCIES REFERENCE */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
        <h3 className="font-black text-sm text-slate-900 mb-3 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-blue-600" />
          <span>{isAr ? 'الإطار المرجعي لكفاءات كفو القيادية الأربع ($K, A, F, O$)' : 'KAFO Competency Framework'}</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {Object.values(COMPETENCIES).map((c) => (
            <div
              key={c.key}
              className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className="w-7 h-7 rounded-lg text-white font-black text-xs flex items-center justify-center shadow-xs"
                    style={{ backgroundColor: c.color }}
                  >
                    {c.code}
                  </span>
                  <h4 className="font-bold text-xs text-slate-900">{isAr ? c.nameAr : c.nameEn}</h4>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {isAr ? c.descriptionAr : c.descriptionEn}
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-200 text-[10px] font-bold text-slate-500">
                {isAr ? `وسام: ${c.badgeNameAr}` : `Badge: ${c.badgeNameEn}`}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
