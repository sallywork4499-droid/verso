/**
 * Kiểm tra độ tương phản chữ trên nền, theo chuẩn WCAG AA.
 * Chữ thường cần từ 4.5, chữ lớn từ 3.0.
 */
function luminance(hex: string): number {
  const h = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const f = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function ratio(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

const LIGHT = {
  page: '#FFF6F0',
  card: '#FFFFFF',
  sand: '#FDEDE3',
  brand: '#F97B3D',
  brandDeep: '#B84A14',
  lilacText: '#6E52C7',
  rose: '#C93F33',
  ink: '#2B2320',
  onBrand: '#2B2320',
  muted: '#74665E',
};
const DARK = {
  page: '#1C1614',
  card: '#251E1A',
  sand: '#2D241F',
  brand: '#FF8B4F',
  brandDeep: '#FFA66E',
  lilacText: '#B9A2FF',
  rose: '#F58070',
  ink: '#F2E9E3',
  onBrand: '#2B2320',
  muted: '#A2938B',
};

let fails = 0;
function check(name: string, fg: string, bg: string, min = 4.5) {
  const r = ratio(fg, bg);
  const ok = r >= min;
  console.log(`${ok ? '  ok  ' : ' LỖI '} ${name} — ${r.toFixed(2)} (cần ${min})`);
  if (!ok) fails++;
}

for (const [label, C] of [
  ['sáng', LIGHT],
  ['tối', DARK],
] as const) {
  console.log(`\n── Bảng ${label} ──`);
  check(`chữ chính trên nền`, C.ink, C.page);
  check(`chữ chính trên thẻ`, C.ink, C.card);
  check(`chữ phụ trên nền`, C.muted, C.page);
  check(`chữ phụ trên thẻ`, C.muted, C.card);
  check(`chữ trên nút cam`, C.onBrand, C.brand);
  check(`cam đậm làm chữ trên thẻ`, C.brandDeep, C.card);
  check(`đỏ báo lỗi trên thẻ`, C.rose, C.card);
  check(`tím làm chữ trên thẻ`, C.lilacText, C.card);
  check(`chữ phụ trên nền chìm`, C.muted, C.sand);
}

// v2.14: chữ số ngày trên ô lịch đá quý. Ô tô chuyển màu chéo nên số nằm đúng
// giữa; đo với màu ở giữa dải. Một bộ màu dùng chung cho giao diện sáng và tối.
const mix = (a: string, b: string) =>
  '#' + [1, 3, 5].map((i) => Math.round((parseInt(a.slice(i, i + 2), 16) + parseInt(b.slice(i, i + 2), 16)) / 2).toString(16).padStart(2, '0')).join('');
const GEMS: [string, string, string, string][] = [
  ['ngọc trai', '#FCD9B6', '#F4B27E', '#4A2A12'],
  ['vàng hồng', '#FBB08F', '#EE7F5C', '#3F1A0C'],
  ['hổ phách', '#FFA552', '#E85D1F', '#2E1406'],
  ['hồng ngọc', '#E8507A', '#9E1B47', '#FFFFFF'],
  ['thạch anh tím', '#9468EC', '#4B26B5', '#FFFFFF'],
];
console.log('\n── Ô lịch đá quý ──');
for (const [name, a, b, ink] of GEMS) {
  check(`số ngày trên ô ${name} (giữa dải)`, ink, mix(a, b));
  check(`số ngày trên ô ${name} (đầu nhạt)`, ink, a, 3);
  check(`số ngày trên ô ${name} (đầu đậm)`, ink, b, 3);
}
// Ô ngọc trai phải khác hẳn ô chưa làm, không thì ngày làm ít trông như ngày bỏ
check('ô ngọc trai tách khỏi ô chưa làm (sáng)', '#F4B27E', LIGHT.sand, 1.3);

console.log(`\n${fails === 0 ? 'Tất cả đều đạt.' : `${fails} chỗ chưa đạt.`}\n`);
process.exit(fails === 0 ? 0 : 1);
