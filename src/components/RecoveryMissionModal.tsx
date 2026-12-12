import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, ShieldAlert, Sparkles, X } from 'lucide-react';
import { COMPETENCIES, RECOVERY_MISSION_SUGGESTIONS } from '../data/competencies';
import { CompetencyKey, RecoveryMission, Student } from '../types';

interface RecoveryMissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
  onCreateMission: (
    student: Student,
    competency: CompetencyKey,
    note: string,
    missionText: string
  ) => void;
  onCompleteMission: (student: Student, mission: RecoveryMission) => void;
}

export const RecoveryMissionModal: React.FC<RecoveryMissionModalProps> = ({
  isOpen,
  onClose,
  student,
  onCreateMission,
  onCompleteMission,
}) => {
  const [selectedComp, setSelectedComp] = useState<CompetencyKey>('O');
  const [note, setNote] = useState('');
  const [missionText, setMissionText] = useState('');

  if (!isOpen || !student) return null;

  const activeMissions = (student.activeRecoveryMissions || []).filter(m => m.status === 'active');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!missionText.trim()) return;
    onCreateMission(
      student,
      selectedComp,
      note.trim() || 'ملاحظة سلوكية تحتاج تصحيحاً إيجابياً',
      missionText.trim()
    );
    setNote('');
    setMissionText('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-[#E5DDD5]">
        {/* Header */}
        <div className="bg-[#7A2035] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
              <RotateCcw className="w-5 h-5 text-[#E5967E]" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold font-cairo">مهمة تعويض — {student.name}</h3>
              <p className="text-xs text-white/80">
                تُخصم نقطة مؤقتاً وتُضاف مهمة إيجابية؛ وعند إنجازها تعود النقطة للطالب
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Active Recovery Missions */}
          {activeMissions.length > 0 && (
            <div className="space-y-2.5">
              <h4 className="text-xs font-extrabold text-[#7A2035] flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4" />
                <span>مهام التعويض النشطة حالياً ({activeMissions.length})</span>
              </h4>
              {activeMissions.map(m => (
                <div
                  key={m.id}
                  className="bg-[#FAF8F5] border border-[#E5967E] rounded-2xl p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="text-xs font-extrabold text-[#545454]">
                      المهمة: {m.missionText}
                    </div>
                    <div className="text-[11px] text-[#545454]/80">
                      الملاحظة: {m.note} • الكفاءة: {COMPETENCIES[m.competency].shortAr}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onCompleteMission(student, m);
                      onClose();
                    }}
                    className="shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold bg-[#87C6B5] text-white hover:opacity-90 shadow-xs cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>تم الإنجاز (+{m.deductedPoints})</span>
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Create New Recovery Mission */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <h4 className="text-xs font-extrabold text-[#545454] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#D95046]" />
              <span>تسجيل مهمة تعويض جديدة (خصم مؤقت -1 نقطة)</span>
            </h4>

            {/* Quick Presets */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-[#545454]/80">
                اختر قالباً جاهزاً أو اكتب مخصصاً:
              </label>
              <div className="grid grid-cols-1 gap-1.5">
                {RECOVERY_MISSION_SUGGESTIONS.map((s, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setNote(s.note);
                      setMissionText(s.mission);
                      setSelectedComp(s.comp);
                    }}
                    className="text-right p-2.5 rounded-xl bg-[#FAF8F5] hover:bg-[#E5967E]/15 border border-[#E5DDD5] transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-bold text-[#7A2035]">{s.note}</div>
                    <div className="text-[11px] text-[#545454]">المهمة: {s.mission}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Competency */}
            <div>
              <label className="block text-xs font-bold text-[#545454] mb-1.5">الكفاءة المرتبطة:</label>
              <div className="grid grid-cols-4 gap-2">
                {(['K', 'A', 'F', 'O'] as CompetencyKey[]).map(k => {
                  const info = COMPETENCIES[k];
                  const active = selectedComp === k;
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setSelectedComp(k)}
                      className={`py-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                        active ? 'text-white shadow-xs' : 'bg-[#FAF8F5] text-[#545454] border-[#E5DDD5]'
                      }`}
                      style={active ? { backgroundColor: info.color, borderColor: info.color } : undefined}
                    >
                      {info.code} - {info.shortAr}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#545454] mb-1">الملاحظة السلوكية:</label>
              <input
                type="text"
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="مثال: حديث جانبي أثناء شرح النشاط"
                className="w-full px-3.5 py-2 text-xs bg-[#FAF8F5] border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#545454] mb-1">المهمة الإيجابية للتعويض *</label>
              <textarea
                rows={2}
                required
                value={missionText}
                onChange={e => setMissionText(e.target.value)}
                placeholder="مثال: مساعدة زميله في حل التدريب أو تنظيم ركن المجموعة"
                className="w-full px-3.5 py-2 text-xs bg-[#FAF8F5] border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#FAF8F5] text-[#545454] hover:bg-gray-200 cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-xs font-bold bg-[#D95046] text-white hover:opacity-90 shadow-md cursor-pointer"
              >
                خصم نقطة وتعيين مهمة التعويض
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
