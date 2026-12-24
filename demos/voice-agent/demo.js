const AR = DemoText.AR;
const WHO = { Caller: 'المتصل', 'Voice agent': 'الوكيل الصوتي' };
const wave = document.getElementById('wave');
for (let i = 0; i < 28; i++) { const s = document.createElement('span'); s.style.cssText = 'width:4px;border-radius:3px;background:#9FE3CF;height:' + (8 + Math.round(24 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .45)))) + 'px;transition:height .2s'; wave.append(s); }
let anim = null;
function animate(on) {
  clearInterval(anim);
  if (on && !matchMedia('(prefers-reduced-motion: reduce)').matches) anim = setInterval(() => wave.querySelectorAll('span').forEach(s => s.style.height = (6 + Math.random() * 30) + 'px'), 180);
}
// [side, Arabic, English, speaker, effect]
const lines = [
  ['out', 'ألو، مساء الخير. عايز أطلب أوردر.', 'Hello, good evening. I would like to place an order.', 'Caller'],
  ['in', 'مساء النور، أهلاً بحضرتك. اطلب براحتك.', 'Good evening, welcome. Go ahead.', 'Voice agent'],
  ['out', 'عايز اتنين شاورما فراخ وواحد كولا، والتوصيل على مدينة نصر.', 'Two chicken shawarma and one cola, delivered to Nasr City.', 'Caller'],
  ['in', 'تمام: اتنين شاورما فراخ وكولا لمدينة نصر. تأكدلي العنوان بالتفصيل لو سمحت.', 'Got it: two chicken shawarma and a cola, to Nasr City. Could you confirm the full address?', 'Voice agent'],
  ['out', 'شارع عباس العقاد، عمارة 12، الدور التالت.', 'Abbas El Akkad Street, building 12, third floor.', 'Caller'],
  ['in', 'تم يا فندم، الأوردر اتسجل وراح للمطبخ يجهزوه على طول.', 'All set. The order is placed and has gone to the kitchen, they will prepare it now.', 'Voice agent', 'end'],
];
const tr = document.getElementById('tr'), btn = document.getElementById('startCall'), st = document.getElementById('callState');
function bubble([k, ar, en, who]) {
  const m = document.createElement('div'); m.className = 'm ' + k;
  m.style.cssText = k === 'in' ? 'background:rgba(255,255,255,.1);color:#fff;box-shadow:none' : 'background:rgba(92,246,232,.16);color:#fff;box-shadow:none';
  const a = document.createElement('span'); a.className = 'ar'; a.textContent = ar; if (!AR) { a.lang = 'ar'; a.dir = 'rtl'; } m.append(a);
  if (en !== ar) { const e = document.createElement('span'); e.className = 'en'; e.style.cssText = 'color:rgba(255,255,255,.7);border-top-color:rgba(255,255,255,.15)'; e.textContent = en; m.append(e); }
  const t = document.createElement('span'); t.className = 't'; t.style.color = 'rgba(255,255,255,.75)'; t.textContent = AR ? WHO[who] : who; m.append(t);
  tr.append(m); tr.scrollTop = tr.scrollHeight;
}
function effect(name) {
  const now = DemoText.time();
  if (name === 'end') {
    // One row for this sample call, updated on every replay instead of piling up.
    // The log runs oldest first, so the row goes in by its time of day (usually at the bottom).
    let row = document.getElementById('demoCall');
    if (!row) { row = document.createElement('tr'); row.id = 'demoCall'; }
    row.innerHTML = '<td></td><td class="hide-s">+20 1•• ••• 7730</td><td>' + (AR ? 'طلب' : 'Order') + '</td><td><span class="pill ok">' + (AR ? 'الأوردر اتسجل' : 'Order placed') + '</span></td>';
    const mins = s => { const m = /(\d+):(\d+)\s*([AP]M|ص|م)/i.exec(s); return m ? (m[1] % 12) * 60 + +m[2] + (/p|م/i.test(m[3]) ? 720 : 0) : 0; };
    const body = document.getElementById('calls');
    const later = [...body.rows].find(r => r !== row && mins(r.cells[0].textContent) > mins(now));
    body.insertBefore(row, later || null);
    row.firstChild.textContent = now; row.classList.add('flash'); setTimeout(() => row.classList.remove('flash'), 1200);
  }
}
btn.addEventListener('click', async () => {
  btn.disabled = true; tr.innerHTML = '';
  st.textContent = AR ? 'جاري الاتصال…' : 'Connecting…'; await new Promise(r => setTimeout(r, 700));
  const start = Date.now(); const timer = setInterval(() => { const s = Math.floor((Date.now() - start) / 1000); st.textContent = (AR ? 'في مكالمة · 0' : 'On call · 0') + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, 500);
  animate(true);
  for (const l of lines) { await new Promise(r => setTimeout(r, l[0] === 'in' ? 1500 : 1100)); bubble(l); if (l[4]) effect(l[4]); }
  await new Promise(r => setTimeout(r, 900)); clearInterval(timer); animate(false); st.textContent = AR ? 'المكالمة انتهت' : 'Call ended';
  btn.disabled = false; btn.textContent = AR ? '↻ شغّل تاني' : '↻ Play again';
});
