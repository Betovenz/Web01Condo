export type UiLang = 'en' | 'th';

const STORAGE_KEY = 'condohub_ui_lang';

const DICT: Record<string, string> = {
  'ซื้อ-ขาย-เช่า คอนโด': 'Buy · Sell · Rent Condos',
  'หน้าแรก': 'Home',
  'ค้นหาคอนโด': 'Browse Condos',
  'แชท': 'Chat',
  'กระเป๋าเงิน': 'Wallet',
  'แพ็กเกจ': 'Packages',
  'โปรด': 'Favorites',
  'ประกาศฉัน': 'My Listings',
  'ข้อมูลส่วนตัว': 'Profile',
  'เพิ่มเติม': 'More',
  'เข้าสู่ระบบ': 'Sign In',
  'ลงประกาศ': 'Post Listing',
  'รายการโปรดของคุณ': 'Your Favorites',
  'ประกาศของฉัน': 'My Listings',
  'ทุกทำเล': 'All Locations',
  'ตัวกรองเพิ่ม': 'More Filters',
  'ล่าสุด': 'Newest',
  'ราคา: ต่ำ→สูง': 'Price: Low → High',
  'ราคา: สูง→ต่ำ': 'Price: High → Low',
  'รายการ': 'List',
  'แผนที่': 'Map',
  'ทุกแบบห้องนอน': 'All Bedrooms',
  'สตูดิโอ': 'Studio',
  '1 ห้องนอน': '1 Bedroom',
  '2 ห้องนอน': '2 Bedrooms',
  '3+ ห้องนอน': '3+ Bedrooms',
  'ทุกห้องน้ำ': 'All Bathrooms',
  '1+ ห้องน้ำ': '1+ Bath',
  '2+ ห้องน้ำ': '2+ Baths',
  'ทุกขนาดพื้นที่': 'All Sizes',
  '25+ ตร.ม.': '25+ sq.m.',
  '35+ ตร.ม.': '35+ sq.m.',
  '50+ ตร.ม.': '50+ sq.m.',
  '70+ ตร.ม.': '70+ sq.m.',
  'ทุกระดับชั้น': 'All Floors',
  'ชั้น 1–10': 'Floor 1–10',
  'ห้องนอน': 'Bedrooms',
  'ห้องน้ำ': 'Bathrooms',
  'พื้นที่ใช้สอย': 'Floor Area',
  'ชั้นที่': 'Floor',
  'ราคาต่อ ตร.ม.': 'Price / sq.m.',
  'ขนาดห้อง / ชั้น': 'Size / Floor',
  'ทำเล / รถไฟฟ้า': 'Location / Transit',
  'จุดเด่น': 'Highlights',
  'จัดการ': 'Manage',
  'รายละเอียดเพิ่มเติม': 'Description',
  'สิ่งอำนวยความสะดวก': 'Amenities',
  'รองรับชำระผ่านตัวกลาง': 'Escrow Protected',
  'มัดจำ (2 เดือน)': 'Deposit (2 months)',
  'ล่วงหน้า (1 เดือน)': 'Advance (1 month)',
  'รวมวันทำสัญญา': 'Total Move-in',
  'ข้อมูลผู้ลงประกาศ / ร้านค้า': 'Seller / Agent Info',
  'จัดการประกาศของคุณ': 'Manage Your Listing',
  'นัดวัน-เวลาเข้าดูห้อง': 'Schedule Viewing',
  'ยื่นข้อเสนอราคา (Make Offer)': 'Make an Offer',
  'ราคาตั้งปัจจุบัน': 'Asking Price',
  'ระบบกลาง CondoHub Escrow': 'CondoHub Escrow',
  'ส่ง': 'Send',
  'บัญชีเงินพักลูกค้า (Escrow Pool)': 'Escrow Pool',
  'รายได้แพลตฟอร์มสุทธิ': 'Net Platform Revenue',
  'คิวอนุมัติถอนเงิน / ข้อพิพาท': 'Withdrawal / Dispute Queue',
  'คิวอนุมัติการเติมแอด': 'Ad Top-Up Queue',
  'ดีล / คู่สัญญา': 'Deal / Counterparty',
  'ยอดเต็ม': 'Gross Amount',
  'ค่าธรรมเนียมเว็บ': 'Platform Fee',
  'สุทธิผู้ขาย': 'Seller Net',
  'สถานะ': 'Status',
  'โครงการ / หัวข้อ': 'Project / Title',
  'ประเภท': 'Type',
  'ราคา': 'Price',
  'สถานะแอด': 'Ad Status',
  'ยืนยันตัวตน': 'Verified',
  'ปกติ': 'Normal',
  'ทุกแพ็กเกจ': 'All Packages',
  'ผู้ใช้ / Username': 'User / Username',
  'อีเมล & เบอร์โทร': 'Email & Phone',
  'เครดิตแอดคงเหลือ': 'Ad Credits',
  'ยืนยันตัวตน (KYC)': 'Identity (KYC)',
  'อัปเดตรหัสล่าสุด': 'Last Password Update',
  'จัดการบัญชี': 'Manage Account',
  'ยืนยัน OTP แล้ว': 'OTP Verified',
  'เปลี่ยนรหัสผ่านให้ผู้ใช้': 'Reset User Password',
  'แก้ไขเครดิตแอดของผู้ใช้': 'Edit User Ad Credits',
  'เครดิตปัจจุบัน': 'Current Credits',
  'เลขที่สัญญา': 'Contract ID',
  'วันที่ทำรายการ:': 'Date:',
  'ผู้เสนอ / ผู้ซื้อ-ผู้เช่า:': 'Buyer / Tenant:',
  'ผู้รับข้อเสนอ / เจ้าของห้อง-ผู้ให้เช่า:': 'Owner / Landlord:',
  'ทรัพย์สิน:': 'Property:',
  'ราคาที่ตกลงกัน:': 'Agreed Price:',
  'ยอดเงินจอง / มัดจำผ่านระบบกลาง:': 'Escrow Deposit Amount:',
  'เงื่อนไขการพักเงินและปล่อยเงิน (Escrow):': 'Escrow Terms:',
  'โครงการคอนโด': 'Condo Project',
  'ผู้ชำระเงิน': 'Payer',
  'ผู้รับผลประโยชน์ (รอส่งมอบ)': 'Beneficiary (Pending)',
  'ราคาดีลที่ตกลง': 'Agreed Deal Price',
  'ยอดชำระเข้าบัญชีกลาง': 'Escrow Amount',
  '10:00 น.': '10:00',
  '11:30 น.': '11:30',
  '14:00 น.': '14:00',
  '16:00 น.': '16:00',
  '18:00 น.': '18:00',
  'เงินที่ชำระจะถูกพักไว้ในบัญชีกลาง CondoHub Escrow เพื่อความปลอดภัยของทั้งสองฝ่าย': 'Payments are held securely in CondoHub Escrow for both parties’ protection.',
  'ผู้ขาย/ผู้ให้เช่าจะได้รับเงินเมื่อผู้ซื้อ/ผู้เช่าตรวจรับห้องและกดยืนยันในระบบ': 'The seller/landlord receives funds once the buyer/tenant inspects and confirms.',
  'หากห้องไม่ตรงตามประกาศหรือเกิดข้อพิพาท สามารถกดร้องเรียนเพื่อให้แอดมินพิจารณาคืนเงินได้': 'If the unit does not match the listing or a dispute arises, you may file a claim for admin refund review.',
};

const PLACEHOLDER_DICT: Record<string, string> = {
  'ค้นหาชื่อ, @username, อีเมล, เบอร์...': 'Search name, @username, email, phone...',
  'อย่างน้อย 6 ตัวอักษร': 'At least 6 characters',
  'พิมพ์รหัสผ่านใหม่อีกครั้ง': 'Re-enter new password',
  'เช่น ขอดูส่วนกลางและที่จอดรถด้วย': 'e.g. Would like to view facilities and parking',
  'เช่น พร้อมวางมัดจำผ่านระบบกลางทันที': 'e.g. Ready to place escrow deposit immediately',
  'พิมพ์ข้อความ...': 'Type a message...',
};

const origText = new WeakMap<Text, string>();
const origPh = new WeakMap<Element, string>();
let currentLang: UiLang = (() => {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'th' ? 'th' : 'en';
  } catch {
    return 'en';
  }
})();
let applying = false;

export function getUiLang(): UiLang {
  return currentLang;
}

export function applyDomI18n(root: ParentNode = document.body): void {
  if (!root) return;
  applying = true;
  try {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const t = node as Text;
      const tag = t.parentElement?.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE') continue;
      if (!origText.has(t)) origText.set(t, t.nodeValue || '');
      const raw = origText.get(t) || '';
      const trimmed = raw.trim();
      if (!trimmed) continue;
      if (currentLang === 'en' && DICT[trimmed]) {
        t.nodeValue = raw.replace(trimmed, DICT[trimmed]);
      } else if (currentLang === 'th') {
        t.nodeValue = raw;
      }
    }

    root.querySelectorAll('input[placeholder], textarea[placeholder]').forEach((el) => {
      if (!origPh.has(el)) origPh.set(el, el.getAttribute('placeholder') || '');
      const rawPh = origPh.get(el) || '';
      if (currentLang === 'en' && PLACEHOLDER_DICT[rawPh]) {
        el.setAttribute('placeholder', PLACEHOLDER_DICT[rawPh]);
      } else if (currentLang === 'th') {
        el.setAttribute('placeholder', rawPh);
      }
    });
  } finally {
    applying = false;
  }
}

export function setUiLang(next: UiLang): void {
  currentLang = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // ignore
  }
  document.documentElement.lang = next;
  applyDomI18n(document.body);
  window.dispatchEvent(new CustomEvent('condohub-lang-change', { detail: next }));
}

export function initDomI18n(): void {
  document.documentElement.lang = currentLang;
  const target = document.getElementById('root') || document.body;
  applyDomI18n(target);
  const obs = new MutationObserver(() => {
    if (!applying) applyDomI18n(target);
  });
  obs.observe(target, { childList: true, subtree: true });
}
