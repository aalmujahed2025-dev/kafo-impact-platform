import React, { useState } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Layers,
  Percent,
  Printer,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { AppData, CompetencyKey, SurveyScore } from '../types';
import { COMPETENCIES } from '../data/competencies';
import { exportSurveyImpact } from '../utils/excel';

interface ImpactAnalyticsProps {
  appData: AppData;
  isAr: boolean;
}

export const ImpactAnalytics: React.FC<ImpactAnalyticsProps> = ({
  appData,
  isAr,
}) => {
  const currentTeacher = appData.teachers.find(t => t.id === appData.currentTeacherId);

  const teacherClasses = React.useMemo(() => {
    if (currentTeacher?.role === 'supervisor') return appData.classes;
    const filtered = appData.classes.filter(c => c.teacherId === currentTeacher?.id);
    return filtered.length > 0 ? filtered : appData.classes;
  }, [appData.classes, currentTeacher]);

  const teacherClassIds = React.useMemo(() => teacherClasses.map(c => c.id), [teacherClasses]);

  const [selectedClassId, setSelectedClassId] = useState<string>('all');
  const [selectedCompFilter, setSelectedCompFilter] = useState<string>('all');

  // Filter surveys
  const surveys = appData.surveyScores.filter(s => {
    const isTeacherClass = currentTeacher?.role === 'supervisor' || teacherClassIds.includes(s.classId);
    if (!isTeacherClass) return false;
    return selectedClassId === 'all' || s.classId === selectedClassId;
  });

  // Compute Overall Aggregate Statistics
  const totalCount = surveys.length;
  
  const avgPreK = totalCount > 0 ? surveys.reduce((acc, s) => acc + s.preK, 0) / totalCount : 0;
  const avgPostK = totalCount > 0 ? surveys.reduce((acc, s) => acc + s.postK, 0) / totalCount : 0;
  const growthK = avgPreK > 0 ? (((avgPostK - avgPreK) / avgPreK) * 100) : 0;

  const avgPreA = totalCount > 0 ? surveys.reduce((acc, s) => acc + s.preA, 0) / totalCount : 0;
  const avgPostA = totalCount > 0 ? surveys.reduce((acc, s) => acc + s.postA, 0) / totalCount : 0;
  const growthA = avgPreA > 0 ? (((avgPostA - avgPreA) / avgPreA) * 100) : 0;

  const avgPreF = totalCount > 0 ? surveys.reduce((acc, s) => acc + s.preF, 0) / totalCount : 0;
  const avgPostF = totalCount > 0 ? surveys.reduce((acc, s) => acc + s.postF, 0) / totalCount : 0;
  const growthF = avgPreF > 0 ? (((avgPostF - avgPreF) / avgPreF) * 100) : 0;

  const avgPreO = totalCount > 0 ? surveys.reduce((acc, s) => acc + s.preO, 0) / totalCount : 0;
  const avgPostO = totalCount > 0 ? surveys.reduce((acc, s) => acc + s.postO, 0) / totalCount : 0;
  const growthO = avgPreO > 0 ? (((avgPostO - avgPreO) / avgPreO) * 100) : 0;

  const avgPreTotal = totalCount > 0 ? surveys.reduce((acc, s) => acc + s.preTotal, 0) / totalCount : 0;
  const avgPostTotal = totalCount > 0 ? surveys.reduce((acc, s) => acc + s.postTotal, 0) / totalCount : 0;
  const growthTotal = avgPreTotal > 0 ? (((avgPostTotal - avgPreTotal) / avgPreTotal) * 100) : 0;

  const handleExport = (format: 'xlsx' | 'csv' = 'xlsx') => {
    exportSurveyImpact(surveys, appData.classes, format);
  };

  const handlePrint = () => {
    window.print();
  };

  const chartData = [
    {
      key: 'K',
      name: isAr ? 'المعرفة والوعي (K)' : 'Knowledge (K)',
      pre: avgPreK,
      post: avgPostK,
      growth: growthK,
      color: '#2563eb',
      bgColor: 'bg-blue-600',
    },
    {
      key: 'A',
      name: isAr ? 'الشجاعة والمبادرة (A)' : 'Action (A)',
      pre: avgPreA,
      post: avgPostA,
      growth: growthA,
      color: '#059669',
      bgColor: 'bg-emerald-600',
    },
    {
      key: 'F',
      name: isAr ? 'التعاون والرفقة (F)' : 'Fellowship (F)',
      pre: avgPreF,
      post: avgPostF,
      growth: growthF,
      color: '#d97706',
      bgColor: 'bg-amber-600',
    },
    {
      key: 'O',
      name: isAr ? 'الالتزام والمسؤولية (O)' : 'Obligation (O)',
      pre: avgPreO,
      post: avgPostO,
      growth: growthO,
      color: '#7c3aed',
      bgColor: 'bg-purple-600',
    },
  ];

  return (
    <div className="space-y-6">
      
      {/* 1. Header & Quick Actions */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-slate-900">
                {isAr ? 'لوحة قياس الأثر والمقارنات القبلية والبعدية' : 'Impact Analytics & Survey Growth'}
              </h2>
              <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold rounded-full flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                <span>{isAr ? 'نمو إيجابي موثق' : 'Positive Growth'}</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-1">
              {isAr
                ? 'حساب تلقائي لمتوسطات درجات القياس القبلي والبعدي ونسبة النمو المئوية (%Δ) وفق إطار كفاءات كفو'
                : 'Automated pre vs post survey comparison showing percentage growth across K, A, F, O leadership competencies'}
            </p>
          </div>

          {/* Action Buttons & Filters */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Class Filter */}
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="all">{isAr ? 'جميع صفوف المعلم' : 'All My Classes'}</option>
              {teacherClasses.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            {/* Export Excel */}
            <button
              onClick={() => handleExport('xlsx')}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>{isAr ? 'تصدير تقرير Excel' : 'Export Excel'}</span>
            </button>

            {/* Print Report */}
            <button
              onClick={handlePrint}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-slate-300 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{isAr ? 'طباعة التقرير' : 'Print Report'}</span>
            </button>
          </div>

        </div>

        {/* 2. Key Growth KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-5 pt-5 border-t border-slate-100">
          
          {/* Total Overall Growth */}
          <div className="bg-gradient-to-br from-blue-900 to-indigo-950 text-white p-4 rounded-2xl shadow-sm col-span-2 sm:col-span-1">
            <div className="text-[11px] font-bold text-blue-200">
              {isAr ? 'إجمالي نسبة النمو' : 'Overall Growth'}
            </div>
            <div className="text-2xl sm:text-3xl font-black text-amber-400 mt-1 flex items-baseline gap-1">
              <span>+{growthTotal.toFixed(1)}%</span>
            </div>
            <div className="text-[10px] text-blue-200 mt-1">
              {avgPreTotal.toFixed(2)} قبلي ← {avgPostTotal.toFixed(2)} بعدي
            </div>
          </div>

          {/* K Growth */}
          <div className="bg-blue-50/70 border border-blue-200 p-4 rounded-2xl">
            <div className="text-[11px] font-bold text-blue-900 flex items-center justify-between">
              <span>{isAr ? 'الوعي الذاتي (K)' : 'Knowledge (K)'}</span>
              <span className="text-[10px] bg-blue-200/70 px-1.5 py-0.2 rounded-md font-bold">K</span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-blue-700 mt-1">
              +{growthK.toFixed(1)}%
            </div>
            <div className="text-[10px] text-blue-900/70 mt-1">
              {avgPreK.toFixed(2)} → {avgPostK.toFixed(2)}
            </div>
          </div>

          {/* A Growth */}
          <div className="bg-emerald-50/70 border border-emerald-200 p-4 rounded-2xl">
            <div className="text-[11px] font-bold text-emerald-900 flex items-center justify-between">
              <span>{isAr ? 'الشجاعة والمبادرة (A)' : 'Action (A)'}</span>
              <span className="text-[10px] bg-emerald-200/70 px-1.5 py-0.2 rounded-md font-bold">A</span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-emerald-700 mt-1">
              +{growthA.toFixed(1)}%
            </div>
            <div className="text-[10px] text-emerald-900/70 mt-1">
              {avgPreA.toFixed(2)} → {avgPostA.toFixed(2)}
            </div>
          </div>

          {/* F Growth */}
          <div className="bg-amber-50/70 border border-amber-200 p-4 rounded-2xl">
            <div className="text-[11px] font-bold text-amber-900 flex items-center justify-between">
              <span>{isAr ? 'التعاون والرفقة (F)' : 'Fellowship (F)'}</span>
              <span className="text-[10px] bg-amber-200/70 px-1.5 py-0.2 rounded-md font-bold">F</span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-amber-700 mt-1">
              +{growthF.toFixed(1)}%
            </div>
            <div className="text-[10px] text-amber-900/70 mt-1">
              {avgPreF.toFixed(2)} → {avgPostF.toFixed(2)}
            </div>
          </div>

          {/* O Growth */}
          <div className="bg-purple-50/70 border border-purple-200 p-4 rounded-2xl col-span-2 sm:col-span-1">
            <div className="text-[11px] font-bold text-purple-900 flex items-center justify-between">
              <span>{isAr ? 'الالتزام والواجب (O)' : 'Obligation (O)'}</span>
              <span className="text-[10px] bg-purple-200/70 px-1.5 py-0.2 rounded-md font-bold">O</span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-purple-700 mt-1">
              +{growthO.toFixed(1)}%
            </div>
            <div className="text-[10px] text-purple-900/70 mt-1">
              {avgPreO.toFixed(2)} → {avgPostO.toFixed(2)}
            </div>
          </div>

        </div>

      </div>

      {/* 3. VISUAL COMPARISON BAR GRAPHS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Bar Graph: Pre vs Post Comparison per Competency */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-black text-sm text-slate-900">
                {isAr ? 'مقارنة متوسطات درجات القياس (قبلي مقابل بعدي)' : 'Pre vs. Post Average Scores (Scale 1.0 - 5.0)'}
              </h3>
              <p className="text-[11px] text-slate-500">
                {isAr ? 'المقياس المعياري من 1.0 إلى 5.0 درجات' : 'Standard 1.0 to 5.0 rating scale'}
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-bold">
              <span className="flex items-center gap-1 text-slate-500">
                <span className="w-3 h-3 bg-slate-300 rounded-xs" />
                {isAr ? 'القبلي' : 'Pre'}
              </span>
              <span className="flex items-center gap-1 text-blue-600">
                <span className="w-3 h-3 bg-blue-600 rounded-xs" />
                {isAr ? 'البعدي' : 'Post'}
              </span>
            </div>
          </div>

          <div className="space-y-4 pt-2">
            {chartData.map((item) => {
              const prePercent = (item.pre / 5.0) * 100;
              const postPercent = (item.post / 5.0) * 100;

              return (
                <div key={item.key} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-slate-800">{item.name}</span>
                    <span className="text-emerald-700 bg-emerald-50 px-2 py-0.2 rounded-md font-mono">
                      +{item.growth.toFixed(1)}% نمو
                    </span>
                  </div>

                  {/* Dual Bar Comparison */}
                  <div className="space-y-1 bg-slate-50 p-2 rounded-xl border border-slate-100">
                    {/* Pre Bar */}
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-400 w-10">
                        {isAr ? 'قبلي' : 'Pre'} {item.pre.toFixed(2)}
                      </span>
                      <div className="flex-1 bg-slate-200 h-2.5 rounded-full overflow-hidden">
                        <div
                          className="bg-slate-400 h-full rounded-full transition-all duration-700"
                          style={{ width: `${prePercent}%` }}
                        />
                      </div>
                    </div>

                    {/* Post Bar */}
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-blue-600 w-10">
                        {isAr ? 'بعدي' : 'Post'} {item.post.toFixed(2)}
                      </span>
                      <div className="flex-1 bg-blue-100 h-3 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${item.bgColor}`}
                          style={{ width: `${postPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Growth Percentage Bar Distribution */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-black text-sm text-slate-900">
                {isAr ? 'نسبة النمو المئوية (%Δ) عبر الكفاءات الأربع' : 'Percentage Growth Rate (%Δ) by Competency'}
              </h3>
              <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs font-bold rounded-lg border border-blue-200">
                Δ = ((Post - Pre) / Pre) × 100%
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-6">
              {isAr
                ? 'رصد معدلات التطور القيادي لدى الطلبة بعد المشاركة في أنشطة المبادرة الميدانية'
                : 'Measurement of behavioral leadership growth rates following field initiative implementation'}
            </p>

            {/* Vertical Columns Visualizer */}
            <div className="grid grid-cols-4 gap-4 items-end h-48 pt-4 px-4 bg-slate-50 rounded-2xl border border-slate-100">
              {chartData.map((item) => {
                const maxGrowth = 80; // scale for visual bar height
                const barHeightPercent = Math.min(100, Math.round((item.growth / maxGrowth) * 100));

                return (
                  <div key={item.key} className="flex flex-col items-center h-full justify-end">
                    <span className="text-xs font-black text-slate-900 mb-1">
                      +{item.growth.toFixed(0)}%
                    </span>
                    <div
                      className="w-full max-w-[48px] rounded-t-xl transition-all duration-700 shadow-xs flex items-center justify-center text-white font-black text-xs"
                      style={{
                        height: `${Math.max(15, barHeightPercent)}%`,
                        backgroundColor: item.color,
                      }}
                    >
                      {item.key}
                    </div>
                    <span className="text-[11px] font-bold text-slate-600 mt-2 truncate max-w-full text-center">
                      {item.key}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-900 text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              {isAr
                ? `حققت المبادرة نمواً قيادياً إجمالياً قدره +${growthTotal.toFixed(1)}% لدى جميع الطلاب المستهدفين.`
                : `The initiative achieved an aggregate leadership growth of +${growthTotal.toFixed(1)}% across target cohorts.`}
            </span>
          </div>
        </div>

      </div>

      {/* 4. DETAILED INDIVIDUAL ROSTER IMPACT TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-black text-sm text-slate-900">
              {isAr ? 'سجل نتائج واستبانات الطلاب التفصيلي' : 'Detailed Student Survey Roster'}
            </h3>
            <p className="text-[11px] text-slate-500">
              {surveys.length} {isAr ? 'طالب خضع للقياس القبلي والبعدي' : 'Students with recorded pre/post assessments'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleExport('xlsx')}
              className="text-xs font-bold text-blue-600 hover:text-blue-800 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isAr ? 'تصدير الجدول' : 'Export Table'}</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right rtl:text-right ltr:text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
              <tr>
                <th className="p-3">#</th>
                <th className="p-3">{isAr ? 'اسم الطالب' : 'Student Name'}</th>
                <th className="p-3">{isAr ? 'الصف' : 'Class'}</th>
                <th className="p-3 text-center">{isAr ? 'K (الوعي)' : 'K'}</th>
                <th className="p-3 text-center">{isAr ? 'A (المبادرة)' : 'A'}</th>
                <th className="p-3 text-center">{isAr ? 'F (التعاون)' : 'F'}</th>
                <th className="p-3 text-center">{isAr ? 'O (الالتزام)' : 'O'}</th>
                <th className="p-3 text-center">{isAr ? 'المتوسط القبلي' : 'Pre Avg'}</th>
                <th className="p-3 text-center">{isAr ? 'المتوسط البعدي' : 'Post Avg'}</th>
                <th className="p-3 text-center">{isAr ? 'نسبة النمو (%Δ)' : 'Growth (%)'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
              {surveys.map((sur, idx) => {
                const growth = sur.preTotal > 0 ? (((sur.postTotal - sur.preTotal) / sur.preTotal) * 100).toFixed(1) : '0';
                const cl = appData.classes.find(c => c.id === sur.classId);

                return (
                  <tr key={sur.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3 text-slate-400 font-mono">{idx + 1}</td>
                    <td className="p-3 font-bold text-slate-900">{sur.studentName}</td>
                    <td className="p-3 text-slate-500">{cl?.name || sur.classId}</td>
                    <td className="p-3 text-center">
                      <span className="text-slate-400">{sur.preK}</span> → <span className="font-bold text-blue-600">{sur.postK}</span>
                    </td>
                    <td className="p-3 text-center">
                      <span className="text-slate-400">{sur.preA}</span> → <span className="font-bold text-emerald-600">{sur.postA}</span>
                    </td>
                    <td className="p-3 text-center">
                      <span className="text-slate-400">{sur.preF}</span> → <span className="font-bold text-amber-600">{sur.postF}</span>
                    </td>
                    <td className="p-3 text-center">
                      <span className="text-slate-400">{sur.preO}</span> → <span className="font-bold text-purple-600">{sur.postO}</span>
                    </td>
                    <td className="p-3 text-center font-bold text-slate-500">{sur.preTotal.toFixed(2)}</td>
                    <td className="p-3 text-center font-bold text-slate-900">{sur.postTotal.toFixed(2)}</td>
                    <td className="p-3 text-center">
                      <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md font-bold font-mono">
                        +{growth}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
