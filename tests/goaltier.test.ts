import { tierOf, ringOf, tierRanges, nextTier, levelUpMessage } from '../src/lib/goalTier';

let fails = 0;
const check = (n: string, ok: boolean, d = '') => {
  console.log(`${ok ? '  ok  ' : ' LỖI '} ${n}${d ? ' — ' + d : ''}`);
  if (!ok) fails++;
};
const k = (done: number, goal: number) => tierOf(done, goal).key;

console.log('\n── Nấc đá quý theo mục tiêu 10 câu ──');
check('0 câu: chưa làm', k(0, 10) === 'none');
check('1 câu: ngọc trai', k(1, 10) === 'pearl');
check('4 câu: vẫn ngọc trai', k(4, 10) === 'pearl');
check('5 câu: vàng hồng', k(5, 10) === 'rose');
check('9 câu: vẫn vàng hồng', k(9, 10) === 'rose');
check('10 câu: hổ phách (đạt mục tiêu)', k(10, 10) === 'amber');
check('19 câu: vẫn hổ phách', k(19, 10) === 'amber');
check('20 câu: hồng ngọc (gấp đôi)', k(20, 10) === 'ruby');
check('29 câu: vẫn hồng ngọc', k(29, 10) === 'ruby');
check('30 câu: thạch anh tím (gấp ba)', k(30, 10) === 'amethyst');
check('250 câu: vẫn thạch anh tím', k(250, 10) === 'amethyst');
check('Tên hiện cho người dùng', tierOf(20, 10).label === 'Hồng ngọc' && tierOf(20, 10).meaning === 'Gấp đôi mục tiêu');

console.log('\n── Mục tiêu lẻ, mục tiêu nhỏ, dữ liệu hỏng ──');
check('Mục tiêu 5: 2 câu là ngọc trai', k(2, 5) === 'pearl');
check('Mục tiêu 5: 3 câu là vàng hồng', k(3, 5) === 'rose');
check('Mục tiêu 1: 1 câu là hổ phách', k(1, 1) === 'amber');
check('Mục tiêu 1: 3 câu là thạch anh tím', k(3, 1) === 'amethyst');
check('Mục tiêu 0 không làm sập, coi như 1', k(2, 0) === 'ruby');
check('Số âm coi như 0', k(-3, 10) === 'none');
check('Không phải số coi như 0', k(NaN, 10) === 'none');

console.log('\n── Viên kế tiếp ──');
const n0 = nextTier(0, 10);
check('0 câu: còn 1 câu tới ngọc trai', n0?.tier.key === 'pearl' && n0.left === 1);
const n7 = nextTier(7, 20);
check('7/20: còn 3 câu tới vàng hồng', n7?.tier.key === 'rose' && n7.left === 3);
const n27 = nextTier(27, 20);
check('27/20: còn 13 câu tới hồng ngọc', n27?.tier.key === 'ruby' && n27.left === 13);
check('Thạch anh tím rồi thì hết nấc', nextTier(60, 20) === null);
const g1 = nextTier(0, 1);
check('Mục tiêu 1: từ 0 nhảy thẳng tới hổ phách, không hứa viên không thể có', g1?.tier.key === 'amber' && g1.left === 1);
const g2 = nextTier(0, 2);
check('Mục tiêu 2: từ 0 tới vàng hồng', g2?.tier.key === 'rose' && g2.left === 1);
// "Còn N câu tới X" phải đúng: làm thêm đúng N câu là vào X
for (const g of [1, 2, 3, 5, 10, 20, 30]) {
  let ok = true;
  for (let n = 0; n < 4 * g; n++) {
    const nx = nextTier(n, g);
    if (nx && tierOf(n + nx.left, g).key !== nx.tier.key) ok = false;
    if (nx && nx.left > 1 && tierOf(n + nx.left - 1, g).key === nx.tier.key) ok = false;
  }
  check(`Số câu còn lại luôn đúng với mục tiêu ${g}`, ok);
}

console.log('\n── Cách vẽ vòng tròn ──');
const r0 = ringOf(0, 20);
check('0 câu: chỉ có rãnh, vòng rỗng', r0.base === null && r0.pct === 0);
const r7 = ringOf(7, 20);
check('7/20: vòng ngọc trai chạy 35%', r7.fill === 'pearl' && Math.abs(r7.pct - 0.35) < 1e-9);
const r20 = ringOf(20, 20);
check('20/20: vòng hổ phách đầy làm nền', r20.base === 'amber');
check('20/20: vòng hồng ngọc bắt đầu từ 0', r20.fill === 'ruby' && r20.pct === 0);
const r27 = ringOf(27, 20);
check('27/20: vòng hồng ngọc chạy 35%, không kẹt ở đầy', r27.fill === 'ruby' && Math.abs(r27.pct - 0.35) < 1e-9);
const r45 = ringOf(45, 20);
check('45/20: nền hồng ngọc, vòng thạch anh tím đang chạy', r45.base === 'ruby' && r45.fill === 'amethyst');
const r60 = ringOf(60, 20);
check('60/20: đầy thạch anh tím', r60.base === 'amethyst' && r60.pct === 1);
check('Vòng không bao giờ quá 100%', [0, 1, 9, 10, 15, 20, 29, 30, 999].every((d) => ringOf(d, 10).pct <= 1 && ringOf(d, 10).pct >= 0));

console.log('\n── Chú thích màu ──');
const t10 = tierRanges(10).map((x) => `${x.tier.key}:${x.text}`).join(' ');
check('Mục tiêu 10', t10 === 'pearl:1–4 rose:5–9 amber:10–19 ruby:20–29 amethyst:30+', t10);
const t5 = tierRanges(5).map((x) => `${x.tier.key}:${x.text}`).join(' ');
check('Mục tiêu 5', t5 === 'pearl:1–2 rose:3–4 amber:5–9 ruby:10–14 amethyst:15+', t5);
const t1 = tierRanges(1).map((x) => `${x.tier.key}:${x.text}`).join(' ');
check('Mục tiêu 1 bỏ hai nấc không thể có', t1 === 'amber:1 ruby:2 amethyst:3+', t1);
for (const g of [1, 2, 3, 5, 10, 20, 30, 200]) {
  let ok = true;
  for (const row of tierRanges(g)) {
    const [a, b] = row.text.replace('+', '').split('–').map(Number);
    for (const n of [a, b ?? a]) if (tierOf(n, g).key !== row.tier.key) ok = false;
  }
  check(`Chú thích khớp nấc với mục tiêu ${g}`, ok);
}

console.log('\n── Lời thông báo lên nấc ──');
check('Đạt mục tiêu giữ tiêu đề cũ', levelUpMessage(3, 10, 10).title === 'Xong mục tiêu hôm nay');
check('Đạt mục tiêu nhắc viên sau', levelUpMessage(3, 10, 10).sub.includes('Thêm 10 câu là Hồng ngọc'));
check('Gấp đôi nhắc thạch anh tím', levelUpMessage(4, 20, 10).sub.includes('Thêm 10 câu là Thạch anh tím'));
check('Gấp ba không hứa thêm viên nào', !levelUpMessage(5, 30, 10).sub.includes('Thêm'));

console.log(`\n${fails === 0 ? 'Tất cả đều đạt.' : `${fails} chỗ chưa đạt.`}\n`);
process.exit(fails === 0 ? 0 : 1);
