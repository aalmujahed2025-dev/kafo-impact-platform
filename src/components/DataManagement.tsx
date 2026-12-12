import React, { useState, useRef } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Download,
  FileSpreadsheet,
  FileText,
  FileUp,
  FolderDown,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Upload,
} from 'lucide-react';
import { AppData, Student, SurveyScore } from '../types';
import {
  downloadStudentRosterTemplate,
  downloadSurveyScoresTemplate,
  exportPointLogs,
  exportStudentScores,
  exportSurveyImpact,
  parseExcelOrCsv,
} from '../utils/excel';
import { downloadJsonBackup, resetAppData } from '../utils/storage';

interface DataManagementProps {
  appData: AppData;
  onUpdateData: (updater: (prev: AppData) => AppData) => void;
  isAr: boolean;
}

export const DataManagement: React.FC<DataManagementProps> = ({
  appData,
  onUpdateData,
  isAr,
}) => {
  const [activeImportType, setActiveImportType] = useState<'roster' | 'surveys'>('roster');
  const [importStatus, setImportStatus] = useState<{
    type: 'idle' | 'loading' | 'success' | 'error';
    message: string;
    count?: number;
  }>({ type: 'idle', message: '' });

  const [previewRows, setPreviewRows] = useState<Record<string, unknown>[]>([]);
  const [pendingParsedData, setPendingParsedData] = useState<Record<string, unknown>[] | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const jsonBackupInputRef = useRef<HTMLInputElement | null>(null);

  // File Upload Handler
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportStatus({ type: 'loading', message: isAr ? 'جاري قراءة وتحليل الملف...' : 'Parsing file...' });

    try {
      const rows = await parseExcelOrCsv(file);
      if (!rows || rows.length === 0) {
        setImportStatus({ type: 'error', message: isAr ? 'الملف فارغ أو غير متوافق' : 'File is empty or invalid' });
        return;
      }

      setPendingParsedData(rows);
      setPreviewRows(rows.slice(0, 5));
      setImportStatus({
        type: 'idle',
        message: isAr
          ? `تم قراءة ${rows.length} صف. راجع المعاينة أدناه ثم اضغط "تأكيد الاستيراد".`
          : `Parsed ${rows.length} rows. Review preview below then click "Confirm Import".`,
        count: rows.length,
      });
    } catch (err) {
      console.error(err);
      setImportStatus({ type: 'error', message: isAr ? 'حدث خطأ أثناء معالجة الملف' : 'Error parsing file' });
    }
  };

  // Confirm Import Application
  const handleApplyImport = () => {
    if (!pendingParsedData || pendingParsedData.length === 0) return;

    if (activeImportType === 'roster') {
      // Import Students
      const newStudents: Student[] = [];

      pendingParsedData.forEach((row, idx) => {
        const name = (row['اسم الطالب'] || row['الاسم'] || row['Name'] || row['name'] || `طالب ${idx + 1}`) as string;
        const code = (row['كود الطالب'] || row['الرقم الأكاديمي'] || row['ID'] || `KAFO-${Date.now().toString().slice(-4)}-${idx + 1}`) as string;
        const teamName = (row['اسم الفريق'] || row['الفريق'] || row['Team']) as string;
        const className = (row['الصف'] || row['الصف الدراسي'] || row['Class']) as string;

        // find or match team
        let matchedTeam = appData.teams.find(t => t.name.includes(teamName || ''));
        if (!matchedTeam) matchedTeam = appData.teams[0];

        // find or match class
        let matchedClass = appData.classes.find(c => c.name.includes(className || ''));
        if (!matchedClass) matchedClass = appData.classes[0];

        newStudents.push({
          id: `std-imp-${Date.now()}-${idx}`,
          studentIdNumber: code,
          name: name.trim(),
          classId: matchedClass?.id || 'cls-7a',
          teamId: matchedTeam?.id || 'team-fazaa',
          points: { K: 0, A: 0, F: 0, O: 0, total: 0 },
        });
      });

      onUpdateData(prev => ({
        ...prev,
        students: [...prev.students, ...newStudents],
      }));

      setImportStatus({
        type: 'success',
        message: isAr
          ? `تم استيراد ${newStudents.length} طالب بنجاح وإضافتهم للمنصة!`
          : `Successfully imported ${newStudents.length} students!`,
        count: newStudents.length,
      });
    } else {
      // Import Survey Scores
      const newSurveys: SurveyScore[] = [];

      pendingParsedData.forEach((row, idx) => {
        const studentName = (row['اسم الطالب'] || row['الاسم'] || row['Name']) as string;
        const studentCode = (row['كود الطالب'] || row['ID']) as string;

        const preK = parseFloat(String(row['قبلي_K_الوعي'] || row['Pre_K'] || row['preK'] || 2.5));
        const preA = parseFloat(String(row['قبلي_A_المبادرة'] || row['Pre_A'] || row['preA'] || 2.5));
        const preF = parseFloat(String(row['قبلي_F_التعاون'] || row['Pre_F'] || row['preF'] || 2.5));
        const preO = parseFloat(String(row['قبلي_O_الالتزام'] || row['Pre_O'] || row['preO'] || 2.5));
        const preTotal = (preK + preA + preF + preO) / 4;

        const postK = parseFloat(String(row['بعدي_K_الوعي'] || row['Post_K'] || row['postK'] || 4.2));
        const postA = parseFloat(String(row['بعدي_A_المبادرة'] || row['Post_A'] || row['postA'] || 4.4));
        const postF = parseFloat(String(row['بعدي_F_التعاون'] || row['Post_F'] || row['postF'] || 4.5));
        const postO = parseFloat(String(row['بعدي_O_الالتزام'] || row['Post_O'] || row['postO'] || 4.3));
        const postTotal = (postK + postA + postF + postO) / 4;

        // match existing student
        const matchedStudent = appData.students.find(s => 
          (studentCode && s.studentIdNumber.toLowerCase() === studentCode.toLowerCase()) ||
          (studentName && s.name.includes(studentName))
        );

        newSurveys.push({
          id: `sur-imp-${Date.now()}-${idx}`,
          studentId: matchedStudent?.id || `std-${idx}`,
          studentName: matchedStudent?.name || studentName || `طالب ${idx + 1}`,
          classId: matchedStudent?.classId || 'cls-7a',
          preK,
          preA,
          preF,
          preO,
          preTotal: parseFloat(preTotal.toFixed(2)),
          postK,
          postA,
          postF,
          postO,
          postTotal: parseFloat(postTotal.toFixed(2)),
          submittedAt: new Date().toISOString(),
        });
      });

      onUpdateData(prev => ({
        ...prev,
        surveyScores: [...prev.surveyScores, ...newSurveys],
      }));

      setImportStatus({
        type: 'success',
        message: isAr
          ? `تم استيراد نتائج ${newSurveys.length} استبانة قبلية وبعدية وتحديث مؤشرات الأثر!`
          : `Successfully imported ${newSurveys.length} pre/post survey scores!`,
        count: newSurveys.length,
      });
    }

    setPendingParsedData(null);
    setPreviewRows([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Restore JSON Backup
  const handleRestoreJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.students && parsed.classes) {
          onUpdateData(() => parsed);
          alert(isAr ? 'تم استعادة النسخة الاحتياطية بنجاح!' : 'Backup restored successfully!');
        }
      } catch (err) {
        alert(isAr ? 'الملف غير صالح كنسخة احتياطية' : 'Invalid backup JSON file');
      }
    };
    reader.readAsText(file);
  };

  // Reset to Demo
  const handleResetData = () => {
    if (window.confirm(isAr ? 'هل أنت متأكد من إعادة ضبط البيانات للبيانات التجريبية الأولية؟' : 'Reset all data to initial demo state?')) {
      const reset = resetAppData();
      onUpdateData(() => reset);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Header Banner */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black text-slate-900">
              {isAr ? 'إدارة البيانات والاستيراد والتصدير' : 'Data Management & Excel Import/Export'}
            </h2>
            <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold rounded-full flex items-center gap-1">
              <Database className="w-3 h-3" />
              <span>Excel & CSV</span>
            </span>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-1">
            {isAr
              ? 'استيراد قوائم الطلاب والاستبانات وتصدير تقارير الأثر وسجلات النقاط بكل سهولة'
              : 'Seamlessly import student rosters and survey results, and export comprehensive performance reports.'}
          </p>
        </div>

        {/* Global JSON Backup & Reset */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => downloadJsonBackup(appData)}
            className="px-3.5 py-2 bg-slate-900 text-white hover:bg-slate-800 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <FolderDown className="w-3.5 h-3.5 text-amber-400" />
            <span>{isAr ? 'نسخة احتياطية (JSON)' : 'Backup Data'}</span>
          </button>

          <button
            onClick={() => jsonBackupInputRef.current?.click()}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-slate-300 transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{isAr ? 'استعادة نسخة' : 'Restore'}</span>
          </button>
          <input
            type="file"
            ref={jsonBackupInputRef}
            onChange={handleRestoreJson}
            accept=".json"
            className="hidden"
          />

          <button
            onClick={handleResetData}
            className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-rose-200 transition-colors cursor-pointer"
            title={isAr ? 'استعادة البيانات التجريبية الأولية' : 'Reset to sample data'}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isAr ? 'إعادة ضبط' : 'Reset'}</span>
          </button>
        </div>
      </div>

      {/* 2. EXPORT SUITE SECTION */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
        <h3 className="font-black text-sm text-slate-900 mb-1 flex items-center gap-2">
          <Download className="w-4 h-4 text-emerald-600" />
          <span>{isAr ? 'مركز تصدير التقارير وسجلات النقاط (Export Center)' : 'Export Reports & Logs'}</span>
        </h3>
        <p className="text-xs text-slate-500 mb-4">
          {isAr
            ? 'تصدير فوري لكافة البيانات بصيغة Excel أو CSV متوافقة مع الأنظمة المدرسية والإدارية:'
            : 'Download ready-to-use Excel and CSV reports anytime:'}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Export 1: Student Points Summary */}
          <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between">
            <div>
              <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold mb-2">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-slate-900">
                {isAr ? 'سجل درجات ونقاط الطلاب' : 'Student Points Summary'}
              </h4>
              <p className="text-[11px] text-slate-500 mt-1">
                {isAr ? 'قائمة كاملة بالطلاب ومجموع نقاط K, A, F, O والفرق' : 'All students with detailed K, A, F, O points totals'}
              </p>
            </div>
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => exportStudentScores(appData.students, appData.classes, appData.teams, 'xlsx')}
                className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
              >
                Excel (.xlsx)
              </button>
              <button
                onClick={() => exportStudentScores(appData.students, appData.classes, appData.teams, 'csv')}
                className="px-2.5 py-1.5 bg-white border border-slate-300 text-slate-700 rounded-lg text-xs font-bold hover:bg-slate-100 transition-colors cursor-pointer"
              >
                CSV
              </button>
            </div>
          </div>

          {/* Export 2: Raw Point Activity Logs */}
          <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between">
            <div>
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold mb-2">
                <FileText className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-slate-900">
                {isAr ? 'سجل العمليات الميداني المفصل' : 'Raw Point Transaction Logs'}
              </h4>
              <p className="text-[11px] text-slate-500 mt-1">
                {isAr ? 'تاريخ وساعة كل نقطة، المعلم، الطالب، والسلوك المعزز' : 'Complete audit trail with timestamps, teacher & notes'}
              </p>
            </div>
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => exportPointLogs(appData.pointLogs, 'xlsx')}
                className="flex-1 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
              >
                Excel (.xlsx)
              </button>
              <button
                onClick={() => exportPointLogs(appData.pointLogs, 'csv')}
                className="px-2.5 py-1.5 bg-white border border-slate-300 text-slate-700 rounded-lg text-xs font-bold hover:bg-slate-100 transition-colors cursor-pointer"
              >
                CSV
              </button>
            </div>
          </div>

          {/* Export 3: Pre vs Post Survey Impact Report */}
          <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between">
            <div>
              <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold mb-2">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-slate-900">
                {isAr ? 'تقرير قياس الأثر القبلي والبعدي' : 'Pre/Post Impact Report'}
              </h4>
              <p className="text-[11px] text-slate-500 mt-1">
                {isAr ? 'مقارنات درجات الاستبانات ونسب النمو (%Δ) لكل طالب' : 'Survey scores comparison with individual growth rates'}
              </p>
            </div>
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => exportSurveyImpact(appData.surveyScores, appData.classes, 'xlsx')}
                className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
              >
                Excel (.xlsx)
              </button>
              <button
                onClick={() => exportSurveyImpact(appData.surveyScores, appData.classes, 'csv')}
                className="px-2.5 py-1.5 bg-white border border-slate-300 text-slate-700 rounded-lg text-xs font-bold hover:bg-slate-100 transition-colors cursor-pointer"
              >
                CSV
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* 3. IMPORT DATA SECTION */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-black text-sm text-slate-900 flex items-center gap-2">
              <Upload className="w-4 h-4 text-blue-600" />
              <span>{isAr ? 'استيراد البيانات من ملفات Excel و CSV' : 'Import from Excel / CSV'}</span>
            </h3>
            <p className="text-xs text-slate-500">
              {isAr ? 'ارفع ملف إكسل لإضافة صفوف وطلاب جدد أو تحديث نتائج الاستبانات' : 'Upload an Excel or CSV file to add students or survey results'}
            </p>
          </div>

          {/* Download Sample Templates */}
          <div className="flex items-center gap-2">
            <button
              onClick={downloadStudentRosterTemplate}
              className="px-3 py-1.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-xl text-xs font-bold flex items-center gap-1.5 hover:bg-blue-100 transition-colors cursor-pointer"
            >
              <Download className="w-3 h-3" />
              <span>{isAr ? 'نموذج إكسل للطلاب' : 'Roster Template'}</span>
            </button>

            <button
              onClick={downloadSurveyScoresTemplate}
              className="px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-1.5 hover:bg-emerald-100 transition-colors cursor-pointer"
            >
              <Download className="w-3 h-3" />
              <span>{isAr ? 'نموذج إكسل للاستبانات' : 'Survey Template'}</span>
            </button>
          </div>
        </div>

        {/* Import Type Selector */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => {
              setActiveImportType('roster');
              setPendingParsedData(null);
              setPreviewRows([]);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              activeImportType === 'roster'
                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {isAr ? '1. استيراد قوائم الطلاب والصفوف' : '1. Import Student Rosters'}
          </button>
          <button
            onClick={() => {
              setActiveImportType('surveys');
              setPendingParsedData(null);
              setPreviewRows([]);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              activeImportType === 'surveys'
                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {isAr ? '2. استيراد درجات الاستبانات القبلية والبعدية' : '2. Import Pre/Post Survey Scores'}
          </button>
        </div>

        {/* Drag and Drop Zone */}
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-slate-300 hover:border-blue-500 bg-slate-50/70 hover:bg-blue-50/30 p-8 rounded-2xl text-center cursor-pointer transition-colors"
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".xlsx, .xls, .csv"
            className="hidden"
          />
          <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center mx-auto mb-3">
            <FileUp className="w-6 h-6" />
          </div>
          <div className="text-sm font-bold text-slate-900">
            {isAr ? 'اسحب ملف Excel أو CSV وأفلته هنا، أو اضغط للتصفح' : 'Drag & drop Excel or CSV here, or click to browse'}
          </div>
          <p className="text-xs text-slate-400 mt-1">
            {isAr ? 'يدعم صيغ .xlsx و .xls و .csv (يمكنك استخدام النماذج الجاهزة أعلاه)' : 'Supports .xlsx, .xls, .csv formats'}
          </p>
        </div>

        {/* Status Alert */}
        {importStatus.message && (
          <div
            className={`mt-4 p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${
              importStatus.type === 'error'
                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                : importStatus.type === 'success'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-blue-50 text-blue-700 border border-blue-200'
            }`}
          >
            {importStatus.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : importStatus.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <RefreshCw className="w-4 h-4 shrink-0 animate-spin" />
            )}
            <span>{importStatus.message}</span>
          </div>
        )}

        {/* Preview Table & Confirm Button */}
        {previewRows.length > 0 && (
          <div className="mt-5 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black text-slate-800">
                {isAr ? 'معاينة أول 5 أسطر من الملف:' : 'File Preview (First 5 rows):'}
              </h4>
              <button
                onClick={handleApplyImport}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md shadow-emerald-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isAr ? `تأكيد استيراد (${pendingParsedData?.length || 0}) سجل` : 'Confirm Import'}</span>
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-right rtl:text-right ltr:text-left text-[11px]">
                <thead className="bg-slate-100 text-slate-700 font-bold">
                  <tr>
                    {Object.keys(previewRows[0]).map((col) => (
                      <th key={col} className="p-2 border-b border-slate-200">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800">
                  {previewRows.map((row, i) => (
                    <tr key={i} className="hover:bg-slate-50">
                      {Object.values(row).map((val, j) => (
                        <td key={j} className="p-2">
                          {String(val)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

    </div>
  );
};
