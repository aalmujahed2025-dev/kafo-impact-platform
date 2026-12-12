import { BadgeThresholds, CompetencyInfo, CompetencyKey, ShieldLevel } from '../types';

export const DEFAULT_BADGE_THRESHOLDS: BadgeThresholds = {
  falcon: 10,
  knight: 20,
  nakhuda: 30,
  kafo: 40,
};

export interface ShieldMeta {
  key: ShieldLevel;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  primaryColor: string;
  secondaryColor: string;
}

export const SHIELD_METADATA: Record<ShieldLevel, ShieldMeta> = {
  falcon: {
    key: 'falcon',
    nameAr: 'درع الصقر',
    nameEn: 'Falcon Shield',
    descriptionAr: 'رؤية ثاقبة وطموح يحلق عالياً',
    primaryColor: '#D49A3A',
    secondaryColor: '#FDE68A',
  },
  knight: {
    key: 'knight',
    nameAr: 'درع الفارس',
    nameEn: 'Knight Shield',
    descriptionAr: 'شجاعة ومروءة ومبادرة في الميدان',
    primaryColor: '#64748B',
    secondaryColor: '#E2E8F0',
  },
  nakhuda: {
    key: 'nakhuda',
    nameAr: 'درع النوخذة',
    nameEn: 'Nakhuda Shield',
    descriptionAr: 'قيادة وتعاون وإبحار نحو التميز',
    primaryColor: '#8B4513',
    secondaryColor: '#E5967E',
  },
  kafo: {
    key: 'kafo',
    nameAr: 'درع بصمة كفو',
    nameEn: 'KAFO Impact Shield',
    descriptionAr: 'القمة القيادية وأثرٌ مستدام يبقى',
    primaryColor: '#7A2035',
    secondaryColor: '#E5967E',
  },
};

export function getEarnedShields(
  totalPoints: number,
  thresholds: BadgeThresholds = DEFAULT_BADGE_THRESHOLDS
): ShieldLevel[] {
  const earned: ShieldLevel[] = [];
  if (totalPoints >= thresholds.falcon) earned.push('falcon');
  if (totalPoints >= thresholds.knight) earned.push('knight');
  if (totalPoints >= thresholds.nakhuda) earned.push('nakhuda');
  if (totalPoints >= thresholds.kafo) earned.push('kafo');
  return earned;
}

export function getHighestShield(
  totalPoints: number,
  thresholds: BadgeThresholds = DEFAULT_BADGE_THRESHOLDS
): ShieldLevel | null {
  if (totalPoints >= thresholds.kafo) return 'kafo';
  if (totalPoints >= thresholds.nakhuda) return 'nakhuda';
  if (totalPoints >= thresholds.knight) return 'knight';
  if (totalPoints >= thresholds.falcon) return 'falcon';
  return null;
}

export const COMPETENCIES: Record<CompetencyKey, CompetencyInfo> = {
  K: {
    key: 'K',
    code: 'K',
    shortAr: 'الوعي',
    nameAr: 'الوعي الذاتي',
    nameEn: 'Knowledge & Self-Awareness',
    mottoAr: 'مَن عَرَفَ نَفْسَهُ، أَبْصَرَ دَرْبَه',
    descriptionAr: 'الوعي الذاتي، التفكير الناقد، ومعرفة نقاط القوة والتطور',
    descriptionEn: 'Self-awareness, curiosity, critical thinking, and reflection',
    color: '#E5967E',
    bgColor: 'bg-[#E5967E]/15',
    borderColor: 'border-[#E5967E]',
    textColor: 'text-[#B55B40]',
    iconName: 'Brain',
    badgeNameAr: 'سفير الوعي الذاتي',
    badgeNameEn: 'Self-Awareness Ambassador',
  },
  A: {
    key: 'A',
    code: 'A',
    shortAr: 'الشجاعة',
    nameAr: 'الشجاعة',
    nameEn: 'Action & Courage',
    mottoAr: 'خَيْرُكُمْ مَنْ بَدَأ',
    descriptionAr: 'المبادرة الذاتية، الشجاعة في الطرح والمشاركة، وحل المشكلات',
    descriptionEn: 'Taking initiative, boldness, problem-solving, and positive action',
    color: '#EC9574',
    bgColor: 'bg-[#EC9574]/15',
    borderColor: 'border-[#EC9574]',
    textColor: 'text-[#BC5E3B]',
    iconName: 'Zap',
    badgeNameAr: 'سفير الشجاعة',
    badgeNameEn: 'Courage Ambassador',
  },
  F: {
    key: 'F',
    code: 'F',
    shortAr: 'التعاون',
    nameAr: 'التعاون',
    nameEn: 'Fellowship & Cooperation',
    mottoAr: 'المُؤمِنُ لِلمُؤمِنِ كَالبُنيَان',
    descriptionAr: 'العمل الجماعي، مساندة الأقران، والعمل بروح الفريق الواحد',
    descriptionEn: 'Team collaboration, peer support, active listening, and synergy',
    color: '#D95046',
    bgColor: 'bg-[#D95046]/15',
    borderColor: 'border-[#D95046]',
    textColor: 'text-[#B5372E]',
    iconName: 'Users',
    badgeNameAr: 'سفير التعاون',
    badgeNameEn: 'Fellowship Ambassador',
  },
  O: {
    key: 'O',
    code: 'O',
    shortAr: 'الالتزام',
    nameAr: 'الالتزام',
    nameEn: 'Obligation & Commitment',
    mottoAr: 'مَن ثَبَتَ نَبَت',
    descriptionAr: 'الانضباط السلوكي، الوفاء بالعهود، وتحمل المسؤولية وإتقان المهام',
    descriptionEn: 'Discipline, accountability, punctuality, and fulfilling duties',
    color: '#87C6B5',
    bgColor: 'bg-[#87C6B5]/20',
    borderColor: 'border-[#87C6B5]',
    textColor: 'text-[#3C7C6B]',
    iconName: 'ShieldCheck',
    badgeNameAr: 'سفير الالتزام',
    badgeNameEn: 'Commitment Ambassador',
  },
};

export const QUICK_BEHAVIOR_TAGS: Record<CompetencyKey, { ar: string; en: string }[]> = {
  K: [
    { ar: 'مشاركة علمية مميزة', en: 'Outstanding class response' },
    { ar: 'طرح سؤال ذكي وعميق', en: 'Thoughtful deep question' },
    { ar: 'وعي ذاتي وتصحيح الخطأ', en: 'Self-reflection & growth' },
    { ar: 'ربط الدرس بالواقع', en: 'Connecting concepts to real world' },
  ],
  A: [
    { ar: 'المبادرة بالتطوع والمهمة', en: 'Volunteered proactively' },
    { ar: 'الشجاعة في الإلقاء والعرض', en: 'Courage in presentation' },
    { ar: 'حل مشكلة بطريقة مبتكرة', en: 'Creative problem-solving' },
    { ar: 'تحدي الصعوبات بإصرار', en: 'Perseverance through difficulty' },
  ],
  F: [
    { ar: 'مساعدة زميل في فهم الدرس', en: 'Supported a peer in learning' },
    { ar: 'قيادة نقاش المجموعة برقي', en: 'Led group discussion smoothly' },
    { ar: 'احترام آراء أعضاء المجموعة', en: 'Respected group perspectives' },
    { ar: 'نشر الحماس والتشجيع', en: 'Spread enthusiasm & morale' },
  ],
  O: [
    { ar: 'الحضور والانضباط المبكر', en: 'Punctuality & readiness' },
    { ar: 'إنجاز المهمة بإتقان', en: 'High quality task delivery' },
    { ar: 'الاعتناء بنظافة ونظام الصف', en: 'Classroom stewardship' },
    { ar: 'الالتزام بقواعد السلوك', en: 'Exemplary conduct' },
  ],
};

export const RECOVERY_MISSION_SUGGESTIONS: { note: string; mission: string; comp: CompetencyKey }[] = [
  {
    note: 'تشتت أو حديث جانبي أثناء الشرح',
    mission: 'تنظيم طاولة المجموعة ومساعدة زميل في تدوين الملاحظات',
    comp: 'O',
  },
  {
    note: 'عدم إحضار الأدوات أو تأخر في بدء المهمة',
    mission: 'تجهيز أدوات المجموعة للحصة القادمة والالتزام بالهدوء التام',
    comp: 'O',
  },
  {
    note: 'مقاطعة زميل أثناء النقاش',
    mission: 'تقديم اعتذار لطيف والإنصات الكامل لزملائه مع تلخيص فكرة أحدهم',
    comp: 'F',
  },
  {
    note: 'التردد في المشاركة أو عدم إكمال النشاط',
    mission: 'المبادرة بقراءة فقرة أو حل تمرين على السبورة بشجاعة',
    comp: 'A',
  },
];

export const GROUP_PRESET_COLORS = [
  { name: 'خوخي الأدعم', hex: '#E5967E' },
  { name: 'عنابي الزبارة', hex: '#7A2035' },
  { name: 'مرجاني لوسيل', hex: '#D95046' },
  { name: 'فيروزي الشقب', hex: '#87C6B5' },
  { name: 'برتقالي المبادرة', hex: '#EC9574' },
];
