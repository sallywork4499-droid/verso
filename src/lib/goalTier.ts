/**
 * Nấc tiến độ trong ngày, tính theo mục tiêu của từng người (v2.14).
 *
 * Mỗi nấc là một viên đá quý. Màu đậm dần theo số câu và sắc xoay dần:
 *
 *   0 câu                       → none      Chưa làm
 *   dưới nửa mục tiêu           → pearl     Ngọc trai       (mới khởi động)
 *   từ nửa tới mục tiêu         → rose      Vàng hồng       (sắp tới đích)
 *   đạt mục tiêu                → amber     Hổ phách        (đạt mục tiêu)
 *   vượt mục tiêu 1 bước        → ruby      Hồng ngọc
 *   vượt mục tiêu 2 bước trở lên→ amethyst  Thạch anh tím
 *
 * v2.15: một bước = 10 câu, hoặc bằng mục tiêu nếu mục tiêu dưới 10.
 * Trước đây là gấp đôi, gấp ba mục tiêu, nên ai đặt 30 câu phải làm 60, 90 câu
 * mới thấy viên mới. Mục tiêu 5 và 10 câu thì mốc không đổi.
 *
 * Dùng chung cho vòng tròn ở màn luyện, thông báo lên nấc và lịch ở trang
 * Tiến độ, để cùng một màu luôn mang cùng một nghĩa.
 * Chỉ tính toán, không đọc hay ghi dữ liệu.
 */

export type TierKey = 'none' | 'pearl' | 'rose' | 'amber' | 'ruby' | 'amethyst';
export type GemKey = Exclude<TierKey, 'none'>;

export type Tier = {
  level: 0 | 1 | 2 | 3 | 4 | 5;
  key: TierKey;
  /** Tên viên đá, hiện cho người dùng. */
  label: string;
  /** Nghĩa của nấc so với mục tiêu. */
  meaning: string;
};

export const TIERS: readonly Tier[] = [
  { level: 0, key: 'none', label: 'Chưa làm', meaning: 'Chưa làm câu nào' },
  { level: 1, key: 'pearl', label: 'Ngọc trai', meaning: 'Mới khởi động' },
  { level: 2, key: 'rose', label: 'Vàng hồng', meaning: 'Sắp tới đích' },
  { level: 3, key: 'amber', label: 'Hổ phách', meaning: 'Đạt mục tiêu' },
  { level: 4, key: 'ruby', label: 'Hồng ngọc', meaning: 'Vượt mục tiêu' },
  { level: 5, key: 'amethyst', label: 'Thạch anh tím', meaning: 'Vượt xa mục tiêu' },
];

/** Mục tiêu hỏng (0, âm, không phải số) thì coi như 1 câu để không chia cho 0. */
const safeGoal = (goal: number) => (Number.isFinite(goal) && goal >= 1 ? Math.floor(goal) : 1);
const safeCount = (done: number) => (Number.isFinite(done) ? Math.max(0, Math.floor(done)) : 0);

/** Số câu mỗi bước sau khi đạt mục tiêu: 10, hoặc bằng mục tiêu nếu mục tiêu nhỏ hơn. */
export function extraStep(goal: number): number {
  return Math.min(safeGoal(goal), 10);
}

/** Số câu tối thiểu để vào từng nấc (1–5) với một mục tiêu cụ thể. */
export function tierStart(level: number, goal: number): number {
  const g = safeGoal(goal);
  const s = extraStep(g);
  return [0, 1, Math.ceil(g / 2), g, g + s, g + 2 * s][level] ?? g + 2 * s;
}

export function tierOf(done: number, goal: number): Tier {
  const n = safeCount(done);
  for (let lv = 5; lv >= 1; lv--) if (n >= tierStart(lv, goal)) return TIERS[lv];
  return TIERS[0];
}

/** Nấc kế tiếp và còn bao nhiêu câu nữa; null là đã ở nấc cao nhất. */
export function nextTier(done: number, goal: number): { tier: Tier; left: number } | null {
  const n = safeCount(done);
  for (let lv = tierOf(n, goal).level + 1; lv <= 5; lv++) {
    const at = tierStart(lv, goal);
    // Mục tiêu nhỏ (1 câu) có nấc trùng mốc với nấc sau; bỏ qua nấc không thể có
    if (at > n && (lv === 5 || tierStart(lv + 1, goal) > at)) return { tier: TIERS[lv], left: at - n };
  }
  return null;
}

/**
 * Cách vẽ vòng tròn.
 * Chưa tới mục tiêu: một vòng chạy từ 0 tới đủ, màu theo nấc đang đứng.
 * Qua mục tiêu: vòng đã đầy giữ màu viên vừa đạt, vòng mới màu viên kế tiếp
 * chạy đè lên, nên lúc nào cũng thấy còn bao xa tới viên sau.
 */
export type RingDraw = {
  tier: Tier;
  /** Màu vòng nền đã đầy; null là chỉ có rãnh nhạt. */
  base: GemKey | null;
  /** Màu vòng đang chạy. */
  fill: GemKey;
  /** Phần đã chạy của vòng đang chạy, từ 0 tới 1. */
  pct: number;
};

export function ringOf(done: number, goal: number): RingDraw {
  const g = safeGoal(goal);
  const n = safeCount(done);
  const tier = tierOf(n, g);

  if (n < g) {
    return { tier, base: null, fill: tier.key === 'none' ? 'pearl' : (tier.key as GemKey), pct: n / g };
  }
  const s = extraStep(g);
  if (n >= g + 2 * s) {
    return { tier, base: 'amethyst', fill: 'amethyst', pct: 1 };
  }
  const lap = n >= g + s ? 1 : 0; // 0: đang chạy tới hồng ngọc, 1: tới thạch anh tím
  return {
    tier,
    base: lap === 0 ? 'amber' : 'ruby',
    fill: lap === 0 ? 'ruby' : 'amethyst',
    pct: (n - (g + lap * s)) / s,
  };
}

/** Khoảng số câu của từng nấc với một mục tiêu cụ thể, dùng cho chú thích màu. */
export function tierRanges(goal: number): { tier: Tier; text: string }[] {
  const g = safeGoal(goal);
  const span = (a: number, b: number) => (a >= b ? `${a}` : `${a}–${b}`);
  const rows: { tier: Tier; text: string }[] = [];
  for (let lv = 1; lv <= 5; lv++) {
    const a = tierStart(lv, g);
    if (lv === 5) {
      rows.push({ tier: TIERS[lv], text: `${a}+` });
      continue;
    }
    const b = tierStart(lv + 1, g) - 1;
    if (b >= a) rows.push({ tier: TIERS[lv], text: span(a, b) });
  }
  return rows;
}

/** Lời thông báo khi vừa lên nấc. */
export function levelUpMessage(level: number, done: number, goal: number): { title: string; sub: string } {
  const g = safeGoal(goal);
  const next = nextTier(done, g);
  const tail = next ? ` Thêm ${next.left} câu là ${next.tier.label}.` : '';
  switch (level) {
    case 1:
      return { title: 'Bắt đầu rồi', sub: `Viên đầu tiên hôm nay: Ngọc trai.${tail}` };
    case 2:
      return { title: 'Đã qua nửa đường', sub: `Lên Vàng hồng.${tail}` };
    case 3:
      return { title: 'Xong mục tiêu hôm nay', sub: `${g} câu, mở khoá Hổ phách.${tail}` };
    case 4:
      return { title: `Vượt mục tiêu ${extraStep(g)} câu`, sub: `${done} câu, mở khoá Hồng ngọc.${tail}` };
    default:
      return {
        title: `Vượt mục tiêu ${2 * extraStep(g)} câu`,
        sub: `${done} câu, mở khoá Thạch anh tím, viên hiếm nhất.`,
      };
  }
}

/** Lớp CSS cho từng viên (định nghĩa trong globals.css). */
export const GEM_CLASS: Record<GemKey, string> = {
  pearl: 'gem-pearl',
  rose: 'gem-rose',
  amber: 'gem-amber',
  ruby: 'gem-ruby',
  amethyst: 'gem-amethyst',
};

/** Lớp nền + chữ cho ô lịch và chấm chú thích. Chưa làm thì giữ nền nhạt như cũ. */
export function fillClass(key: TierKey): string {
  return key === 'none' ? 'bg-sand text-muted' : `${GEM_CLASS[key]} gem-fill`;
}
