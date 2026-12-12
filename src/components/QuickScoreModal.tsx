import React, { useState } from 'react';
import { Award, Check, Sparkles, Tag, X } from 'lucide-react';
import { CompetencyKey, Student } from '../types';
import { COMPETENCIES, QUICK_BEHAVIOR_TAGS } from '../data/competencies';

interface QuickScoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
  initialCompetency?: CompetencyKey;
  isAr: boolean;
  onAward: (studentId: string, competency: CompetencyKey, points: number, reason: string) => void;
}

export const QuickScoreModal: React.FC<QuickScoreModalProps> = ({
  isOpen,
  onClose,
  student,
  initialCompetency = 'K',
  isAr,
  onAward,
}) => {
  const [selectedComp, setSelectedComp] = useState<CompetencyKey>(initialCompetency);
  const [points, setPoints] = useState<number>(1);
  const [customReason, setCustomReason] = useState<string>('');
  const [selectedTag, setSelectedTag] = useState<string>('');

  if (!isOpen || !student) return null;

  const compInfo = COMPETENCIES[selectedComp];
  const tags = QUICK_BEHAVIOR_TAGS[selectedComp] || [];

  const handleSelectTag = (tagText: string) => {
    setSelectedTag(tagText);
    setCustomReason(tagText);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalReason = customReason.trim() || (isAr ? `تعزيز في كفاءة ${compInfo.nameAr}` : `Boost in ${compInfo.nameEn}`);
    onAward(student.id, selectedComp, points, finalReason);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
        
        {/* Header */}
        <div
          className="p-5 text-white relative transition-colors"
          style={{ backgroundColor: compInfo.color }}
        >
          <button
            onClick={onClose}
            className="absolute top-4 left-4 rtl:left-4 rtl:right-auto ltr:right-4 ltr:left-auto p-1.5 bg-black/20 hover:bg-black/40 rounded-full text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white text-xl font-black">
              {compInfo.code}
            </div>
            <div>
              <div className="text-xs font-bold text-white/80 uppercase tracking-wider">
                {isAr ? 'منح نقاط كفاءة قيادية' : 'Award Leadership Points'}
              </div>
              <h3 className="text-xl font-black text-white">
                {student.name}
              </h3>
              <p className="text-xs text-white/90 font-medium">
                {isAr ? compInfo.nameAr : compInfo.nameEn}
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Competency Switcher */}
          <div>
            <label className="block text-xs font-bold text-[#545454] mb-1.5">
              {isAr ? 'اختر الكفاءة المستهدفة (K, A, F, O):' : 'Target Competency:'}
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(Object.keys(COMPETENCIES) as CompetencyKey[]).map((key) => {
                const c = COMPETENCIES[key];
                const isSelected = selectedComp === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setSelectedComp(key);
                      setSelectedTag('');
                    }}
                    className={`py-2 px-1 rounded-xl text-xs font-extrabold flex flex-col items-center gap-0.5 border-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-slate-900 bg-slate-900 text-white shadow-md'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700'
                    }`}
                  >
                    <span className="text-base">{c.code}</span>
                    <span className="text-[10px] line-clamp-1 font-semibold">
                      {isAr ? c.nameAr.split(' ')[0] : c.nameEn.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Points Amount Picker */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              {isAr ? 'عدد النقاط الممنوحة:' : 'Points Amount:'}
            </label>
            <div className="flex gap-2">
              {[1, 2, 3, 5].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setPoints(val)}
                  className={`flex-1 py-2 rounded-xl font-black text-sm border transition-all cursor-pointer ${
                    points === val
                      ? 'bg-[#7A2035] border-[#7A2035] text-white shadow-xs'
                      : 'border-[#E5DDD5] hover:bg-[#FAF8F5] text-[#545454]'
                  }`}
                >
                  +{val}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Behavior Tag Suggestions */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5">
              <Tag className="w-3.5 h-3.5 text-slate-500" />
              <span>{isAr ? 'عبارات وسلوكيات التعزيز السريعة:' : 'Quick Behavior Reason Tags:'}</span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {tags.map((tag, idx) => {
                const tagText = isAr ? tag.ar : tag.en;
                const isSelected = selectedTag === tagText;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectTag(tagText)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-blue-100 border-blue-400 text-blue-800 font-bold'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {tagText}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Reason Input */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {isAr ? 'سبب مخصص أو ملاحظة تربوية (اختياري):' : 'Custom Note / Reason (Optional):'}
            </label>
            <input
              type="text"
              value={customReason}
              onChange={(e) => setCustomReason(e.target.value)}
              placeholder={isAr ? 'اكتب ملاحظة أو سبب المنح...' : 'Enter custom reason...'}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-slate-300 rounded-xl text-slate-700 font-bold text-sm hover:bg-slate-50 cursor-pointer"
            >
              {isAr ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="flex-2 py-2.5 bg-[#7A2035] hover:bg-[#5C1627] text-white rounded-xl font-bold text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <Award className="w-4 h-4" />
              <span>{isAr ? `تأكيد منح +${points} نقطة` : `Confirm +${points} Points`}</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
