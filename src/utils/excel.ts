import * as XLSX from 'xlsx';
import { AppData, Student, PointLog, SurveyScore, ClassGroup, Team } from '../types';

export interface ParseResult<T> {
  success: boolean;
  data: T[];
  errors: string[];
  message: string;
}

// 1. Export Student Scores to Excel / CSV
export function exportStudentScores(students: Student[], classes: ClassGroup[], teams: Team[], format: 'xlsx' | 'csv' = 'xlsx') {
  const classMap = new Map(classes.map(c => [c.id, c.name]));
  const teamMap = new Map(teams.map(t => [t.id, t.name]));

  const rows = students.map((s, idx) => ({
    'الرقم': idx + 1,
    'رقم الطالب / الكود': s.studentIdNumber || s.id,
    'اسم الطالب': s.name,
    'الصف الدراسي': classMap.get(s.classId) || s.classId,
    'الفريق التنافسي': teamMap.get(s.teamId) || 'بدون فريق',
    'نقاط المعرفة والوعي (K)': s.points.K,
    'نقاط الشجاعة والمبادرة (A)': s.points.A,
    'نقاط التعاون والرفقة (F)': s.points.F,
    'نقاط الالتزام والمسؤولية (O)': s.points.O,
    'المجموع الكلي لنقاط كفو': s.points.total,
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'سجل نقاط كفو');

  const fileName = `بصمة_كفو_سجل_النقاط_${new Date().toISOString().slice(0, 10)}.${format}`;
  XLSX.writeFile(workbook, fileName, { bookType: format });
}

// 2. Export Raw Point Logs (Activity history)
export function exportPointLogs(logs: PointLog[], format: 'xlsx' | 'csv' = 'xlsx') {
  const compNames: Record<string, string> = {
    K: 'K - المعرفة والوعي',
    A: 'A - الشجاعة والمبادرة',
    F: 'F - التعاون والرفقة',
    O: 'O - الالتزام والمسؤولية',
  };

  const rows = logs.map((log, idx) => ({
    'الرقم': idx + 1,
    'التاريخ والوقت': new Date(log.timestamp).toLocaleString('ar-QA'),
    'اسم الطالب': log.studentName,
    'الكفاءة القيادية': compNames[log.competency] || log.competency,
    'النقاط الممنوحة': log.points,
    'سبب المنح / السلوك المعزز': log.reason || 'رصد سريع',
    'المعلم المانح': log.teacherName,
    'نوع العملية': log.type === 'team_bulk' ? 'منح جماعي للفريق' : log.type === 'manual_override' ? 'تعديل يدوي' : 'منح فردي',
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'سجل العمليات التفصيلي');

  const fileName = `بصمة_كفو_سجل_العمليات_${new Date().toISOString().slice(0, 10)}.${format}`;
  XLSX.writeFile(workbook, fileName, { bookType: format });
}

// 3. Export Survey Impact Report (Pre vs Post with Growth)
export function exportSurveyImpact(surveys: SurveyScore[], classes: ClassGroup[], format: 'xlsx' | 'csv' = 'xlsx') {
  const classMap = new Map(classes.map(c => [c.id, c.name]));

  const rows = surveys.map((sur, idx) => {
    const growthK = sur.preK > 0 ? (((sur.postK - sur.preK) / sur.preK) * 100).toFixed(1) : '0';
    const growthA = sur.preA > 0 ? (((sur.postA - sur.preA) / sur.preA) * 100).toFixed(1) : '0';
    const growthF = sur.preF > 0 ? (((sur.postF - sur.preF) / sur.preF) * 100).toFixed(1) : '0';
    const growthO = sur.preO > 0 ? (((sur.postO - sur.preO) / sur.preO) * 100).toFixed(1) : '0';
    const growthTotal = sur.preTotal > 0 ? (((sur.postTotal - sur.preTotal) / sur.preTotal) * 100).toFixed(1) : '0';

    return {
      'الرقم': idx + 1,
      'اسم الطالب': sur.studentName,
      'الصف الدراسي': classMap.get(sur.classId) || sur.classId,
      'قبلي K': sur.preK,
      'بعدي K': sur.postK,
      'نمو K (%)': `${growthK}%`,
      'قبلي A': sur.preA,
      'بعدي A': sur.postA,
      'نمو A (%)': `${growthA}%`,
      'قبلي F': sur.preF,
      'بعدي F': sur.postF,
      'نمو F (%)': `${growthF}%`,
      'قبلي O': sur.preO,
      'بعدي O': sur.postO,
      'نمو O (%)': `${growthO}%`,
      'المتوسط القبلي الإجمالي': sur.preTotal,
      'المتوسط البعدي الإجمالي': sur.postTotal,
      'إجمالي نسبة النمو (%)': `${growthTotal}%`,
    };
  });

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'تقرير مقارنة الأثر');

  const fileName = `بصمة_كفو_تقرير_الأثر_القبلي_والبعدي_${new Date().toISOString().slice(0, 10)}.${format}`;
  XLSX.writeFile(workbook, fileName, { bookType: format });
}

// 4. Download Sample Import Templates
export function downloadStudentRosterTemplate() {
  const sampleData = [
    {
      'كود الطالب': 'KAFO-7A-101',
      'اسم الطالب': 'محمد خالد السويدي',
      'الصف': 'الصف السابع (أ)',
      'اسم الفريق': 'فريق الفزعة',
      'النوع': 'ذكر',
    },
    {
      'كود الطالب': 'KAFO-7A-102',
      'اسم الطالب': 'عبدالرحمن يوسف المناعي',
      'الصف': 'الصف السابع (أ)',
      'اسم الفريق': 'فريق العزوة',
      'النوع': 'ذكر',
    },
    {
      'كود الطالب': 'KAFO-7A-103',
      'اسم الطالب': 'فهد راشد الخاطر',
      'الصف': 'الصف السابع (أ)',
      'اسم الفريق': 'فريق السناع',
      'النوع': 'ذكر',
    },
    {
      'كود الطالب': 'KAFO-7A-104',
      'اسم الطالب': 'سلطان حمد النعيمي',
      'الصف': 'الصف السابع (أ)',
      'اسم الفريق': 'فريق النشامى',
      'النوع': 'ذكر',
    },
  ];

  const ws = XLSX.utils.json_to_sheet(sampleData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'نموذج استيراد الطلاب');
  XLSX.writeFile(wb, 'نموذج_استيراد_الطلاب_بصمة_كفو.xlsx');
}

export function downloadSurveyScoresTemplate() {
  const sampleData = [
    {
      'كود الطالب': 'KAFO-7A-101',
      'اسم الطالب': 'محمد خالد السويدي',
      'الصف': 'الصف السابع (أ)',
      'قبلي_K_الوعي': 2.8,
      'قبلي_A_المبادرة': 3.0,
      'قبلي_F_التعاون': 3.1,
      'قبلي_O_الالتزام': 2.9,
      'بعدي_K_الوعي': 4.5,
      'بعدي_A_المبادرة': 4.7,
      'بعدي_F_التعاون': 4.8,
      'بعدي_O_الالتزام': 4.6,
    },
    {
      'كود الطالب': 'KAFO-7A-102',
      'اسم الطالب': 'عبدالرحمن يوسف المناعي',
      'الصف': 'الصف السابع (أ)',
      'قبلي_K_الوعي': 2.5,
      'قبلي_A_المبادرة': 2.7,
      'قبلي_F_التعاون': 2.9,
      'قبلي_O_الالتزام': 2.8,
      'بعدي_K_الوعي': 4.2,
      'بعدي_A_المبادرة': 4.4,
      'بعدي_F_التعاون': 4.5,
      'بعدي_O_الالتزام': 4.3,
    },
  ];

  const ws = XLSX.utils.json_to_sheet(sampleData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'نموذج الاستبانات القبلية والبعدية');
  XLSX.writeFile(wb, 'نموذج_استيراد_الاستبانات_بصمة_كفو.xlsx');
}

// 5. Generic Excel Export
export function exportExcel(data: Record<string, unknown>[], filename: string = 'export') {
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'البيانات');
  XLSX.writeFile(wb, `${filename}_${new Date().toISOString().slice(0, 10)}.xlsx`);
}

// 6. Parse uploaded file buffer or array buffer to JSON
export async function parseExcelOrCsv(file: File): Promise<Record<string, unknown>[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, { defval: '' });
        resolve(json);
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
}
