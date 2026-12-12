import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Minus,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trophy,
  UserPlus,
  Users,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  COMPETENCIES,
  DEFAULT_BADGE_THRESHOLDS,
  getHighestShield,
  SHIELD_METADATA,
} from '../data/competencies';
import { AppData, CompetencyKey, RecoveryMission, Student, Team } from '../types';
import { ShieldBadge } from './ShieldBadge';
import { StudentAvatar } from './StudentAvatar';

interface TeacherDashboardProps {
  appData: AppData;
  selectedClassId: string;
  onAwardPoints: (student: Student, comp: CompetencyKey, delta: number, reason?: string) => void;
  onAwardGroupBulk: (team: Team, comp: CompetencyKey, delta: number) => void;
  onOpenRecoveryModal: (student: Student) => void;
  onCompleteRecoveryMission: (student: Student, mission: RecoveryMission) => void;
  onOpenAmbassadorCard: (student: Student) => void;
  onOpenStudentProfile: (student: Student) => void;
  onOpenManageClass: () => void;
  floatingEffects: { id: string; studentId: string; comp: CompetencyKey; pts: number }[];
  lastUndoInfo: { label: string } | null;
  onUndoLast: () => void;
  shieldUnlockBanner: { studentName: string; shieldName: string } | null;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  appData,
  selectedClassId,
  onAwardPoints,
  onAwardGroupBulk,
  onOpenRecoveryModal,
  onCompleteRecoveryMission,
  onOpenAmbassadorCard,
  onOpenStudentProfile,
  onOpenManageClass,
  floatingEffects,
  lastUndoInfo,
  onUndoLast,
  shieldUnlockBanner,
}) => {
  const [viewMode, setViewMode] = useState<'groups' | 'students'>('groups');
  const [activePopoverStudentId, setActivePopoverStudentId] = useState<string | null>(null);
  const [popoverMode, setPopoverMode] = useState<'add' | 'deduct'>('add');
  const [activeGroupBulkId, setActiveGroupBulkId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'default' | 'points_desc' | 'name'>('default');

  const containerRef = useRef<HTMLDivElement | null>(null);

  // Close popovers when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('[data-popover-root="true"]')) {
        setActivePopoverStudentId(null);
      }
      if (!target.closest('[data-group-bulk-root="true"]')) {
        setActiveGroupBulkId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentClass = appData.classes.find(c => c.id === selectedClassId);
  const thresholds =
    currentClass?.badgeThresholds || appData.settings.badgeThresholds || DEFAULT_BADGE_THRESHOLDS;

  const classGroups = useMemo(
    () =>
      appData.teams
        .filter(t => t.classId === selectedClassId)
        .sort((a, b) => (a.order || 99) - (b.order || 99)),
    [appData.teams, selectedClassId]
  );

  const classStudents = useMemo(
    () => appData.students.filter(s => s.classId === selectedClassId),
    [appData.students, selectedClassId]
  );

  const filteredStudentsList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = classStudents.filter(s => !q || s.name.toLowerCase().includes(q));
    if (sortBy === 'points_desc') {
      return [...list].sort((a, b) => b.points.total - a.points.total);
    }
    if (sortBy === 'name') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name, 'ar'));
    }
    return list;
  }, [classStudents, searchQuery, sortBy]);

  const getShortName = (fullName: string) => {
    const parts = fullName.trim().split(/\s+/);
    return parts[0] || fullName;
  };

  const renderStudentCard = (student: Student) => {
    const isSelected = activePopoverStudentId === student.id;
    const highestShield = getHighestShield(student.points.total, thresholds);
    const activeMissions = (student.activeRecoveryMissions || []).filter(
      m => m.status === 'active'
    );
    const studentEffects = floatingEffects.filter(fe => fe.studentId === student.id);

    return (
      <div
        key={student.id}
        data-popover-root="true"
        className="relative"
      >
        {/* Student Card */}
        <motion.div
          layout
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            setPopoverMode('add');
            setActivePopoverStudentId(prev => (prev === student.id ? null : student.id));
          }}
          className={`relative rounded-2xl p-3 sm:p-3.5 transition-all cursor-pointer select-none border ${
            isSelected
              ? 'bg-[#7A2035]/10 border-[#7A2035] shadow-md ring-2 ring-[#7A2035]/20'
              : 'bg-white border-[#ECE6DF] hover:border-[#7A2035]/35 shadow-xs hover:shadow-md'
          }`}
        >
          {/* Floating +1 / -1 Animation */}
          {studentEffects.map(effect => (
            <div
              key={effect.id}
              className="animate-float-point absolute top-2 left-1/2 -translate-x-1/2 z-30 pointer-events-none px-2.5 py-0.5 rounded-full text-white text-xs font-poppins font-extrabold shadow-md"
              style={{
                backgroundColor:
                  effect.pts < 0 ? '#D95046' : COMPETENCIES[effect.comp].color,
              }}
            >
              {effect.pts > 0 ? `+${effect.pts}` : effect.pts} {effect.comp}
            </div>
          ))}

          {/* Top Corner Shield Badge (matching mockup top-left in RTL) */}
          {highestShield && (
            <div className="absolute top-2 left-2 z-10">
              <ShieldBadge level={highestShield} size={28} />
            </div>
          )}

          {/* Active Recovery Mission Indicator */}
          {activeMissions.length > 0 && (
            <div
              title={`لديه ${activeMissions.length} مهمة تعويض نشطة`}
              className="absolute top-2 right-2 z-10 w-6 h-6 rounded-full bg-[#E5967E]/25 border border-[#D95046] flex items-center justify-center text-[#D95046]"
            >
              <RotateCcw className="w-3 h-3" />
            </div>
          )}

          {/* Avatar */}
          <div className="flex justify-center pt-1 pb-2">
            <StudentAvatar
              gender={student.gender}
              variant={student.avatarVariant}
              size={66}
              className="drop-shadow-xs"
            />
          </div>

          {/* Name & Score (e.g. أحمد 12) */}
          <div className="flex items-center justify-center gap-1.5 text-center mb-2">
            <span className="font-cairo font-extrabold text-sm sm:text-base text-[#2C2C2C] truncate max-w-[110px]">
              {viewMode === 'groups' ? getShortName(student.name) : student.name}
            </span>
            <span className="font-poppins font-bold text-sm sm:text-base text-[#545454]">
              {student.points.total}
            </span>
          </div>

          {/* 4 Colored KAFO Dots */}
          <div className="flex items-center justify-center gap-1.5 sm:gap-2">
            {(['K', 'A', 'F', 'O'] as CompetencyKey[]).map(key => {
              const info = COMPETENCIES[key];
              const pts = student.points[key] || 0;
              return (
                <div
                  key={key}
                  title={`${info.nameAr}: ${pts} نقطة`}
                  className="group/dot relative flex items-center justify-center"
                >
                  <span
                    className="block w-4 h-4 sm:w-[18px] sm:h-[18px] rounded-full transition-transform group-hover/dot:scale-125 border border-black/5"
                    style={{
                      backgroundColor: info.color,
                      opacity: pts > 0 ? 1 : 0.45,
                    }}
                  />
                  {pts > 0 && (
                    <span className="pointer-events-none opacity-0 group-hover/dot:opacity-100 transition-opacity absolute -top-5 bg-[#545454] text-white text-[9px] font-poppins font-bold px-1.5 py-0.5 rounded-md shadow-xs">
                      {pts}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* One-Tap Floating Popover (matching the exact speech-bubble popover in mockup!) */}
        <AnimatePresence>
          {isSelected && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.94 }}
              transition={{ duration: 0.16 }}
              onClick={e => e.stopPropagation()}
              className="absolute z-30 left-1/2 -translate-x-1/2 top-[62%] w-[268px] sm:w-[290px] bg-white/98 backdrop-blur-md rounded-[22px] shadow-2xl border border-[#E5DDD5] p-3"
            >
              {/* Top Pointer Arrow */}
              <div className="w-3.5 h-3.5 bg-white border-t border-r border-[#E5DDD5] rotate-[-45deg] absolute -top-2 left-1/2 -translate-x-1/2" />

              {/* Mode Switcher: +1 Award vs -1 Deduct from specific competency */}
              <div className="flex items-center justify-between gap-1 mb-2.5 bg-[#FAF8F5] p-1 rounded-full border border-[#E5DDD5]">
                <button
                  type="button"
                  onClick={() => setPopoverMode('add')}
                  className={`flex-1 py-1 rounded-full text-[11px] font-extrabold transition-all cursor-pointer ${
                    popoverMode === 'add'
                      ? 'bg-[#7A2035] text-white shadow-xs'
                      : 'text-[#545454] hover:text-[#7A2035]'
                  }`}
                >
                  +1 منح نقطة
                </button>
                <button
                  type="button"
                  onClick={() => setPopoverMode('deduct')}
                  className={`flex-1 py-1 rounded-full text-[11px] font-extrabold transition-all cursor-pointer ${
                    popoverMode === 'deduct'
                      ? 'bg-[#D95046] text-white shadow-xs'
                      : 'text-[#D95046] hover:bg-[#D95046]/10'
                  }`}
                >
                  -1 خصم من كفاءة
                </button>
              </div>

              {/* 4 Circular Competency Buttons (K A F O) */}
              <div className="grid grid-cols-4 gap-2 text-center">
                {(['K', 'A', 'F', 'O'] as CompetencyKey[]).map(key => {
                  const info = COMPETENCIES[key];
                  const isDeduct = popoverMode === 'deduct';
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        if (isDeduct) {
                          onAwardPoints(student, key, -1, `خصم نقطة (${info.nameAr})`);
                        } else {
                          onAwardPoints(student, key, 1);
                        }
                      }}
                      className="group flex flex-col items-center gap-1 cursor-pointer active:scale-90 transition-transform"
                    >
                      <div
                        className={`relative w-11 h-11 sm:w-12 sm:h-12 rounded-full flex flex-col items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform ${
                          isDeduct ? 'ring-2 ring-[#D95046] ring-offset-1' : ''
                        }`}
                        style={{ backgroundColor: info.color }}
                      >
                        {isDeduct && (
                          <span className="absolute -top-1.5 -right-1 bg-[#D95046] text-white text-[9px] font-poppins font-extrabold px-1 rounded-full shadow-xs">
                            -1
                          </span>
                        )}
                        <span className="font-poppins font-extrabold text-base leading-none">
                          {info.code}
                        </span>
                        <span className="text-[9px] font-bold leading-tight mt-0.5">
                          {info.shortAr}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Compact Secondary Actions: Recovery Mission + Ambassador Card */}
              <div className="mt-2.5 pt-2 border-t border-[#F0EAE3] flex items-center justify-between gap-1.5">
                {activeMissions.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      onCompleteRecoveryMission(student, activeMissions[0]);
                      setActivePopoverStudentId(null);
                    }}
                    className="flex-1 flex items-center justify-center gap-1 py-1.5 px-2 rounded-xl bg-[#87C6B5] text-white text-[11px] font-extrabold hover:opacity-90 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>تم الإنجاز (+1)</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setActivePopoverStudentId(null);
                      onOpenRecoveryModal(student);
                    }}
                    className="flex-1 flex items-center justify-center gap-1 py-1.5 px-2 rounded-xl bg-[#FAF8F5] hover:bg-[#D95046]/10 text-[#D95046] border border-[#E5DDD5] text-[11px] font-bold cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>مهمة تعويض</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setActivePopoverStudentId(null);
                    onOpenAmbassadorCard(student);
                  }}
                  title="بطاقة سفير الأثر"
                  className="flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-xl bg-[#7A2035] text-white text-[11px] font-bold hover:bg-[#5C1627] cursor-pointer"
                >
                  <Award className="w-3.5 h-3.5 text-[#E5967E]" />
                  <span>سفير الأثر</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setActivePopoverStudentId(null);
                  onOpenStudentProfile(student);
                }}
                className="mt-1.5 w-full text-center text-[10px] font-bold text-[#7A2035]/80 hover:text-[#7A2035] cursor-pointer"
              >
                عرض ملف الطالب وسجل النقاط ({student.name})
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <div ref={containerRef} className="space-y-5 pb-14">
      {/* Shield Unlock Celebration Banner */}
      <AnimatePresence>
        {shieldUnlockBanner && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="bg-gradient-to-l from-[#7A2035] to-[#9E2B45] text-white rounded-2xl p-3.5 shadow-lg flex items-center justify-center gap-3"
          >
            <Trophy className="w-5 h-5 text-[#E5967E] animate-bounce" />
            <span className="text-sm font-extrabold font-cairo">
              تهانينا! حصل الطالب {shieldUnlockBanner.studentName} على {shieldUnlockBanner.shieldName}!
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Segmented Toggle Row (Matching Mockup Image) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Segmented Capsule: المجموعات / الطلاب */}
        <div className="inline-flex items-center bg-white border border-[#7A2035]/45 rounded-full p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setViewMode('groups')}
            className={`px-6 sm:px-8 py-1.5 sm:py-2 rounded-full text-sm sm:text-base font-extrabold font-cairo transition-all cursor-pointer ${
              viewMode === 'groups'
                ? 'bg-[#7A2035] text-white shadow-sm'
                : 'text-[#545454] hover:text-[#7A2035]'
            }`}
          >
            المجموعات
          </button>
          <button
            type="button"
            onClick={() => setViewMode('students')}
            className={`px-6 sm:px-8 py-1.5 sm:py-2 rounded-full text-sm sm:text-base font-extrabold font-cairo transition-all cursor-pointer ${
              viewMode === 'students'
                ? 'bg-[#7A2035] text-white shadow-sm'
                : 'text-[#545454] hover:text-[#7A2035]'
            }`}
          >
            الطلاب
          </button>
        </div>

        {/* Search & Sort in Students view, or subtle class badge in Groups view */}
        {viewMode === 'students' ? (
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-[#545454]/60 absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="بحث عن طالب..."
                className="pr-9 pl-3 py-2 text-xs bg-white border border-[#E5DDD5] rounded-full focus:outline-none focus:border-[#7A2035]"
              />
            </div>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as 'default' | 'points_desc' | 'name')}
              className="px-3.5 py-2 text-xs font-bold bg-white border border-[#E5DDD5] rounded-full text-[#545454] focus:outline-none focus:border-[#7A2035] cursor-pointer"
            >
              <option value="default">الترتيب الافتراضي</option>
              <option value="points_desc">الأعلى نقاطاً</option>
              <option value="name">أبجدياً</option>
            </select>
          </div>
        ) : (
          <div className="hidden sm:flex items-center gap-2 text-xs text-[#545454]/80 font-medium">
            {(['falcon', 'knight', 'nakhuda', 'kafo'] as const).map(lvl => (
              <div
                key={lvl}
                className="flex items-center gap-1 bg-white px-2.5 py-1 rounded-full border border-[#E5DDD5]"
                title={`${SHIELD_METADATA[lvl].nameAr}: ${thresholds[lvl]} نقطة`}
              >
                <ShieldBadge level={lvl} size={18} />
                <span className="font-bold text-[11px]">{SHIELD_METADATA[lvl].nameAr}</span>
                <span className="font-poppins text-[10px] text-[#7A2035] font-bold">
                  {thresholds[lvl]}+
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Empty State */}
      {classStudents.length === 0 && classGroups.length === 0 && (
        <div className="bg-white rounded-3xl border border-[#E5DDD5] p-10 text-center space-y-3">
          <Sparkles className="w-10 h-10 text-[#E5967E] mx-auto" />
          <h3 className="text-lg font-extrabold text-[#7A2035] font-cairo">
            هذا الصف جاهز لإضافة المجموعات والطلاب
          </h3>
          <p className="text-xs text-[#545454]">
            يمكنك إضافة الطلاب يدوياً أو استيرادهم دفعة واحدة بالنسخ واللصق من إعدادات الصف.
          </p>
          <button
            type="button"
            onClick={onOpenManageClass}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7A2035] text-white text-xs font-bold hover:bg-[#5C1627] cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>إدارة الصف وإضافة الطلاب</span>
          </button>
        </div>
      )}

      {/* VIEW 1: GROUPS GRID (2x2 on Large Screens, 1 Col on Mobile) */}
      {viewMode === 'groups' && classGroups.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
          {classGroups.map(group => {
            const groupStudents = classStudents.filter(s => s.teamId === group.id);
            const groupTotal = groupStudents.reduce((sum, s) => sum + (s.points.total || 0), 0);
            const isBulkMenuOpen = activeGroupBulkId === group.id;

            return (
              <div
                key={group.id}
                className="bg-white rounded-[24px] border border-[#E5DDD5] shadow-sm flex flex-col"
              >
                {/* Colored Group Header */}
                <div
                  className="rounded-t-[24px] px-4 sm:px-5 py-3.5 text-white flex items-center justify-between gap-2 relative"
                  style={{ backgroundColor: group.color || '#7A2035' }}
                >
                  <div>
                    <h2 className="text-base sm:text-lg font-black font-cairo leading-tight">
                      {group.name}
                    </h2>
                    <div className="text-xs sm:text-sm font-bold text-white/95 mt-0.5">
                      النقاط:{' '}
                      <span className="font-poppins font-bold text-sm sm:text-base">
                        {groupTotal}
                      </span>
                    </div>
                  </div>

                  {/* "+ كفو للمجموعة" White Oval Pill Button */}
                  <div className="relative" data-group-bulk-root="true">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveGroupBulkId(prev => (prev === group.id ? null : group.id))
                      }
                      className="bg-white text-[#545454] hover:text-[#7A2035] px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-extrabold font-cairo shadow-xs hover:shadow-md transition-all cursor-pointer active:scale-95 flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>كفو للمجموعة</span>
                    </button>

                    {/* Group Competency Picker Popover */}
                    <AnimatePresence>
                      {isBulkMenuOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 6, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 4, scale: 0.95 }}
                          className="absolute left-0 top-full mt-2 z-40 bg-white rounded-2xl shadow-xl border border-[#E5DDD5] p-2.5 w-60"
                        >
                          <div className="text-[11px] font-extrabold text-[#545454] px-1 pb-2 border-b border-[#F2ECE5] flex items-center justify-between">
                            <span>منح +1 لكل طلاب {group.name}</span>
                            <Users className="w-3.5 h-3.5 text-[#7A2035]" />
                          </div>
                          <div className="grid grid-cols-4 gap-1.5 pt-2">
                            {(['K', 'A', 'F', 'O'] as CompetencyKey[]).map(key => {
                              const info = COMPETENCIES[key];
                              return (
                                <button
                                  key={key}
                                  type="button"
                                  onClick={() => {
                                    onAwardGroupBulk(group, key, 1);
                                    setActiveGroupBulkId(null);
                                  }}
                                  className="flex flex-col items-center p-1.5 rounded-xl hover:bg-[#FAF8F5] transition-colors cursor-pointer"
                                >
                                  <span
                                    className="w-9 h-9 rounded-full flex items-center justify-center text-white font-poppins font-bold text-sm shadow-xs"
                                    style={{ backgroundColor: info.color }}
                                  >
                                    {info.code}
                                  </span>
                                  <span className="text-[10px] font-bold text-[#545454] mt-1">
                                    {info.shortAr}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Group Body: 2-Column Student Cards */}
                <div className="p-3.5 sm:p-4 bg-[#FCFBF9] rounded-b-[24px] flex-1">
                  {groupStudents.length > 0 ? (
                    <div className="grid grid-cols-2 gap-3 sm:gap-3.5">
                      {groupStudents.map(student => renderStudentCard(student))}
                    </div>
                  ) : (
                    <div className="py-8 text-center text-xs text-[#545454]/60">
                      لا يوجد طلاب في هذه المجموعة بعد
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW 2: ALL STUDENTS GRID */}
      {viewMode === 'students' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {filteredStudentsList.map(student => renderStudentCard(student))}
        </div>
      )}

      {/* Floating Undo Toast */}
      <AnimatePresence>
        {lastUndoInfo && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 bg-[#2C2C2C] text-white px-4 py-2.5 rounded-full shadow-xl flex items-center gap-3 text-xs font-bold"
          >
            <span>{lastUndoInfo.label}</span>
            <button
              type="button"
              onClick={onUndoLast}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E5967E] text-white hover:opacity-90 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>تراجع</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
