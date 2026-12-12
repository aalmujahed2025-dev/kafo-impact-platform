import React, { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  History,
  Layers,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import { COMPETENCIES, DEFAULT_BADGE_THRESHOLDS, getHighestShield, SHIELD_METADATA } from '../data/competencies';
import { AppData, CompetencyKey, RecoveryMission, Student } from '../types';
import { exportPointLogs, exportStudentScores } from '../utils/excel';
import { ShieldBadge } from './ShieldBadge';
import { StudentAvatar } from './StudentAvatar';

interface ReportsViewProps {
  appData: AppData;
  selectedClassId: string;
  onCompleteRecoveryMission: (student: Student, mission: RecoveryMission) => void;
  onOpenAmbassadorCard: (student: Student) => void;
  onOpenBaseline: () => void;
  onOpenImpactAnalytics: () => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  appData,
  selectedClassId,
  onCompleteRecoveryMission,
  onOpenAmbassadorCard,
  onOpenBaseline,
  onOpenImpactAnalytics,
}) => {
  const [logFilterComp, setLogFilterComp] = useState<string>('all');

  const currentClass = appData.classes.find(c => c.id === selectedClassId);
  const thresholds =
    currentClass?.badgeThresholds || appData.settings.badgeThresholds || DEFAULT_BADGE_THRESHOLDS;

  const classGroups = useMemo(
    () => appData.teams.filter(t => t.classId === selectedClassId),
    [appData.teams, selectedClassId]
  );

  const classStudents = useMemo(
    () =>
      appData.students
        .filter(s => s.classId === selectedClassId)
        .sort((a, b) => b.points.total - a.points.total),
    [appData.students, selectedClassId]
  );

  const classLogs = useMemo(
    () =>
      appData.pointLogs.filter(
        l =>
          l.classId === selectedClassId &&
          (logFilterComp === 'all' || l.competency === logFilterComp)
      ),
    [appData.pointLogs, selectedClassId, logFilterComp]
  );

  const totalPoints = classStudents.reduce((s, st) => s + st.points.total, 0);
  const compTotals: Record<CompetencyKey, number> = {
    K: classStudents.reduce((s, st) => s + (st.points.K || 0), 0),
    A: classStudents.reduce((s, st) => s + (st.points.A || 0), 0),
    F: classStudents.reduce((s, st) => s + (st.points.F || 0), 0),
    O: classStudents.reduce((s, st) => s + (st.points.O || 0), 0),
  };
  const maxCompVal = Math.max(compTotals.K, compTotals.A, compTotals.F, compTotals.O, 1);

  const activeMissionsList = useMemo(() => {
    const items: { student: Student; mission: RecoveryMission }[] = [];
    classStudents.forEach(student => {
      (student.activeRecoveryMissions || [])
        .filter(m => m.status === 'active')
        .forEach(mission => items.push({ student, mission }));
    });
    return items;
  }, [classStudents]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Exports */}
      <div className="bg-white rounded-3xl border border-[#E5DDD5] p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-[#7A2035] font-cairo">
            تقارير الأداء والنتائج — {currentClass?.name || ''}
          </h2>
          <p className="text-xs text-[#545454]">
            ملخص الكفاءات الأربع، ترتيب المجموعات والطلاب، مهام التعويض، وتصدير Excel / CSV
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => exportStudentScores(classStudents, appData.classes, appData.teams, 'csv')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#FAF8F5] border border-[#E5DDD5] text-[#545454] hover:border-[#7A2035] cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#7A2035]" />
            <span>تصدير CSV</span>
          </button>
          <button
            type="button"
            onClick={() => exportStudentScores(classStudents, appData.classes, appData.teams, 'xlsx')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#7A2035] text-white hover:bg-[#5C1627] cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>تصدير Excel</span>
          </button>
          <button
            type="button"
            onClick={() => exportPointLogs(classLogs, 'xlsx')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#87C6B5] text-white hover:opacity-90 cursor-pointer"
          >
            <History className="w-4 h-4" />
            <span>سجل النقاط</span>
          </button>
        </div>
      </div>

      {/* Advanced Tools Quick Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onOpenBaseline}
          className="bg-white hover:bg-[#FAF8F5] border border-[#E5DDD5] rounded-2xl p-4 flex items-center justify-between cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-3 text-right">
            <div className="w-10 h-10 rounded-xl bg-[#E5967E]/20 text-[#B55B40] flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="font-extrabold text-sm text-[#2C2C2C]">القياس القبلي والبعدي (خط الأساس)</div>
              <div className="text-[11px] text-[#545454]">تقييم الاستبيان القبلي والبعدي للطلاب</div>
            </div>
          </div>
          <span className="text-xs font-bold text-[#7A2035]">فتح ←</span>
        </button>

        <button
          type="button"
          onClick={onOpenImpactAnalytics}
          className="bg-white hover:bg-[#FAF8F5] border border-[#E5DDD5] rounded-2xl p-4 flex items-center justify-between cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-3 text-right">
            <div className="w-10 h-10 rounded-xl bg-[#87C6B5]/25 text-[#3C7C6B] flex items-center justify-center">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <div className="font-extrabold text-sm text-[#2C2C2C]">تحليلات الأثر القيادي المقارنة</div>
              <div className="text-[11px] text-[#545454]">رسوم بيانية لمقارنة النمو في KAFO</div>
            </div>
          </div>
          <span className="text-xs font-bold text-[#7A2035]">فتح ←</span>
        </button>
      </div>

      {/* KPIs + Competencies Bar Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E5DDD5] p-5 space-y-4">
          <h3 className="text-sm font-black text-[#7A2035] font-cairo">ملخص الصف</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#FAF8F5] rounded-2xl p-3.5 border border-[#E5DDD5]">
              <div className="text-[11px] font-bold text-[#545454]">مجموع نقاط الصف</div>
              <div className="text-2xl font-poppins font-extrabold text-[#7A2035] mt-1">
                {totalPoints}
              </div>
            </div>
            <div className="bg-[#FAF8F5] rounded-2xl p-3.5 border border-[#E5DDD5]">
              <div className="text-[11px] font-bold text-[#545454]">عدد الطلاب</div>
              <div className="text-2xl font-poppins font-extrabold text-[#545454] mt-1">
                {classStudents.length}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-extrabold text-[#545454]">ترتيب المجموعات</div>
            {classGroups
              .map(g => ({
                ...g,
                pts: classStudents
                  .filter(s => s.teamId === g.id)
                  .reduce((sum, s) => sum + s.points.total, 0),
              }))
              .sort((a, b) => b.pts - a.pts)
              .map((g, i) => (
                <div
                  key={g.id}
                  className="flex items-center justify-between bg-[#FAF8F5] px-3.5 py-2 rounded-xl border border-[#E5DDD5]"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-poppins font-bold text-xs text-[#545454]">#{i + 1}</span>
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: g.color }} />
                    <span className="text-xs font-extrabold text-[#2C2C2C]">{g.name}</span>
                  </div>
                  <span className="font-poppins font-bold text-sm text-[#7A2035]">{g.pts}</span>
                </div>
              ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E5DDD5] p-5 space-y-4">
          <h3 className="text-sm font-black text-[#7A2035] font-cairo">
            توزيع النقاط حسب كفاءات KAFO الأربع
          </h3>
          <div className="space-y-3.5">
            {(['K', 'A', 'F', 'O'] as CompetencyKey[]).map(key => {
              const info = COMPETENCIES[key];
              const val = compTotals[key];
              const pct = Math.round((val / maxCompVal) * 100);
              return (
                <div key={key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-6 h-6 rounded-full flex items-center justify-center text-white font-poppins text-[11px]"
                        style={{ backgroundColor: info.color }}
                      >
                        {info.code}
                      </span>
                      <span className="text-[#2C2C2C]">{info.nameAr}</span>
                    </div>
                    <span className="font-poppins font-extrabold text-[#545454]">{val} نقطة</span>
                  </div>
                  <div className="h-3 bg-[#FAF8F5] rounded-full overflow-hidden border border-[#E5DDD5]">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: info.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Active Recovery Missions */}
      {activeMissionsList.length > 0 && (
        <div className="bg-white rounded-3xl border border-[#E5967E] p-5 space-y-3">
          <h3 className="text-sm font-black text-[#D95046] font-cairo flex items-center gap-2">
            <RotateCcw className="w-4 h-4" />
            <span>مهام التعويض النشطة ({activeMissionsList.length})</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {activeMissionsList.map(({ student, mission }) => (
              <div
                key={mission.id}
                className="bg-[#FAF8F5] rounded-2xl p-3.5 border border-[#E5DDD5] flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-extrabold text-[#7A2035]">{student.name}</div>
                  <div className="text-xs text-[#2C2C2C] font-bold mt-0.5">
                    المهمة: {mission.missionText}
                  </div>
                  <div className="text-[11px] text-[#545454]/80">الملاحظة: {mission.note}</div>
                </div>
                <button
                  type="button"
                  onClick={() => onCompleteRecoveryMission(student, mission)}
                  className="shrink-0 flex items-center gap-1 px-3 py-2 rounded-xl bg-[#87C6B5] text-white text-xs font-extrabold hover:opacity-90 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>تم الإنجاز (+{mission.deductedPoints})</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Students Leaderboard + Ambassador Card Quick Trigger */}
      <div className="bg-white rounded-3xl border border-[#E5DDD5] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black text-[#7A2035] font-cairo flex items-center gap-2">
            <Trophy className="w-4 h-4 text-[#E5967E]" />
            <span>قائمة الصدارة وإصدار بطاقة سفير الأثر</span>
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-[#E5DDD5] text-[#545454]/80">
                <th className="py-2.5 px-2">#</th>
                <th className="py-2.5 px-2">الطالب</th>
                <th className="py-2.5 px-2 font-poppins">K</th>
                <th className="py-2.5 px-2 font-poppins">A</th>
                <th className="py-2.5 px-2 font-poppins">F</th>
                <th className="py-2.5 px-2 font-poppins">O</th>
                <th className="py-2.5 px-2">المجموع</th>
                <th className="py-2.5 px-2">الدرع</th>
                <th className="py-2.5 px-2">بطاقة التميز</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2ECE5]">
              {classStudents.map((s, idx) => {
                const shield = getHighestShield(s.points.total, thresholds);
                return (
                  <tr key={s.id} className="hover:bg-[#FAF8F5]">
                    <td className="py-2.5 px-2 font-poppins font-bold">{idx + 1}</td>
                    <td className="py-2.5 px-2">
                      <div className="flex items-center gap-2">
                        <StudentAvatar gender={s.gender} variant={s.avatarVariant} size={30} />
                        <span className="font-extrabold text-[#2C2C2C]">{s.name}</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-2 font-poppins font-bold text-[#B55B40]">{s.points.K}</td>
                    <td className="py-2.5 px-2 font-poppins font-bold text-[#BC5E3B]">{s.points.A}</td>
                    <td className="py-2.5 px-2 font-poppins font-bold text-[#D95046]">{s.points.F}</td>
                    <td className="py-2.5 px-2 font-poppins font-bold text-[#3C7C6B]">{s.points.O}</td>
                    <td className="py-2.5 px-2 font-poppins font-extrabold text-[#7A2035] text-sm">
                      {s.points.total}
                    </td>
                    <td className="py-2.5 px-2">
                      {shield ? (
                        <div className="flex items-center gap-1">
                          <ShieldBadge level={shield} size={22} />
                          <span className="text-[11px] font-bold">{SHIELD_METADATA[shield].nameAr}</span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-[#545454]/50">—</span>
                      )}
                    </td>
                    <td className="py-2.5 px-2">
                      <button
                        type="button"
                        onClick={() => onOpenAmbassadorCard(s)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#7A2035] text-white text-[11px] font-bold hover:bg-[#5C1627] cursor-pointer"
                      >
                        <Award className="w-3.5 h-3.5 text-[#E5967E]" />
                        <span>إصدار البطاقة</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Point Logs History */}
      <div className="bg-white rounded-3xl border border-[#E5DDD5] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-black text-[#7A2035] font-cairo">سجل العمليات التفصيلي</h3>
          <div className="flex items-center gap-1.5">
            {['all', 'K', 'A', 'F', 'O'].map(k => (
              <button
                key={k}
                type="button"
                onClick={() => setLogFilterComp(k)}
                className={`px-2.5 py-1 rounded-full text-xs font-bold cursor-pointer ${
                  logFilterComp === k
                    ? 'bg-[#7A2035] text-white'
                    : 'bg-[#FAF8F5] text-[#545454] border border-[#E5DDD5]'
                }`}
              >
                {k === 'all' ? 'الكل' : k}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2 max-h-72 overflow-y-auto">
          {classLogs.slice(0, 40).map(log => (
            <div
              key={log.id}
              className="flex items-center justify-between gap-2 bg-[#FAF8F5] px-3.5 py-2.5 rounded-2xl border border-[#E5DDD5] text-xs"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center text-white font-poppins font-bold shrink-0"
                  style={{ backgroundColor: COMPETENCIES[log.competency]?.color || '#7A2035' }}
                >
                  {log.competency}
                </span>
                <div className="min-w-0">
                  <div className="font-extrabold text-[#2C2C2C] truncate">
                    {log.studentName} — <span className="font-medium text-[#545454]">{log.reason}</span>
                  </div>
                  <div className="text-[10px] text-[#545454]/70">
                    {new Date(log.timestamp).toLocaleString('ar-QA')} • {log.teacherName}
                  </div>
                </div>
              </div>
              <span
                className={`font-poppins font-extrabold text-sm shrink-0 ${
                  log.points >= 0 ? 'text-[#3C7C6B]' : 'text-[#D95046]'
                }`}
              >
                {log.points >= 0 ? `+${log.points}` : log.points}
              </span>
            </div>
          ))}
          {classLogs.length === 0 && (
            <div className="text-center py-6 text-xs text-[#545454]/60">لا توجد عمليات مسجلة بعد</div>
          )}
        </div>
      </div>
    </div>
  );
};
