import { CompetencyKey } from '../types';

export interface StudentSurveyQuestion {
  id: string;
  competency: CompetencyKey;
  itemNumber: number;
  textAr: string;
  textEn: string;
}

export const STUDENT_SURVEY_QUESTIONS: StudentSurveyQuestion[] = [
  // 1. كفاءة الوعي الذاتي (Knowledge - K) — 8 أسئلة
  {
    id: 'k1',
    competency: 'K',
    itemNumber: 1,
    textAr: 'أعرف المواد والدروس التي أكون متميزاً فيها.',
    textEn: 'I know the subjects and lessons I excel in.',
  },
  {
    id: 'k2',
    competency: 'K',
    itemNumber: 2,
    textAr: 'أستطيع أن ألاحظ متى يتراجع مستواي في الصف.',
    textEn: 'I can notice when my performance in class drops.',
  },
  {
    id: 'k3',
    competency: 'K',
    itemNumber: 3,
    textAr: 'أعرف كيف أتحكم في غضبي أو انزعاجي عندما أواجه مشكلة في المدرسة.',
    textEn: 'I know how to control my anger or frustration at school.',
  },
  {
    id: 'k4',
    competency: 'K',
    itemNumber: 4,
    textAr: 'أضع لنفسي أهدافاً صغيرة لأحسن مستواي الدراسي.',
    textEn: 'I set small goals for myself to improve my academic level.',
  },
  {
    id: 'k5',
    competency: 'K',
    itemNumber: 5,
    textAr: 'أعرف ما هي نقاط ضعفي وأعمل على تقويتها.',
    textEn: 'I know my weak points and work on strengthening them.',
  },
  {
    id: 'k6',
    competency: 'K',
    itemNumber: 6,
    textAr: 'أستطيع تقييم إجاباتي إذا كانت صحيحة أو تحتاج إلى تعديل قبل أن يخبرني المعلم.',
    textEn: 'I can evaluate my answers before the teacher tells me.',
  },
  {
    id: 'k7',
    competency: 'K',
    itemNumber: 7,
    textAr: 'أتقبل النصيحة من معلمي وأعرف أنها لمصلحتي وتطويري.',
    textEn: 'I accept advice from my teacher knowing it helps me grow.',
  },
  {
    id: 'k8',
    competency: 'K',
    itemNumber: 8,
    textAr: 'أشعر بالثقة في قدراتي عندما أبدأ في حل واجب أو مهمة جديدة.',
    textEn: 'I feel confident in my abilities when starting a new task.',
  },

  // 2. كفاءة الشجاعة (Action - A) — 8 أسئلة
  {
    id: 'a1',
    competency: 'A',
    itemNumber: 9,
    textAr: 'أرفع يدي لطرح سؤال أمام زملائي إذا لم أفهم نقطة في الدرس.',
    textEn: 'I raise my hand to ask a question when I do not understand.',
  },
  {
    id: 'a2',
    competency: 'A',
    itemNumber: 10,
    textAr: 'أشارك برأيي في الحصة، حتى لو كنت غير متأكد من صحة إجابتي 100%.',
    textEn: 'I share my opinion in class even if not 100% sure.',
  },
  {
    id: 'a3',
    competency: 'A',
    itemNumber: 11,
    textAr: 'أتطوع لحل الأسئلة الصعبة على السبورة.',
    textEn: 'I volunteer to solve difficult questions on the board.',
  },
  {
    id: 'a4',
    competency: 'A',
    itemNumber: 12,
    textAr: 'أعترف بخطئي بشجاعة إذا أخطأت ولا أحاول إخفاءه.',
    textEn: 'I bravely admit my mistake and do not hide it.',
  },
  {
    id: 'a5',
    competency: 'A',
    itemNumber: 13,
    textAr: 'أدافع عن رأيي بأدب إذا شعرت أن فكرتي صحيحة.',
    textEn: 'I politely defend my opinion when I feel my idea is right.',
  },
  {
    id: 'a6',
    competency: 'A',
    itemNumber: 14,
    textAr: 'أبدأ في تنفيذ الأنشطة الصفية فوراً ولا أنتظر أن يبدأ زملائي أولاً.',
    textEn: 'I start classroom activities immediately without waiting for others.',
  },
  {
    id: 'a7',
    competency: 'A',
    itemNumber: 15,
    textAr: 'أجرب طرقاً جديدة لحل المشكلات حتى لو كانت تبدو صعبة في البداية.',
    textEn: 'I try new ways to solve problems even if they seem hard at first.',
  },
  {
    id: 'a8',
    competency: 'A',
    itemNumber: 16,
    textAr: 'أقف أمام زملائي لأتحدث أو أقدم عرضاً دون الشعور بخجل يمنعني من التحدث.',
    textEn: 'I speak or present in front of classmates without shyness stopping me.',
  },

  // 3. كفاءة التعاون (Fellowship - F) — 8 أسئلة
  {
    id: 'f1',
    competency: 'F',
    itemNumber: 17,
    textAr: 'أساعد زميلي إذا لاحظت أنه يواجه صعوبة في فهم الدرس أو حل النشاط.',
    textEn: 'I help my classmate if I notice they struggle with a lesson or activity.',
  },
  {
    id: 'f2',
    competency: 'F',
    itemNumber: 18,
    textAr: 'أستمع لآراء زملائي في فريقي ولا أقاطعهم وهم يتحدثون.',
    textEn: 'I listen to my teammates and do not interrupt them.',
  },
  {
    id: 'f3',
    competency: 'F',
    itemNumber: 19,
    textAr: 'أشارك أدواتي (مثل الأقلام أو الألوان) مع زملائي إذا احتاجوا إليها.',
    textEn: 'I share my supplies with classmates when they need them.',
  },
  {
    id: 'f4',
    competency: 'F',
    itemNumber: 20,
    textAr: 'أفضل العمل مع مجموعة على العمل بمفردي طوال الوقت.',
    textEn: 'I prefer working in a group rather than alone all the time.',
  },
  {
    id: 'f5',
    competency: 'F',
    itemNumber: 21,
    textAr: 'أشجع زملائي وأقول لهم كلمات طيبة عندما يجيبون إجابات صحيحة.',
    textEn: 'I encourage my classmates with kind words when they answer well.',
  },
  {
    id: 'f6',
    competency: 'F',
    itemNumber: 22,
    textAr: 'أقوم بنصيبي من العمل كاملاً عندما نكلف بمشروع جماعي.',
    textEn: 'I complete my full share of work in group projects.',
  },
  {
    id: 'f7',
    competency: 'F',
    itemNumber: 23,
    textAr: 'أتقبل العمل مع أي زميل في الصف، وليس فقط مع أصدقائي المقربين.',
    textEn: 'I accept working with any classmate, not just close friends.',
  },
  {
    id: 'f8',
    competency: 'F',
    itemNumber: 24,
    textAr: 'أتدخل بلطف لحل أي خلاف بسيط يحدث بين زملائي في الفريق.',
    textEn: 'I gently step in to resolve minor disagreements in my team.',
  },

  // 4. كفاءة الالتزام (Obligation - O) — 8 أسئلة
  {
    id: 'o1',
    competency: 'O',
    itemNumber: 25,
    textAr: 'ألتزم بالهدوء وقوانين الصف بمجرد دخول المعلم للحصة.',
    textEn: 'I stay calm and follow class rules as soon as the teacher enters.',
  },
  {
    id: 'o2',
    competency: 'O',
    itemNumber: 26,
    textAr: 'أحضر جميع أدواتي المدرسية وكتبي كل يوم ولا أنساها.',
    textEn: 'I bring all my school supplies and books every day.',
  },
  {
    id: 'o3',
    competency: 'O',
    itemNumber: 27,
    textAr: 'أسلم واجباتي المنزلية والصفية في موعدها المحدد تماماً.',
    textEn: 'I submit my homework and classwork strictly on time.',
  },
  {
    id: 'o4',
    competency: 'O',
    itemNumber: 28,
    textAr: 'أحافظ على نظافة مكاني وصفي طوال اليوم الدراسي.',
    textEn: 'I keep my desk and classroom clean throughout the school day.',
  },
  {
    id: 'o5',
    competency: 'O',
    itemNumber: 29,
    textAr: 'أستأذن المعلم قبل أن أتحدث أو أتحرك من مكاني.',
    textEn: 'I ask the teacher for permission before speaking or leaving my seat.',
  },
  {
    id: 'o6',
    competency: 'O',
    itemNumber: 30,
    textAr: 'أركز انتباهي مع المعلم ولا أنشغل بالحديث الجانبي مع زملائي.',
    textEn: 'I focus on the teacher and avoid side conversations.',
  },
  {
    id: 'o7',
    competency: 'O',
    itemNumber: 31,
    textAr: 'أرتدي الزي المدرسي الكامل والمرتب يومياً.',
    textEn: 'I wear the complete and neat school uniform daily.',
  },
  {
    id: 'o8',
    competency: 'O',
    itemNumber: 32,
    textAr: 'أعود إلى صفي فوراً بعد انتهاء الفسحة ولا أتأخر.',
    textEn: 'I return to my class immediately after break without delay.',
  },
];

export const STUDENT_SURVEY_SCALE = [
  { value: 5, labelAr: 'دائماً (5)', labelEn: 'Always (5)', descAr: '5 نقاط' },
  { value: 4, labelAr: 'غالباً (4)', labelEn: 'Often (4)', descAr: '4 نقاط' },
  { value: 3, labelAr: 'أحياناً (3)', labelEn: 'Sometimes (3)', descAr: '3 نقاط' },
  { value: 2, labelAr: 'نادراً (2)', labelEn: 'Rarely (2)', descAr: '2 نقطة' },
  { value: 1, labelAr: 'أبداً (1)', labelEn: 'Never (1)', descAr: '1 نقطة' },
];

export function createDefaultSurveyItems(defaultVal: number = 3): Record<string, number> {
  const items: Record<string, number> = {};
  STUDENT_SURVEY_QUESTIONS.forEach(q => {
    items[q.id] = defaultVal;
  });
  return items;
}
