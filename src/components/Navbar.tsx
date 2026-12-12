import React from 'react';
import {
  BarChart3,
  ChevronDown,
  Cloud,
  Download,
  LogOut,
  Plus,
  Radio,
  Settings,
  Smartphone,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AppData, ClassGroup } from '../types';
import { KafoLogo } from './KafoLogo';

export type MainTab = 'dashboard' | 'reports' | 'remote_admin' | 'baseline' | 'analytics' | 'data';

interface NavbarProps {
  activeTab: MainTab;
  setActiveTab: (tab: MainTab) => void;
  appData: AppData;
  teacherClasses: ClassGroup[];
  selectedClassId: string;
  onSelectClass: (classId: string) => void;
  onOpenNewClassModal: () => void;
  onOpenManageClass: () => void;
  onOpenRemoteModal: () => void;
  onOpenFirebaseModal: () => void;
  onToggleSound: () => void;
  onLogout: () => void;
  isCloudConnected: boolean;
  canInstallPwa: boolean;
  onInstallPwa: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  appData,
  teacherClasses,
  selectedClassId,
  onSelectClass,
  onOpenNewClassModal,
  onOpenManageClass,
  onOpenRemoteModal,
  onOpenFirebaseModal,
  onToggleSound,
  onLogout,
  isCloudConnected,
  canInstallPwa,
  onInstallPwa,
}) => {
  const currentTeacher =
    appData.teachers.find(t => t.id === appData.currentTeacherId) || appData.teachers[0];
  const isAdmin = currentTeacher?.role === 'admin' || currentTeacher?.role === 'supervisor';

  return (
    <header className="sticky top-0 z-40 bg-[#7A2035] text-white shadow-md no-print">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-[70px] gap-2">
          {/* Right Side (RTL start): White Fingerprint Logo + Title + Class Dropdown */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className="flex items-center gap-2.5 text-right cursor-pointer group shrink-0"
            >
              <KafoLogo
                variant="white"
                className="w-9 h-10 sm:w-11 sm:h-12 transition-transform group-hover:scale-105"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <h1 className="text-base sm:text-xl font-black font-cairo tracking-tight leading-none text-white">
                    بصمة كفو
                  </h1>
                  <span className="font-poppins font-bold text-xs sm:text-sm text-[#F8DFD6] tracking-wide">
                    KAFO
                  </span>
                </div>
                <p className="hidden sm:block text-[10px] text-white/75 font-medium mt-0.5">
                  كَفَاءَاتٌ تُبنَى.. وَأَثَرٌ يَبقَى
                </p>
              </div>
            </button>

            {/* Class Selector Dropdown */}
            <div className="relative flex items-center">
              <select
                value={selectedClassId}
                onChange={e => {
                  if (e.target.value === '__ADD_NEW__') {
                    onOpenNewClassModal();
                  } else {
                    onSelectClass(e.target.value);
                    setActiveTab('dashboard');
                  }
                }}
                aria-label="اختيار الصف"
                className="appearance-none bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-bold pl-7 pr-3 py-1.5 rounded-xl border border-white/20 focus:outline-none cursor-pointer transition-colors max-w-[145px] sm:max-w-[210px] truncate"
              >
                {teacherClasses.map(cls => (
                  <option key={cls.id} value={cls.id} className="text-[#545454] bg-white">
                    {cls.name}
                  </option>
                ))}
                <option value="__ADD_NEW__" className="text-[#7A2035] font-bold bg-[#FAF8F5]">
                  + إضافة صف جديد...
                </option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-white/80 pointer-events-none absolute left-2" />
            </div>

            <button
              type="button"
              onClick={onOpenNewClassModal}
              title="إضافة صف جديد"
              className="hidden md:flex items-center justify-center w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Left Side (RTL end): Quick Action Buttons */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {/* Firebase / Sync Status Pill */}
            <button
              type="button"
              onClick={onOpenFirebaseModal}
              title={
                isCloudConnected
                  ? 'متصل بـ Firebase للمزامنة الفورية'
                  : 'اضغط لربط قاعدة بيانات Firebase'
              }
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/12 hover:bg-white/20 text-[11px] font-bold transition-colors cursor-pointer"
            >
              <Cloud className="w-3.5 h-3.5" />
              <span
                className={`w-2 h-2 rounded-full ${
                  isCloudConnected ? 'bg-[#87C6B5] animate-pulse' : 'bg-[#E5967E]'
                }`}
              />
              <span className="hidden lg:inline">
                {isCloudConnected ? 'مزامنة سحابية' : 'ربط Firebase'}
              </span>
            </button>

            {/* Mobile Remote & QR Sync */}
            <button
              type="button"
              onClick={onOpenRemoteModal}
              title="الريموت كونترول للجوال والمزامنة الفورية"
              className="flex items-center gap-1 px-2.5 py-2 rounded-xl bg-white/12 hover:bg-white/25 text-xs font-bold transition-colors cursor-pointer"
            >
              <Radio className="w-4 h-4 text-[#87C6B5]" />
              <span className="hidden md:inline">ريموت الجوال</span>
            </button>

            {/* Remote Admin Users Control */}
            <button
              type="button"
              onClick={() => setActiveTab(activeTab === 'remote_admin' ? 'dashboard' : 'remote_admin')}
              title="لوحة الريموت والتحكم بالمستخدمين"
              className={`flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'remote_admin'
                  ? 'bg-white text-[#7A2035] shadow-sm'
                  : 'bg-white/12 hover:bg-white/25 text-white'
              }`}
            >
              {isAdmin ? <Users className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
              <span className="hidden xl:inline">التحكم بالمستخدمين</span>
            </button>

            {/* Manage Class & Students */}
            <button
              type="button"
              onClick={onOpenManageClass}
              title="إعدادات الصف وإدارة الطلاب والمجموعات"
              className="flex items-center gap-1 px-2.5 py-2 rounded-xl bg-white/12 hover:bg-white/25 text-xs font-bold transition-colors cursor-pointer"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden xl:inline">إدارة الصف</span>
            </button>

            {/* Reports & Exports */}
            <button
              type="button"
              onClick={() => setActiveTab(activeTab === 'reports' ? 'dashboard' : 'reports')}
              title="التقارير والسجلات وتصدير Excel/CSV"
              className={`flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'reports'
                  ? 'bg-white text-[#7A2035] shadow-sm'
                  : 'bg-white/12 hover:bg-white/25 text-white'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span className="hidden md:inline">التقارير</span>
            </button>

            {/* Mute / Unmute Sound */}
            <button
              type="button"
              onClick={onToggleSound}
              title={appData.settings.soundEnabled ? 'كتم المؤثرات الصوتية' : 'تشغيل المؤثرات الصوتية'}
              className="p-2 rounded-xl bg-white/12 hover:bg-white/25 transition-colors cursor-pointer"
            >
              {appData.settings.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-[#87C6B5]" />
              ) : (
                <VolumeX className="w-4 h-4 text-white/60" />
              )}
            </button>

            {/* Install PWA button */}
            {canInstallPwa && (
              <button
                type="button"
                onClick={onInstallPwa}
                title="تثبيت بصمة كفو كتطبيق PWA"
                className="hidden sm:flex items-center gap-1 px-2.5 py-2 rounded-xl bg-[#E5967E] hover:opacity-90 text-white text-xs font-extrabold cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span className="hidden lg:inline">تثبيت</span>
              </button>
            )}

            {/* Logout */}
            <button
              type="button"
              onClick={onLogout}
              title={`تسجيل الخروج (${currentTeacher?.name || ''})`}
              className="flex items-center gap-1 px-2.5 py-2 rounded-xl bg-black/20 hover:bg-black/35 text-xs font-bold transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
