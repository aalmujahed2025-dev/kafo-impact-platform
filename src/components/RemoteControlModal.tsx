import React, { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Laptop,
  Radio,
  ShieldCheck,
  Smartphone,
  Users,
  X,
} from 'lucide-react';
import { isFirebaseConfigured } from '../services/firebase';

interface RemoteControlModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedClassId: string;
  onSwitchToMobileRemote: () => void;
  onOpenAdminRemote: () => void;
  isAdmin: boolean;
}

export const RemoteControlModal: React.FC<RemoteControlModalProps> = ({
  isOpen,
  onClose,
  selectedClassId,
  onSwitchToMobileRemote,
  onOpenAdminRemote,
  isAdmin,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const cloudActive = isFirebaseConfigured();
  const baseUrl = typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '';
  const remoteUrl = `${baseUrl}?mode=remote&classId=${encodeURIComponent(selectedClassId)}`;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(remoteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-[#E5DDD5]">
        <div className="bg-[#7A2035] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
              <Radio className="w-5 h-5 text-[#87C6B5]" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold font-cairo">الريموت كونترول والمزامنة الفورية</h3>
              <p className="text-xs text-white/80">
                تحكم في النقاط من جوالك أثناء التجول في الصف مع تحديث فوري للسبورة
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Read-only Sync Status */}
          <div className="p-3.5 rounded-2xl border bg-[#87C6B5]/15 border-[#87C6B5] text-[#3C7C6B] flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 shrink-0" />
            <div className="text-xs">
              <div className="font-extrabold">
                {cloudActive
                  ? 'المزامنة السحابية الفورية مفعّلة'
                  : 'المزامنة المحلية بين التبويبات مفعّلة'}
              </div>
              <div className="opacity-85">
                أي ضغطة من جوالك تنعكس فوراً على السبورة الذكية في الصف دون إعادة تحميل.
              </div>
            </div>
          </div>

          {/* 1. Classroom Mobile Remote Link */}
          <div className="bg-[#FAF8F5] border border-[#E5DDD5] rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#7A2035]">
              <Smartphone className="w-4 h-4" />
              <span>ريموت الجوال للسبورة الذكية (في الصف)</span>
            </div>
            <p className="text-xs text-[#545454]">
              افتح هذا الرابط من متصفح الجوال وسجّل دخولك بنفس الحساب؛ ستظهر قائمة سريعة لزيادة وإنقاص النقاط تتزامن لحظياً مع شاشة الصف:
            </p>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={remoteUrl}
                dir="ltr"
                className="flex-1 px-3 py-2 text-[11px] font-poppins bg-white border border-[#E5DDD5] rounded-xl text-left text-[#545454]"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-[#7A2035] text-white hover:bg-[#5C1627] cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'تم النسخ' : 'نسخ'}</span>
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSwitchToMobileRemote();
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#E5967E] text-white hover:opacity-90 cursor-pointer"
              >
                <Smartphone className="w-4 h-4" />
                <span>تبديل هذه الشاشة لوضع الريموت</span>
              </button>
              <a
                href={remoteUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white border border-[#E5DDD5] text-[#545454] hover:bg-gray-50"
              >
                <ExternalLink className="w-4 h-4" />
                <span>فتح في نافذة ريموت مستقلة</span>
              </a>
            </div>
          </div>

          {/* 2. Admin Remote Control Over All Users (Admins Only) */}
          {isAdmin && (
            <div className="bg-[#FAF8F5] border border-[#E5DDD5] rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-extrabold text-[#7A2035]">
                  <Users className="w-4 h-4" />
                  <span>ريموت الإدارة والتحكم بكل مستخدم</span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#7A2035]/10 text-[#7A2035]">
                  للمدير فقط
                </span>
              </div>
              <p className="text-xs text-[#545454]">
                لوحة مخصصة للجوال والكمبيوتر تتيح لك الدخول على أي مستخدم مسجّل، زيادة أو إنقاص نقاط طلابه، وتفعيل أو إيقاف حسابه عن بُعد.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAdminRemote();
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-extrabold bg-[#7A2035] text-white hover:bg-[#5C1627] shadow-xs cursor-pointer"
              >
                <Laptop className="w-4 h-4" />
                <span>فتح ريموت التحكم بالمستخدمين والنقاط</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
