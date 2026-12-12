import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Layers,
  Save,
  Search,
  Upload,
} from 'lucide-react';
import { COMPETENCIES } from '../data/competencies';
import {
  createDefaultSurveyItems,
  STUDENT_SURVEY_QUESTIONS,
  STUDENT_SURVEY_SCALE,
} from '../data/rubricQuestions';
import { AppData, CompetencyKey, StudentSurveyItems, SurveyScore } from '../types';
import { exportExcel, parseExcelOrCsv } from '../utils/excel';

interface BaselineHubProps {
  appData: AppData;
  onUpdateData: (updater: (prev: AppData) => AppData) => void;
  isAr: boolean;
}

export const BaselineHub: React.FC<BaselineHubProps> = ({
  appData,
  onUpdateData,
}) => {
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

  const [selectedClassId, setSelectedClassId] = useState<string>(teacherClasses[0]?.id || '');
  const [activeTab, setActiveTab] = useState<'form' | 'import' | 'overview'>('form');
  const [phase, setPhase] = useState<'pre' | 'post'>('pre');
  const [activeCompTab, setActiveCompTab] = useState<CompetencyKey>('K');

  const classStudents = useMemo(
    () => appData.students.filter(s => s.classId === selectedClassId),
    [appData.students, selectedClassId]
  );

  const [selectedStudentId, setSelectedStudentId] = useState<string>(classStudents[0]?.id || '');
  const [searchStudent, setSearchStudent] = useState('');

  const activeStudent = useMemo(
    () => classStudents.find(s => s.id === selectedStudentId) || classStudents[0],
    [classStudents, selectedStudentId]
  );

  const [surveyItems, setSurveyItems] = useState<StudentSurveyItems>(() =>
    createDefaultSurveyItems(3)
  );
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Sync form when active student or phase changes
  useEffect(() => {
    if (!activeStudent) return;
    const survey = appData.surveyScores.find(s => s.studentId === activeStudent.id);
    const savedMap = phase === 'pre' ? survey?.studentSurveyPre : survey?.studentSurveyPost;
    setSurveyItems({
      ...createDefaultSurveyItems(3),
      ...(savedMap || {}),
    });
  }, [activeStudent, appData.surveyScores, phase]);

  // Real-time averages (1.00 to 5.00 per competency, 8 questions each)
  const calculatedScores = useMemo(() => {
    const avgOf = (prefix: string) => {
      let sum = 0;
      for (let i = 1; i <= 8; i++) {
        sum += Number(surveyItems[`${prefix}${i}`] ?? 3);
      }
      return { sum, avg: Number((sum / 8).toFixed(2)) };
    };

    const k = avgOf('k');
    const a = avgOf('a');
    const f = avgOf('f');
    const o = avgOf('o');
    const totalAvg = Number(((k.avg + a.avg + f.avg + o.avg) / 4).toFixed(2));
    const totalPoints = k.sum + a.sum + f.sum + o.sum; // out of 160

    return {
      kAvg: k.avg,
      aAvg: a.avg,
      fAvg: f.avg,
      oAvg: o.avg,
      totalAvg,
      totalPoints,
    };
  }, [surveyItems]);

  const handleSaveSurvey = () => {
    if (!activeStudent) return;

    onUpdateData(prev => {
      const idx = prev.surveyScores.findIndex(s => s.studentId === activeStudent.id);
      const existing = idx >= 0 ? prev.surveyScores[idx] : null;
      const today = new Date().toISOString().slice(0, 10);

      const updatedRecord: SurveyScore = {
        id: existing?.id || `sur-${Date.now()}`,
        studentId: activeStudent.id,
        studentName: activeStudent.name,
        classId: activeStudent.classId,
        preK: phase === 'pre' ? calculatedScores.kAvg : (existing?.preK ?? calculatedScores.kAvg),
        preA: phase === 'pre' ? calculatedScores.aAvg : (existing?.preA ?? calculatedScores.aAvg),
        preF: phase === 'pre' ? calculatedScores.fAvg : (existing?.preF ?? calculatedScores.fAvg),
        preO: phase === 'pre' ? calculatedScores.oAvg : (existing?.preO ?? calculatedScores.oAvg),
        preTotal:
          phase === 'pre'
            ? calculatedScores.totalAvg
            : (existing?.preTotal ?? calculatedScores.totalAvg),
        preDate: phase === 'pre' ? today : existing?.preDate,
        studentSurveyPre:
          phase === 'pre' ? { ...surveyItems } : existing?.studentSurveyPre,
        postK: phase === 'post' ? calculatedScores.kAvg : (existing?.postK ?? calculatedScores.kAvg),
        postA: phase === 'post' ? calculatedScores.aAvg : (existing?.postA ?? calculatedScores.aAvg),
        postF: phase === 'post' ? calculatedScores.fAvg : (existing?.postF ?? calculatedScores.fAvg),
        postO: phase === 'post' ? calculatedScores.oAvg : (existing?.postO ?? calculatedScores.oAvg),
        postTotal:
          phase === 'post'
            ? calculatedScores.totalAvg
            : (existing?.postTotal ?? calculatedScores.totalAvg),
        postDate: phase === 'post' ? today : existing?.postDate,
        studentSurveyPost:
          phase === 'post' ? { ...surveyItems } : existing?.studentSurveyPost,
        submittedAt: new Date().toISOString(),
      };

      const nextList = [...prev.surveyScores];
      if (idx >= 0) nextList[idx] = updatedRecord;
      else nextList.push(updatedRecord);

      return { ...prev, surveyScores: nextList };
    });

    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      const curIdx = classStudents.findIndex(s => s.id === activeStudent.id);
      if (curIdx >= 0 && curIdx < classStudents.length - 1) {
        setSelectedStudentId(classStudents[curIdx + 1].id);
      }
    }, 800);
  };

  // Excel Template Download (32 student questions, no teacher observation)
  const handleDownloadTemplate = () => {
    const currentClass = appData.classes.find(c => c.id === selectedClassId);
    const rows = classStudents.map((s, idx) => {
      const existing = appData.surveyScores.find(sur => sur.studentId === s.id);
      const savedMap = phase === 'pre' ? existing?.studentSurveyPre : existing?.studentSurveyPost;
      const row: Record<string, string | number> = {
        'الرقم': idx + 1,
        'رقم الطالب': s.studentIdNumber,
        'اسم الطالب': s.name,
        'الصف': currentClass?.name || '',
      };
      STUDENT_SURVEY_QUESTIONS.forEach(q => {
        row[q.id] = savedMap?.[q.id] ?? 3;
      });
      return row;
    });

    exportExcel(
      rows,
      `استبانة_كفو_${phase === 'pre' ? 'القبلي' : 'البعدي'}_${currentClass?.name || 'الصف'}`
    );
  };

  const [importStatus, setImportStatus] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const rows = (await parseExcelOrCsv(file)) as Record<string, unknown>[];
      if (!rows.length) return;

      onUpdateData(prev => {
        const nextSurveys = [...prev.surveyScores];
        rows.forEach(row => {
          const name = String(row['اسم الطالب'] || '').trim();
          const code = String(row['رقم الطالب'] || '').trim();
          const student =
            classStudents.find(s => s.studentIdNumber === code || s.name === name) || null;
          if (!student) return;

          const items: StudentSurveyItems = {};
          STUDENT_SURVEY_QUESTIONS.forEach(q => {
            const raw = Number(row[q.id]);
            items[q.id] = raw >= 1 && raw <= 5 ? raw : 3;
          });

          const avg = (p: string) => {
            let sum = 0;
            for (let i = 1; i <= 8; i++) sum += items[`${p}${i}`];
            return Number((sum / 8).toFixed(2));
          };
          const kA = avg('k');
          const aA = avg('a');
          const fA = avg('f');
          const oA = avg('o');
          const tot = Number(((kA + aA + fA + oA) / 4).toFixed(2));

          const idx = nextSurveys.findIndex(s => s.studentId === student.id);
          const existing = idx >= 0 ? nextSurveys[idx] : null;
          const record: SurveyScore = {
            id: existing?.id || `sur-${Date.now()}-${student.id}`,
            studentId: student.id,
            studentName: student.name,
            classId: student.classId,
            preK: phase === 'pre' ? kA : (existing?.preK ?? kA),
            preA: phase === 'pre' ? aA : (existing?.preA ?? aA),
            preF: phase === 'pre' ? fA : (existing?.preF ?? fA),
            preO: phase === 'pre' ? oA : (existing?.preO ?? oA),
            preTotal: phase === 'pre' ? tot : (existing?.preTotal ?? tot),
            studentSurveyPre: phase === 'pre' ? items : existing?.studentSurveyPre,
            postK: phase === 'post' ? kA : (existing?.postK ?? kA),
            postA: phase === 'post' ? aA : (existing?.postA ?? aA),
            postF: phase === 'post' ? fA : (existing?.postF ?? fA),
            postO: phase === 'post' ? oA : (existing?.postO ?? oA),
            postTotal: phase === 'post' ? tot : (existing?.postTotal ?? tot),
            studentSurveyPost: phase === 'post' ? items : existing?.studentSurveyPost,
            submittedAt: new Date().toISOString(),
          };
          if (idx >= 0) nextSurveys[idx] = record;
          else nextSurveys.push(record);
        });
        return { ...prev, surveyScores: nextSurveys };
      });
      setImportStatus(`تم استيراد ${rows.length} سجل استبانة بنجاح!`);
    } catch {
      setImportStatus('حدث خطأ أثناء قراءة الملف');
    }
  };

  const filteredSidebarStudents = classStudents.filter(
    s => !searchStudent || s.name.toLowerCase().includes(searchStudent.toLowerCase())
  );

  const activeQuestions = STUDENT_SURVEY_QUESTIONS.filter(q => q.competency === activeCompTab);

  return (
    <div className="space-y-5 pb-12">
      {/* Header */}
      <div className="bg-white rounded-3xl p-5 border border-[#E5DDD5] shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#7A2035] text-white flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-black text-[#7A2035] font-cairo">
              استبانة قياس كفاءات كفو (32 فقرة — مقياس 1 إلى 5)
            </h2>
            <p className="text-xs text-[#545454]">
              تقاس كل كفاءة بـ 8 أسئلة للطالب (دائماً: 5، غالباً: 4، أحياناً: 3، نادراً: 2، أبداً: 1)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedClassId}
            onChange={e => setSelectedClassId(e.target.value)}
            className="px-3 py-2 text-xs font-bold bg-[#FAF8F5] border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035]"
          >
            {teacherClasses.map(c => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <div className="inline-flex bg-[#FAF8F5] border border-[#E5DDD5] rounded-full p-1">
            <button
              type="button"
              onClick={() => setPhase('pre')}
              className={`px-3.5 py-1 rounded-full text-xs font-extrabold cursor-pointer ${
                phase === 'pre' ? 'bg-[#7A2035] text-white' : 'text-[#545454]'
              }`}
            >
              القياس القبلي
            </button>
            <button
              type="button"
              onClick={() => setPhase('post')}
              className={`px-3.5 py-1 rounded-full text-xs font-extrabold cursor-pointer ${
                phase === 'post' ? 'bg-[#7A2035] text-white' : 'text-[#545454]'
              }`}
            >
              القياس البعدي
            </button>
          </div>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex items-center gap-2">
        {[
          { id: 'form' as const, label: 'نموذج الاستبانة (32 سؤالاً)' },
          { id: 'import' as const, label: 'استيراد / تصدير Excel' },
          { id: 'overview' as const, label: 'ملخص النتائج' },
        ].map(t => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
              activeTab === t.id
                ? 'bg-[#7A2035] text-white shadow-xs'
                : 'bg-white text-[#545454] border border-[#E5DDD5]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'form' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Student List Sidebar */}
          <div className="lg:col-span-3 bg-white rounded-3xl border border-[#E5DDD5] p-4 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#545454]/60 absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchStudent}
                onChange={e => setSearchStudent(e.target.value)}
                placeholder="بحث عن طالب..."
                className="w-full pr-9 pl-3 py-2 text-xs bg-[#FAF8F5] border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035]"
              />
            </div>

            <div className="space-y-1.5 max-h-[520px] overflow-y-auto">
              {filteredSidebarStudents.map(st => {
                const isSel = st.id === activeStudent?.id;
                const sur = appData.surveyScores.find(x => x.studentId === st.id);
                const done =
                  phase === 'pre' ? !!sur?.studentSurveyPre : !!sur?.studentSurveyPost;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setSelectedStudentId(st.id)}
                    className={`w-full text-right px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between cursor-pointer ${
                      isSel
                        ? 'bg-[#7A2035] text-white'
                        : 'bg-[#FAF8F5] text-[#545454] hover:border-[#7A2035]/40 border border-transparent'
                    }`}
                  >
                    <span className="truncate">{st.name}</span>
                    {done && (
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${isSel ? 'text-[#87C6B5]' : 'text-[#3C7C6B]'}`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 32-Question Survey Form */}
          <div className="lg:col-span-9 bg-white rounded-3xl border border-[#E5DDD5] p-5 space-y-5">
            {activeStudent ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#F0EAE3]">
                  <div>
                    <h3 className="text-base font-black text-[#7A2035] font-cairo">
                      {activeStudent.name} — {phase === 'pre' ? 'القياس القبلي' : 'القياس البعدي'}
                    </h3>
                    <div className="text-xs text-[#545454] mt-0.5">
                      المجموع الحالي:{' '}
                      <strong className="font-poppins text-[#7A2035]">
                        {calculatedScores.totalPoints} / 160
                      </strong>{' '}
                      (المتوسط العام:{' '}
                      <strong className="font-poppins">{calculatedScores.totalAvg} / 5</strong>)
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveSurvey}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-extrabold bg-[#7A2035] text-white hover:bg-[#5C1627] shadow-sm cursor-pointer"
                  >
                    {saveSuccess ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                    <span>{saveSuccess ? 'تم الحفظ!' : 'حفظ نتائج الطالب'}</span>
                  </button>
                </div>

                {/* 4 Competency Tabs (8 questions each) */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(['K', 'A', 'F', 'O'] as CompetencyKey[]).map(key => {
                    const info = COMPETENCIES[key];
                    const active = activeCompTab === key;
                    const avgVal =
                      key === 'K'
                        ? calculatedScores.kAvg
                        : key === 'A'
                          ? calculatedScores.aAvg
                          : key === 'F'
                            ? calculatedScores.fAvg
                            : calculatedScores.oAvg;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setActiveCompTab(key)}
                        className={`p-3 rounded-2xl border text-right transition-all cursor-pointer ${
                          active ? 'text-white shadow-sm' : 'bg-[#FAF8F5] text-[#545454] border-[#E5DDD5]'
                        }`}
                        style={active ? { backgroundColor: info.color, borderColor: info.color } : undefined}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-poppins font-bold text-xs">{key} (8 أسئلة)</span>
                          <span className="font-poppins font-extrabold text-sm">{avgVal}/5</span>
                        </div>
                        <div className="text-xs font-extrabold mt-0.5">{info.nameAr}</div>
                      </button>
                    );
                  })}
                </div>

                {/* 8 Questions for Selected Competency */}
                <div className="space-y-3">
                  {activeQuestions.map((q, idx) => {
                    const val = surveyItems[q.id] ?? 3;
                    return (
                      <div
                        key={q.id}
                        className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E5DDD5] space-y-3"
                      >
                        <div className="text-xs sm:text-sm font-bold text-[#2C2C2C]">
                          <span className="font-poppins font-extrabold text-[#7A2035] ml-1.5">
                            {idx + 1}.
                          </span>
                          {q.textAr}
                        </div>
                        <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                          {STUDENT_SURVEY_SCALE.map(opt => {
                            const selected = val === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() =>
                                  setSurveyItems(prev => ({ ...prev, [q.id]: opt.value }))
                                }
                                className={`py-2 px-1 rounded-xl text-[11px] font-extrabold border transition-all cursor-pointer ${
                                  selected
                                    ? 'bg-[#7A2035] text-white border-[#7A2035] shadow-xs'
                                    : 'bg-white text-[#545454] border-[#E5DDD5] hover:border-[#7A2035]/40'
                                }`}
                              >
                                {opt.labelAr}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="py-12 text-center text-xs text-[#545454]">
                لا يوجد طلاب في هذا الصف بعد
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'import' && (
        <div className="bg-white rounded-3xl border border-[#E5DDD5] p-6 space-y-4">
          <h3 className="text-sm font-black text-[#7A2035] font-cairo">
            تصدير واستيراد قالب الاستبانة (32 فقرة)
          </h3>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold bg-[#7A2035] text-white hover:bg-[#5C1627] cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>تحميل قالب Excel ({phase === 'pre' ? 'القبلي' : 'البعدي'})</span>
            </button>

            <label className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold bg-[#FAF8F5] border border-[#E5DDD5] text-[#545454] hover:border-[#7A2035] cursor-pointer">
              <Upload className="w-4 h-4 text-[#7A2035]" />
              <span>رفع ملف Excel / CSV</span>
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>
          {importStatus && (
            <div className="p-3 rounded-xl bg-[#87C6B5]/20 border border-[#87C6B5] text-[#3C7C6B] text-xs font-bold flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4" />
              <span>{importStatus}</span>
            </div>
          )}
        </div>
      )}

      {activeTab === 'overview' && (
        <div className="bg-white rounded-3xl border border-[#E5DDD5] p-5 overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-[#E5DDD5] text-[#545454]">
                <th className="py-2.5 px-2">الطالب</th>
                <th className="py-2.5 px-2">قبلي K</th>
                <th className="py-2.5 px-2">قبلي A</th>
                <th className="py-2.5 px-2">قبلي F</th>
                <th className="py-2.5 px-2">قبلي O</th>
                <th className="py-2.5 px-2">المتوسط القبلي</th>
                <th className="py-2.5 px-2">المتوسط البعدي</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2ECE5]">
              {classStudents.map(st => {
                const sur = appData.surveyScores.find(s => s.studentId === st.id);
                return (
                  <tr key={st.id}>
                    <td className="py-2.5 px-2 font-extrabold text-[#2C2C2C]">{st.name}</td>
                    <td className="py-2.5 px-2 font-poppins">{sur?.preK ?? '—'}</td>
                    <td className="py-2.5 px-2 font-poppins">{sur?.preA ?? '—'}</td>
                    <td className="py-2.5 px-2 font-poppins">{sur?.preF ?? '—'}</td>
                    <td className="py-2.5 px-2 font-poppins">{sur?.preO ?? '—'}</td>
                    <td className="py-2.5 px-2 font-poppins font-bold text-[#7A2035]">
                      {sur?.preTotal ?? '—'}
                    </td>
                    <td className="py-2.5 px-2 font-poppins font-bold text-[#3C7C6B]">
                      {sur?.postTotal ?? '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
