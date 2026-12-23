const $ = id => document.getElementById(id);
// The Arabic copy (/ar/demos/manufacturer-erp/) loads this same file.
const AR = document.documentElement.lang === 'ar';
const T = (en, ar) => AR ? ar : en;
const N = n => n.toLocaleString('en-US');

const PRODUCTS = { a: T('Product A, 400 g', 'منتج أ، 400 جم'), b: T('Product B, 800 g', 'منتج ب، 800 جم') };
const CHECKS = [T('Weight', 'الوزن'), T('Packing', 'التغليف'), T('Lab result', 'نتيجة المعمل')];
const free = { a: 1200, b: 0 };
const lots = [
  { id: 'LOT-041', factory: T('Factory 1', 'مصنع 1'), product: 'a', qty: 4800, state: 'making', passed: [] },
  { id: 'LOT-042', factory: T('Factory 2', 'مصنع 2'), product: 'b', qty: 3000, state: 'hold', passed: [0] },
];
const orders = [];

const STATE = {
  making: ['', T('At the factory', 'لدى المصنع')], hold: ['warn', T('On hold', 'محجوزة')],
  free: ['ok', T('Released', 'مُفرج عنها')], back: ['bad', T('Rejected', 'مرفوضة')],
};
const held = product => lots.filter(l => l.state === 'hold' && l.product === product).reduce((sum, l) => sum + l.qty, 0);

/** Confirms an order from released stock only. Returns why not, or an empty string. */
function sell(product, qty) {
  if (!Number.isInteger(qty) || qty < 1) return T('Enter a whole number of units.', 'اكتب عدداً صحيحاً من الوحدات.');
  if (qty > free[product]) {
    const waiting = held(product);
    return T(`Not confirmed. ${N(free[product])} units are released.`, `لم يُؤكَّد الطلب. المتاح للبيع ${N(free[product])} وحدة.`)
      + (waiting ? T(` ${N(waiting)} more are on hold until quality passes them.`, ` وهناك ${N(waiting)} وحدة محجوزة حتى تجتاز الجودة.`) : '');
  }
  free[product] -= qty;
  orders.unshift({ product, qty });
  return '';
}

function draw() {
  $('lots').innerHTML = lots.map((l, i) => `<tr><td>${l.id}</td><td class="odoo-hide">${l.factory}</td><td>${PRODUCTS[l.product]}</td><td class="num">${N(l.qty)}</td>
    <td>${l.state === 'making' ? `<button class="o-btn" type="button" data-receive="${i}">${T('Receive', 'استلام')}</button>` : `<span class="pill ${STATE[l.state][0]}">${STATE[l.state][1]}</span>`}</td></tr>`).join('');
  const waiting = lots.filter(l => l.state === 'hold');
  $('checks').innerHTML = waiting.map(l => {
    const i = lots.indexOf(l);
    return `<fieldset class="lot"><legend>${l.id} · ${PRODUCTS[l.product]} · ${N(l.qty)}</legend>
      ${CHECKS.map((c, k) => `<label><input type="checkbox" data-lot="${i}" data-check="${k}"${l.passed.includes(k) ? ' checked' : ''}> ${c}</label>`).join('')}
      <div class="acts"><button class="o-btn" type="button" data-release="${i}"${l.passed.length < CHECKS.length ? ' disabled' : ''}>${T('Release', 'إفراج')}</button>
      <button class="o-btn plain" type="button" data-reject="${i}">${T('Reject', 'رفض')}</button></div></fieldset>`;
  }).join('') || `<p class="note">${T('Nothing is on hold.', 'لا توجد دفعات محجوزة.')}</p>`;
  $('stock').innerHTML = Object.keys(PRODUCTS).map(p => `<tr><td>${PRODUCTS[p]}</td><td class="num">${N(held(p))}</td><td class="num"><b>${N(free[p])}</b></td></tr>`).join('');
  $('orders').innerHTML = orders.map(o => `<li><b>${PRODUCTS[o.product]} · ${N(o.qty)}</b>${T('Confirmed from released stock', 'تأكد من المخزون المُفرج عنه')}</li>`).join('');
}

const say = (text, bad) => { $('said').textContent = text; $('said').className = 'note' + (bad ? ' warn' : ''); };

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const { receive, release, reject } = b.dataset;
  const l = lots[receive ?? release ?? reject]; if (!l) return;
  if (receive) { l.state = 'hold'; say(T(`${l.id} arrived. It is on hold, so nobody can sell it yet.`, `وصلت ${l.id}. وهي محجوزة، فلا يمكن لأحد بيعها بعد.`)); }
  if (release) { l.state = 'free'; free[l.product] += l.qty; say(T(`${l.id} passed. ${N(l.qty)} units can now be sold.`, `اجتازت ${l.id} الفحص. يمكن الآن بيع ${N(l.qty)} وحدة.`)); }
  if (reject) { l.state = 'back'; say(T(`${l.id} was rejected. None of it reaches stock for sale.`, `رُفضت ${l.id}. لن يصل منها شيء إلى المخزون المتاح للبيع.`)); }
  draw();
});
$('checks').addEventListener('change', e => {
  const { lot, check } = e.target.dataset, k = Number(check), l = lots[lot];
  l.passed = e.target.checked ? [...l.passed, k] : l.passed.filter(x => x !== k);
  draw();
  document.querySelector(`[data-lot="${lot}"][data-check="${check}"]`).focus();
});
$('sale').addEventListener('submit', e => {
  e.preventDefault();
  const product = $('product').value, qty = Number($('qty').value), why = sell(product, qty);
  $('answer').textContent = why || T(`Confirmed. ${N(qty)} units left the released stock.`, `تأكد الطلب. خرجت ${N(qty)} وحدة من المخزون المتاح.`);
  $('answer').className = 'note' + (why ? ' warn' : '');
  draw();
});
$('product').innerHTML = Object.entries(PRODUCTS).map(([id, name]) => `<option value="${id}">${name}</option>`).join('');
draw();
