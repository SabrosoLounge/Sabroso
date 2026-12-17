/**
 * Arabic / English text for the loyalty pages (customer card, staff, admin).
 * Every visible string lives here; add a key to BOTH languages.
 */
import { useEffect, useSyncExternalStore } from 'react'
import { loyaltyRules } from '../config/loyalty.ts'

export type Lang = 'ar' | 'en'

const { minBill, stampsForReward: goal } = loyaltyRules
/** Arabic-Indic digits for the Arabic texts. */
const an = (n: number) => n.toLocaleString('ar-EG')

const en = {
  langSwitch: 'العربية',
  back: 'Back',
  programName: 'SABROSO Stamp Card',
  programShort: 'Stamp Card',

  // Join
  joinTitle: 'Your coffee, rewarded',
  joinLead: `Collect ${goal} stamps and your next drink is on us.`,
  ruleBill: `1 stamp for every bill of ${minBill} EGP or more`,
  ruleGoal: `After ${goal} stamps, visit ${goal + 1} = 1 free drink of your choice`,
  ruleScan: 'The cashier scans your card – nothing to print',
  nameLabel: 'Your name',
  namePlaceholder: 'e.g. Mona Ahmed',
  mobileLabel: 'Mobile number',
  mobilePlaceholder: '01X XXXX XXXX',
  joinButton: 'Get my stamp card',
  joining: 'Creating your card…',
  consent: 'By joining, you agree that SABROSO may contact you on WhatsApp about your card and our offers. Reply STOP anytime.',
  haveCard: 'Already have a card on this phone?',
  openMyCard: 'Open my card',

  // Card
  hello: (name: string) => `Hi, ${name}`,
  stampsOf: (n: number) => `${n} of ${goal} stamps`,
  toGo: (n: number) => (n === 1 ? '1 more stamp to your free drink' : `${n} more stamps to your free drink`),
  rewardReadyTitle: 'Your free drink is ready!',
  rewardReadyText: 'Show this card at the counter and choose any drink.',
  free: 'FREE',
  freeDrink: 'Free drink',
  showQr: 'Show this code to the cashier',
  showQrHint: `One stamp per bill of ${minBill} EGP or more.`,
  stampAdded: 'Stamp added – thank you!',
  rewardRedeemed: 'Enjoy your free drink!',
  lastVisit: 'Last visit',
  memberSince: 'Member since',
  rewardsEarned: 'Free drinks enjoyed',
  never: '—',
  addToHome: 'Save this card to your home screen',
  addIos: 'iPhone: tap Share (square with arrow) → "Add to Home Screen".',
  addAndroid: 'Android: tap ⋮ (menu) → "Add to Home screen" or "Install app".',
  addTip: 'Or bookmark this page – the link is your card.',
  notMine: 'Not your card? Remove it from this phone',
  confirmRemove: 'Remove this card from this phone? Your stamps are kept – the cashier can bring it back with your mobile number.',
  cardMissing: 'We couldn’t find this card.',
  cardMissingHint: 'Join again, or ask the cashier to look you up by mobile number.',
  joinNow: 'Join now',
  welcome: `Welcome! Your card is ready. Show the code below to the cashier with every bill of ${minBill} EGP or more.`,
  refresh: 'Refresh',

  // Staff
  staffTitle: 'Cashier',
  staffPinTitle: 'Staff PIN',
  staffPinHint: 'Enter the staff PIN to add stamps. Customers can’t add stamps themselves.',
  pinLabel: 'PIN',
  unlock: 'Unlock',
  lock: 'Lock',
  staffHow: 'Scan the customer’s card QR with this phone’s camera, or find them by mobile number.',
  findByMobile: 'Find by mobile',
  find: 'Find',
  billLabel: 'Bill total (EGP)',
  billHint: `Minimum ${minBill} EGP for a stamp`,
  addStamp: 'Add stamp',
  redeem: 'Give free drink',
  redeemConfirm: 'Give the free drink now? The card restarts at 0 stamps.',
  undo: 'Undo last action',
  undoConfirm: 'Undo the last stamp / free drink on this card?',
  undone: 'Undone',
  done: 'Done',
  stampOk: (n: number) => `Stamp added – now ${n} of ${goal}`,
  redeemOk: 'Free drink given – card restarted',
  undoOk: 'Last action undone',
  rewardWaiting: `This customer has ${goal} stamps: give the free drink first.`,
  recent: 'Recent activity',
  evStamp: (bill: number | null) => `Stamp${bill ? ` · bill ${bill} EGP` : ''}`,
  evRedeem: 'Free drink',
  restoreTitle: 'Customer lost their card?',
  restoreHint: 'Let the customer scan this code with their phone to open their card again.',
  showRestore: 'Show card code for the customer',
  hideRestore: 'Hide code',
  scanAnother: 'Next customer',

  // Admin
  adminTitle: 'Loyalty admin',
  adminLogin: 'Admin password',
  passwordLabel: 'Password',
  signIn: 'Sign in',
  signOut: 'Sign out',
  customers: 'Customers',
  search: 'Search name or mobile',
  filterAll: 'All',
  filterInactive: 'Not visited',
  filterDays: 'days or more',
  filterReady: 'Free drink ready',
  filterNever: 'No stamps yet',
  statTotal: 'Customers',
  statActive: 'Visited in last 30 days',
  statRedeemed: 'Free drinks given',
  colName: 'Name',
  colMobile: 'Mobile',
  colStamps: 'Stamps',
  colVisits: 'Visits',
  colRewards: 'Free drinks',
  colLastVisit: 'Last visit',
  colJoined: 'Joined',
  daysAgo: (n: number) => (n === 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`),
  noVisitYet: 'no visit yet',
  exportCsv: 'Export Excel / CSV',
  exportContacts: 'Export for Google Contacts',
  exportNote:
    'WhatsApp Business broadcasts only reach people who saved your number. Import the Google Contacts file at contacts.google.com, then create the broadcast list in the WhatsApp Business app.',
  showing: (n: number, total: number) => `${n} of ${total}`,
  delete: 'Delete',
  deleteConfirm: (name: string) => `Delete ${name} and all their stamps? This cannot be undone.`,
  message: 'WhatsApp',
  empty: 'No customers match.',
  loading: 'Loading…',

  errors: {
    invalid_name: 'Please enter your name (2–60 letters).',
    invalid_mobile: 'Please enter a valid Egyptian mobile number (e.g. 010 1234 5678).',
    mobile_exists: 'This number already has a stamp card. Ask the cashier to open it for you.',
    too_many_attempts: 'Too many tries. Please wait 15 minutes and try again.',
    wrong_secret: 'Wrong PIN or password.',
    not_configured: 'Not set up yet: the PIN / password is missing in the site settings.',
    login_required: 'Please unlock again.',
    forbidden: 'Not allowed.',
    card_not_found: 'Card not found.',
    bill_too_low: `Stamps are only for bills of ${minBill} EGP or more.`,
    already_stamped: 'This card was stamped less than 5 minutes ago (double scan?).',
    reward_ready: `This card already has ${goal} stamps: give the free drink first.`,
    not_enough_stamps: `Not enough stamps yet (${goal} needed).`,
    nothing_to_undo: 'Nothing to undo (only the last 15 minutes).',
    database_not_configured: 'Not set up yet: the database is missing in the site settings.',
    network: 'No connection. Check the internet and try again.',
    server_error: 'Something went wrong. Please try again.',
  } as Record<string, string>,
}

type Dict = typeof en

const ar: Dict = {
  langSwitch: 'English',
  back: 'رجوع',
  programName: 'بطاقة أختام سابروسو',
  programShort: 'بطاقة الأختام',

  joinTitle: 'قهوتك عليها مكافأة',
  joinLead: `اجمع ${an(goal)} أختام، ومشروبك اللي بعدهم علينا.`,
  ruleBill: `ختم واحد لكل فاتورة ${an(minBill)} جنيه أو أكثر`,
  ruleGoal: `بعد ${an(goal)} أختام، الزيارة رقم ${an(goal + 1)} = مشروب مجاني من اختيارك`,
  ruleScan: 'الكاشير يمسح بطاقتك من الموبايل – مفيش حاجة تتطبع',
  nameLabel: 'اسمك',
  namePlaceholder: 'مثال: منى أحمد',
  mobileLabel: 'رقم الموبايل',
  mobilePlaceholder: '01X XXXX XXXX',
  joinButton: 'احصل على بطاقتي',
  joining: 'جاري إنشاء بطاقتك…',
  consent: 'بالتسجيل، أنت توافق إن سابروسو تتواصل معاك على واتساب بخصوص بطاقتك وعروضنا. تقدر توقف الرسائل في أي وقت.',
  haveCard: 'عندك بطاقة على الموبايل ده؟',
  openMyCard: 'افتح بطاقتي',

  hello: (name: string) => `أهلاً، ${name}`,
  stampsOf: (n: number) => `${an(n)} من ${an(goal)} أختام`,
  toGo: (n: number) => (n === 1 ? 'فاضل ختم واحد على مشروبك المجاني' : `فاضل ${an(n)} أختام على مشروبك المجاني`),
  rewardReadyTitle: 'مشروبك المجاني جاهز!',
  rewardReadyText: 'اعرض البطاقة دي على الكاشير واختار أي مشروب.',
  free: 'مجاناً',
  freeDrink: 'مشروب مجاني',
  showQr: 'اعرض الكود ده على الكاشير',
  showQrHint: `ختم واحد لكل فاتورة ${an(minBill)} جنيه أو أكثر.`,
  stampAdded: 'تم إضافة ختم – شكراً لزيارتك!',
  rewardRedeemed: 'بالهنا والشفا مشروبك المجاني!',
  lastVisit: 'آخر زيارة',
  memberSince: 'عضو من',
  rewardsEarned: 'مشروبات مجانية',
  never: '—',
  addToHome: 'احفظ البطاقة على شاشة الموبايل',
  addIos: 'آيفون: اضغط مشاركة (المربع والسهم) ← "إضافة إلى الشاشة الرئيسية".',
  addAndroid: 'أندرويد: اضغط ⋮ (القائمة) ← "إضافة إلى الشاشة الرئيسية" أو "تثبيت التطبيق".',
  addTip: 'أو احفظ الصفحة في المفضلة – الرابط ده هو بطاقتك.',
  notMine: 'مش بطاقتك؟ امسحها من الموبايل ده',
  confirmRemove: 'تمسح البطاقة من الموبايل ده؟ أختامك محفوظة – الكاشير يقدر يرجعها برقم موبايلك.',
  cardMissing: 'مش لاقيين البطاقة دي.',
  cardMissingHint: 'سجّل من جديد، أو اطلب من الكاشير يدور عليك برقم الموبايل.',
  joinNow: 'سجّل الآن',
  welcome: `أهلاً بيك! بطاقتك جاهزة. اعرض الكود اللي تحت على الكاشير مع كل فاتورة ${an(minBill)} جنيه أو أكثر.`,
  refresh: 'تحديث',

  staffTitle: 'الكاشير',
  staffPinTitle: 'رمز الموظفين',
  staffPinHint: 'اكتب رمز الموظفين لإضافة الأختام. العميل ما يقدرش يضيف أختام بنفسه.',
  pinLabel: 'الرمز',
  unlock: 'فتح',
  lock: 'قفل',
  staffHow: 'امسح كود بطاقة العميل بكاميرا الموبايل ده، أو دوّر عليه برقم الموبايل.',
  findByMobile: 'بحث برقم الموبايل',
  find: 'بحث',
  billLabel: 'إجمالي الفاتورة (جنيه)',
  billHint: `الحد الأدنى للختم ${an(minBill)} جنيه`,
  addStamp: 'إضافة ختم',
  redeem: 'تسليم المشروب المجاني',
  redeemConfirm: 'تسليم المشروب المجاني دلوقتي؟ البطاقة هترجع صفر أختام.',
  undo: 'تراجع عن آخر عملية',
  undoConfirm: 'تتراجع عن آخر ختم / مشروب مجاني على البطاقة دي؟',
  undone: 'تم التراجع',
  done: 'تم',
  stampOk: (n: number) => `تم إضافة الختم – ${an(n)} من ${an(goal)}`,
  redeemOk: 'تم تسليم المشروب المجاني – البطاقة بدأت من جديد',
  undoOk: 'تم التراجع عن آخر عملية',
  rewardWaiting: `العميل معاه ${an(goal)} أختام: سلّمه المشروب المجاني الأول.`,
  recent: 'آخر العمليات',
  evStamp: (bill: number | null) => `ختم${bill ? ` · فاتورة ${an(bill)} جنيه` : ''}`,
  evRedeem: 'مشروب مجاني',
  restoreTitle: 'العميل ضاعت منه البطاقة؟',
  restoreHint: 'خلّي العميل يمسح الكود ده بموبايله عشان تفتح بطاقته تاني.',
  showRestore: 'اعرض كود البطاقة للعميل',
  hideRestore: 'إخفاء الكود',
  scanAnother: 'العميل التالي',

  adminTitle: 'إدارة برنامج الولاء',
  adminLogin: 'كلمة سر الإدارة',
  passwordLabel: 'كلمة السر',
  signIn: 'دخول',
  signOut: 'خروج',
  customers: 'العملاء',
  search: 'ابحث بالاسم أو الرقم',
  filterAll: 'الكل',
  filterInactive: 'ما زارش من',
  filterDays: 'يوم أو أكثر',
  filterReady: 'مشروب مجاني جاهز',
  filterNever: 'بدون أختام',
  statTotal: 'العملاء',
  statActive: 'زاروا آخر ٣٠ يوم',
  statRedeemed: 'مشروبات مجانية اتسلمت',
  colName: 'الاسم',
  colMobile: 'الموبايل',
  colStamps: 'الأختام',
  colVisits: 'الزيارات',
  colRewards: 'مشروبات مجانية',
  colLastVisit: 'آخر زيارة',
  colJoined: 'تاريخ التسجيل',
  daysAgo: (n: number) => (n === 0 ? 'النهارده' : n === 1 ? 'امبارح' : `من ${an(n)} يوم`),
  noVisitYet: 'لسه ما زارش',
  exportCsv: 'تصدير Excel / CSV',
  exportContacts: 'تصدير لجهات اتصال Google',
  exportNote:
    'رسائل البث في واتساب بيزنس بتوصل بس للي حافظين رقمكم. استورد ملف جهات الاتصال على contacts.google.com، وبعدين اعمل قائمة البث من تطبيق واتساب بيزنس.',
  showing: (n: number, total: number) => `${an(n)} من ${an(total)}`,
  delete: 'حذف',
  deleteConfirm: (name: string) => `حذف ${name} وكل أختامه؟ مش هينفع ترجعها.`,
  message: 'واتساب',
  empty: 'مفيش عملاء مطابقين.',
  loading: 'جاري التحميل…',

  errors: {
    invalid_name: 'من فضلك اكتب اسمك (من ٢ لـ ٦٠ حرف).',
    invalid_mobile: 'من فضلك اكتب رقم موبايل مصري صحيح (مثال: 010 1234 5678).',
    mobile_exists: 'الرقم ده عنده بطاقة أختام بالفعل. اطلب من الكاشير يفتحهالك.',
    too_many_attempts: 'محاولات كتير. استنى ١٥ دقيقة وحاول تاني.',
    wrong_secret: 'الرمز أو كلمة السر غلط.',
    not_configured: 'لسه ما اتجهزش: الرمز / كلمة السر مش موجودين في إعدادات الموقع.',
    login_required: 'من فضلك افتح تاني.',
    forbidden: 'غير مسموح.',
    card_not_found: 'البطاقة مش موجودة.',
    bill_too_low: `الأختام للفواتير من ${an(minBill)} جنيه أو أكثر بس.`,
    already_stamped: 'البطاقة دي اتختمت من أقل من ٥ دقايق (مسح مرتين؟).',
    reward_ready: `البطاقة فيها ${an(goal)} أختام بالفعل: سلّم المشروب المجاني الأول.`,
    not_enough_stamps: `الأختام لسه مش كفاية (محتاج ${an(goal)}).`,
    nothing_to_undo: 'مفيش حاجة تتلغي (آخر ١٥ دقيقة بس).',
    database_not_configured: 'لسه ما اتجهزش: قاعدة البيانات مش موجودة في إعدادات الموقع.',
    network: 'مفيش اتصال. اتأكد من الإنترنت وحاول تاني.',
    server_error: 'حصلت مشكلة. حاول تاني.',
  },
}

const dicts: Record<Lang, Dict> = { en, ar }
const KEY = 'sabroso.lang'
const listeners = new Set<() => void>()

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'ar' || saved === 'en') return saved
  } catch {
    /* private mode */
  }
  return navigator.language?.toLowerCase().startsWith('ar') ? 'ar' : 'en'
}

let current: Lang = typeof window === 'undefined' ? 'en' : initialLang()

export function setLang(lang: Lang) {
  current = lang
  try {
    localStorage.setItem(KEY, lang)
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l())
}

/** Current language + dictionary; also sets <html lang/dir> while a loyalty page is shown. */
export function useLang() {
  const lang = useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => current,
  )
  useEffect(() => {
    const html = document.documentElement
    html.lang = lang
    html.dir = lang === 'ar' ? 'rtl' : 'ltr'
    return () => {
      html.lang = 'en'
      html.dir = 'ltr'
    }
  }, [lang])
  return { lang, t: dicts[lang] }
}

export type T = Dict

/** Numbers in the reader's digits (Arabic-Indic in Arabic). */
export const fmtNum = (lang: Lang, n: number) => n.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US')

export const fmtDate = (lang: Lang, iso: string | null) =>
  iso
    ? new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(
        new Date(iso),
      )
    : '—'

export const fmtTime = (lang: Lang, iso: string) =>
  new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(iso))
