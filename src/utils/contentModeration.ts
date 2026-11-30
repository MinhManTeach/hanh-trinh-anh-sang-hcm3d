/**
 * Content moderation filter for the Ho Chi Minh Cultural Space 3D Guestbook.
 * Blocks profanity, vulgarity, insults, political incitement, historical distortion,
 * regional discrimination, and divisive rhetoric against Vietnamese national unity.
 */

export interface ModerationResult {
  allowed: boolean;
  reason?: string;
}

// Helper: normalize Vietnamese text to lowercase with diacritics preserved
function normalizeKeepAccents(str: string): string {
  return str
    .toLowerCase()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()?"'[\]\\|<>@+]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Helper: strip Vietnamese diacritics to catch unaccented evasions
function stripAccents(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()?"'[\]\\|<>@+]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// 1. Exact whole-word tokens (checked on both accented and unaccented words)
const BLOCKED_WORDS_UNACCENTED = new Set([
  // Common Vietnamese profanity & slang abbreviations
  'dm',
  'dmm',
  'dcm',
  'dcmm',
  'dkm',
  'dkmm',
  'vcl',
  'vl',
  'vkl',
  'vcc',
  'cc',
  'cl',
  'clm',
  'cml',
  'dit',
  'du',
  'deo',
  'dech',
  'lon',
  'loz',
  'l0n',
  'cac',
  'cak',
  'c4c',
  'buoi',
  'bimbim',
  'cut',
  'shit',
  'fuck',
  'fucking',
  'bitch',
  'asshole',
  'bastard',
  'dick',
  'pussy',
  'wtf',
  'stfu',
  'ngu',
  'nguu',
  'khonnan',
  'matday',
  'sucvat',
  'chode',
  'khung',
  'dien',
  // Extremist / divisive acronyms
  'vnch',
  '3que',
  'baque',
  '3soc',
  'basoc',
  'cali',
  'calif',
  'congphinh',
  'viettan',
]);

// 2. Multi-word phrases (checked on unaccented normalized string)
const BLOCKED_PHRASES_UNACCENTED: string[] = [
  // Profanity & insults
  'dit me',
  'du ma',
  'du me',
  'con me may',
  'cha may',
  'bo may',
  'me may',
  'con cho',
  'do ngu',
  'oc cho',
  'suc vat',
  'mat day',
  'khon nan',
  'vo hoc',
  'rac ruoi',
  'deo hieu',
  'vai lon',
  'vai ca',
  'con cac',
  'cai lon',
  'dau buoi',
  'an cut',
  'chet tiet',
  'chet bam',
  'do dien',
  'than kinh',

  // Political incitement, anti-state, historical distortion, insulting leaders
  'phan dong',
  'chong pha',
  'lat do',
  'dao chinh',
  'doc tai',
  'che do thoi nat',
  'cong san doc tai',
  'de dat nuoc',
  'ban nuoc',
  'tay sai',
  'xuyen tac',
  'bia dat',
  'nhoi so',
  'tuyen truyen',
  'mi dan',
  'lua bip',
  'gia doi',
  'viet nam cong hoa',
  'co vang',
  'ba que',
  'ba soc',
  'viet tan',
  'bieu tinh',
  'bao dong',
  'khung bo',
  'ly khai',
  'tu do ngon luan gia',
  'nhan quyen gia',

  // Regional discrimination & dividing national unity (chia rẽ đoàn kết dân tộc / vùng miền)
  'bac ky',
  'nam ky',
  'trung ky',
  'parky',
  'bake',
  'namke',
  'bucky',
  'chia re dan toc',
  'chia re vung mien',
  'phan biet vung mien',
  'dan thanh hoa',
  'bon mien bac',
  'bon mien nam',
  'bon mien trung',
  'bon dan toc',
];

// 3. Accented sensitive phrases
const BLOCKED_PHRASES_ACCENTED: string[] = [
  'địt',
  'đụ',
  'đéo',
  'đếch',
  'lồn',
  'cặc',
  'buồi',
  'cứt',
  'đĩ',
  'điếm',
  'chó đẻ',
  'súc vật',
  'mất dạy',
  'khốn nạn',
  'óc chó',
  'phản động',
  'chống phá',
  'lật đổ',
  'bạo động',
  'biểu tình',
  'bắc kỳ',
  'nam kỳ',
  'trung kỳ',
  'ba que',
  'cờ vàng',
  'việt tân',
  'chia rẽ dân tộc',
  'phân biệt vùng miền',
  'nhồi sọ',
  'xuyên tạc',
];

export function validateGuestbookInput(author: string, message: string): ModerationResult {
  const combinedRaw = `${author} ${message}`.trim();

  if (message.trim().length < 6) {
    return {
      allowed: false,
      reason: 'Lưu bút quá ngắn. Vui lòng viết cảm nghĩ đầy đủ và ý nghĩa hơn (tối thiểu 6 ký tự).',
    };
  }

  if (message.trim().length > 500 || author.trim().length > 80) {
    return {
      allowed: false,
      reason: 'Nội dung lưu bút vượt quá độ dài cho phép (tối đa 500 ký tự).',
    };
  }

  // Block URLs / external spam links
  if (/(https?:\/\/|www\.|\.com|\.net|\.org|\.vn|t\.me|zalo\.me)/i.test(combinedRaw)) {
    return {
      allowed: false,
      reason: 'Vui lòng không chèn đường dẫn (link) hoặc quảng cáo vào Sổ Lưu Bút.',
    };
  }

  // Block excessive repeated characters / gibberish spam (e.g., "aaaaaaa")
  if (/(.)\1{5,}/i.test(combinedRaw)) {
    return {
      allowed: false,
      reason: 'Nội dung có ký tự lặp bất thường. Vui lòng viết cảm nghĩ nghiêm túc, rõ ràng.',
    };
  }

  const accentedNorm = ` ${normalizeKeepAccents(combinedRaw)} `;
  const unaccentedNorm = ` ${stripAccents(combinedRaw)} `;
  const words = unaccentedNorm.trim().split(/\s+/);

  // Check single-word tokens
  for (const w of words) {
    if (BLOCKED_WORDS_UNACCENTED.has(w)) {
      return {
        allowed: false,
        reason:
          'Nội dung chứa từ ngữ không phù hợp với sự trang nghiêm của Không gian Văn hóa Hồ Chí Minh. Vui lòng sử dụng ngôn từ lịch sự, văn minh.',
      };
    }
  }

  // Check accented phrases
  for (const phrase of BLOCKED_PHRASES_ACCENTED) {
    if (accentedNorm.includes(` ${phrase} `) || accentedNorm.includes(phrase)) {
      return {
        allowed: false,
        reason:
          'Nội dung chứa từ ngữ vi phạm quy tắc ứng xử văn minh hoặc ảnh hưởng đến tinh thần đoàn kết dân tộc. Vui lòng điều chỉnh lại.',
      };
    }
  }

  // Check unaccented phrases (with word boundaries)
  for (const phrase of BLOCKED_PHRASES_UNACCENTED) {
    if (unaccentedNorm.includes(` ${phrase} `)) {
      return {
        allowed: false,
        reason:
          'Nội dung chứa từ ngữ không phù hợp hoặc vi phạm quy định về văn hóa, đoàn kết dân tộc. Vui lòng sử dụng ngôn từ chuẩn mực.',
      };
    }
  }

  return { allowed: true };
}

export const PRESET_REFLECTIONS: string[] = [
  'Qua hành trình tham quan 3D, em càng thêm kính yêu Bác Hồ và tự hào về truyền thống đoàn kết, kiên cường của dân tộc Việt Nam.',
  'Không gian Văn hóa Hồ Chí Minh giúp tôi thấm nhuần hơn bài học về đức tính Cần, Kiệm, Liêm, Chính và lối sống giản dị của Người.',
  'Nguyện ra sức học tập, rèn luyện đạo đức và góp phần xây dựng đất nước Việt Nam hòa bình, thống nhất, giàu mạnh như di nguyện của Bác.',
];
