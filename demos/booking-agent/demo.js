const { has, num, time, AR } = DemoText;
const T = (en, ar) => AR ? ar : en;
const STATUS = { Confirmed: 'مؤكد', Cancelled: 'ملغي' };
// Sample schedule. Free slots are what the agent can offer; taken ones are already in the ERP.
const DAYS = {
  thu: { ar: 'الخميس', en: 'Thursday', re: /خميس|thu/, free: ['4:00', '5:30', '7:00'] },
  fri: { ar: 'الجمعة', en: 'Friday', re: /جمعه|fri/, free: ['1:00', '6:00'] },
  sat: { ar: 'السبت', en: 'Saturday', re: /سبت|sat/, free: ['12:00', '3:30', '5:00'] },
};
const S = { day: null, pending: null, booking: null, nextRef: 2381, reminder: false, mode: 'new' };

// The demo's "today" is the Wednesday before this schedule, so tomorrow is Thursday.
const WEEK = ['wed', 'thu', 'fri', 'sat'];
const TODAY = { ar: 'الأربع', en: 'Wednesday' };
const REL = [
  { re: /بعد بعد بكر|in three days|three days from now/, off: 3, ar: 'بعد بعد بكرة', en: 'Three days from now' },
  { re: /بعد بكر|day after tomorrow/, off: 2, ar: 'بعد بكرة', en: 'The day after tomorrow' },
  { re: /بكر[هاة]|tomorrow|tmrw/, off: 1, ar: 'بكرة', en: 'Tomorrow' },
  { re: /النهارده|النهاردا|انهارده|today|tonight/, off: 0, ar: 'النهارده', en: 'Today' },
];
// "بكرة", "بعد بكرة" or "today" counted from the demo's today. Returns {day, ar, en}; day is null when it has no slots.
function relDay(t) {
  const r = REL.find(x => x.re.test(t));
  return r ? { day: WEEK[r.off] in DAYS ? WEEK[r.off] : null, ar: r.ar, en: r.en } : null;
}
function dayIn(t) {
  const named = Object.keys(DAYS).find(k => DAYS[k].re.test(t));
  if (named) return named;
  const r = relDay(t);
  return r ? r.day : null;
}
// "5:30", "5.30", "الساعة 7", "خمسة ونص", "4 العصر" -> "H:MM" (all afternoon or evening slots)
function timeIn(t) {
  let m = t.match(/(\d{1,2})\s*[:.]\s*(\d{2})/);
  if (m) return `${parseInt(m[1], 10)}:${m[2]}`;
  m = t.match(/(?:الساعه|ساعه|على|at)\s*(\d{1,2})(?!\d)/) || t.match(/(?:^|\s)(\d{1,2})(?=\s*(?:العصر|المغرب|بالليل|الضهر|pm|$))/);
  const half = /ونص|و نص|half/.test(t);
  if (m) return `${parseInt(m[1], 10)}:${half ? '30' : '00'}`;
  m = t.match(/(واحده|اتنين|تلاته|اربعه|خمسه|سته|سبعه|اتناشر)/);
  if (m) { const n = m[1] === 'اتناشر' ? 12 : num(m[1]); return `${n}:${half ? '30' : '00'}`; }
  return null;
}
const list = d => DAYS[d].free.join(' أو ');
const listEn = d => DAYS[d].free.join(', ');

function respond(raw, t) {
  const yes = has(t, /(?:^|\s)(اه|ايوه|ايوا|تمام|اكد|موافق|ماشي|yes|ok|confirm)(?=$|\s|[.!،,؟?])/);
  const no = has(t, /(?:^|\s)(لا|لأ|no)(?=$|\s|[.!،,؟?])/);

  if (S.pending && (yes || no)) {
    const p = S.pending; S.pending = null;
    if (no) return [{ ar: 'تمام، مش هحجز. تحب ميعاد تاني؟', en: 'OK, not booked. Would you like another time?' }];
    if (S.booking && S.mode === 'move') {
      const b = S.booking;
      DAYS[b.day].free.push(b.time); DAYS[b.day].free.sort((x, y) => parseFloat(x) - parseFloat(y));
      DAYS[p.day].free = DAYS[p.day].free.filter(x => x !== p.time);
      Object.assign(b, { day: p.day, time: p.time }); S.mode = 'new';
      return [{ ar: `✅ غيّرت الحجز ${b.ref} لـ ${DAYS[b.day].ar} الساعة ${b.time}. التذكير هيتبعت على الميعاد الجديد.`, en: `Booking ${b.ref} moved to ${DAYS[b.day].en} at ${b.time}. The reminder follows the new time.`, effect: { booking: b, log: T(`Booking ${b.ref} moved to ${DAYS[b.day].en} ${b.time}`, `تم نقل الحجز ${b.ref} إلى ${DAYS[b.day].ar} ${b.time}`) } }];
    }
    DAYS[p.day].free = DAYS[p.day].free.filter(x => x !== p.time);
    S.booking = { ref: 'BK-' + S.nextRef++, day: p.day, time: p.time, status: 'Confirmed' }; S.reminder = false;
    return [{ ar: `✅ حجزتلك ${DAYS[p.day].ar} الساعة ${p.time}، رقم الحجز ${S.booking.ref}.`, en: `Booked for ${DAYS[p.day].en} at ${p.time}. Your booking number is ${S.booking.ref}.`, effect: { booking: S.booking, log: T(`Booking ${S.booking.ref} created in the ERP from WhatsApp`, `تم إنشاء الحجز ${S.booking.ref} في الـ ERP من واتساب`) } }];
  }

  if (has(t, /الغي|لغي|كنسل|cancel/)) {
    if (!S.booking || S.booking.status === 'Cancelled') return [{ ar: 'مفيش حجز مفتوح باسمك.', en: 'You have no open booking.' }];
    const b = S.booking; b.status = 'Cancelled'; S.day = null; S.mode = 'new';
    DAYS[b.day].free.push(b.time); DAYS[b.day].free.sort((x, y) => parseFloat(x) - parseFloat(y));
    return [{ ar: `لغيت الحجز ${b.ref}، والميعاد بقى متاح لغيرك.`, en: `Booking ${b.ref} cancelled; the slot is free again.`, effect: { booking: b, log: T(`Booking ${b.ref} cancelled`, `تم إلغاء الحجز ${b.ref}`) } }];
  }
  if (has(t, /غير|اغير|بدل|اجل|انقل|move|reschedule/) && S.booking && S.booking.status === 'Confirmed') {
    S.mode = 'move';
    const d = dayIn(t) || S.booking.day; S.day = d;
    return [{ ar: `حجزك ${S.booking.ref} دلوقتي ${DAYS[S.booking.day].ar} الساعة ${S.booking.time}. المتاح ${DAYS[d].ar}: ${list(d)}. تحب أنهي؟`, en: `Booking ${S.booking.ref} is now ${DAYS[S.booking.day].en} at ${S.booking.time}. Free on ${DAYS[d].en}: ${listEn(d)}. Which one?` }];
  }
  if (has(t, /تذكير|فكرني|ذكرني|remind/)) {
    if (!S.booking || S.booking.status !== 'Confirmed') return [{ ar: 'احجز الأول وبعدين أبعتلك تذكير قبلها.', en: 'Book first, then I will send a reminder before it.' }];
    if (S.reminder) return [{ ar: 'التذكير متسجّل بالفعل، هيوصلك قبل الميعاد بساعة.', en: 'The reminder is already set for an hour before.' }];
    S.reminder = true;
    return [{ ar: 'أكيد، هبعتلك تذكير هنا قبل الميعاد بساعة 🔔', en: 'Sure, I will remind you here an hour before.', effect: { log: T(`Reminder scheduled 1 hour before ${S.booking.ref}`, `تمت جدولة تذكير قبل الحجز ${S.booking.ref} بساعة`) } }];
  }
  if (has(t, /قد ايه|مده|بياخد|كام دقيقه|how long|duration/)) return [{ ar: 'الميعاد بياخد حوالي 45 دقيقة.', en: 'An appointment takes about 45 minutes.' }];

  const dateOnly = t.match(/(?:يوم|بتاريخ)\s*(\d{1,2})(?!\s*[:.])/);
  const d = dayIn(t); const tm = timeIn(t);
  const rel = relDay(t);
  if (rel && !rel.day && !Object.keys(DAYS).some(k => DAYS[k].re.test(t))) {
    if (rel.ar === 'النهارده') S.day = 'thu';
    return [{ ar: rel.ar === 'النهارده' ? `النهارده ${TODAY.ar} ومفيش مواعيد فاضية. أقرب مواعيد بكرة الخميس: ${list('thu')}.` : 'الجدول اللي قدامي لحد السبت بس. تحب الخميس ولا الجمعة ولا السبت؟',
      en: rel.ar === 'النهارده' ? `Today is ${TODAY.en} and it is fully booked. The nearest slots are tomorrow, Thursday: ${listEn('thu')}.` : 'The schedule I can see ends on Saturday. Thursday, Friday or Saturday?' }];
  }
  // Say which day "بكرة" is, so the customer can check it.
  const relNote = rel && rel.day && !Object.keys(DAYS).some(k => DAYS[k].re.test(t)) ? { ar: `${rel.ar} يبقى ${DAYS[rel.day].ar}. `, en: `${rel.en} is ${DAYS[rel.day].en}. ` } : { ar: '', en: '' };
  if (dateOnly && !d) return [{ ar: 'الجدول اللي قدامي فيه الخميس والجمعة والسبت بس. تحب أنهي يوم فيهم؟', en: 'The schedule I can see covers Thursday, Friday and Saturday. Which day would you like?' }];
  if (d) S.day = d;
  if (tm) {
    const day = S.day;
    if (!day) { S.pendingTime = tm; return [{ ar: `الساعة ${tm} في أنهي يوم؟ عندنا الخميس والجمعة والسبت.`, en: `${tm} on which day? Thursday, Friday or Saturday.` }]; }
    if (!DAYS[day].free.includes(tm)) return [{ ar: `الساعة ${tm} مش متاحة ${DAYS[day].ar}. المتاح: ${list(day)}.`, en: `${tm} is not available on ${DAYS[day].en}. Free: ${listEn(day)}.` }];
    S.pending = { day, time: tm };
    const verb = S.mode === 'move' ? 'أغيّر الحجز لـ' : 'أأكد الحجز';
    return [{ ar: `${verb} ${DAYS[day].ar} الساعة ${tm}؟`, en: `${S.mode === 'move' ? 'Move the booking to' : 'Confirm the booking for'} ${DAYS[day].en} at ${tm}?` }];
  }
  if (d && S.pendingTime) { const p = S.pendingTime; S.pendingTime = null; return respond(raw, t + ' ' + p); }
  if (d || has(t, /احجز|حجز|ميعاد|معاد|متاح|book|slot/)) {
    if (!S.day) return [{ ar: 'تحب يوم إيه؟ عندنا مواعيد الخميس والجمعة والسبت.', en: 'Which day? There are slots on Thursday, Friday and Saturday.' }];
    return [{ ar: `${relNote.ar}متاح ${DAYS[S.day].ar}: ${list(S.day)}. تحب أنهي ميعاد؟`, en: `${relNote.en}Free on ${DAYS[S.day].en}: ${listEn(S.day)}. Which time?` }];
  }
  if (has(t, /شكرا|thanks/)) return [{ ar: 'العفو، في انتظارك 🙏', en: "You're welcome, see you then." }];
  return [{ ar: 'مش متأكد إني فهمت. ممكن تقول اليوم والساعة، زي "الخميس 5:30"، أو تطلب تغيير أو إلغاء الحجز.', en: 'I am not sure I understood. Say a day and time, like "Thursday 5:30", or ask to change or cancel the booking.' }];
}

function chips() {
  if (S.pending) return [{ ar: 'أيوه، أكّد', en: 'Yes, confirm' }, { ar: 'لا', en: 'No' }];
  const active = S.booking && S.booking.status === 'Confirmed';
  if (S.day && (!active || S.mode === 'move')) return DAYS[S.day].free.slice(0, 3).map(x => ({ ar: x, en: x }));
  if (active) return [{ ar: 'ابعتلي تذكير قبلها', en: 'Remind me before' }, { ar: 'عايز أغيّر الميعاد', en: 'I want to change the time' }, { ar: 'الغي الحجز', en: 'Cancel the booking' }];
  return [{ ar: 'عايز أحجز يوم الخميس بعد العصر', en: 'I want to book Thursday afternoon' }, { ar: 'الميعاد بياخد قد إيه؟', en: 'How long does it take?' }];
}

function log(text) {
  document.getElementById('noLog').hidden = true;
  const li = document.createElement('li');
  li.innerHTML = '<span class="when"></span>';
  li.querySelector('.when').textContent = time(); li.append(text); li.classList.add('flash');
  document.getElementById('log').prepend(li);
}
let counted = new Set();
function fx(e) {
  if (e.log) log(e.log);
  if (!e.booking) return;
  const b = e.booking;
  let tr = document.getElementById(b.ref);
  if (!tr) { tr = document.createElement('tr'); tr.id = b.ref; document.getElementById('rows').append(tr); }
  const pill = b.status === 'Cancelled' ? 'bad' : 'ok';
  tr.innerHTML = `<td>${b.ref}</td><td>${T(DAYS[b.day].en.slice(0, 3), DAYS[b.day].ar)} ${b.time}</td><td>${T('New customer', 'عميل جديد')}</td><td class="hide-s">${T('WhatsApp agent', 'وكيل واتساب')}</td><td><span class="pill ${pill}">${T(b.status, STATUS[b.status])}</span></td>`;
  tr.classList.add('flash'); setTimeout(() => tr.classList.remove('flash'), 1200);
  tr.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  if (!counted.has(b.ref) && b.status === 'Confirmed') {
    counted.add(b.ref);
    for (const id of ['kWeek', 'kAgent']) { const el = document.getElementById(id); el.textContent = String(+el.textContent + 1); }
  }
}

mountChat(document.getElementById('phone'), {
  day: T('Today · Wednesday', 'اليوم · الأربعاء'),
  intro: [{ ar: 'أهلاً بيك 👋 تحب تحجز ميعاد؟', en: 'Hi! Would you like to book an appointment?', delay: 700 }],
  respond, chips, onEffect: fx,
});
