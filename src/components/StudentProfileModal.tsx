import React from 'react';
import { Award, History, Medal, Plus, Sparkles, TrendingUp, X } from 'lucide-react';
import {
  COMPETENCIES,
  DEFAULT_BADGE_THRESHOLDS,
  getEarnedShields,
  SHIELD_METADATA,
} from '../data/competencies';
import { AppData, CompetencyKey, ShieldLevel, Student } from '../types';
import { ShieldBadge } from './ShieldBadge';
import { StudentAvatar } from './StudentAvatar';

interface StudentProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
  appData: AppData;
  isAr: boolean;
  onOpenQuickScore: (student: Student, compKey?: CompetencyKey) => void;
  onOpenAmbassadorCard?: (student: Student) => void;
}

export const StudentProfileModal: React.FC<StudentProfileModalProps> = ({
  isOpen,
  onClose,
  student,
  appData,
  isAr,
  onOpenQuickScore,
  onOpenAmbassadorCard,
}) => {
  if (!isOpen || !student) return null;

  const currentClass = appData.classes.find(c => c.id === student.classId);
  const currentTeam = appData.teams.find(t => t.id === student.teamId);
  const studentLogs = appData.pointLogs.filter(log => log.studentId === student.id).slice(0, 15);
  const studentSurvey = appData.surveyScores.find(s => s.studentId === student.id);

  const thresholds =
    currentClass?.badgeThresholds || appData.settings.badgeThresholds || DEFAULT_BADGE_THRESHOLDS;
  const totalPoints = student.points.total || 0;
  const maxComp = Math.max(student.points.K, student.points.A, student.points.F, student.points.O, 1);
  const earnedShields = getEarnedShields(totalPoints, thresholds);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-[#E5DDD5]">
        {/* Header Banner */}
        <div className="bg-[#7A2035] p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 left-4 p-1.5 bg-white/15 hover:bg-white/25 rounded-full text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <StudentAvatar
                gender={student.gender}
                variant={student.avatarVariant}
                size={68}
                className="shrink-0"
              />
              <div>
                <div className="flex items-center gap-2 mb-1">
                  {currentTeam && (
                    <span
                      className="px-2.5 py-0.5 text-white text-xs font-bold rounded-full"
                      style={{ backgroundColor: currentTeam.color }}
                    >
                      {currentTeam.name}
                    </span>
                  )}
                  <span className="text-xs text-white/80">{currentClass?.name || 'الصف'}</span>
                </div>
                <h2 className="text-2xl font-black text-white font-cairo">{student.name}</h2>
              </div>
            </div>

            <div className="bg-white/15 backdrop-blur-md border border-white/20 px-5 py-3 rounded-2xl text-center">
              <div className="text-[11px] font-bold text-white/85">مجموع نقاط كفو</div>
              <div className="text-3xl font-poppins font-extrabold text-[#F8DFD6]">
                {totalPoints}
              </div>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6">
          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-black text-[#7A2035] flex items-center gap-1.5 font-cairo">
              <Sparkles className="w-4 h-4 text-[#E5967E]" />
              <span>توزيع كفاءات كفو القيادية (K, A, F, O)</span>
            </h4>
            <div className="flex items-center gap-2">
              {onOpenAmbassadorCard && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAmbassadorCard(student);
                  }}
                  className="flex items-center gap-1.5 text-xs font-bold bg-[#7A2035] text-white px-3.5 py-1.5 rounded-xl hover:bg-[#5C1627] cursor-pointer"
                >
                  <Award className="w-3.5 h-3.5 text-[#E5967E]" />
                  <span>بطاقة سفير الأثر</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenQuickScore(student)}
                className="flex items-center gap-1 text-xs font-bold text-[#7A2035] bg-[#FAF8F5] border border-[#E5DDD5] hover:border-[#7A2035] px-3 py-1.5 rounded-xl cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>منح نقاط مخصصة</span>
              </button>
            </div>
          </div>

          {/* 1. Competencies Breakdown Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(['K', 'A', 'F', 'O'] as CompetencyKey[]).map(key => {
              const info = COMPETENCIES[key];
              const pts = student.points[key] || 0;
              const percent = Math.round((pts / maxComp) * 100);

              return (
                <div
                  key={key}
                  onClick={() => onOpenQuickScore(student, key)}
                  className="p-3.5 rounded-2xl border border-[#E5DDD5] hover:border-[#7A2035]/50 transition-all cursor-pointer bg-[#FAF8F5]"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className="w-7 h-7 rounded-full text-white font-poppins font-bold text-xs flex items-center justify-center"
                      style={{ backgroundColor: info.color }}
                    >
                      {info.code}
                    </span>
                    <span className="text-lg font-poppins font-extrabold text-[#2C2C2C]">{pts}</span>
                  </div>
                  <div className="text-xs font-extrabold text-[#545454]">{info.nameAr}</div>
                  <div className="w-full bg-white rounded-full h-1.5 mt-2 overflow-hidden border border-[#E5DDD5]">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${percent}%`, backgroundColor: info.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* 2. Shields Progress */}
          <div>
            <h4 className="text-sm font-black text-[#7A2035] mb-3 flex items-center gap-1.5 font-cairo">
              <Medal className="w-4 h-4 text-[#E5967E]" />
              <span>الدروع القيادية المكتسبة</span>
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(['falcon', 'knight', 'nakhuda', 'kafo'] as ShieldLevel[]).map(level => {
                const meta = SHIELD_METADATA[level];
                const req = thresholds[level];
                const earned = earnedShields.includes(level);
                return (
                  <div
                    key={level}
                    className={`p-3 rounded-2xl border text-center transition-all ${
                      earned
                        ? 'bg-[#FAF8F5] border-[#7A2035]/40 shadow-xs'
                        : 'bg-gray-50 border-gray-200 opacity-55'
                    }`}
                  >
                    <div className="flex justify-center mb-1">
                      <ShieldBadge level={level} size={32} />
                    </div>
                    <div className="text-xs font-extrabold text-[#2C2C2C]">{meta.nameAr}</div>
                    <div className="text-[10px] mt-0.5 font-bold text-[#545454]">
                      {earned ? 'تم الفتح ✓' : `يتطلب ${req} نقطة`}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Survey Growth */}
          {studentSurvey && (
            <div className="bg-[#FAF8F5] rounded-2xl p-4 border border-[#E5DDD5]">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-black text-[#7A2035] flex items-center gap-1.5 font-cairo">
                  <TrendingUp className="w-4 h-4 text-[#87C6B5]" />
                  <span>{isAr ? 'نتائج القياس القبلي والبعدي' : 'Pre vs Post Survey'}</span>
                </h4>
                <span className="text-xs font-bold text-[#3C7C6B] bg-[#87C6B5]/20 px-2.5 py-0.5 rounded-full">
                  {studentSurvey.preTotal > 0
                    ? `+${(((studentSurvey.postTotal - studentSurvey.preTotal) / studentSurvey.preTotal) * 100).toFixed(1)}% نمو`
                    : ''}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  { key: 'K', label: 'الوعي K', pre: studentSurvey.preK, post: studentSurvey.postK },
                  { key: 'A', label: 'الشجاعة A', pre: studentSurvey.preA, post: studentSurvey.postA },
                  { key: 'F', label: 'التعاون F', pre: studentSurvey.preF, post: studentSurvey.postF },
                  { key: 'O', label: 'الالتزام O', pre: studentSurvey.preO, post: studentSurvey.postO },
                ].map(item => (
                  <div key={item.key} className="bg-white p-2.5 rounded-xl border border-[#E5DDD5]">
                    <div className="text-xs font-bold text-[#545454] mb-1">{item.label}</div>
                    <div className="flex items-center justify-center gap-1 text-xs font-poppins font-bold">
                      <span className="text-[#545454]/60">{item.pre}</span>
                      <span>←</span>
                      <span className="text-[#3C7C6B]">{item.post}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. Recent Activity Log */}
          <div>
            <h4 className="text-sm font-black text-[#7A2035] mb-3 flex items-center gap-1.5 font-cairo">
              <History className="w-4 h-4 text-[#545454]" />
              <span>سجل النقاط الأخير</span>
            </h4>
            {studentLogs.length === 0 ? (
              <div className="text-xs text-[#545454]/60 text-center py-5 border border-dashed border-[#E5DDD5] rounded-2xl">
                لا توجد سجلات نقاط سابقة لهذا الطالب بعد.
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {studentLogs.map(log => {
                  const comp = COMPETENCIES[log.competency];
                  return (
                    <div
                      key={log.id}
                      className="flex items-center justify-between p-2.5 bg-[#FAF8F5] rounded-2xl border border-[#E5DDD5] text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-6 h-6 rounded-full text-white font-poppins font-bold flex items-center justify-center text-[10px]"
                          style={{ backgroundColor: comp?.color || '#7A2035' }}
                        >
                          {log.competency}
                        </span>
                        <div>
                          <div className="font-bold text-[#2C2C2C]">{log.reason}</div>
                          <div className="text-[10px] text-[#545454]/70">
                            {new Date(log.timestamp).toLocaleString('ar-QA')} • {log.teacherName}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`font-poppins font-bold text-sm px-2 py-0.5 rounded-lg ${
                          log.points >= 0
                            ? 'text-[#3C7C6B] bg-[#87C6B5]/20'
                            : 'text-[#D95046] bg-red-50'
                        }`}
                      >
                        {log.points >= 0 ? `+${log.points}` : log.points}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
