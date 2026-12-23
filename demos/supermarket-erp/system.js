/* The tasks and sales screens. T, BN, PN and $ come from demo.js. Every figure is made up. */
const ICONS = {
  home: 'M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10', check: 'm4 12 5 5L20 6', clock: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18', wait: 'M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9',
  away: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21c0-4 3-6 7-6s7 2 7 6M17 8l5 5M22 8l-5 5', plug: 'M9 2v6M15 2v6M6 8h12v3a6 6 0 0 1-12 0zM12 17v5', bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
  horn: 'M4 10v4h4l9 5V5L8 10zM20 10v4', gavel: 'm13 4 7 7M10 7l7 7M12 9l-8 8 3 3 8-8M13 21h8', plane: 'M21 3 3 10l7 3 3 7zM10 13 21 3', help: 'M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2M12 18h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18',
  card: 'M3 6h18v12H3zM3 10h18M7 15h4', doc: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6', gauge: 'M4 18a9 9 0 1 1 16 0M12 14l4-5', box: 'm12 3 9 5v8l-9 5-9-5V8zM3 8l9 5 9-5M12 13v8', finger: 'M7 20c1-3 1-5 1-8a4 4 0 0 1 8 0c0 3 0 5-1 8M12 12c0 4 0 6-1 9M4 16c1-2 1-3 1-5a7 7 0 0 1 14 0v5',
  data: 'M4 6c0-4 16-4 16 0s-16 4-16 0v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0', tag: 'M3 12V3h9l9 9-9 9zM8 8h.01', rocket: 'M12 3v12M7 8l5-5 5 5M4 15v6h16v-6', law: 'M12 3v18M7 21h10M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z', team: 'M8 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M1 21c0-4 3-6 7-6s7 2 7 6M16 4a4 4 0 0 1 0 7M18 15c3 .6 5 3 5 6',
};
const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;
document.querySelectorAll('[data-ic]').forEach(e => { e.innerHTML = icon(e.dataset.ic); });
const FACE = `<svg viewBox="0 0 48 52" aria-hidden="true"><circle cx="24" cy="6" r="3.2" fill="#C98A5A"/><path d="M24 9.2v5.3" stroke="#6E61A8" stroke-width="2.5"/><rect x="1.5" y="24" width="5" height="11" rx="2.5" fill="#6E61A8"/><rect x="41.5" y="24" width="5" height="11" rx="2.5" fill="#6E61A8"/><rect x="8" y="14.5" width="32" height="26" rx="10" fill="#6E61A8"/><rect x="12" y="19" width="24" height="16" rx="7" fill="#2A1F3D"/><g class="eye" fill="#8FE3FF"><circle cx="19" cy="26" r="3.4"/><circle cx="29" cy="26" r="3.4"/></g><path d="M20 31.5q4 2.6 8 0" stroke="#8FE3FF" stroke-width="1.8" fill="none" stroke-linecap="round"/><rect x="16" y="40.5" width="16" height="5" rx="2.5" fill="#5A4E92"/></svg>`;
const num = n => Math.round(n).toLocaleString('en-US');

/* Zaki: a bubble that explains whatever was last touched. */
function zaki(root, hello) {
  root.innerHTML = `<button class="gh-bot" type="button" aria-label="${T('Zaki, the assistant', 'زكي، المساعد')}">${FACE}</button><div class="gh-bubble" role="status"></div>`;
  const [bot, bubble] = root.children;
  const say = (title, text, extra = '') => {
    bubble.innerHTML = `<b>${title}</b><button class="gh-x" type="button" aria-label="${T('Close', 'اقفل')}">×</button><p>${text}</p>${extra}`;
    bubble.hidden = false;
  };
  const greet = () => say(T('Zaki', 'زكي'), hello);
  bubble.addEventListener('click', e => { if (e.target.closest('.gh-x')) { bubble.hidden = true; bot.focus(); } });
  bot.addEventListener('click', () => { if (bubble.hidden) greet(); else bubble.hidden = true; });
  bubble.hidden = true;
  if (innerWidth > 640) greet(); // on a phone the greeting would cover the first cards
  return say;
}

/* 1. My tasks */
const E = n => PN('Employee ' + n), B = n => BN('Branch ' + n);
const TASKS = [
  ['danger', 'plug', T('Fingerprint devices silent for over 12 hours', 'أجهزة بصمة مبعتتش من أكتر من 12 ساعة'), T('Open the list and call each branch', 'افتح القايمة وكلّم كل فرع'),
    T('I count a device that used to send punches and has sent none for 12 hours. Until it is back, that branch’s attendance is incomplete.', 'بعدّ كل جهاز كان بيبعت بصمات وسكت 12 ساعة. لحد ما يرجع، حضور الفرع ده ناقص.'),
    [[B(5), T('Device B', 'جهاز B'), T('Silent 31 h', 'ساكت من 31 ساعة')], [B(3), T('Device A', 'جهاز A'), T('Silent 14 h', 'ساكت من 14 ساعة')]]],
  ['danger', 'away', T('Absent several days in a row', 'غياب كذا يوم ورا بعض'), T('Nobody has asked about them yet', 'لسه محدش سأل عليهم'),
    T('I count scheduled days with no punch and no approved leave. From the third day in a row, the person appears here.', 'بعدّ أيام الوردية اللي مفيهاش بصمة ولا إجازة معتمدة. من تالت يوم ورا بعض الموظف بيظهر هنا.'),
    [[E(1712), B(2), T('4 days', '4 أيام')], [E(2210), B(3), T('3 days', '3 أيام')], [E(1406), B(3), T('3 days', '3 أيام')]]],
  ['danger', 'horn', T('Branches late with their shifts', 'فروع فاتها ميعاد الورديات'), T('Next week starts Saturday', 'الأسبوع الجاي بيبدأ السبت'),
    T('Each branch sets next week’s shifts by Thursday noon. Without a shift I cannot say who is late or absent.', 'كل فرع بيحط ورديات الأسبوع الجاي لحد الخميس الضهر. من غير وردية مقدرش أقول مين متأخر ومين غايب.'),
    [[B(3), T('Branch manager', 'مدير الفرع'), T('0 of 65 set', '0 من 65')], [B(6), T('Branch manager', 'مدير الفرع'), T('21 of 37 set', '21 من 37')]]],
  ['warn', 'clock', T('Overtime waiting for approval', 'أجر إضافي مستني اعتمادك'), T('This payroll month', 'شهر الرواتب ده'),
    T('Overtime comes from the punch after the shift ends, from 30 minutes. It is paid only after a manager approves it.', 'الإضافي بييجي من البصمة بعد نهاية الوردية، من أول 30 دقيقة. ومبيتصرفش غير لما مدير يعتمده.'),
    [[E(1899), B(1), T('1 h 20 min', '1 س 20 د')], [E(1021), B(1), T('45 min', '45 د')], [E(1533), B(4), T('2 h', '2 س')], [E(2044), B(1), T('35 min', '35 د')], [E(1277), B(2), T('1 h', '1 س')]]],
  ['warn', 'gavel', T('Absences to approve', 'غياب للموافقة'), T('Before it reaches payroll', 'قبل ما يوصل للمرتب'),
    T('No absence is deducted by itself. I bring the day, a person approves or excuses it, and the reason is written on the payslip.', 'مفيش غياب بيتخصم لوحده. أنا بجيب اليوم، وحد بيوافق أو يعذر، والسبب بيتكتب في القسيمة.'),
    [[E(1712), B(2), '20/12'], [E(2210), B(3), '20/12'], [E(1630), B(6), '19/12'], [E(1406), B(3), '18/12']]],
  ['warn', 'plane', T('Leave requests', 'طلبات إجازة مستنية'), T('Oldest is 2 days old', 'أقدمهم من يومين'),
    T('Requests that reached you and have no answer. The balance is checked before you see them.', 'طلبات وصلت لك ولسه من غير رد. الرصيد متراجع قبل ما توصل لك.'),
    [[E(1508), B(1), T('3 days, balance 11', '3 أيام، الرصيد 11')], [E(1188), B(4), T('1 day, balance 6', 'يوم، الرصيد 6')], [E(1951), B(5), T('5 days, balance 14', '5 أيام، الرصيد 14')]]],
  ['warn', 'help', T('Forgotten punches to review', 'بصمات منسية محتاجة مراجعة'), T('In without an out', 'حضور من غير انصراف'),
    T('A check-in with no check-out. I do not guess the time: the branch manager confirms it.', 'بصمة حضور مالهاش انصراف. أنا مبخمّنش الوقت: مدير الفرع هو اللي بيأكده.'),
    [[E(1508), B(1), '07:58'], [E(1644), B(2), '08:03'], [E(1820), B(4), '15:55'], [E(2103), B(5), '08:11']]],
  ['warn', 'card', T('Expenses to approve', 'مصروفات للاعتماد'), T('Travel between branches', 'انتقالات بين الفروع'),
    T('Expenses entered by the branches with a receipt attached. Above the limit, the general manager signs too.', 'مصروفات سجلتها الفروع ومعاها الإيصال. فوق الحد المدير العام بيعتمد كمان.'),
    [[E(1299), B(2), T('EGP 180', '180 جنيه')], [E(1735), B(6), T('EGP 240', '240 جنيه')]]],
  ['calm', 'doc', T('New job applications', 'طلبات توظيف جديدة للمراجعة'), T('From the careers page', 'من صفحة التوظيف'),
    T('Applications nobody has opened yet. Opening one moves it out of this card.', 'طلبات لسه محدش فتحها. أول ما تتفتح بتخرج من الكارت ده.'),
    [[T('Cashier', 'كاشير'), B(4), '21/12'], [T('Accountant', 'محاسب'), BN('Head office'), '21/12'], [T('Butcher', 'جزار'), B(1), '20/12']]],
].map(([tone, ic, label, sub, why, rows]) => ({ tone, ic, label, sub, why, rows }));
const FIGS = [
  ['good', 'check', 412, T('Present', 'حاضرين'), T('412 of 453, 91%', '412 من 453، 91%'), T('Everyone with a punch today, out of those who have a shift.', 'كل اللي بصموا النهارده، من اللي عندهم وردية.')],
  ['warn', 'clock', 37, T('Late', 'اتأخروا'), T('Already in “present”', 'محسوبين مع الحاضرين'), T('Came after the 10 minutes’ grace. They are present too, so I do not add them twice.', 'جم بعد سماح الـ 10 دقايق. هما حاضرين برضه، فمش بعدّهم مرتين.')],
  ['warn', 'wait', 18, T('Not in yet', 'لسه موصلوش'), T('Shift has started', 'ورديتهم بدأت'), T('Their shift started and there is no punch. They turn absent only when the shift ends.', 'ورديتهم بدأت ومفيش بصمة. مبيبقوش غايبين غير لما الوردية تخلص.')],
  ['bad', 'away', 16, T('Absent', 'غايبين'), T('Shift ended', 'ورديتهم خلصت'), T('The shift ended with no punch and no approved leave.', 'الوردية خلصت من غير بصمة ولا إجازة معتمدة.')],
  ['idle', 'plug', 7, T('Waiting for a device', 'مستنيين الجهاز'), T('Branches 3 and 5', 'فرع 3 وفرع 5'), T('Their device is silent, so I do not judge them until it sends.', 'جهازهم ساكت، فمش بحكم عليهم لحد ما يبعت.')],
]; // present + not in + absent + waiting = 453

$('tasks').innerHTML = `
<div class="gh-panel gh-head"><div><h2>${icon('home')}${T('My tasks', 'مهامي')}</h2><p>${T('HR manager, all branches', 'مدير الموارد البشرية، كل الفروع')}</p></div></div>
<div class="gh-today">${FIGS.map(([t, ic, n, l, s], i) => `<button type="button" class="gh-fig t-${t}" data-fig="${i}">${icon(ic)}<b>${n}</b><span>${l}</span><small>${s}</small></button>`).join('')}</div>
<div class="gh-panel"><div class="gh-head"><span class="gh-bell">${icon('bell')}</span><div class="gh-title"><h3>${T('Waiting for you', 'مستنيك')}</h3><p>${T('Press a card to open exactly what it counts', 'دوس على أي كارت يفتحلك اللي بيعدّه بالظبط')}</p></div><span class="gh-total">${TASKS.reduce((s, t) => s + t.rows.length, 0)}</span></div>
<div class="gh-lead">${FACE}<span><b>${T('Zaki:', 'زكي:')}</b> ${T(`Start with the ${TASKS.filter(t => t.tone === 'danger').length} red cards. First: “${TASKS[0].label}” (${TASKS[0].rows.length}).`, `ابدأ بالـ ${TASKS.filter(t => t.tone === 'danger').length} كروت اللي بالأحمر، وأولهم «${TASKS[0].label}» (${TASKS[0].rows.length}).`)}</span><button class="gh-go" type="button" data-task="0">${T('Start with the first', 'ابدأ بالأولى')}</button></div>
<div id="taskBody"></div></div>`;
const sayTask = zaki($('zakiTasks'), T('Hi, I’m Zaki. Touch any card and I’ll tell you where its number comes from.', 'أهلاً، أنا زكي. اقف على أي كارت وأنا أقولك رقمه جه منين.'));
function taskCards() {
  $('taskBody').innerHTML = `<div class="gh-grid">${TASKS.map((t, i) => `<button type="button" class="gh-task ${t.tone}" data-task="${i}"><span class="gh-ico">${icon(t.ic)}</span><span class="body">${t.label}<small>${t.sub}</small></span><span class="n">${t.rows.length}</span></button>`).join('')}</div>`;
}
function openTask(i) {
  const t = TASKS[i];
  $('taskBody').innerHTML = `<div class="gh-list"><h4><span>${t.label} (${t.rows.length})</span><button type="button" class="gh-go" data-back="${i}">${T('Back to the cards', 'ارجع للكروت')}</button></h4><table><tbody>${t.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  sayTask(t.label, t.why);
  $('taskBody').querySelector('.gh-go').focus({ preventScroll: true });
}
taskCards();
$('tasks').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.fig) sayTask(FIGS[b.dataset.fig][3], FIGS[b.dataset.fig][5]);
  else if (b.dataset.back) { taskCards(); $('taskBody').querySelector(`[data-task="${b.dataset.back}"]`).focus({ preventScroll: true }); }
  else if (b.dataset.task) openTask(+b.dataset.task);
});
// Resting a mouse on a card is enough to hear about it; touch screens open it with a tap.
$('tasks').addEventListener('pointerover', e => {
  const b = e.pointerType === 'mouse' && e.target.closest('.gh-task, .gh-fig'); if (!b || b.contains(e.relatedTarget)) return;
  if (b.dataset.fig) sayTask(FIGS[b.dataset.fig][3], FIGS[b.dataset.fig][5]); else sayTask(TASKS[b.dataset.task].label, TASKS[b.dataset.task].why);
});

/* 2. Smart sales: 82 sample days, 1 October to 21 December, for six branches */
const DAYS = 82, day0 = Date.UTC(2026, 9, 1);
const SHOPS = [[92, 148, .172, 1.05], [78, 139, .158, 1.02], [61, 131, .149, .91], [83, 152, .166, 1.09], [57, 127, .161, 1.04], [44, 121, .155, 1.12]]; // thousand a day, basket, margin, trend
const wave = (a, b) => ((Math.sin(a * 12.9898 + b * 78.233) * 43758.5453) % 1 + 1) % 1; // same figures on every visit
const SALES = SHOPS.map(([k, basket, margin, trend], b) => Array.from({ length: DAYS }, (_, d) => {
  const wd = new Date(day0 + d * 864e5).getUTCDay();
  const want = k * 1000 * [1, .92, .94, .97, 1.18, 1.22, 1.06][wd] * trend ** ((d - 40) / 30) * (.95 + wave(d, b) * .1);
  const size = basket * 1.02 ** ((d - 40) / 30), inv = Math.round(want / size), net = Math.round(inv * size * (.98 + wave(b, d) * .04));
  return { inv, net, ret: Math.round(net * (.006 + wave(d, b + 9) * .005)), disc: Math.round(net * (.01 + b * .002 + wave(d + 5, b) * .004)), gain: Math.round(net * margin) };
}));
const add = (days, ids) => { const s = { inv: 0, net: 0, ret: 0, disc: 0, gain: 0 }; for (const b of ids) for (const d of days) for (const k in s) s[k] += SALES[b][d][k]; return s; };
const span = (a, n) => Array.from({ length: n }, (_, i) => a + i);
const PERIODS = [
  [T('Yesterday', 'امبارح'), span(81, 1), span(74, 1), T('the same day last week', 'نفس اليوم الأسبوع اللي فات')],
  [T('Last 7 days', 'آخر 7 أيام'), span(75, 7), span(68, 7), T('the 7 days before', 'الـ 7 أيام اللي قبلهم')],
  [T('This month', 'الشهر ده'), span(61, 21), span(31, 21), T('the same days last month', 'نفس الأيام الشهر اللي فات')],
  [T('Last month', 'الشهر اللي فات'), span(31, 30), span(1, 30), T('the 30 days before', 'الـ 30 يوم اللي قبله')],
];
let period = 2, branch = -1;
const dayName = d => { const x = new Date(day0 + d * 864e5); return `${x.getUTCDate()}/${x.getUTCMonth() + 1}`; };
const change = (a, b) => (a / b - 1) * 100;
const signed = n => (n > 0 ? '+' : n < 0 ? '-' : '') + Math.abs(n).toFixed(1) + '%';
const chip = (n, good = 1) => `<span class="gh-d ${Math.abs(n) < .05 ? '' : n * good > 0 ? 'up' : 'down'}">${signed(n)}</span>`;
$('sales').innerHTML = `
<div class="gh-panel gh-head"><div><h2>${icon('gauge')}${T('Owner’s board', 'لوحة المالك')}</h2><p id="salesDates"></p></div><span class="gh-pill">${T('Last sync 6 minutes ago', 'آخر تحديث من 6 دقايق')}</span></div>
<div class="gh-panel gh-filters"><div class="gh-seg" role="group" aria-label="${T('Period', 'الفترة')}">${PERIODS.map((p, i) => `<button type="button" data-p="${i}">${p[0]}</button>`).join('')}</div>
<div class="gh-chips" role="group" aria-label="${T('Branch', 'الفرع')}">${[-1, ...SHOPS.keys()].map(b => `<button type="button" data-b="${b}">${b < 0 ? T('All branches', 'كل الفروع') : B(b + 1)}</button>`).join('')}</div></div>
<div class="gh-kpis" id="kpis"></div>
<div class="gh-two"><div class="gh-panel"><h3 id="daysTitle"></h3><div class="gh-days" id="daysChart" role="img"></div><p class="gh-read" id="daysRead"></p></div>
<div class="gh-panel"><h3>${T('Branches', 'الفروع')}</h3><div class="gh-rows" id="shopRows"></div></div></div>
<div class="gh-panel"><h3>${T('What matters most', 'أهم الحاجات')}</h3><div class="gh-notes" id="notes"></div></div>`;
const saySales = zaki($('zakiSales'), T('Change the period or the branch. Press “Why?” and I’ll take the number apart.', 'غيّر الفترة أو الفرع. ودوس «ليه؟» وأنا أفكلك الرقم.'));
let explain = {};
function renderSales() {
  const [, now, before, versus] = PERIODS[period], ids = branch < 0 ? [...SHOPS.keys()] : [branch];
  const a = add(now, ids), b = add(before, ids);
  const basket = a.net / a.inv, basket0 = b.net / b.inv, dNet = change(a.net, b.net);
  document.querySelectorAll('[data-p]').forEach(x => x.setAttribute('aria-pressed', +x.dataset.p === period));
  document.querySelectorAll('.gh-chips [data-b]').forEach(x => x.setAttribute('aria-pressed', +x.dataset.b === branch));
  $('salesDates').textContent = `${now.length > 1 ? `${dayName(now[0])} ${T('to', 'لـ')} ${dayName(now.at(-1))}` : dayName(now[0])}${T(', against ', '، مقارنة بـ')}${versus}`;
  // The two steps add up to the change exactly: the second takes what the first leaves.
  const diff = a.net - b.net, byInv = Math.round((a.inv - b.inv) * basket0), byBasket = diff - byInv, sg = n => (n < 0 ? '-' : '+') + num(Math.abs(n));
  const steps = `<table><tbody><tr><td>${T(`Invoices: ${num(b.inv)} to ${num(a.inv)}`, `الفواتير: من ${num(b.inv)} لـ ${num(a.inv)}`)}</td><td class="num" dir="ltr">${sg(byInv)}</td></tr><tr><td>${T(`Average basket: ${basket0.toFixed(1)} to ${basket.toFixed(1)}`, `متوسط الفاتورة: من ${basket0.toFixed(1)} لـ ${basket.toFixed(1)}`)}</td><td class="num" dir="ltr">${sg(byBasket)}</td></tr><tr class="sum"><td>${T('Change in sales, EGP', 'فرق المبيعات بالجنيه')}</td><td class="num" dir="ltr">${sg(diff)}</td></tr></tbody></table>`;
  const pace = a.net / now.length, month = period === 2;
  const K = {
    net: [T('Net sales', 'صافي المبيعات'), num(a.net), `${chip(dNet)} ${T('against', 'عن')} ${versus}`, T(diff < 0 ? 'Sales went down. Here is what moved them:' : 'Sales went up. Here is what moved them:', diff < 0 ? 'المبيعات نزلت. ده اللي حرّكها:' : 'المبيعات زادت. ده اللي حرّكها:'), steps],
    pace: [month ? T('Month closes at', 'الشهر هيقفل على') : T('Average day', 'متوسط اليوم'), num(month ? pace * 31 : pace), month ? T('at the pace so far', 'بمعدل الأيام اللي فاتت') : T('EGP a day', 'جنيه في اليوم'), month ? T(`${num(pace)} a day over ${now.length} days, times 31.`, `${num(pace)} في اليوم على ${now.length} يوم، مضروبة في 31.`) : T('Net sales divided by the days in the period.', 'صافي المبيعات على عدد أيام الفترة.')],
    inv: [T('Invoices', 'الفواتير'), num(a.inv), chip(change(a.inv, b.inv)), T('One invoice is one visit to the till, after cancelled ones are taken out.', 'الفاتورة يعني زيارة للكاشير، بعد ما نشيل الملغي.')],
    basket: [T('Average basket', 'متوسط الفاتورة'), basket.toFixed(2), chip(change(basket, basket0)), T('Net sales divided by invoices.', 'صافي المبيعات على عدد الفواتير.')],
    gain: [T('Gross profit', 'مجمل الربح'), num(a.gain), chip(change(a.gain, b.gain)), T('Net sales less the cost of what was sold. Items with no recorded cost are listed for review and left out.', 'صافي المبيعات ناقص تكلفة اللي اتباع. الأصناف اللي مالهاش تكلفة بتطلع في قايمة مراجعة ومبتدخلش في الحساب.')],
    margin: [T('Margin', 'الهامش'), (a.gain / a.net * 100).toFixed(1) + '%', T('of net sales', 'من صافي المبيعات'), T('Gross profit as a share of net sales.', 'مجمل الربح كنسبة من صافي المبيعات.')],
    ret: [T('Returns', 'المرتجعات'), (a.ret / a.net * 100).toFixed(2) + '%', T(`EGP ${num(a.ret)}`, `${num(a.ret)} جنيه`), T('Returned goods as a share of net sales.', 'قيمة المرتجع كنسبة من صافي المبيعات.')],
    disc: [T('Discounts', 'الخصومات'), (a.disc / a.net * 100).toFixed(2) + '%', T(`EGP ${num(a.disc)}`, `${num(a.disc)} جنيه`), T('Offers and till discounts as a share of net sales.', 'العروض وخصومات الكاشير كنسبة من صافي المبيعات.')],
  };
  $('kpis').innerHTML = Object.entries(K).map(([k, [l, v, s]]) => `<button type="button" class="gh-kpi${k === 'net' ? ' lead' : ''}" data-x="${k}"><span>${l}${k === 'net' ? `<em>${T('Why?', 'ليه؟')}</em>` : ''}</span><b>${v}</b><small>${s}</small></button>`).join('');
  explain = Object.fromEntries(Object.entries(K).map(([k, [l, , , why, extra]]) => [k, [l, why, extra]]));

  const shown = now.length > 1 ? now : PERIODS[1][1], vals = shown.map(d => add([d], ids).net), top = Math.max(...vals);
  $('daysTitle').textContent = now.length > 1 ? T('Sales by day', 'المبيعات يوم بيوم') : T('Sales by day, last 7 days', 'المبيعات يوم بيوم، آخر 7 أيام');
  $('daysChart').innerHTML = shown.map((d, i) => `<i data-d="${dayName(d)}" data-v="${num(vals[i])}" style="--h:${vals[i] / top * 100}%"></i>`).join('');
  const best = shown[vals.indexOf(top)];
  $('daysRead').textContent = T(`Best day: ${dayName(best)}, EGP ${num(top)}`, `أعلى يوم: ${dayName(best)}، ${num(top)} جنيه`);
  $('daysChart').setAttribute('aria-label', $('daysRead').textContent);

  const shops = SHOPS.map((_, i) => ({ i, net: add(now, [i]).net, d: change(add(now, [i]).net, add(before, [i]).net), disc: add(now, [i]).disc / add(now, [i]).net * 100 })).sort((x, y) => y.net - x.net);
  $('shopRows').innerHTML = shops.map(s => `<button type="button" data-b="${s.i}"><span>${B(s.i + 1)}</span><span class="bar" aria-hidden="true"><i style="width:${s.net / shops[0].net * 100}%"></i></span><b>${num(s.net)}</b>${chip(s.d)}</button>`).join('');
  const byD = shops.slice().sort((x, y) => x.d - y.d), low = byD[0], high = byD.at(-1), disc = shops.slice().sort((x, y) => y.disc - x.disc)[0];
  const iso = n => `<span dir="ltr">${signed(n)}</span>`;
  const N = [
    [dNet < 0 ? 'bad' : 'good', T('Sales', 'المبيعات'), T(`${num(a.net)} EGP, ${iso(dNet)} against ${versus}.`, `${num(a.net)} جنيه، ${iso(dNet)} عن ${versus}.`), K.net[3], steps],
    [low.d < 0 ? 'bad' : 'good', T('Branches', 'الفروع'), T(`${B(low.i + 1)} is the weakest: ${iso(low.d)}.`, `${B(low.i + 1)} أضعف فرع: ${iso(low.d)}.`), T('Each branch is compared with itself over the same days, so a small branch is not judged against a big one.', 'كل فرع بيتقارن بنفسه في نفس الأيام، عشان الفرع الصغير ميتحاسبش بالكبير.')],
    ['good', T('Branches', 'الفروع'), T(`${B(high.i + 1)} did best: ${iso(high.d)}.`, `${B(high.i + 1)} أحسن فرع: ${iso(high.d)}.`), T('Same rule: the branch against itself.', 'نفس القاعدة: الفرع قصاد نفسه.')],
    ['warn', T('Discounts', 'الخصومات'), T(`${B(disc.i + 1)} gives the most discount: ${disc.disc.toFixed(2)}% of its sales.`, `${B(disc.i + 1)} أعلى خصومات: ${disc.disc.toFixed(2)}% من مبيعاته.`), T('Discount divided by the branch’s own sales. Worth opening the invoices behind it.', 'الخصم على مبيعات الفرع نفسه. يستاهل تفتح الفواتير اللي وراه.')],
  ];
  $('notes').innerHTML = N.map(([c, k, t], i) => `<button type="button" class="${c}" data-x="n${i}"><em>${k}</em><span>${t}</span></button>`).join('');
  N.forEach(([, k, , why, extra], i) => { explain['n' + i] = [k, why, extra]; });
}
renderSales();
$('sales').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.x) return saySales(...explain[b.dataset.x]);
  if (b.dataset.p) period = +b.dataset.p; else branch = +b.dataset.b;
  const inRows = !!b.closest('.gh-rows'); renderSales();
  if (inRows) $('shopRows').querySelector(`[data-b="${branch}"]`).focus({ preventScroll: true });
});
$('daysChart').addEventListener('pointerover', e => {
  const i = e.target.closest('i'); if (!i) return;
  document.querySelectorAll('.gh-days .on').forEach(x => x.classList.remove('on')); i.classList.add('on');
  $('daysRead').textContent = T(`${i.dataset.d}: EGP ${i.dataset.v}`, `${i.dataset.d}: ${i.dataset.v} جنيه`);
});
