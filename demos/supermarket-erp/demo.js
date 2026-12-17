const $ = id => document.getElementById(id);
// The Arabic copy (/ar/demos/supermarket-erp/) loads this same file.
const AR = document.documentElement.lang === 'ar';
const T = (en, ar) => AR ? ar : en;
const BN = n => AR ? (n === 'Head office' ? 'الإدارة العامة' : n.replace('Branch', 'فرع')) : n;
const PN = n => AR ? n.replace('Employee', 'الموظف') : n;
const egp = n => (Math.abs(n) < 0.005 ? 0 : n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/* Tabs: arrow keys move between them, as in any tab list. */
const tabs = [...document.querySelectorAll('[role="tab"]')];
function show(tab) {
  tabs.forEach(t => {
    const on = t === tab;
    t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
    $(t.getAttribute('aria-controls')).hidden = !on;
  });
  history.replaceState(null, '', '#' + tab.getAttribute('aria-controls').slice(2));
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => show(t));
  t.addEventListener('keydown', e => {
    const d = (e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0) * (AR ? -1 : 1);
    if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); show(n); }
  });
});
const start = tabs.find(t => t.getAttribute('aria-controls') === 'v-' + location.hash.slice(1));
if (start) show(start);

/* 1. Daily brief (sample figures) */
const BR = [
  ['Head office', 58, 2, 3, 97, 96], ['Branch 1', 86, 5, 6, 95, 94], ['Branch 2', 71, 9, 8, 89, 93],
  ['Branch 3', 52, 13, 7, 80, 95], ['Branch 4', 64, 4, 5, 94, 92], ['Branch 5', 47, 5, 4, 90, 91], ['Branch 6', 34, 3, 4, 92, 90],
]; // name, present, absent, late, attendance %, same day last week %
$('branches').innerHTML = BR.slice().sort((a, b) => a[4] - b[4]).map(([n, p, a, l, pct, last]) =>
  `<tr class="${last - pct >= 15 ? 'weak' : ''}"><td>${BN(n)}</td><td><div class="o-rate"><div class="bar" aria-hidden="true"><i class="${pct >= 90 ? 'ok' : pct >= 75 ? 'warn' : 'bad'}" style="width:${pct}%"></i></div><b>${pct}%</b></div></td><td class="o-wide">${p}</td><td>${a}</td><td>${l}</td><td class="o-wide last">${last}%</td></tr>`).join('');
const LOOK = [
  ['high', 'Branch 3: attendance fell 15 points', '80% yesterday against 95% on the same day last week.',
   'A branch is flagged when its attendance falls <code>15</code> points or more against the same weekday a week earlier. Comparing Wednesday with Wednesday avoids false alarms from the weekly pattern.'],
  ['high', 'Branch 3: punches fell to 40% of normal', '118 punches yesterday; the usual Wednesday is 296.',
   'Flagged below <code>60%</code> of the average of the same weekday over the last 4 weeks, and marked urgent below <code>30%</code>. Weeks when the branch sent no punches at all are left out of the average, and branches averaging under 20 punches are skipped.'],
  ['high', 'Branch 5: fingerprint device silent for 31 hours', 'Device B last sent punches on Tuesday at 07:42.',
   'Flagged when a device that used to report has been silent for <code>24</code> hours, urgent after <code>72</code>. A device that has never reported is shown on the dashboard every day instead, so the brief does not repeat it.'],
  ['mid', 'Branch 2: absences tripled', '9 absent yesterday; the usual is 3 or 4.',
   'Flagged when absences (or late arrivals) are at least <code>3</code> and at least twice the branch\'s own 14-day average plus one. Each branch is compared with itself, not with the chain.'],
  ['mid', 'Employee 1187 checked in at 10:55', 'Usually checks in around 08:10.',
   'Flagged when a check-in is <code>90</code> minutes or more from the person\'s usual time (the median of the last 20 days, from at least 8), only if that usual time is steady (spread up to 45 minutes) and the shift itself did not move.'],
  ['mid', 'Employee 2044 punched at another branch', 'Home branch 1, punched at branch 4, no errand recorded.',
   'Flagged when someone punches on another branch\'s device, unless they had an errand that day or manage the branch they punched at.'],
];
const LOOK_AR = [
  ['high', 'فرع 3: الحضور انخفض 15 نقطة', '80% أمس مقابل 95% في نفس اليوم من الأسبوع الماضي.',
   'يُعلَّم الفرع عندما ينخفض حضوره <code>15</code> نقطة أو أكثر مقارنةً بنفس يوم الأسبوع قبلها بأسبوع. مقارنة الأربعاء بالأربعاء تمنع الإنذارات الكاذبة الناتجة عن نمط الأسبوع.'],
  ['high', 'فرع 3: البصمات انخفضت إلى 40% من المعتاد', '118 بصمة أمس؛ والمعتاد يوم الأربعاء 296.',
   'يُعلَّم تحت <code>60%</code> من متوسط نفس يوم الأسبوع في آخر 4 أسابيع، ويُعد عاجلاً تحت <code>30%</code>. الأسابيع التي لم يرسل فيها الفرع أي بصمات لا تدخل في المتوسط، والفروع التي متوسطها أقل من 20 بصمة لا تُفحص.'],
  ['high', 'فرع 5: جهاز البصمة صامت منذ 31 ساعة', 'آخر بصمات أرسلها الجهاز B كانت يوم الثلاثاء الساعة 07:42.',
   'يُعلَّم عندما يصمت لمدة <code>24</code> ساعة جهازٌ كان يرسل بصمات، ويُعد عاجلاً بعد <code>72</code>. أما الجهاز الذي لم يرسل أبداً فيظهر في لوحة المتابعة كل يوم بدلاً من ذلك، حتى لا يكرره الملخص.'],
  ['mid', 'فرع 2: الغياب تضاعف 3 مرات', '9 غائبين أمس؛ والمعتاد 3 أو 4.',
   'يُعلَّم عندما يكون الغياب (أو التأخير) <code>3</code> على الأقل، وضعف متوسط الفرع نفسه في آخر 14 يوماً زائد واحد على الأقل. كل فرع يُقارن بنفسه، لا بالسلسلة كلها.'],
  ['mid', 'الموظف 1187 بصم حضوراً الساعة 10:55', 'عادةً يبصم حوالي 08:10.',
   'يُعلَّم عندما يبعد الحضور <code>90</code> دقيقة أو أكثر عن الوقت المعتاد للشخص (الوسيط في آخر 20 يوماً، من 8 أيام على الأقل)، بشرط أن يكون وقته المعتاد ثابتاً (فرق حتى 45 دقيقة) وألا تكون الوردية نفسها قد تغيرت.'],
  ['mid', 'الموظف 2044 بصم في فرع آخر', 'فرعه الأساسي 1، وبصم في فرع 4، دون مأمورية مسجلة.',
   'يُعلَّم عندما يبصم شخص على جهاز فرع آخر، إلا إذا كانت لديه مأمورية في ذلك اليوم أو كان يدير الفرع الذي بصم فيه.'],
];
$('look').innerHTML = (AR ? LOOK_AR : LOOK).map(([sev, title, fact, rule], i) =>
  `<li class="${sev}"><button type="button" aria-expanded="false" aria-controls="why${i}"><b>${title}</b><br>${fact}</button><div class="why" id="why${i}" hidden>${rule}</div></li>`).join('');
$('look').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const open = b.getAttribute('aria-expanded') !== 'true';
  b.setAttribute('aria-expanded', open); $(b.getAttribute('aria-controls')).hidden = !open;
});

/* 2. Attendance (sample) */
const ON = T('Online', 'متصل');
const DEVICES = [[BN('Branch 1') + ' · A', ON, 'ok'], [BN('Branch 2') + ' · A', ON, 'ok'], [BN('Branch 3') + ' · A', ON, 'ok'], [BN('Branch 5') + ' · B', T('Silent 31 h', 'صامت منذ 31 ساعة'), 'bad']];
$('devices').innerHTML = DEVICES.map(([n, s, c]) => `<tr><td>${n}</td><td><span class="pill ${c}">${s}</span></td></tr>`).join('');
const PEOPLE = [
  { id: 'E-1021', name: 'Employee 1021', punches: ['07:52', '16:04'] },
  { id: 'E-1187', name: 'Employee 1187', punches: ['10:55', '16:10'] },
  { id: 'E-1342', name: 'Employee 1342', punches: ['08:22', '16:01'] },
  { id: 'E-1508', name: 'Employee 1508', punches: ['07:58'] },
  { id: 'E-1630', name: 'Employee 1630', punches: [], leave: true },
  { id: 'E-1712', name: 'Employee 1712', punches: [] },
  { id: 'E-1899', name: 'Employee 1899', punches: ['07:55', '17:20'] },
];
const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
function judge(p, synced) {
  const got = synced ? p.punches : [];
  if (!got.length) {
    if (p.leave) return [T('Approved leave', 'إجازة معتمدة'), 'ok', T('No punches, but there is approved leave for the day, so it is not an absence.', 'لا توجد بصمات، لكن توجد إجازة معتمدة لهذا اليوم، فلا يُحسب غياباً.')];
    if (!synced) return [T('Waiting for punches', 'في انتظار البصمات'), 'warn', T('The device has not been read yet today.', 'لم تتم قراءة الجهاز اليوم بعد.')];
    return [T('Absent', 'غائب'), 'bad', T('Absent = scheduled for a shift, no approved leave, and the shift ended without a punch.', 'الغياب = موظف له وردية، بلا إجازة معتمدة، وانتهت الوردية دون أي بصمة.')];
  }
  const late = mins(got[0]) - mins('08:00');
  if (got.length === 1) return [T('Forgot to punch out', 'نسي بصمة الانصراف'), 'warn', T(`Checked in at ${got[0]} with no check-out. It goes to the branch manager to confirm rather than being guessed.`, `بصم حضوراً الساعة ${got[0]} بلا انصراف. تذهب الحالة إلى مدير الفرع ليؤكدها بدلاً من تخمينها.`)];
  const over = mins(got[1]) - mins('16:00');
  if (late > 10) return [T(`Late ${late} min`, `متأخر ${late} دقيقة`), 'warn', T(`In at ${got[0]}: ${late} minutes after the 8:00 start, beyond the 10 minutes' grace. The lateness policy decides the deduction.`, `حضر الساعة ${got[0]}: بعد بداية الوردية 8:00 بـ ${late} دقيقة، أي بعد سماح الـ 10 دقائق. لائحة التأخير تحدد الخصم.`)];
  if (over >= 30) return [T(`Overtime ${Math.floor(over / 60)} h ${over % 60} min`, `وقت إضافي ${Math.floor(over / 60)} س ${over % 60} د`), 'ok', T(`Out at ${got[1]}, ${over} minutes after 16:00. Overtime counts from 30 minutes, in this sample policy.`, `انصرف الساعة ${got[1]}، بعد 16:00 بـ ${over} دقيقة. يُحسب الوقت الإضافي بدءاً من 30 دقيقة في هذه اللائحة التجريبية.`)];
  return [T('On time', 'في الموعد'), 'ok', T(`In at ${got[0]}, out at ${got[1]}.`, `حضر الساعة ${got[0]} وانصرف الساعة ${got[1]}.`)];
}
let synced = false;
function renderDays() {
  $('days').innerHTML = PEOPLE.map(p => {
    const [label, c] = judge(p, synced);
    return `<tr><td class="o-sel odoo-hide"></td><td><button class="row-btn" type="button" data-id="${p.id}">${PN(p.name)}</button></td><td>${synced ? p.punches[0] || T('None', 'لا يوجد') : '·'}</td><td>${synced ? p.punches[1] || T('None', 'لا يوجد') : '·'}</td><td><span class="pill ${c}">${label}</span></td></tr>`;
  }).join('');
}
renderDays();
$('days').addEventListener('click', e => {
  const b = e.target.closest('.row-btn'); if (!b) return;
  const p = PEOPLE.find(x => x.id === b.dataset.id);
  const [label, , why] = judge(p, synced);
  $('dayWhy').hidden = false; $('dayWhy').innerHTML = `<b>${PN(p.name)}: ${label}.</b> ${why}`;
});
$('sync').addEventListener('click', async () => {
  const btn = $('sync'); btn.disabled = true; btn.textContent = T('Syncing…', 'جاري المزامنة…');
  const feed = $('feed');
  const punches = PEOPLE.flatMap(p => p.punches.map(t => [t, p.name])).sort((a, b) => mins(a[0]) - mins(b[0]));
  for (const [t, n] of punches) {
    await new Promise(r => setTimeout(r, 260));
    const li = document.createElement('li'); li.textContent = `${t}  ${PN(n)}  ·  ${T('Branch 1 device A', 'جهاز A في فرع 1')}`; feed.prepend(li);
  }
  synced = true; renderDays();
  btn.textContent = T('Synced', 'تمت المزامنة');
});

/* 3. Payroll: Income Tax Law 91/2005 Art. 8 as amended by Law 7/2024, Social Insurance Law 148/2019. */
const BRACKETS = [[40000, 0], [55000, .10], [70000, .15], [200000, .20], [400000, .225], [1200000, .25], [Infinity, .275]];
const WITHDRAWAL = [[1200000, 1200000, .25], [900000, 400000, .225], [800000, 200000, .20], [700000, 70000, .15], [600000, 55000, .10]];
const EXEMPTION = 20000, INS = { min: 2700, max: 16700, emp: .11, er: .1875 };
function annualTax(taxable) {
  if (taxable <= 0) return 0;
  let tax = 0, lower = 0;
  const w = WITHDRAWAL.find(([above]) => taxable > above);
  if (w) { tax = Math.min(taxable, w[1]) * w[2]; lower = w[1]; }
  for (const [upper, rate] of BRACKETS) {
    if (upper <= lower) continue;
    const top = Math.min(taxable, upper);
    if (top > lower) { tax += (top - lower) * rate; lower = top; }
    if (taxable <= upper) break;
  }
  return tax;
}
const monthlyTax = m => Math.round(annualTax(m * 12 - EXEMPTION) / 12 * 100) / 100;
function grossedUp(m) { // the company pays the tax, so the tax is itself taxable income
  let tax = monthlyTax(m);
  for (let i = 0; i < 40; i++) { const t = monthlyTax(m + tax); if (Math.abs(t - tax) < 0.005) return t; tax = t; }
  return tax;
}
function payslip() {
  const gross = Math.max(0, +$('gross').value || 0), advance = Math.max(0, +$('advance').value || 0);
  const penaltyDays = Math.min(5, Math.max(0, +$('penalty').value || 0));
  const insured = $('insured').checked, company = document.querySelector('[name="bearer"]:checked').value === 'company';
  const insWage = insured ? Math.min(INS.max, Math.max(INS.min, gross)) : 0;
  const empIns = Math.round(insWage * INS.emp * 100) / 100, erIns = Math.round(insWage * INS.er * 100) / 100;
  const taxable = gross - empIns;
  const tax = company ? grossedUp(taxable) : monthlyTax(taxable);
  const dayWage = Math.round(gross / 30 * 100) / 100, penalty = Math.round(dayWage * penaltyDays * 100) / 100;
  // The advance is recovered only from what is left after the legal deductions; the rest waits for next month.
  const due = Math.round((gross - empIns - (company ? 0 : tax) - penalty) * 100) / 100;
  const recovered = Math.min(advance, Math.max(0, due));
  const carried = Math.round((advance - recovered) * 100) / 100;
  const net = Math.round((due - recovered) * 100) / 100;
  const rows = [
    [T('Gross pay', 'إجمالي الأجر'), gross, T('Contract', 'العقد')],
    [T('Social insurance, employee 11%', 'التأمينات الاجتماعية، حصة الموظف 11%'), -empIns, insured ? T(`11% of the insurance wage ${egp(insWage)}, kept between ${egp(INS.min)} and ${egp(INS.max)} (Law 148/2019, 2026 bounds)`, `11% من أجر الاشتراك ${egp(insWage)}، في حدود ${egp(INS.min)} و${egp(INS.max)} (قانون 148 لسنة 2019، حدود 2026)`) : T('Not insured', 'غير مؤمَّن عليه')],
    [company ? T('Income tax, paid by the company', 'ضريبة الدخل، تتحملها الشركة') : T('Income tax withheld', 'ضريبة الدخل المستقطعة'), company ? 0 : -tax, company ? T(`${egp(tax)} paid by the company on top of pay. Because the company pays it, the tax is itself income, so the base is grossed up until it settles (Law 91/2005)`, `${egp(tax)} تدفعها الشركة فوق الأجر. ولأن الشركة تتحملها، تُعد الضريبة نفسها دخلاً، فيُرفع الوعاء حتى يستقر (قانون 91 لسنة 2005)`) : T('The month annualised, less the EGP 20,000 exemption, taxed by the Law 7/2024 brackets, one twelfth withheld', 'أجر الشهر محسوباً على السنة، ناقص الإعفاء الشخصي 20,000 جنيه، وتُطبق عليه شرائح قانون 7 لسنة 2024، ويُستقطع منه جزء من اثني عشر')],
    [T('Lateness penalty', 'جزاء التأخير'), -penalty, T(`${penaltyDays} day(s) at ${egp(dayWage)} a day; capped at 5 days for one violation in a month (Labour Law 14/2025, Art. 143)`, `${penaltyDays} يوم بأجر ${egp(dayWage)} لليوم؛ بحد أقصى 5 أيام للمخالفة الواحدة في الشهر (قانون العمل 14 لسنة 2025، المادة 143)`)],
    [T('Advance recovered', 'استرداد السلفة'), -recovered, carried ? T(`${egp(advance)} due by the salary advance schedule; only what is left of this month's pay is taken`, `${egp(advance)} مستحقة حسب جدول السلفة؛ ويُخصم فقط ما تبقى من أجر هذا الشهر`) : T('Salary advance schedule', 'جدول السلفة')],
  ];
  $('slip').innerHTML = rows.map(([n, v, ref]) => `<tr><td>${n}</td><td class="num">${egp(v)}</td><td class="ref">${ref}</td></tr>`).join('') +
    `<tr class="sum"><td>${T('Net pay', 'صافي الأجر')}</td><td class="num">${egp(net)}</td><td class="ref"></td></tr>`;
  const carry = $('carry');
  const short = due < 0 ? T(`The legal deductions are more than this month's pay, because insurance is due on at least the EGP ${egp(INS.min)} minimum insurance wage. `, `الاستقطاعات القانونية أكبر من أجر هذا الشهر، لأن التأمينات مستحقة على الأقل على الحد الأدنى لأجر الاشتراك ${egp(INS.min)} جنيه. `) : '';
  const rest = !carried ? '' : recovered
    ? T(`The advance is more than what is left of this month's pay, so EGP ${egp(recovered)} is recovered now and the remaining EGP ${egp(carried)} carries to next month's payslip.`, `السلفة أكبر مما تبقى من أجر هذا الشهر، فيُسترد الآن ${egp(recovered)} جنيه، وينتقل الباقي ${egp(carried)} جنيه إلى قسيمة الشهر القادم.`)
    : T(`No advance is recovered this month; the full EGP ${egp(carried)} carries to next month's payslip.`, `لا تُسترد أي سلفة هذا الشهر؛ وينتقل المبلغ كاملاً ${egp(carried)} جنيه إلى قسيمة الشهر القادم.`);
  carry.textContent = (short + rest).trim(); carry.hidden = !carry.textContent;
  $('employer').textContent = insured
    ? T(`The company also pays ${egp(erIns)} social insurance (18.75%)${company ? ` and ${egp(tax)} income tax` : ''}. Penalty days are capped at 5.`, `تدفع الشركة أيضاً ${egp(erIns)} تأمينات اجتماعية (18.75%)${company ? ` و${egp(tax)} ضريبة دخل` : ''}. أيام الجزاء بحد أقصى 5.`)
    : T(`Not insured, so no social insurance on either side.${company ? ` The company pays ${egp(tax)} income tax.` : ''}`, `غير مؤمَّن عليه، فلا توجد تأمينات اجتماعية على أي من الطرفين.${company ? ` وتدفع الشركة ${egp(tax)} ضريبة دخل.` : ''}`);
}
$('calc').addEventListener('input', payslip);
$('calc').addEventListener('submit', e => e.preventDefault());
payslip();
