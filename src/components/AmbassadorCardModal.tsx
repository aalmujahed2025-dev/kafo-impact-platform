import React, { useEffect, useRef, useState } from 'react';
import { Award, Download, Printer, Sparkles, X } from 'lucide-react';
import { COMPETENCIES } from '../data/competencies';
import { CompetencyKey, Student } from '../types';
import { KafoLogo } from './KafoLogo';
import { StudentAvatar } from './StudentAvatar';

interface AmbassadorCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
  classNameLabel: string;
}

export const AmbassadorCardModal: React.FC<AmbassadorCardModalProps> = ({
  isOpen,
  onClose,
  student,
  classNameLabel,
}) => {
  const [selectedComp, setSelectedComp] = useState<CompetencyKey | 'ALL'>('F');
  const [customNote, setCustomNote] = useState('');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!student) return;
    // Automatically pick student's highest competency
    const entries: [CompetencyKey, number][] = [
      ['K', student.points.K],
      ['A', student.points.A],
      ['F', student.points.F],
      ['O', student.points.O],
    ];
    entries.sort((a, b) => b[1] - a[1]);
    setSelectedComp(entries[0][0]);
  }, [student]);

  const competencyText =
    selectedComp === 'ALL'
      ? 'التميز القيادي الشامل (KAFO)'
      : COMPETENCIES[selectedComp].nameAr;

  const badgeColor =
    selectedComp === 'ALL' ? '#7A2035' : COMPETENCIES[selectedComp].color;

  const renderToCanvas = (): HTMLCanvasElement | null => {
    if (!student) return null;
    const canvas = canvasRef.current || document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 800;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // 1. Clean White Card Background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 1200, 800);

    // Subtle warm frame
    ctx.strokeStyle = '#EFE9E2';
    ctx.lineWidth = 4;
    ctx.strokeRect(16, 16, 1168, 768);

    // 2. Decorative Top-Right Coral Wave (matching PDF Page 13)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(860, 0);
    ctx.quadraticCurveTo(960, 165, 1200, 175);
    ctx.lineTo(1200, 0);
    ctx.closePath();
    ctx.fillStyle = '#E6E6E6';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(910, 0);
    ctx.quadraticCurveTo(990, 130, 1200, 140);
    ctx.lineTo(1200, 0);
    ctx.closePath();
    ctx.fillStyle = '#E65B4F';
    ctx.fill();
    ctx.restore();

    // 3. Decorative Bottom-Left Maroon & Peach Wave (matching PDF Page 13)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 440);
    ctx.quadraticCurveTo(180, 620, 400, 800);
    ctx.lineTo(0, 800);
    ctx.closePath();
    ctx.fillStyle = '#E5967E';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, 475);
    ctx.quadraticCurveTo(155, 645, 340, 800);
    ctx.lineTo(0, 800);
    ctx.closePath();
    ctx.fillStyle = '#7A2035';
    ctx.fill();
    ctx.restore();

    // 4. Decorative Bottom-Right Wave
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(930, 800);
    ctx.quadraticCurveTo(990, 620, 1200, 600);
    ctx.lineTo(1200, 800);
    ctx.closePath();
    ctx.fillStyle = '#E65B4F';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(955, 800);
    ctx.quadraticCurveTo(1015, 645, 1200, 628);
    ctx.lineTo(1200, 800);
    ctx.closePath();
    ctx.fillStyle = '#ECECEC';
    ctx.fill();
    ctx.restore();

    // 5. Subtle Halftone Dots near bottom-left
    ctx.fillStyle = '#EFEAE4';
    for (let x = 220; x < 520; x += 24) {
      for (let y = 630; y < 770; y += 24) {
        ctx.beginPath();
        ctx.arc(x, y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 6. KAFO Fingerprint Logo Top-Left
    ctx.save();
    ctx.translate(72, 42);
    const drawArc = (cx: number, cy: number, r: number, start: number, end: number, color: string, lw = 5) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, start, end);
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.stroke();
    };
    drawArc(52, 55, 44, Math.PI * 1.1, Math.PI * 1.9, '#7A2035', 5);
    drawArc(52, 55, 34, Math.PI * 0.95, Math.PI * 2.1, '#7A2035', 5);
    drawArc(52, 55, 24, Math.PI * 0.85, Math.PI * 2.15, '#7A2035', 5);
    drawArc(52, 55, 14, Math.PI * 1.1, Math.PI * 1.9, '#7A2035', 5);
    // Upward arrow
    ctx.beginPath();
    ctx.moveTo(35, 92);
    ctx.quadraticCurveTo(52, 74, 52, 34);
    ctx.strokeStyle = '#E5967E';
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(41, 46);
    ctx.lineTo(52, 32);
    ctx.lineTo(63, 46);
    ctx.stroke();

    ctx.font = 'bold 24px Poppins, Cairo, sans-serif';
    ctx.fillStyle = '#7A2035';
    ctx.textAlign = 'left';
    ctx.fillText('KAFO', 4, 128);
    ctx.fillStyle = '#E5967E';
    ctx.font = 'bold 26px Cairo, sans-serif';
    ctx.fillText('كفو', 74, 128);
    ctx.restore();

    // 7. Title "سَفِير الأَثَر"
    ctx.font = '900 68px Cairo, Tajawal, sans-serif';
    ctx.fillStyle = '#7A2035';
    ctx.textAlign = 'center';
    ctx.fillText('سَفِير الأَثَر', 600, 175);

    // 8. Peach Rounded Avatar Box on Left (matching PDF Page 13)
    const boxX = 200;
    const boxY = 265;
    const boxW = 240;
    const boxH = 260;
    const radius = 44;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(boxX + radius, boxY);
    ctx.lineTo(boxX + boxW - radius, boxY);
    ctx.quadraticCurveTo(boxX + boxW, boxY, boxX + boxW, boxY + radius);
    ctx.lineTo(boxX + boxW, boxY + boxH - radius);
    ctx.quadraticCurveTo(boxX + boxW, boxY + boxH, boxX + boxW - radius, boxY + boxH);
    ctx.lineTo(boxX + radius, boxY + boxH);
    ctx.quadraticCurveTo(boxX, boxY + boxH, boxX, boxY + boxH - radius);
    ctx.lineTo(boxX, boxY + radius);
    ctx.quadraticCurveTo(boxX, boxY, boxX + radius, boxY);
    ctx.closePath();
    ctx.fillStyle = '#E5967E';
    ctx.fill();

    // Draw student avatar inside box
    const cx = boxX + boxW / 2;
    const cy = boxY + boxH / 2 + 6;
    ctx.beginPath();
    ctx.arc(cx, cy - 10, 82, 0, Math.PI * 2);
    ctx.fillStyle = '#FCE7DC';
    ctx.fill();

    // Ghutra & shoulders inside canvas
    ctx.beginPath();
    ctx.arc(cx, cy + 52, 54, Math.PI, 0);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#2B2B2B';
    ctx.stroke();

    // Face
    ctx.beginPath();
    ctx.arc(cx, cy - 10, 34, 0, Math.PI * 2);
    ctx.fillStyle = '#F3C3A3';
    ctx.fill();
    ctx.stroke();

    // Ghutra cap + Egal
    ctx.beginPath();
    ctx.arc(cx, cy - 22, 38, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - 34, cy - 36);
    ctx.quadraticCurveTo(cx, cy - 42, cx + 34, cy - 36);
    ctx.strokeStyle = '#1F1F1F';
    ctx.lineWidth = 8;
    ctx.stroke();

    // Eyes & Smile
    ctx.fillStyle = '#1F1F1F';
    ctx.beginPath();
    ctx.arc(cx - 12, cy - 12, 4, 0, Math.PI * 2);
    ctx.arc(cx + 12, cy - 12, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy - 3, 12, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = '#1F1F1F';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    // 9. Student Info Text (Right side, RTL)
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#545454';

    ctx.font = 'bold 34px Cairo, Tajawal, sans-serif';
    ctx.fillText(`الاسم:  ${student.name}`, 1010, 320);

    ctx.font = 'bold 32px Cairo, Tajawal, sans-serif';
    ctx.fillText(`الصف:  ${classNameLabel}`, 1010, 385);

    ctx.fillStyle = '#7A2035';
    ctx.font = 'bold 34px Cairo, Tajawal, sans-serif';
    ctx.fillText(`الكفاءة المنجزة:  ${competencyText}`, 1010, 475);

    // Competency pill badge
    ctx.fillStyle = badgeColor;
    ctx.font = 'bold 24px Tajawal, sans-serif';
    ctx.fillText(
      `مجموع نقاط التميز: ${student.points.total} نقطة كفو`,
      1010,
      540
    );

    if (customNote.trim()) {
      ctx.fillStyle = '#545454';
      ctx.font = '24px Tajawal, sans-serif';
      ctx.fillText(customNote.trim(), 1010, 595);
    }

    // 10. Footer Tagline
    ctx.textAlign = 'center';
    ctx.direction = 'rtl';
    ctx.fillStyle = '#545454';
    ctx.font = 'bold 28px Cairo, sans-serif';
    ctx.fillText('« كَفَاءَاتٌ تُبنَى.. وَأَثَرٌ يَبقَى »', 600, 725);

    return canvas;
  };

  const handleDownloadPng = () => {
    if (!student) return;
    const canvas = renderToCanvas();
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `بصمة_كفو_سفير_الأثر_${student.name.replace(/\s+/g, '_')}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  if (!isOpen || !student) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs">
      <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto border border-[#E5DDD5]">
        {/* Modal Header */}
        <div className="bg-[#7A2035] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Award className="w-6 h-6 text-[#E5967E]" />
            <div>
              <h3 className="text-lg font-extrabold font-cairo">بطاقة سفير الأثر</h3>
              <p className="text-xs text-white/80">جاهزة للتحميل كصورة وإرسالها لولي الأمر أو الطباعة</p>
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
          {/* Competency Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#545454]">الكفاءة المنجزة:</span>
            {(['K', 'A', 'F', 'O'] as CompetencyKey[]).map(k => {
              const info = COMPETENCIES[k];
              const active = selectedComp === k;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setSelectedComp(k)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                    active
                      ? 'text-white shadow-sm'
                      : 'bg-[#FAF8F5] text-[#545454] border-[#E5DDD5]'
                  }`}
                  style={active ? { backgroundColor: info.color, borderColor: info.color } : undefined}
                >
                  {info.nameAr} ({student.points[k]})
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setSelectedComp('ALL')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                selectedComp === 'ALL'
                  ? 'bg-[#7A2035] text-white border-[#7A2035]'
                  : 'bg-[#FAF8F5] text-[#545454] border-[#E5DDD5]'
              }`}
            >
              التميز الشامل
            </button>
          </div>

          <input
            type="text"
            value={customNote}
            onChange={e => setCustomNote(e.target.value)}
            placeholder="عبارة تهنئة اختيارية من المعلم (مثلاً: نبارك لك تميزك الأسبوعي في الصف)..."
            className="w-full px-4 py-2 text-xs bg-[#FAF8F5] border border-[#E5DDD5] rounded-xl focus:outline-none focus:border-[#7A2035]"
          />

          {/* Live Card Preview Matching PDF Page 13 */}
          <div className="relative bg-white rounded-2xl border border-[#E5DDD5] shadow-md overflow-hidden aspect-[3/2] flex flex-col justify-between p-6 sm:p-10 select-none">
            {/* Corner Geometric Waves */}
            <svg
              className="absolute top-0 right-0 w-44 h-28 pointer-events-none"
              viewBox="0 0 200 120"
              fill="none"
            >
              <path d="M20 0C55 75 120 95 200 98V0H20Z" fill="#ECECEC" />
              <path d="M45 0C78 58 135 76 200 78V0H45Z" fill="#E65B4F" />
            </svg>
            <svg
              className="absolute bottom-0 left-0 w-52 h-44 pointer-events-none"
              viewBox="0 0 220 180"
              fill="none"
            >
              <path d="M0 20C70 85 130 130 190 180H0V20Z" fill="#E5967E" />
              <path d="M0 45C58 100 112 142 160 180H0V45Z" fill="#7A2035" />
            </svg>
            <svg
              className="absolute bottom-0 right-0 w-40 h-28 pointer-events-none"
              viewBox="0 0 180 120"
              fill="none"
            >
              <path d="M30 120C60 45 110 25 180 20V120H30Z" fill="#E65B4F" />
              <path d="M48 120C75 60 120 42 180 38V120H48Z" fill="#ECECEC" />
            </svg>

            {/* Top Logo */}
            <div className="flex items-start justify-end relative z-10" dir="ltr">
              <div className="flex flex-col items-center">
                <KafoLogo variant="brand" className="w-12 h-12 sm:w-14 sm:h-14" />
                <div className="flex items-center gap-1 -mt-1">
                  <span className="font-poppins font-extrabold text-xs text-[#7A2035]">KAFO</span>
                  <span className="font-cairo font-bold text-xs text-[#E5967E]">كَفْو</span>
                </div>
              </div>
            </div>

            {/* Title */}
            <div className="text-center relative z-10 -mt-4">
              <h2 className="text-2xl sm:text-4xl font-black text-[#7A2035] font-cairo">
                سَفِير الأَثَر
              </h2>
            </div>

            {/* Body: Info + Avatar Box */}
            <div className="grid grid-cols-12 items-center gap-4 relative z-10 my-2">
              <div className="col-span-7 space-y-2.5 text-right pr-2">
                <div className="text-sm sm:text-xl font-bold text-[#545454]">
                  الاسم: <span className="text-[#2C2C2C] font-extrabold">{student.name}</span>
                </div>
                <div className="text-sm sm:text-lg font-bold text-[#545454]">
                  الصف: <span className="text-[#2C2C2C]">{classNameLabel}</span>
                </div>
                <div className="pt-1">
                  <span
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs sm:text-base font-extrabold text-white shadow-xs"
                    style={{ backgroundColor: badgeColor }}
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>الكفاءة المنجزة: {competencyText}</span>
                  </span>
                </div>
                {customNote.trim() && (
                  <p className="text-xs text-[#545454] font-medium pt-1">{customNote}</p>
                )}
              </div>

              <div className="col-span-5 flex justify-center">
                <div className="w-28 h-32 sm:w-36 sm:h-40 rounded-[28px] bg-[#E5967E] flex items-center justify-center shadow-md p-2">
                  <StudentAvatar
                    gender={student.gender}
                    variant={student.avatarVariant}
                    size={106}
                  />
                </div>
              </div>
            </div>

            {/* Bottom Motto */}
            <div className="text-center relative z-10">
              <span className="text-xs sm:text-sm font-bold text-[#545454] font-cairo">
                « كَفَاءَاتٌ تُبنَى.. وَأَثَرٌ يَبقَى »
              </span>
            </div>
          </div>

          <canvas ref={canvasRef} className="hidden" />

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#FAF8F5] border border-[#E5DDD5] text-[#545454] hover:bg-gray-100 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadPng}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#7A2035] text-white hover:bg-[#5C1627] shadow-md cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>تحميل البطاقة كصورة (PNG)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
