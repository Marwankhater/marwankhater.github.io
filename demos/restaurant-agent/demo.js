const { has, num, NUM, egp, time, AR } = DemoText;
const T = (en, ar) => AR ? ar : en;
const STATUS = { New: 'جديد', Cooking: 'قيد التحضير', 'Out for delivery': 'خرج للتوصيل', Delivered: 'تم التوصيل', Cancelled: 'ملغي' };
const MENU = {
  chicken: { ar: 'شاورما فراخ', en: 'Chicken shawarma', price: 85 },
  beef: { ar: 'شاورما لحمة', en: 'Beef shawarma', price: 110 },
  fries: { ar: 'بطاطس كبيرة', en: 'Large fries', price: 45 },
  pepsi: { ar: 'بيبسي', en: 'Pepsi', price: 20 },
};
const S = { cart: {}, pendingShawarma: 0, orders: [], nextId: 1042 };

// Reads "2 شاورما فراخ وبيبسي" or "2 chicken shawarma and a pepsi" word by word.
// A number waits for the next item. A shawarma takes the type written right before or after it;
// a type on its own ("فراخ") counts as a shawarma of that type and first answers any shawarmas
// still waiting for a type (`open`, from this message or an earlier question).
// Returns {found: {item: qty}, untyped, shawarma: true when the word shawarma appears}.
const WORD = {
  shawarma: /^(?:و|ب)?(?:ال)?(?:شاورما|شاورمه|شورما|shawarmas?|shawermas?)$/,
  chicken: /^(?:و|ب)?(?:ال)?(?:فراخ|فرخه|دجاج|chicken)$/,
  beef: /^(?:و|ب)?(?:ال)?(?:لحمه|لحم|beef|meat)$/,
  fries: /^(?:و|ب)?(?:ال)?(?:بطاطس|بطاطا|فرايز|fries|chips)$/,
  pepsi: /^(?:و|ب)?(?:ال)?(?:بيبسي|بيبس|كولا|pepsis?|cola|cokes?)$/,
};
const kindOf = w => Object.keys(WORD).find(k => WORD[k].test(w)) || null;
const qtyOf = w => num(w) || (/^و./.test(w) && num(w.slice(1)));
const isType = k => k === 'chicken' || k === 'beef';
function parseItems(t, open = 0) {
  const words = t.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const found = {}; let untyped = 0; let q = null; let shawarma = false;
  const held = new Set(); // type words waiting for the shawarma right after them
  const used = new Set(); // type words already taken by the shawarma right before them
  const add = (k, n) => { found[k] = (found[k] || 0) + n; };
  const take = () => { const n = q; q = null; return n; };
  words.forEach((w, i) => {
    if (used.has(i)) return;
    const dual = /^شاورمت(?:ين|ان)$/.test(w);
    const k = dual ? 'shawarma' : kindOf(w);
    if (!k) { const n = qtyOf(w); if (n) q = n; return; }
    const next = kindOf(words[i + 1] || '');
    if (k === 'shawarma') {
      shawarma = true;
      const n = (dual ? 2 : take()) || 1;
      if (held.has(i - 1)) add(kindOf(words[i - 1]), n);
      else if (isType(next)) { add(next, n); used.add(i + 1); }
      else { untyped += n; open += n; }
      return;
    }
    // "chicken shawarma": the number stays for the shawarma word right after.
    if (isType(k) && (next === 'shawarma' || /^شاورمت/.test(words[i + 1] || ''))) { held.add(i); return; }
    let n = take();
    if (isType(k) && open > 0) {
      if (!n) n = open; // "فراخ" alone answers every shawarma still waiting for a type
      const answered = Math.min(n, open); open -= answered; untyped = Math.max(0, untyped - answered);
    }
    add(k, n || 1);
  });
  return { found, untyped, shawarma, open };
}
function cartLines() {
  return Object.entries(S.cart).filter(([, q]) => q > 0).map(([k, q]) => ({ k, q, price: q * MENU[k].price }));
}
function total() { return cartLines().reduce((a, l) => a + l.price, 0); }
function summary() {
  const lines = cartLines();
  return {
    ar: lines.map(l => `${l.q} ${MENU[l.k].ar}: ${l.price} ج`).join('\n') + `\nالإجمالي ${total()} ج. أأكد الأوردر على عنوانك المسجل؟`,
    en: lines.map(l => `${l.q}× ${MENU[l.k].en}: ${egp(l.price)}`).join(' · ') + `. Total ${egp(total())}. Shall I confirm it to your saved address?`,
  };
}
const open = () => [...S.orders].reverse().find(o => o.status !== 'Delivered' && o.status !== 'Cancelled');

const ask = (n, pre) => ({ ar: `${pre ? pre.ar + ' ' : ''}الـ ${n} شاورما: فراخ ولا لحمة؟`, en: `${pre ? pre.en + ' ' : ''}The ${n} shawarma${n > 1 ? 's' : ''}: chicken or beef?` });

function respond(raw, t) {
  const wantsCancel = has(t, /الغي|لغي|كنسل|cancel/);
  const removes = has(t, /شيل|امسح|بلاش|من غير|remove/);
  const asksPrice = has(t, /بكام|بكم|سعر|اسعار|ثمن|how much|price|cost/);
  const no = has(t, /(?:^|\s)(لا|لاء|no|nope|nah|مش عايز|مش عاوز|بلاش)(?=$|\s|[.!،,؟?])/);
  const { found, untyped, shawarma, open: stillOpen } = parseItems(t, S.pendingShawarma);
  const items = Object.keys(found).length > 0;

  // A price question answers prices and leaves the basket as it is.
  if (asksPrice) {
    const keys = Object.keys(found);
    if (shawarma && !keys.some(isType)) keys.push('chicken', 'beef');
    const asked = ['chicken', 'beef', 'fries', 'pepsi'].filter(k => keys.includes(k));
    if (asked.length) return [{
      ar: asked.map(k => `• ${MENU[k].ar}: ${MENU[k].price} ج`).join('\n') + (S.pendingShawarma ? `\nالـ ${S.pendingShawarma} شاورما تحبها فراخ ولا لحمة؟` : '\nتحب تطلب منها؟'),
      en: asked.map(k => `${MENU[k].en} ${egp(MENU[k].price)}`).join(' · ') + (S.pendingShawarma ? `. The ${S.pendingShawarma} shawarma: chicken or beef?` : '. Would you like to order?'),
    }];
    if (cartLines().length) return [{ ar: 'حسابك لحد دلوقتي:\n' + summary().ar, en: 'Your basket so far: ' + summary().en }];
  }
  if (removes && items) {
    Object.keys(found).forEach(k => delete S.cart[k]);
    if (!cartLines().length) return [{ ar: 'شيلتهم. السلة فاضية دلوقتي، تحب تطلب إيه؟', en: 'Removed. The basket is empty now. What would you like?' }];
    return [{ ar: 'تمام، شيلته.\n' + summary().ar, en: 'Done, removed. ' + summary().en }];
  }
  if (wantsCancel && !items) {
    S.pendingShawarma = 0;
    if (cartLines().length) { S.cart = {}; return [{ ar: 'لغيت الطلب اللي كنا بنجهزه. تحب تطلب حاجة تانية؟', en: 'Cancelled the order we were building. Anything else?' }]; }
    const o = open();
    if (o && o.status === 'New') { o.status = 'Cancelled'; return [{ ar: `لغيت الأوردر #${o.id} قبل ما المطبخ يبدأ فيه.`, en: `Cancelled order #${o.id} before the kitchen started it.`, effect: { ticket: o } }]; }
    if (o) return [{ ar: `الأوردر #${o.id} المطبخ بدأ فيه بالفعل، فمقدرش ألغيه من هنا. هحوّلك لخدمة العملاء.`, en: `The kitchen has already started order #${o.id}, so I can't cancel it here. I'll pass you to customer service.` }];
    return [{ ar: 'مفيش أوردر مفتوح دلوقتي.', en: 'There is no open order right now.' }];
  }
  if (items || untyped) {
    Object.entries(found).forEach(([k, q]) => { S.cart[k] = (S.cart[k] || 0) + q; });
    S.pendingShawarma = stillOpen;
    if (stillOpen) return [ask(stillOpen, items ? { ar: 'سجلت الباقي.', en: 'Got the rest.' } : null)];
    return [{ ar: 'تمام 👌\n' + summary().ar, en: 'Sure. ' + summary().en }];
  }
  // "No" while a shawarma waits for its type drops it; "no" to the summary keeps the basket open.
  if (no && S.pendingShawarma) {
    const n = S.pendingShawarma; S.pendingShawarma = 0;
    if (cartLines().length) return [{ ar: `تمام، مش هضيف الـ ${n} شاورما.\n` + summary().ar, en: `OK, I won't add the ${n} shawarma${n > 1 ? 's' : ''}. ` + summary().en }];
    return [{ ar: 'تمام، من غير شاورما. تحب تطلب حاجة تانية؟', en: 'OK, no shawarma. Would you like anything else?' }];
  }
  if (no && cartLines().length) {
    return [{ ar: 'تمام، مش هأكد لسه. تحب تزوّد أو تشيل إيه؟ أو قول "الغي" لو مش عايز الطلب.', en: 'OK, not confirmed yet. What would you like to add or remove? Or say "cancel" to drop the order.' }];
  }
  if (S.pendingShawarma && has(t, /(?:^|\s)(اه|ايوه|ايوا|اكد|تمام|موافق|ماشي|yes|ok|confirm)(?=$|\s|[.!،,؟?])/)) {
    return [ask(S.pendingShawarma, { ar: 'محتاج أعرف النوع الأول.', en: 'I need the type first.' })];
  }
  if (no) return [{ ar: 'تمام. لو احتجت حاجة أنا هنا 🙏', en: 'OK. I am here if you need anything.' }];
  if (has(t, /(?:^|\s)(اه|ايوه|ايوا|اكد|تمام|موافق|ماشي|ابعته|yes|ok|confirm)(?=$|\s|[.!،,؟?])/)) {
    if (cartLines().length) {
      const o = { id: S.nextId++, lines: cartLines(), total: total(), status: 'New', at: time() };
      S.orders.push(o); S.cart = {};
      return [{ ar: `✅ الأوردر #${o.id} اتبعت للمطبخ. الإجمالي ${o.total} ج، وهيوصلك خلال 35 دقيقة.`, en: `Order #${o.id} sent to the kitchen. Total ${egp(o.total)}, arriving in about 35 minutes.`, effect: { ticket: o } }];
    }
    if (open()) return [{ ar: 'العفو 🙏 لو عايز تعرف الأوردر وصل لفين اسألني في أي وقت.', en: "You're welcome. Ask me any time where the order is." }];
    return [{ ar: 'السلة لسه فاضية. تحب تطلب إيه؟', en: 'The basket is still empty. What would you like to order?' }];
  }
  if (has(t, /فين|وصل|اتاخر|اتأخر|الاوردر|الطلب|status|where/)) {
    const o = open();
    if (!o) return [{ ar: 'مفيش أوردر مفتوح باسمك دلوقتي.', en: 'You have no open order right now.' }];
    const next = { New: 'Cooking', Cooking: 'Out for delivery', 'Out for delivery': 'Delivered' }[o.status];
    o.status = next;
    const text = {
      Cooking: ['الأوردر بيتجهز في المطبخ دلوقتي، وهيخرج مع المندوب خلال 15 دقيقة.', 'It is being cooked now and leaves with the driver in about 15 minutes.'],
      'Out for delivery': ['الأوردر خرج مع المندوب، وهيوصلك خلال 10 دقايق.', 'It is out with the driver and arrives in about 10 minutes.'],
      Delivered: ['المندوب سجّل إن الأوردر اتسلّم. بالهنا والشفا 😊', 'The driver marked it as delivered. Enjoy your meal.'],
    }[next];
    return [{ ar: text[0], en: text[1], effect: { ticket: o } }];
  }
  if (has(t, /منيو|المنيو|عندكم ايه|اسعار|بكام|menu|price/)) {
    return [{ ar: 'المنيو:\n' + Object.values(MENU).map(m => `• ${m.ar}: ${m.price} ج`).join('\n'), en: 'Menu: ' + Object.values(MENU).map(m => `${m.en} ${egp(m.price)}`).join(' · ') }];
  }
  if (has(t, /تقفل|بتقفلوا|مفتوح|مواعيد|open|hours/)) return [{ ar: 'مفتوحين كل يوم من 12 الظهر لحد 2 بالليل.', en: 'Open every day from noon to 2 AM.' }];
  if (has(t, /شكرا|متشكر|thanks|thank/)) return [{ ar: 'العفو، في خدمتك 🙏', en: "You're welcome." }];
  if (has(t, /اهلا|السلام|هاي|hello|hi\b/)) return [{ ar: 'أهلاً بيك 👋 تحب تطلب إيه؟', en: 'Hi! What would you like to order?' }];
  return [{ ar: 'مش متأكد إني فهمت. ممكن تكتب الطلب بالكمية والصنف، زي "2 شاورما لحمة وبيبسي"، أو تسأل عن المنيو.', en: 'I am not sure I understood. Write the order with quantity and item, for example "2 beef shawarma and a Pepsi", or ask for the menu.' }];
}

function chips() {
  if (S.pendingShawarma) return [{ ar: 'فراخ', en: 'Chicken' }, { ar: 'لحمة', en: 'Beef' }];
  if (cartLines().length) {
    const last = cartLines()[cartLines().length - 1].k;
    const removeWord = { chicken: 'الفراخ', beef: 'اللحمة', fries: 'البطاطس', pepsi: 'البيبسي' }[last];
    const out = [{ ar: 'أيوه، أكّد', en: 'Yes, confirm' }];
    if (!S.cart.pepsi) out.push({ ar: 'زوّد بيبسي', en: 'Add a Pepsi' });
    out.push({ ar: 'شيل ' + removeWord, en: 'Remove the ' + MENU[last].en.toLowerCase() });
    return out;
  }
  if (open()) return [{ ar: 'الأوردر وصل لفين؟', en: 'Where is my order?' }, { ar: 'الغي الأوردر', en: 'Cancel the order' }, { ar: 'شكراً', en: 'Thanks' }];
  return [{ ar: 'عايز 2 شاورما فراخ وبطاطس كبيرة', en: 'Two chicken shawarma and large fries' }, { ar: 'إيه المنيو؟', en: "What's on the menu?" }, { ar: 'بتقفلوا إمتى؟', en: 'When do you close?' }];
}

const PILL = { New: 'warn', Cooking: 'ok', 'Out for delivery': 'ok', Delivered: 'ok', Cancelled: 'bad' };
function fx(e) {
  if (!e.ticket) return;
  const o = e.ticket;
  document.getElementById('noTickets').hidden = true;
  let li = document.getElementById('t' + o.id);
  const isNew = !li;
  if (isNew) { li = document.createElement('li'); li.id = 't' + o.id; document.getElementById('tickets').prepend(li); }
  li.innerHTML = '<span class="when"></span><b></b> <span class="pill"></span><div class="lines"></div>';
  li.querySelector('.when').textContent = o.at;
  li.querySelector('b').textContent = T('Order #', 'طلب #') + o.id;
  const pill = li.querySelector('.pill'); pill.textContent = T(o.status, STATUS[o.status]); pill.classList.add(PILL[o.status]);
  li.querySelector('.lines').textContent = o.lines.map(l => `${l.q}× ${T(MENU[l.k].en, MENU[l.k].ar)}`).join(' · ') + ` · ${egp(o.total)} · ${T('Delivery', 'توصيل')}`;
  li.classList.add('flash'); setTimeout(() => li.classList.remove('flash'), 1200);
  if (isNew && innerWidth <= 900) setTimeout(() => li.scrollIntoView({ behavior: 'smooth', block: 'center' }), 500);
}

mountChat(document.getElementById('phone'), {
  day: T('Today', 'اليوم'),
  intro: [{ ar: 'أهلاً بيك 👋 تحب تطلب إيه النهارده؟', en: 'Hi! What would you like to order today?', delay: 700 }],
  respond, chips, onEffect: fx,
});
