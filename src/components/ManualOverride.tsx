import React, { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  Download,
  Edit2,
  Filter,
  History,
  Plus,
  PlusCircle,
  Search,
  SlidersHorizontal,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { AppData, CompetencyKey, PointLog, Student } from '../types';
import { COMPETENCIES } from '../data/competencies';
import { exportPointLogs } from '../utils/excel';

interface ManualOverrideProps {
  appData: AppData;
  onUpdateData: (updater: (prev: AppData) => AppData) => void;
  isAr: boolean;
}

export const ManualOverride: React.FC<ManualOverrideProps> = ({
  appData,
  onUpdateData,
  isAr,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedComp, setSelectedComp] = useState<string>('all');
  const [selectedClassId, setSelectedClassId] = useState<string>('all');

  // Edit Log State
  const [editingLog, setEditingLog] = useState<PointLog | null>(null);
  const [editPoints, setEditPoints] = useState<number>(1);
  const [editReason, setEditReason] = useState<string>('');
  const [editComp, setEditComp] = useState<CompetencyKey>('K');

  // Manual Add Points Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addStudentId, setAddStudentId] = useState(appData.students[0]?.id || '');
  const [addComp, setAddComp] = useState<CompetencyKey>('K');
  const [addPoints, setAddPoints] = useState<number>(1);
  const [addReason, setAddReason] = useState('');

  const currentTeacher = appData.teachers.find(t => t.id === appData.currentTeacherId);

  // Filter logs
  const filteredLogs = appData.pointLogs.filter(log => {
    const matchesSearch = !searchQuery || log.studentName.toLowerCase().includes(searchQuery.toLowerCase()) || log.reason.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesComp = selectedComp === 'all' || log.competency === selectedComp;
    const matchesClass = selectedClassId === 'all' || log.classId === selectedClassId;
    return matchesSearch && matchesComp && matchesClass;
  });

  // Open Edit Modal
  const handleOpenEdit = (log: PointLog) => {
    setEditingLog(log);
    setEditPoints(log.points);
    setEditReason(log.reason);
    setEditComp(log.competency);
  };

  // Save Edit
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLog) return;

    const diff = editPoints - editingLog.points;
    const oldComp = editingLog.competency;
    const newComp = editComp;

    onUpdateData(prev => {
      // 1. Update Student Points
      const updatedStudents = prev.students.map(s => {
        if (s.id === editingLog.studentId) {
          const newPts = { ...s.points };
          if (oldComp === newComp) {
            newPts[newComp] = Math.max(0, (newPts[newComp] || 0) + diff);
          } else {
            newPts[oldComp] = Math.max(0, (newPts[oldComp] || 0) - editingLog.points);
            newPts[newComp] = (newPts[newComp] || 0) + editPoints;
          }
          newPts.total = newPts.K + newPts.A + newPts.F + newPts.O;
          return { ...s, points: newPts };
        }
        return s;
      });

      // 2. Update Log
      const updatedLogs = prev.pointLogs.map(l => {
        if (l.id === editingLog.id) {
          return {
            ...l,
            points: editPoints,
            competency: newComp,
            reason: editReason.trim() || 'تعديل يدوي مصحح',
            type: 'manual_override' as const,
          };
        }
        return l;
      });

      return {
        ...prev,
        students: updatedStudents,
        pointLogs: updatedLogs,
      };
    });

    setEditingLog(null);
  };

  // Delete Log (Auto-revert points)
  const handleDeleteLog = (log: PointLog) => {
    const confirmMsg = isAr
      ? `هل أنت متأكد من حذف هذه العملية؟ سيتم خصم (${log.points} نقاط في ${log.competency}) من الطالب ${log.studentName}.`
      : `Are you sure you want to delete this log? This will deduct ${log.points} points (${log.competency}) from ${log.studentName}.`;

    if (window.confirm(confirmMsg)) {
      onUpdateData(prev => {
        const updatedStudents = prev.students.map(s => {
          if (s.id === log.studentId) {
            const newCompPts = Math.max(0, (s.points[log.competency] || 0) - log.points);
            const newTotal = Math.max(0, s.points.total - log.points);
            return {
              ...s,
              points: {
                ...s.points,
                [log.competency]: newCompPts,
                total: newTotal,
              },
            };
          }
          return s;
        });

        const updatedLogs = prev.pointLogs.filter(l => l.id !== log.id);

        return {
          ...prev,
          students: updatedStudents,
          pointLogs: updatedLogs,
        };
      });
    }
  };

  // Manual Add Entry
  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const student = appData.students.find(s => s.id === addStudentId);
    if (!student) return;

    const newLogId = `log-${Date.now()}`;
    const reason = addReason.trim() || (isAr ? 'إضافة وتصحيح رصيد يدوي' : 'Manual adjustment');

    onUpdateData(prev => {
      const updatedStudents = prev.students.map(s => {
        if (s.id === addStudentId) {
          const currentPts = s.points[addComp] || 0;
          return {
            ...s,
            points: {
              ...s.points,
              [addComp]: currentPts + addPoints,
              total: s.points.total + addPoints,
            },
          };
        }
        return s;
      });

      const newLog: PointLog = {
        id: newLogId,
        studentId: student.id,
        studentName: student.name,
        classId: student.classId,
        teamId: student.teamId,
        competency: addComp,
        points: addPoints,
        reason,
        timestamp: new Date().toISOString(),
        teacherId: currentTeacher?.id || 'teacher-1',
        teacherName: currentTeacher?.name || 'المعلم',
        type: 'manual_override',
      };

      return {
        ...prev,
        students: updatedStudents,
        pointLogs: [newLog, ...prev.pointLogs],
      };
    });

    setIsAddModalOpen(false);
    setAddReason('');
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Top Controls Banner */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black text-slate-900">
              {isAr ? 'سجل العمليات والتحكم اليدوي (Manual Override)' : 'Point Audit Log & Manual Override'}
            </h2>
            <span className="px-2.5 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold rounded-full flex items-center gap-1">
              <SlidersHorizontal className="w-3 h-3" />
              <span>{isAr ? 'مرونة وتعديل فوري' : 'Direct Edit Access'}</span>
            </span>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-1">
            {isAr
              ? 'تتبع تاريخ منح النقاط، تعديل الأخطاء، حذف الإدخالات الخاطئة، وإضافة رصيد يدوي مصحح'
              : 'Audit full transaction logs, correct mistaken entries, delete erroneous records, or inject points manually.'}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{isAr ? 'إضافة نقاط يدوياً / تصحيح' : 'Manual Point Entry'}</span>
          </button>

          <button
            onClick={() => exportPointLogs(appData.pointLogs)}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-slate-300 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{isAr ? 'تصدير السجل الكامل' : 'Export Logs'}</span>
          </button>
        </div>
      </div>

      {/* 2. Filters */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Search Input */}
          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 rtl:right-3 rtl:left-auto ltr:left-3 ltr:right-auto top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isAr ? 'بحث باسم الطالب أو السبب...' : 'Search student or note...'}
              className="w-full pr-9 rtl:pr-9 rtl:pl-3 ltr:pl-9 ltr:pr-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Competency Filter */}
          <select
            value={selectedComp}
            onChange={(e) => setSelectedComp(e.target.value)}
            className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="all">{isAr ? 'جميع الكفاءات (K, A, F, O)' : 'All Competencies'}</option>
            <option value="K">K - المعرفة والوعي</option>
            <option value="A">A - الشجاعة والمبادرة</option>
            <option value="F">F - التعاون والرفقة</option>
            <option value="O">O - الالتزام والمسؤولية</option>
          </select>
        </div>

        {/* Class Filter */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <label className="text-xs font-bold text-slate-600">
            {isAr ? 'الصف:' : 'Class:'}
          </label>
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="all">{isAr ? 'جميع الصفوف' : 'All Classes'}</option>
            {appData.classes.map(c => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 3. LOGS AUDIT TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-black text-sm text-slate-900">
            {isAr ? 'سجل العمليات الميدانية المرصودة' : 'Recorded Point Transaction Logs'}
          </h3>
          <span className="text-xs text-slate-500 font-bold">
            {filteredLogs.length} {isAr ? 'عملية' : 'Transactions'}
          </span>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            {isAr ? 'لا توجد سجلات تطابق البحث المحدد.' : 'No point logs match your search filters.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right rtl:text-right ltr:text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
                <tr>
                  <th className="p-3">#</th>
                  <th className="p-3">{isAr ? 'التاريخ والوقت' : 'Date & Time'}</th>
                  <th className="p-3">{isAr ? 'اسم الطالب' : 'Student'}</th>
                  <th className="p-3">{isAr ? 'الصف / الفريق' : 'Class / Team'}</th>
                  <th className="p-3 text-center">{isAr ? 'الكفاءة' : 'Competency'}</th>
                  <th className="p-3 text-center">{isAr ? 'النقاط' : 'Points'}</th>
                  <th className="p-3">{isAr ? 'سبب المنح والسلوك' : 'Reason'}</th>
                  <th className="p-3">{isAr ? 'المعلم' : 'Teacher'}</th>
                  <th className="p-3 text-center">{isAr ? 'إجراءات التعديل' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                {filteredLogs.map((log, idx) => {
                  const comp = COMPETENCIES[log.competency];
                  const team = appData.teams.find(t => t.id === log.teamId);
                  const cl = appData.classes.find(c => c.id === log.classId);

                  return (
                    <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-3 text-slate-400 font-mono">{idx + 1}</td>
                      <td className="p-3 text-slate-500 whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleString('ar-QA', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="p-3 font-bold text-slate-900">{log.studentName}</td>
                      <td className="p-3 text-slate-600">
                        <div>{cl?.name || log.classId}</div>
                        {team && <div className="text-[10px] text-slate-400">{team.name}</div>}
                      </td>
                      <td className="p-3 text-center">
                        <span
                          className="inline-block px-2.5 py-0.5 rounded-md text-white font-black text-[11px]"
                          style={{ backgroundColor: comp?.color || '#2563eb' }}
                        >
                          {log.competency}
                        </span>
                      </td>
                      <td className="p-3 text-center font-black">
                        <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                          +{log.points}
                        </span>
                      </td>
                      <td className="p-3 text-slate-700 max-w-xs">
                        <div className="line-clamp-1">{log.reason}</div>
                        {log.type === 'team_bulk' && (
                          <span className="text-[10px] text-blue-600 font-bold">
                            {isAr ? 'منح جماعي للفريق' : 'Team Bulk'}
                          </span>
                        )}
                        {log.type === 'manual_override' && (
                          <span className="text-[10px] text-amber-600 font-bold">
                            {isAr ? 'تعديل يدوي' : 'Manual Override'}
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-slate-500">{log.teacherName}</td>
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {/* Edit Button */}
                          <button
                            onClick={() => handleOpenEdit(log)}
                            className="p-1.5 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors cursor-pointer"
                            title={isAr ? 'تعديل النقاط والسبب' : 'Edit point entry'}
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          {/* Delete Button */}
                          <button
                            onClick={() => handleDeleteLog(log)}
                            className="p-1.5 hover:bg-rose-50 text-rose-600 rounded-lg transition-colors cursor-pointer"
                            title={isAr ? 'حذف هذه النقطة وإلغاء أثرها' : 'Delete log and revert points'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 4. EDIT LOG MODAL */}
      {editingLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
            <div className="bg-slate-900 p-5 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Edit2 className="w-5 h-5 text-blue-400" />
                <div>
                  <h3 className="font-bold text-sm">
                    {isAr ? 'تعديل سجل النقطة يدوياً' : 'Edit Point Transaction'}
                  </h3>
                  <p className="text-[11px] text-slate-400">{editingLog.studentName}</p>
                </div>
              </div>
              <button
                onClick={() => setEditingLog(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
              
              {/* Competency Switcher */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {isAr ? 'الكفاءة المستهدفة:' : 'Competency:'}
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(['K', 'A', 'F', 'O'] as CompetencyKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setEditComp(key)}
                      className={`py-2 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                        editComp === key
                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {key}
                    </button>
                  ))}
                </div>
              </div>

              {/* Points Count */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isAr ? 'عدد النقاط:' : 'Points Count:'}
                </label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  required
                  value={editPoints}
                  onChange={(e) => setEditPoints(parseInt(e.target.value) || 1)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 font-bold"
                />
              </div>

              {/* Reason */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isAr ? 'سبب المنح والتصحيح:' : 'Reason / Note:'}
                </label>
                <input
                  type="text"
                  required
                  value={editReason}
                  onChange={(e) => setEditReason(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingLog(null)}
                  className="flex-1 py-2 border border-slate-300 rounded-xl text-slate-700 font-bold text-xs hover:bg-slate-50 cursor-pointer"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="flex-2 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs shadow-xs cursor-pointer"
                >
                  {isAr ? 'حفظ التعديل' : 'Save Changes'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* 5. MANUAL ADD POINTS MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
            <div className="bg-gradient-to-r from-blue-700 to-indigo-800 p-5 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <PlusCircle className="w-5 h-5 text-white" />
                <div>
                  <h3 className="font-bold text-sm">
                    {isAr ? 'إضافة نقاط يدوية / تصحيح رصيد' : 'Manual Point Injection'}
                  </h3>
                  <p className="text-[11px] text-blue-200">
                    {isAr ? 'إمكانية إضافة نقاط مباشرة لأي طالب' : 'Add custom points to any student'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg text-white/80 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleManualAdd} className="p-6 space-y-4">
              
              {/* Select Student */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isAr ? 'اختر الطالب:' : 'Select Student:'}
                </label>
                <select
                  value={addStudentId}
                  onChange={(e) => setAddStudentId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                  {appData.students.map(s => {
                    const cl = appData.classes.find(c => c.id === s.classId);
                    return (
                      <option key={s.id} value={s.id}>
                        {s.name} ({cl?.name || s.classId})
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Competency Switcher */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {isAr ? 'الكفاءة المستهدفة:' : 'Competency:'}
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(['K', 'A', 'F', 'O'] as CompetencyKey[]).map((key) => {
                    const c = COMPETENCIES[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setAddComp(key)}
                        className={`py-2 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                          addComp === key
                            ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {key}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Points Amount */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isAr ? 'عدد النقاط الممنوحة:' : 'Points Amount:'}
                </label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  required
                  value={addPoints}
                  onChange={(e) => setAddPoints(parseInt(e.target.value) || 1)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm font-black focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Reason */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isAr ? 'سبب الإضافة والتصحيح:' : 'Reason / Note:'}
                </label>
                <input
                  type="text"
                  required
                  value={addReason}
                  onChange={(e) => setAddReason(e.target.value)}
                  placeholder={isAr ? 'مثال: تصحيح خلل تقني أو مهمة خاصة...' : 'e.g. System correction or special task...'}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 py-2 border border-slate-300 rounded-xl text-slate-700 font-bold text-xs hover:bg-slate-50 cursor-pointer"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="flex-2 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs shadow-xs cursor-pointer"
                >
                  {isAr ? 'تأكيد الإضافة' : 'Confirm Entry'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
