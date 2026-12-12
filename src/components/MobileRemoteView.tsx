import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Minus,
  Plus,
  Radio,
  RotateCcw,
  Sparkles,
  Users,
} from 'lucide-react';
import { COMPETENCIES } from '../data/competencies';
import { AppData, CompetencyKey, Student, Team } from '../types';
import { KafoLogo } from './KafoLogo';
import { StudentAvatar } from './StudentAvatar';

interface MobileRemoteViewProps {
  appData: AppData;
  selectedClassId: string;
  onSelectClass: (classId: string) => void;
  onAwardPoints: (student: Student, comp: CompetencyKey, delta: number, reason?: string) => void;
  onAwardGroupBulk: (team: Team, comp: CompetencyKey, delta: number) => void;
  onOpenRecovery: (student: Student) => void;
  onExitRemote: () => void;
  isCloudConnected: boolean;
}

export const MobileRemoteView: React.FC<MobileRemoteViewProps> = ({
  appData,
  selectedClassId,
  onSelectClass,
  onAwardPoints,
  onAwardGroupBulk,
  onOpenRecovery,
  onExitRemote,
  isCloudConnected,
}) => {
  const [selectedGroupId, setSelectedGroupId] = useState<string>('all');
  const [activeComp, setActiveComp] = useState<CompetencyKey>('K');
  const [lastFeedback, setLastFeedback] = useState<string>('');

  const currentTeacher = appData.teachers.find(t => t.id === appData.currentTeacherId);
  const teacherClasses = useMemo(() => {
    if (currentTeacher?.role === 'admin' || currentTeacher?.role === 'supervisor') {
      return appData.classes;
    }
    const mine = appData.classes.filter(
      c => c.teacherId === currentTeacher?.id || c.ownerId === currentTeacher?.id
    );
    return mine.length > 0 ? mine : appData.classes;
  }, [appData.classes, currentTeacher]);

  const activeClassId = selectedClassId || teacherClasses[0]?.id || '';
  const classGroups = appData.teams.filter(t => t.classId === activeClassId);
  const classStudents = appData.students.filter(s => {
    const inClass = s.classId === activeClassId;
    const inGroup = selectedGroupId === 'all' || s.teamId === selectedGroupId;
    return inClass && inGroup;
  });

  const triggerFeedback = (msg: string) => {
    setLastFeedback(msg);
    setTimeout(() => setLastFeedback(''), 1800);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col max-w-md mx-auto shadow-xl border-x border-[#E5DDD5]">
      {/* Maroon Mobile Remote Header */}
      <header className="bg-[#7A2035] text-white px-4 py-3.5 sticky top-0 z-30 shadow-md">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <KafoLogo variant="white" className="w-8 h-8" />
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-sm font-extrabold font-cairo">ريموت بصمة كفو</h1>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-bold">
                  <Radio className="w-3 h-3 text-[#87C6B5] animate-pulse" />
                  {isCloudConnected ? 'مباشر' : 'محلي'}
                </span>
              </div>
              <select
                value={activeClassId}
                onChange={e => {
                  onSelectClass(e.target.value);
                  setSelectedGroupId('all');
                }}
                className="mt-0.5 bg-white/15 text-white text-xs font-bold rounded-lg px-2 py-1 focus:outline-none"
              >
                {teacherClasses.map(c => (
                  <option key={c.id} value={c.id} className="text-[#545454]">
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={onExitRemote}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>السبورة</span>
          </button>
        </div>

        {/* Competency Quick Selector Bar */}
        <div className="grid grid-cols-4 gap-1.5 mt-3">
          {(['K', 'A', 'F', 'O'] as CompetencyKey[]).map(key => {
            const info = COMPETENCIES[key];
            const isSelected = activeComp === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveComp(key)}
                className={`py-2 px-1 rounded-xl text-center transition-all cursor-pointer border-2 ${
                  isSelected
                    ? 'bg-white text-[#545454] border-white shadow-sm scale-[1.02]'
                    : 'bg-white/10 text-white border-transparent'
                }`}
              >
                <div
                  className="w-6 h-6 rounded-full mx-auto flex items-center justify-center text-white text-xs font-poppins font-bold mb-0.5"
                  style={{ backgroundColor: info.color }}
                >
                  {key}
                </div>
                <div className="text-[11px] font-extrabold">{info.shortAr}</div>
              </button>
            );
          })}
        </div>
      </header>

      {/* Instant Feedback Banner */}
      {lastFeedback && (
        <div className="bg-[#87C6B5] text-white text-xs font-extrabold py-2 px-4 text-center flex items-center justify-center gap-1.5 sticky top-[132px] z-20 shadow-xs">
          <CheckCircle2 className="w-4 h-4" />
          <span>{lastFeedback}</span>
        </div>
      )}

      {/* Group Tabs + Bulk Group Award */}
      <div className="p-3 space-y-2.5 bg-white border-b border-[#E5DDD5]">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedGroupId('all')}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
              selectedGroupId === 'all'
                ? 'bg-[#7A2035] text-white'
                : 'bg-[#FAF8F5] text-[#545454] border border-[#E5DDD5]'
            }`}
          >
            الكل ({appData.students.filter(s => s.classId === activeClassId).length})
          </button>
          {classGroups.map(g => (
            <button
              key={g.id}
              type="button"
              onClick={() => setSelectedGroupId(g.id)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                selectedGroupId === g.id
                  ? 'text-white shadow-xs'
                  : 'bg-[#FAF8F5] text-[#545454] border border-[#E5DDD5]'
              }`}
              style={selectedGroupId === g.id ? { backgroundColor: g.color } : undefined}
            >
              {g.name}
            </button>
          ))}
        </div>

        {selectedGroupId !== 'all' && (
          <div className="flex items-center gap-2">
            {(() => {
              const group = classGroups.find(g => g.id === selectedGroupId);
              if (!group) return null;
              return (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onAwardGroupBulk(group, activeComp, 1);
                      triggerFeedback(`+1 ${COMPETENCIES[activeComp].shortAr} لكل طلاب ${group.name}`);
                    }}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-extrabold text-white shadow-sm cursor-pointer active:scale-95"
                    style={{ backgroundColor: group.color }}
                  >
                    <Users className="w-4 h-4" />
                    <span>+1 ({COMPETENCIES[activeComp].shortAr}) لكل {group.name}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onAwardGroupBulk(group, activeComp, -1);
                      triggerFeedback(`-1 ${COMPETENCIES[activeComp].shortAr} من ${group.name}`);
                    }}
                    className="px-3.5 py-2.5 rounded-xl text-xs font-extrabold bg-[#FAF8F5] border border-[#E5DDD5] text-[#D95046] cursor-pointer active:scale-95"
                  >
                    -1
                  </button>
                </>
              );
            })()}
          </div>
        )}
      </div>

      {/* Students Remote List */}
      <div className="flex-1 p-3 space-y-2.5 overflow-y-auto">
        {classStudents.map(student => {
          const group = classGroups.find(g => g.id === student.teamId);
          return (
            <div
              key={student.id}
              className="bg-white rounded-2xl p-3 border border-[#E5DDD5] shadow-xs flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <StudentAvatar
                  gender={student.gender}
                  variant={student.avatarVariant}
                  size={44}
                  className="shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-extrabold text-sm text-[#545454] truncate">
                    {student.name}
                  </div>
                  <div className="flex items-center gap-2 text-[11px]">
                    <span
                      className="px-2 py-0.5 rounded-full text-white font-bold text-[10px]"
                      style={{ backgroundColor: group?.color || '#7A2035' }}
                    >
                      {group?.name || 'مجموعة'}
                    </span>
                    <span className="font-poppins font-bold text-[#7A2035]">
                      {student.points.total} pts
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick + / - / Mission Buttons */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onAwardPoints(student, activeComp, -1, 'تعديل سريع من ريموت الجوال');
                    triggerFeedback(`-1 ${student.name}`);
                  }}
                  title="إنقاص نقطة"
                  className="w-9 h-9 rounded-xl bg-[#FAF8F5] border border-[#E5DDD5] text-[#D95046] flex items-center justify-center hover:bg-red-50 active:scale-90 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onAwardPoints(student, activeComp, 1);
                    triggerFeedback(`+1 ${COMPETENCIES[activeComp].shortAr} لـ ${student.name}`);
                  }}
                  title={`منح +1 ${COMPETENCIES[activeComp].shortAr}`}
                  className="h-9 px-3.5 rounded-xl text-white font-poppins font-bold text-sm flex items-center gap-1 shadow-sm active:scale-90 cursor-pointer"
                  style={{ backgroundColor: COMPETENCIES[activeComp].color }}
                >
                  <Plus className="w-4 h-4" />
                  <span>{activeComp}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenRecovery(student)}
                  title="مهمة تعويض"
                  className="w-9 h-9 rounded-xl bg-[#FAF8F5] border border-[#E5DDD5] text-[#7A2035] flex items-center justify-center hover:bg-[#7A2035]/10 active:scale-90 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}

        {classStudents.length === 0 && (
          <div className="text-center py-12 text-xs text-[#545454]/70">
            <Sparkles className="w-8 h-8 mx-auto mb-2 text-[#E5967E]" />
            لا يوجد طلاب في هذا الصف بعد
          </div>
        )}
      </div>
    </div>
  );
};
