import React, { useState } from 'react';
import {
  Check,
  Cloud,
  Copy,
  Database,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  clearFirebaseConfig,
  getStoredFirebaseConfig,
  resetFirebaseInstances,
  saveFirebaseConfig,
} from '../services/firebase';
import { FirebaseConfigData } from '../types';

interface FirebaseConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConnected: () => void;
}

const FIRESTORE_RULES_SNIPPET = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isSignedIn() { return request.auth != null; }
    function isAdmin() {
      return isSignedIn() &&
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role in ['admin', 'supervisor'];
    }
    match /usernames/{username} {
      allow read: if true;
      allow create, update: if isSignedIn();
    }
    match /users/{userId} {
      allow read: if isSignedIn() && (request.auth.uid == userId || isAdmin());
      allow create: if isSignedIn() && request.auth.uid == userId;
      allow update: if isSignedIn() && (request.auth.uid == userId || isAdmin());
    }
    match /{col}/{docId} {
      allow read, write: if isSignedIn() && (
        col in ['classes', 'groups', 'students', 'point_logs'] &&
        (resource == null || resource.data.ownerId == request.auth.uid || isAdmin())
      );
    }
  }
}`;

export const FirebaseConfigModal: React.FC<FirebaseConfigModalProps> = ({
  isOpen,
  onClose,
  onConnected,
}) => {
  const existing = getStoredFirebaseConfig();

  const [apiKey, setApiKey] = useState(existing?.apiKey || '');
  const [authDomain, setAuthDomain] = useState(existing?.authDomain || '');
  const [projectId, setProjectId] = useState(existing?.projectId || '');
  const [storageBucket, setStorageBucket] = useState(existing?.storageBucket || '');
  const [messagingSenderId, setMessagingSenderId] = useState(existing?.messagingSenderId || '');
  const [appId, setAppId] = useState(existing?.appId || '');
  const [jsonPaste, setJsonPaste] = useState('');
  const [error, setError] = useState('');
  const [copiedRules, setCopiedRules] = useState(false);

  if (!isOpen) return null;

  const handleParseSnippet = (text: string) => {
    setJsonPaste(text);
    setError('');
    try {
      const extract = (key: string) => {
        const regex = new RegExp(`["']?${key}["']?\\s*:\\s*["']([^"']+)["']`);
        return text.match(regex)?.[1] || '';
      };
      const ak = extract('apiKey');
      const ad = extract('authDomain');
      const pid = extract('projectId');
      const sb = extract('storageBucket');
      const msid = extract('messagingSenderId');
      const aid = extract('appId');

      if (ak) setApiKey(ak);
      if (ad) setAuthDomain(ad);
      if (pid) setProjectId(pid);
      if (sb) setStorageBucket(sb);
      if (msid) setMessagingSenderId(msid);
      if (aid) setAppId(aid);
    } catch {
      // ignore partial typing
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!apiKey.trim() || !projectId.trim() || !appId.trim()) {
      setError('يرجى إدخال apiKey و projectId و appId على الأقل');
      return;
    }

    const config: FirebaseConfigData = {
      apiKey: apiKey.trim(),
      authDomain: authDomain.trim() || `${projectId.trim()}.firebaseapp.com`,
      projectId: projectId.trim(),
      storageBucket: storageBucket.trim() || `${projectId.trim()}.appspot.com`,
      messagingSenderId: messagingSenderId.trim(),
      appId: appId.trim(),
    };

    saveFirebaseConfig(config);
    resetFirebaseInstances();
    onConnected();
    onClose();
  };

  const handleDisconnect = () => {
    clearFirebaseConfig();
    resetFirebaseInstances();
    onConnected();
    onClose();
  };

  const handleCopyRules = async () => {
    await navigator.clipboard.writeText(FIRESTORE_RULES_SNIPPET);
    setCopiedRules(true);
    setTimeout(() => setCopiedRules(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-[#E5DDD5]">
        <div className="bg-[#7A2035] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold font-cairo">ربط قاعدة بيانات Firebase والمزامنة الفورية</h3>
              <p className="text-xs text-white/80">
                لمزامنة الجوال والسبورة الذكية لحظياً وتسجيل حسابات المعلمين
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

        <form onSubmit={handleSave} className="p-6 space-y-5">
          {/* Quick Paste Area */}
          <div className="bg-[#FAF8F5] border border-[#E5DDD5] rounded-2xl p-4">
            <label className="block text-xs font-bold text-[#7A2035] mb-1.5">
              لصق سريع لإعدادات Firebase (من Firebase Console → Project Settings)
            </label>
            <textarea
              rows={3}
              value={jsonPaste}
              onChange={e => handleParseSnippet(e.target.value)}
              placeholder={`الصق كود firebaseConfig هنا، مثلاً:\napiKey: "...",\nauthDomain: "...",\nprojectId: "...",\nappId: "..."`}
              className="w-full text-xs font-poppins bg-white border border-[#E5DDD5] rounded-xl p-2.5 focus:outline-none focus:border-[#7A2035] dir-ltr text-left"
              dir="ltr"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" dir="ltr">
            <div>
              <label className="block text-[11px] font-bold text-[#545454] mb-1">apiKey *</label>
              <input
                type="text"
                value={apiKey}
                onChange={e => setApiKey(e.target.value)}
                className="w-full px-3 py-2 text-xs font-poppins bg-[#FAF8F5] border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035]"
                placeholder="AIzaSy..."
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#545454] mb-1">projectId *</label>
              <input
                type="text"
                value={projectId}
                onChange={e => setProjectId(e.target.value)}
                className="w-full px-3 py-2 text-xs font-poppins bg-[#FAF8F5] border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035]"
                placeholder="kafo-impact-app"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#545454] mb-1">authDomain</label>
              <input
                type="text"
                value={authDomain}
                onChange={e => setAuthDomain(e.target.value)}
                className="w-full px-3 py-2 text-xs font-poppins bg-[#FAF8F5] border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035]"
                placeholder="kafo-impact-app.firebaseapp.com"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#545454] mb-1">appId *</label>
              <input
                type="text"
                value={appId}
                onChange={e => setAppId(e.target.value)}
                className="w-full px-3 py-2 text-xs font-poppins bg-[#FAF8F5] border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035]"
                placeholder="1:123456:web:abcdef"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#545454] mb-1">storageBucket</label>
              <input
                type="text"
                value={storageBucket}
                onChange={e => setStorageBucket(e.target.value)}
                className="w-full px-3 py-2 text-xs font-poppins bg-[#FAF8F5] border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#545454] mb-1">messagingSenderId</label>
              <input
                type="text"
                value={messagingSenderId}
                onChange={e => setMessagingSenderId(e.target.value)}
                className="w-full px-3 py-2 text-xs font-poppins bg-[#FAF8F5] border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035]"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-bold rounded-xl">
              {error}
            </div>
          )}

          {/* Setup Checklist & Firestore Rules */}
          <div className="bg-[#87C6B5]/15 border border-[#87C6B5] rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#3C7C6B]">
                <ShieldCheck className="w-4 h-4" />
                <span>خطوات تفعيل Firebase Console (مرة واحدة):</span>
              </div>
              <button
                type="button"
                onClick={handleCopyRules}
                className="flex items-center gap-1 text-[11px] font-bold bg-white px-2.5 py-1 rounded-lg border border-[#87C6B5] text-[#3C7C6B] hover:bg-[#87C6B5]/10 cursor-pointer"
              >
                {copiedRules ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedRules ? 'تم نسخ القواعد' : 'نسخ قواعد Firestore'}</span>
              </button>
            </div>
            <ol className="text-xs text-[#545454] space-y-1 list-decimal list-inside">
              <li>فعّل <strong>Authentication</strong> (Email/Password و Google) في مشروع Firebase.</li>
              <li>أنشئ قاعدة بيانات <strong>Cloud Firestore</strong> والصق قواعد الأمان المنسوخة.</li>
              <li>لإتاحة ريموت التحكم بكل المستخدمين: غيّر حقل <code className="font-poppins bg-white px-1 rounded">role</code> لحسابك في Firestore إلى <code className="font-poppins bg-white px-1 rounded">admin</code>.</li>
            </ol>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {existing ? (
              <button
                type="button"
                onClick={handleDisconnect}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>فصل Firebase والعودة للوضع المحلي</span>
              </button>
            ) : (
              <a
                href="https://console.firebase.google.com/"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 text-xs font-bold text-[#7A2035] hover:underline"
              >
                <ExternalLink className="w-4 h-4" />
                <span>فتح Firebase Console</span>
              </a>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#FAF8F5] text-[#545454] hover:bg-gray-200 cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#7A2035] text-white hover:bg-[#5C1627] shadow-md cursor-pointer"
              >
                <Database className="w-4 h-4" />
                <span>حفظ وتفعيل المزامنة السحابية</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
