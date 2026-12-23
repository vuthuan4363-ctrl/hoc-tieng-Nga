/**
 * Dịch nhãn ngữ pháp OpenCorpora (từ pymorphy3) sang tiếng Việt cho thẻ tra từ.
 */
const POS: Record<string, string> = {
  NOUN: 'danh từ',
  ADJF: 'tính từ',
  ADJS: 'tính từ ngắn',
  COMP: 'so sánh hơn',
  VERB: 'động từ',
  INFN: 'động từ nguyên thể',
  PRTF: 'phân từ',
  PRTS: 'phân từ ngắn',
  GRND: 'trạng động từ',
  NUMR: 'số từ',
  ADVB: 'trạng từ',
  NPRO: 'đại từ',
  PRED: 'từ vị ngữ',
  PREP: 'giới từ',
  CONJ: 'liên từ',
  PRCL: 'tiểu từ',
  INTJ: 'thán từ',
};

const CASES: Record<string, string> = {
  nomn: 'cách 1 (chủ cách)',
  gent: 'cách 2 (sở hữu cách)',
  gen2: 'cách 2 (dạng phụ)',
  datv: 'cách 3 (tặng cách)',
  accs: 'cách 4 (đối cách)',
  acc2: 'cách 4 (dạng phụ)',
  ablt: 'cách 5 (công cụ cách)',
  loct: 'cách 6 (giới cách)',
  loc2: 'cách 6 (dạng -у́/-ю́)',
  voct: 'hô cách',
};

const OTHER: Record<string, string> = {
  sing: 'số ít',
  plur: 'số nhiều',
  masc: 'giống đực',
  femn: 'giống cái',
  neut: 'giống trung',
  ms_f: 'giống đực/cái',
  perf: 'thể hoàn thành',
  impf: 'thể chưa hoàn thành',
  pres: 'hiện tại',
  past: 'quá khứ',
  futr: 'tương lai',
  '1per': 'ngôi 1',
  '2per': 'ngôi 2',
  '3per': 'ngôi 3',
  impr: 'mệnh lệnh',
  actv: 'chủ động',
  pssv: 'bị động',
  Name: 'tên riêng',
  Surn: 'họ',
  Patr: 'phụ danh',
  Geox: 'địa danh',
};

const ORDER = ['pos', 'case', 'number', 'gender', 'aspect', 'tense', 'person', 'other'] as const;

function slot(tag: string): (typeof ORDER)[number] {
  if (POS[tag]) return 'pos';
  if (CASES[tag]) return 'case';
  if (tag === 'sing' || tag === 'plur') return 'number';
  if (['masc', 'femn', 'neut', 'ms_f'].includes(tag)) return 'gender';
  if (tag === 'perf' || tag === 'impf') return 'aspect';
  if (['pres', 'past', 'futr'].includes(tag)) return 'tense';
  if (/^[123]per$/.test(tag)) return 'person';
  return 'other';
}

/** Ví dụ: ["NOUN","masc","sing","loct"] → "danh từ, cách 6 (giới cách), số ít, giống đực". */
export function describeTags(tags: string[]): string {
  const parts = tags
    .map((t) => ({ t, s: slot(t), label: POS[t] ?? CASES[t] ?? OTHER[t] }))
    .filter((x): x is { t: string; s: (typeof ORDER)[number]; label: string } => !!x.label)
    .sort((a, b) => ORDER.indexOf(a.s) - ORDER.indexOf(b.s));
  return [...new Set(parts.map((p) => p.label))].join(', ');
}

/** Nhãn ngắn cho từ loại trong từ điển của app. */
export const POS_VI: Record<string, string> = {
  noun: 'danh từ',
  verb: 'động từ',
  adj: 'tính từ',
  adv: 'trạng từ',
  pron: 'đại từ',
  num: 'số từ',
  prep: 'giới từ',
  conj: 'liên từ',
  part: 'tiểu từ',
  interj: 'thán từ',
  phrase: 'cụm từ',
  name: 'tên riêng',
  pred: 'từ vị ngữ',
};

export const GENDER_VI: Record<string, string> = {
  m: 'giống đực',
  f: 'giống cái',
  n: 'giống trung',
  pl: 'chỉ số nhiều',
};

/** Sáu cách và câu hỏi đi kèm (cách 1…6) — cho bảng cách của mục từ và trò chơi «Chuỗi cách». */
export const CASE_INFO = [
  { n: 1, q: 'кто? что?' },
  { n: 2, q: 'кого́? чего́?' },
  { n: 3, q: 'кому́? чему́?' },
  { n: 4, q: 'кого́? что?' },
  { n: 5, q: 'кем? чем?' },
  { n: 6, q: 'о ком? о чём?' },
] as const;
