{
const $ = i => document.getElementById(i), mk = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const f = (n, d = 2) => n.toLocaleString('el-GR', { maximumFractionDigits: d }), dot = s => String(s).replace(/\./g, ','), val = i => Math.max(0, +$(i).value || 0);
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ς/g, 'σ');
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches, press = (box, i) => [...box.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
const pic = p => 'img/r/' + ({ 'Παραδοσιακά κάγκελα': 'trad' }[p[0]] || AK[p[0]] || p[2]) + '.webp';
const sizes = slug => { const x = C.find(y => y.slug === slug); return x && x.tables ? x.tables.reduce((s, t) => s + t.rows.length, 0) : 0; };

/* ---------- λίστα προσφοράς ---------- */
let list = []; const KEY = 'panagiotou-list-1';
try { const s = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(s)) list = s.filter(i => i && typeof i.text === 'string' && isFinite(i.kg)); } catch { }
function render() {
  document.querySelectorAll('.n').forEach(e => e.textContent = list.length);
  $('items').replaceChildren(...(list.length ? list.map((it, i) => { const li = mk('li'), s = mk('span'), b = mk('button'); s.textContent = it.text; b.textContent = 'Αφαίρεση'; b.setAttribute('aria-label', 'Αφαίρεση: ' + it.text); b.onclick = () => { const o = list.splice(i, 1)[0]; render(); toast('Αφαιρέθηκε.', () => { list.splice(i, 0, o); render(); }); }; li.append(s, b); return li; }) : [mk('li', 'em', 'Η λίστα είναι άδεια. Προσθέστε υλικά από τον υπολογιστή βάρους, το laser ή τα προϊόντα.')]));
  const kg = list.reduce((a, b) => a + b.kg, 0); $('tot').textContent = kg ? 'Σύνολο βάρους: ' + f(kg) + ' kg' : ''; $('clr').hidden = !list.length;
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { } mail(); keep();
}
let tt; function toast(t, undo) { const e = $('toast'); e.textContent = t + ' '; const a = mk('a'); a.style.color = '#f3bf6c'; a.href = '#list'; a.textContent = undo ? 'Αναίρεση' : 'Δείτε τη λίστα (' + list.length + ')'; if (undo) a.onclick = ev => { ev.preventDefault(); undo(); e.classList.remove('on'); }; e.append(a); e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 4500); }
const push = (text, kg = 0) => { list.push({ text, kg }); render(); toast('Προστέθηκε στη λίστα.'); };
$('clr').onclick = () => { const o = list; list = []; render(); toast('Η λίστα άδειασε.', () => { list = o; render(); }); };

/* ---------- υπολογιστής βάρους ---------- */
let c = C.findIndex(x => x.slug === 'ipe'), t = 0, view3;
const X = () => C[c].tables[t];
const ORD = ['solines', 'koilodokoi', 'strantzarista', 'ipe', 'hea-heb', 'ipn-upn', 'tegides', 'sympagi', 'lames', 'isoskeleis-gonies', 'anisoskeleis-gonies', 'lamarines', 'stegi', 'passaloi'].map(s => C.findIndex(x => x.slug === s));
ORD.forEach(i => { const b = mk('button'); b.textContent = C[i].name; b.onclick = () => { c = i; t = 0; cat(); }; $('tabs').append(b); });
function cat() { press($('tabs'), ORD.indexOf(c)); $('tb').replaceChildren(...C[c].tables.map((x, i) => new Option(x.title, i))); $('tb').value = t; $('tw').hidden = C[c].tables.length < 2; $('sz').max = X().rows.length - 1; $('sz').value = Math.floor(X().rows.length / 3); size(); }
function size() {
  const x = X(), r = x.rows[+$('sz').value], g = x.kind === 'grid'; $('szv').textContent = dot(r.size); $('sz').setAttribute('aria-valuetext', dot(r.size)); $('cw').hidden = !g;
  if (g) { const old = $('col').value, av = x.columns.map((n, i) => [n, i]).filter(([, i]) => r.values[i] != null); $('cl').textContent = x.columnsLabel; $('col').replaceChildren(...av.map(([n, i]) => new Option(dot(n), i))); if (old !== '' && av.some(a => a[1] == old)) $('col').value = old; }
  $('lw').hidden = !!x.perSheet; calc();
}
function cur() { const x = X(), r = x.rows[+$('sz').value], g = x.kind === 'grid', col = g ? +$('col').value : null, u = g ? r.values[col] : r.kg, q = val('qty'), l = x.perSheet ? 1 : val('len'); return { x, r, col, u, q, l, kg: u == null ? 0 : u * l * q }; }
const cap = ({ x, r, col }) => x.title + ', ' + dot(r.size) + (col != null ? ', ' + dot(x.columns[col]) : '');
function calc() {
  const k = cur(), { x, r, col, u, q, l, kg } = k; $('kg').textContent = f(kg) + ' kg'; $('unit').textContent = u == null ? '' : dot(u) + (x.perSheet ? (x.perPiece ? ' kg ανά τεμάχιο' : ' kg ανά φύλλο') : ' kg/m'); $('add').disabled = !kg;
  $('note').textContent = x.code === 'PO3' && r.size === '0.90' && x.columns[col] === '1500x3000' ? 'Η τιμή είναι όπως στον κατάλογο. Πιθανό τυπογραφικό.' : '';
  $('pc').setAttribute('aria-label', 'Σχήμα: ' + cap(k)); view3?.set(x, r, col, l, q, +$('sz').value / Math.max(1, x.rows.length - 1));
  if (!view3 && flat) { const p = P.find(p => p[4] === C[c].slug); $('flat').innerHTML = `<img src="${pic(p)}" alt="">`; } keep();
}
$('tb').onchange = e => { t = +e.target.value; cat(); }; $('sz').oninput = size; $('m').onclick = () => { $('sz').stepDown(); size(); }; $('p').onclick = () => { $('sz').stepUp(); size(); };
for (const i of ['col', 'len', 'qty']) $(i).oninput = calc;
$('add').onclick = () => { const k = cur(); push(cap(k) + ': ' + k.q + ' τεμ.' + (k.x.perSheet ? '' : ' × ' + f(k.l) + ' m') + ' = ' + f(k.kg) + ' kg', k.kg); };
function toCalc(slug, ti = 0, ri, col) { c = C.findIndex(x => x.slug === slug); t = ti; cat(); if (ri != null) { $('sz').value = ri; size(); if (col != null) { $('col').value = col; calc(); } } $('dlg').close(); $('calc').scrollIntoView(); }

/* ---------- ράφι ---------- */
const row = (slug, ti, sz, cl) => { const x = C.find(y => y.slug === slug).tables[ti], r = x.rows.find(r => r.size === sz), col = cl ? x.columns.findIndex(k => dot(k) === dot(cl)) : null; return { slug, ti, x, r, col, ri: x.rows.indexOf(r) }; };
const line = (n, g = .02) => (w, h) => [...Array(n)].map((_, i) => [w / 2 + i * (w + g), h / 2]), grid_ = (a, b) => (w, h) => [...Array(a * b)].map((_, i) => [w / 2 + (i % a) * (w + .012), h / 2 + Math.floor(i / a) * (h + .004)]), pyr = n => (w, h) => { const o = []; for (let k = 0; k < n - 1; k++) for (let i = 0; i < n - k; i++) o.push([w / 2 + i * w * 1.01 + k * w / 2, h / 2 + k * h * .87]); return o; };
const RK = [
  { n: 'Δοκοί IPE', l: 'IPE 200', ...row('ipe', 0, '200'), level: 0, at: -2.1, spots: grid_(4, 2), pick: 6 },
  { n: 'Δοκοί HEB', p: 'Δοκοί HEA – HEB', l: 'HEB 160', ...row('hea-heb', 1, '160'), level: 0, at: -.18, spots: grid_(3, 2), pick: 4 },
  { n: 'Κοιλοδοκοί', l: 'Κοιλοδοκός 100×60×3', ...row('koilodokoi', 0, '100x60', '3.00'), level: 1, at: -2.1, spots: grid_(3, 2), pick: 4 },
  { n: 'Σωλήνες', l: 'Σωλήνας Ø60×2', ...row('solines', 0, 'Ø60', '2,00'), level: 1, at: -1.1, spots: pyr(4), pick: 5 },
  { n: 'Δοκοί UPN', p: 'Δοκοί IPN – UPN', l: 'UPN 140', ...row('ipn-upn', 1, '140'), level: 1, at: .1, spots: line(3, .04), pick: 1 },
  { n: 'Συμπαγή', l: 'Συμπαγές στρογγυλό Ø40', ...row('sympagi', 0, '40'), level: 1, at: 1.12, spots: pyr(5), pick: 10 },
  { n: 'Γωνίες', p: 'Γωνίες ισοσκελείς – Ταφ', l: 'Γωνία 60×60×6', ...row('isoskeleis-gonies', 0, '60', '6'), level: 2, at: -2.08, spots: (w, h) => [0, 1, 2, 3, 4, 5, 6].map(i => [w / 2 + i * .06, h / 2 + i * .045]), pick: 6 },
  { n: 'Λάμες', l: 'Λάμα 100×10', ...row('lames', 0, '100', '10'), level: 2, at: -1.32, spots: grid_(2, 11), pick: 19 },
  { n: 'Στραντζαριστά', l: 'Στραντζαριστό 40×40×2', ...row('strantzarista', 1, '40x40', '2.00'), level: 2, at: -.36, spots: grid_(6, 4), pick: 15 },
  { n: 'Τεγίδες', p: 'Τεγίδες C και Ζ', l: 'Τεγίδα C 140-2,0', ...row('tegides', 0, 'C 140-2.0'), level: 2, at: .98, spots: line(4, .015), pick: 2 }
];
let rk = 0, rackApi; const word = n => n === 1 ? ' μέγεθος' : ' μεγέθη';
RK.forEach((q, i) => { const b = mk('button'); b.textContent = q.n; b.onclick = () => pick(i, 1); $('pk').append(b); });
function pick(i, user) {
  rk = i; press($('pk'), i); const q = RK[i], u = q.col == null ? q.r.kg : q.r.values[q.col], n = sizes(q.slug); if (user && innerWidth <= 900) { const b = $('pk').children[i]; $('pk').scrollTo({ left: b.offsetLeft - $('pk').offsetLeft - innerWidth / 2 + b.offsetWidth / 2, behavior: reduce ? 'auto' : 'smooth' }); }
  $('pkt').innerHTML = `<b>${q.l}</b><div><span>${dot(u)}&nbsp;kg/m</span><span>${n}${word(n)} στον κατάλογο</span></div><div><button id="r1">Υπολογισμός βάρους</button><button id="r2">Λεπτομέρειες</button></div>`;
  $('r1').onclick = () => toCalc(q.slug, q.ti, q.ri, q.col); $('r2').onclick = () => show(P.find(p => p[0] === (q.p || q.n))); rackApi?.select(i); if (user) keep();
}

/* ---------- laser ---------- */
const DENS = { 'Ανοξείδωτη': 7.9, 'Κριθαρωτή αλουμινίου': 2.7 }, circle = (x, y, r, n = 96) => [...Array(n)].map((_, i) => [x + r * Math.sin(2 * Math.PI * i / n), y - r * Math.cos(2 * Math.PI * i / n)]);
const SH = [
  { n: 'Φλάντζα', f: [['Διάμετρος (mm)', 200, 40, 2000], ['Κέντρο Ø (mm)', 90, 0, 1900], ['Τρύπες', 8, 0, 36], ['Ø τρύπας (mm)', 18, 2, 300]], g: ([D, d, n, h]) => { d = Math.min(d, D - 10); const R = (D + d) / 4, m = Math.max(0, Math.min(h, (D - d) / 2 - 4, n > 1 ? 2 * R * Math.sin(Math.PI / n) - 2 : 1e9)); return [circle(0, 0, D / 2), ...(d > 0 ? [circle(0, 0, d / 2)] : []), ...(m > 1 ? [...Array(Math.round(n))].map((_, i) => circle(R * Math.sin(2 * Math.PI * i / n), -R * Math.cos(2 * Math.PI * i / n), m / 2, 40)) : [])]; } },
  { n: 'Βάση με τρύπες', f: [['Πλάτος (mm)', 300, 40, 3000], ['Ύψος (mm)', 200, 40, 1500], ['Ø τρύπας (mm)', 18, 2, 300]], g: ([w, h, d]) => { const o = [], r = Math.min(w, h) * .07; [[1, -1, 0], [1, 1, 1], [-1, 1, 2], [-1, -1, 3]].forEach(([a, b, q]) => { for (let i = 0; i <= 8; i++) { const k = Math.PI / 2 * (q + i / 8); o.push([a * (w / 2 - r) + r * Math.sin(k), b * (h / 2 - r) - r * Math.cos(k)]); } }); d = Math.min(d, Math.min(w, h) / 3); const e = Math.max(d, Math.min(w, h) * .16); return [o, ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => circle(a * (w / 2 - e), b * (h / 2 - e), d / 2, 40))]; } },
  { n: 'Γράμμα Π', f: [['Πλάτος (mm)', 300, 40, 3000]], g: ([w]) => [[[-.5, -.5], [.5, -.5], [.5, -.24], [.38, -.24], [.38, .5], [.13, .5], [.13, -.24], [-.13, -.24], [-.13, .5], [-.38, .5], [-.38, -.24], [-.5, -.24]].map(p => [p[0] * w, p[1] * w])] },
  { n: 'Αστέρι', f: [['Πλάτος (mm)', 250, 40, 3000]], g: ([w]) => [[...Array(10)].map((_, i) => { const r = w * (i % 2 ? .21 : .526), a = Math.PI * i / 5; return [r * Math.sin(a), -r * Math.cos(a)]; })] },
  { n: 'Δικό σας σχέδιο', own: 1, f: [], g: () => [[...Array(120)].map((_, i) => { const a = 2 * Math.PI * i / 120, r = 118 + 26 * Math.sin(3 * a + .6) + 14 * Math.cos(5 * a); return [r * 1.35 * Math.sin(a), -r * Math.cos(a)]; }), circle(-62, -8, 27), circle(66, 18, 17)] }
];
let drw = 0; [...$('drw').children].forEach((b, i) => b.onclick = () => { drw = i; press($('drw'), i); keep(); });
let lmi = 0, lsi = 0, vals = SH.map(s => s.f.map(x => x[1])), thick = '8', G2, raf = 0;
LM.forEach((m, i) => { const b = mk('button'); b.textContent = m[0]; b.onclick = () => { lmi = i; laserUI(); }; $('lm').append(b); }); SH.forEach((s, i) => { const b = mk('button'); b.textContent = s.n; b.onclick = () => { lsi = i; laserUI(); }; $('lsh').append(b); });
function laserUI() {
  press($('lm'), lmi); press($('lsh'), lsi); press($('drw'), drw); const own = !!SH[lsi].own; $('lp').hidden = $('lkw').hidden = own; $('dr').hidden = !own; $('lerr').textContent = ''; $('lnl').textContent = own ? 'Περιγράψτε τι θέλετε να κόψουμε' : 'Κάτι άλλο που πρέπει να ξέρουμε;'; $('ln').placeholder = own ? 'Π.χ. πινακίδα 60×40 cm με το όνομα του μαγαζιού και ένα αμόνι' : 'Π.χ. έχω σχέδιο DXF, το θέλω βαμμένο'; const m = LM[lmi], T = m[2].split(' · ').map(s => s.trim()), range = m[2].includes('–');
  $('lp').innerHTML = SH[lsi].f.map((x, i) => `<div><label for="v${i}">${x[0]}</label><input type="number" id="v${i}" value="${vals[lsi][i]}" min="${x[2]}" max="${x[3]}" inputmode="numeric"></div>`).join('');
  SH[lsi].f.forEach((x, i) => $('v' + i).oninput = e => { vals[lsi][i] = Math.max(0, Math.min(x[3], +e.target.value || 0)); part(); });
  if (!range && !T.includes(thick)) thick = T[Math.min(4, T.length - 1)];
  if (range) { const n = +thick.replace(',', '.'); if (!(n >= .6 && n <= 4)) thick = '2'; }
  $('ltw').innerHTML = '<label for="th">Πάχος (mm)</label>' + (range ? `<input type="number" id="th" min="0.6" max="4" step="0.1" value="${thick.replace(',', '.')}" inputmode="decimal">` : `<select id="th">${T.map(v => `<option${v === thick ? ' selected' : ''}>${v}</option>`).join('')}</select>`);
  $('th').oninput = e => { thick = range ? String(Math.max(.6, Math.min(4, +e.target.value || .6))).replace('.', ',') : e.target.value; part(); };
  $('linfo').textContent = `${m[0]}: κοπή με ${m[1]}. Πάχη που διαθέτουμε: ${m[2].replace(/ · /g, ', ')} mm. Το μέγιστο πάχος κοπής με laser το επιβεβαιώνουμε με την παραγγελία.`; part();
}
const area = p => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
const dstr = (p, k) => 'M' + p.map(q => (320 + q[0] * k).toFixed(1) + ' ' + (220 + q[1] * k).toFixed(1)).join('L') + 'Z';
function lkg() { const th = +thick.replace(',', '.'), a = area(G2[0]) - G2.slice(1).reduce((s, p) => s + area(p), 0); return a * th * (DENS[LM[lmi][0]] || 7.85) / 1e6; }
function part() {
  cancelAnimationFrame(raf); const s = SH[lsi]; G2 = s.g(vals[lsi]); const xs = G2[0].flatMap(p => [Math.abs(p[0]) / 250, Math.abs(p[1]) / 172]), k = 1 / Math.max(...xs), one = lkg(), q = val('lq');
  $('lkg').textContent = f(one * q) + ' kg'; $('lun').innerHTML = `${f(one, 3)}&nbsp;kg το κομμάτι, θεωρητικά (${f(DENS[LM[lmi][0]] || 7.85)}&nbsp;kg/dm³)`;
  const all = G2.map(p => dstr(p, k)).join(''), w = s.own ? '' : lsi === 0 ? 'Ø' + f(vals[0][0]) : lsi === 1 ? f(vals[1][0]) + ' × ' + f(vals[1][1]) : f(vals[lsi][0]) + ' × ' + f(vals[lsi][0] * (lsi === 3 ? .95 : 1), 0);
  $('lsvg').innerHTML = `<defs><linearGradient id="plg" x1="0" y1="0" x2="1" y2=".7"><stop offset="0" stop-color="${LM[lmi][3]}"/><stop offset=".5" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="${LM[lmi][3]}"/></linearGradient></defs><rect x="22" y="18" width="596" height="404" fill="${LM[lmi][3]}"/><rect x="22" y="18" width="596" height="404" fill="url(#plg)" opacity=".28"/><path id="hole" d="${all}" fill="#0a1520" fill-rule="evenodd" opacity="0"/><g id="pcs" opacity="0"><path d="${all}" transform="translate(7 11)" fill="#000" opacity=".45" fill-rule="evenodd"/><path d="${all}" transform="translate(2 3)" fill="#5b6975" fill-rule="evenodd"/><path d="${all}" fill="${LM[lmi][3]}" fill-rule="evenodd"/><path d="${all}" fill="url(#plg)" opacity=".55" fill-rule="evenodd"/></g>${G2.map(p => `<path d="${dstr(p, k)}" fill="none" stroke="#0f2942" stroke-width="1.5" stroke-dasharray="6 5" opacity=".7"/>`).join('')}<path id="kerf" fill="none" stroke="#0a1520" stroke-width="3.5"/><text x="38" y="46" font-size="19" font-weight="600" fill="#0f2942">${s.own ? 'Ό,τι σχέδιο θέλετε' : w + ' mm, πάχος ' + thick}</text>`;
  $('cut').textContent = 'Ξεκινήστε την κοπή'; geomK = k; keep();
}
let geomK = 1, bits = [];
function run() {
  cancelAnimationFrame(raf); part(); const k = geomK, order = [...G2.slice(1), G2[0]].map(p => { const q = p.concat([p[0]]).map(a => [320 + a[0] * k, 220 + a[1] * k]), L = [0]; for (let i = 1; i < q.length; i++) L.push(L[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); return { q, L, len: L[L.length - 1] }; });
  const done = () => { $('kerf').setAttribute('d', ''); $('hole').setAttribute('opacity', 1); const g = $('pcs'); g.setAttribute('opacity', 1); $('cut').textContent = 'Ξανά από την αρχή'; if (!reduce && window.gsap) gsap.fromTo(g, { scale: 1, y: 0, transformOrigin: '50% 50%' }, { scale: 1.05, y: -12, duration: .5, ease: 'power3.out' }); };
  if (reduce) return done();
  $('cut').textContent = 'Κόβει…'; const total = order.reduce((s, o) => s + o.len, 0), T = Math.min(4200, 1700 + total * .9), cv = $('spk'), g = cv.getContext('2d'), box = $('lsvg').getBoundingClientRect(), R = Math.min(2, devicePixelRatio), sc = box.width / 640; cv.width = box.width * R; cv.height = box.height * R; cv.style.width = box.width + 'px'; cv.style.height = box.height + 'px'; bits = [];
  const t0 = performance.now(); let last = t0, doneOnce = 0;
  const tick = now => {
    const dt = Math.min(.04, (now - last) / 1000); last = now; let s = Math.min(1, Math.max(0, now - t0) / T) * total, d = '', head;
    for (const o of order) { if (s <= 0) break; const m = Math.min(s, o.len); s -= o.len; d += 'M' + o.q[0]; for (let i = 1; i < o.q.length; i++) { if (o.L[i] <= m) { d += 'L' + o.q[i]; head = o.q[i]; } else { const u = (m - o.L[i - 1]) / (o.L[i] - o.L[i - 1]); head = [o.q[i - 1][0] + (o.q[i][0] - o.q[i - 1][0]) * u, o.q[i - 1][1] + (o.q[i][1] - o.q[i - 1][1]) * u]; d += 'L' + head; break; } } }
    const run_ = now - t0 < T; $('kerf').setAttribute('d', d); g.setTransform(R * sc, 0, 0, R * sc, 0, 0); g.clearRect(0, 0, 640, 440); g.globalCompositeOperation = 'lighter';
    if (run_ && head) { for (let i = 0; i < 5; i++) { const a = Math.random() * 6.283, v = 70 + Math.random() * 260; bits.push([head[0], head[1], Math.cos(a) * v, Math.sin(a) * v - 60, .25 + Math.random() * .4, 1]); } const h = g.createRadialGradient(...head, 0, ...head, 34); h.addColorStop(0, '#fff'); h.addColorStop(.15, 'rgba(255,205,120,.9)'); h.addColorStop(1, 'rgba(232,130,40,0)'); g.fillStyle = h; g.fillRect(head[0] - 34, head[1] - 34, 68, 68); }
    g.lineWidth = 1.6; bits = bits.filter(b => (b[4] -= dt) > 0); for (const b of bits) { b[0] += b[2] * dt; b[1] += b[3] * dt; b[3] += 420 * dt; g.strokeStyle = `rgba(255,${150 + 80 * Math.min(1, b[4] * 2) | 0},70,${Math.min(1, b[4] * 4)})`; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[0] - b[2] * .035, b[1] - b[3] * .035); g.stroke(); }
    if (!run_ && !doneOnce) { doneOnce = 1; done(); } if (run_ || bits.length) raf = requestAnimationFrame(tick); else g.clearRect(0, 0, 640, 440);
  }; raf = requestAnimationFrame(tick);
}
$('cut').onclick = run; $('lq').oninput = part;
$('lask').onclick = () => { const n = $('ln').value.trim().replace(/\s*\n\s*/g, ', ');
  if (SH[lsi].own) { if (!n) { $('lerr').textContent = 'Γράψτε με λίγα λόγια τι θέλετε να κόψουμε.'; $('ln').setAttribute('aria-invalid', 'true'); return $('ln').focus(); }
    $('ln').value = ''; return push('Κοπή laser: δικό μου σχέδιο, ' + LM[lmi][0] + ' ' + thick + ' mm, ' + f(val('lq')) + ' τεμ. ' + (drw ? 'Χρειάζομαι σχεδιασμό (επιπλέον χρέωση). ' : 'Έχω έτοιμο σχέδιο. ') + n); }
  $('ln').value = ''; const kg = lkg() * val('lq'); push('Κοπή laser: ' + SH[lsi].n + ' (' + SH[lsi].f.map((x, i) => x[0].replace(' (mm)', '') + ' ' + f(vals[lsi][i]) + (x[0].includes('mm') ? ' mm' : '')).join(', ') + '), ' + LM[lmi][0] + ' ' + thick + ' mm, ' + f(val('lq')) + ' τεμ. = ' + f(kg) + ' kg' + (n ? '. ' + n : ''), kg); };

/* ---------- προϊόντα ---------- */
const GR = [...SECS.map(s => s[0]), 'Όλα'], ALL = SECS.flatMap(s => s[1]).map(n => P.find(p => p[0] === n)); let grp = GR[0];
GR.forEach(g => { const b = mk('button'); b.textContent = g + ' ' + (g === 'Όλα' ? P.length : P.filter(p => secOf(p) === g).length); b.onclick = () => { grp = g; $('q').value = ''; grid(); keep(); }; $('chips').append(b); });
function visible() { const q = norm($('q').value.trim()); return ALL.filter(p => q ? norm(p[0] + ' ' + p[1] + ' ' + secOf(p) + ' ' + p[5]).includes(q) : grp === 'Όλα' || secOf(p) === grp); }
function grid() {
  const q = $('q').value.trim(), L = visible(); press($('chips'), q ? -1 : GR.indexOf(grp)); $('cnt').textContent = q ? (L.length ? L.length + (L.length === 1 ? ' αποτέλεσμα' : ' αποτελέσματα') + ' για «' + q + '»' : 'Δεν βρέθηκε προϊόν για «' + q + '». Δοκιμάστε άλλη λέξη ή καλέστε μας στο 23210 65943.') : '';
  $('grid').className = L.length < 5 ? 'few n' + L.length : '';
  $('grid').replaceChildren(...L.map(p => { const n = sizes(p[4]), b = mk('button', 'pc', `<i><img src="${pic(p)}" width="720" height="540" alt="" loading="lazy"></i><b>${p[0]}</b><small>${n ? n + word(n) + ' με βάρη' : 'Λεπτομέρειες'}</small>`); b.onclick = () => show(p); return b; }));
}
$('q').oninput = grid;
addEventListener('claude:export', e => e.detail.setRows?.('#grid', P.map(p => ({ 'Προϊόν': p[0], 'Ομάδα': secOf(p), 'Περιγραφή': p[3].replace(/<[^>]+>/g, '') }))));

/* ---------- παράθυρο προϊόντος ---------- */
const ASK = { 'Χάλυβας': ['Διάσταση', 'Πάχος', 'Μήκος', 'Ποσότητα'], 'Σύρμα': ['Διάσταση', 'Ποσότητα', 'Τοποθεσία'], 'Επεξεργασία': ['Υλικό', 'Πάχος', 'Σχέδιο', 'Ποσότητα'], 'Κατασκευές': ['Διαστάσεις χώρου', 'Χρήση', 'Τοποθεσία'], 'Εμπόριο': ['Είδος', 'Ποσότητα'] };
const ul = a => '<ul>' + a.map(l => `<li>${l}</li>`).join('') + '</ul>', old = 'https://panagiotou-a-e-b-e-4.webnode.gr/katalogos-proionton/'; let CUR;
function show(p) {
  CUR = p; const [name, group, , text, slug] = p, x = C.find(y => y.slug === slug), B = $('dbody'), pane = h => mk('div', '', h); $('dt').textContent = name; $('dim').src = pic(p); $('dim').alt = name;
  const s1 = '<a href="https://www.panagiotou.com.gr/%CF%80%CF%81%CE%BF%CF%8A%CF%8C%CE%BD%CF%84%CE%B1">panagiotou.com.gr</a>', s2 = `<a href="${old}">webnode</a>`;
  let h = `<p>${text}</p>`; if (GEN[name]) h += `<p>${GEN[name]} <span class="sm">(γενική πληροφορία)</span></p>`;
  if (MACH[name]) h += `<h4>Από τον εξοπλισμό μας</h4><p>${MACH[name]}.</p>`; if (USE[name]) h += '<h4>Πού χρησιμοποιείται</h4>' + ul(USE[name]); if (PLUS[name]) h += '<h4>Πλεονεκτήματα</h4>' + ul(PLUS[name]) + '<p class="sm">Όπως τα περιγράφει ο κατάλογος της εταιρείας.</p>';
  h += '<div class="bs" style="margin-top:20px">' + (x ? '<button class="btn" data-calc>Υπολογισμός βάρους</button>' : '') + (['Λαμαρίνες', 'Laser, οξυγονοκοπή, πλάσμα', 'Κοπή'].includes(name) ? '<button class="btn" data-laser>Κοπή laser στο σχέδιό σας</button>' : '') + '</div>';
  h += `<p class="src">Αναφέρεται στο: ${W.includes(name) ? s2 : CO.includes(name) ? s1 : s1 + ' και ' + s2}</p><h4>Δείτε επίσης</h4><div class="chips">` + ALL.filter(q => secOf(q) === secOf(p) && q !== p).slice(0, 4).map(q => `<button data-rel="${P.indexOf(q)}">${q[0]}</button>`).join('') + '</div>';
  const info = pane(h), L = [...(MORE[name] || [])]; x?.tables.forEach(tb => { const r = tb.rows; L.push(`<b>${tb.title}:</b> ${r.length > 1 ? r.length + ' μεγέθη, ' + dot(r[0].size) + ' έως ' + dot(r[r.length - 1].size) : dot(r[0].size)}${tb.kind === 'grid' ? ', πάχη ή στήλες ' + dot(tb.columns[0]) + ' έως ' + dot(tb.columns[tb.columns.length - 1]) : ''}`); });
  const spec = pane((SPEC[name] ? '<table class="spec">' + SPEC[name].map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join('') + '</table>' : '') + (L.length ? '<h4>Λεπτομέρειες</h4>' + ul(L) : '')), tab = pane(''), ims = pane(PH[name] ? '<div class="phs">' + PH[name].map(n => `<img src="img/${n}.jpg" alt="${name}" loading="lazy">`).join('') + '</div><p class="src">Ενδεικτικές εικόνες.</p>' : '');
  if (x) {
    let ti = 0; const sel = mk('div', 'chips'), fd = mk('input'), box = mk('div'); fd.type = 'search'; fd.placeholder = 'Βρείτε μέγεθος, π.χ. 100'; fd.setAttribute('aria-label', 'Αναζήτηση μεγέθους'); fd.style.margin = '12px 0';
    const flt = () => { const q = fd.value.trim().replace(',', '.').toLowerCase(); box.querySelectorAll('tbody tr').forEach(tr => tr.hidden = !!q && !tr.cells[0].textContent.replace(/,/g, '.').toLowerCase().includes(q)); };
    const draw = i => { ti = i; const tb = x.tables[i], g = tb.kind === 'grid'; press(sel, i); box.innerHTML = `<p class="sm">Πατήστε ένα βάρος για να πάει στον υπολογιστή. ${g ? 'Στήλες: ' + tb.columnsLabel + '. ' : ''}${tb.unit || (tb.perPiece ? 'kg ανά τεμάχιο' : 'kg/m')}</p><div class="scroll"><table class="wt"><thead><tr><th scope="col">${tb.rowLabel && tb.code !== 'PO3' ? tb.rowLabel : 'mm'}</th>${g ? tb.columns.map(n => `<th scope="col">${dot(n)}</th>`).join('') : `<th scope="col">${tb.perSheet ? 'kg' : 'kg/m'}</th>`}</tr></thead><tbody>${tb.rows.map((r, ri) => `<tr><td>${dot(r.size)}</td>${(g ? r.values : [r.kg]).map((v, k) => v == null ? '<td></td>' : `<td><button data-r="${ri}" data-c="${g ? k : ''}">${dot(v)}</button></td>`).join('')}</tr>`).join('')}</tbody></table></div>`; flt(); };
    if (x.tables.length > 1) x.tables.forEach((tb, i) => { const b = mk('button'); b.textContent = tb.title; b.onclick = () => draw(i); sel.append(b); });
    fd.oninput = flt; box.onclick = e => { const d = e.target.dataset; if (d.r) toCalc(slug, ti, +d.r, d.c === '' ? null : +d.c); }; tab.append(sel, fd, box); draw(0);
    if (slug === 'solines') tab.append(mk('p', 'src', `Ο ίδιος πίνακας (EN 10219-1) υπάρχει στο <a href="${old}">παλιό site</a>.`));
  }
  const ofr = pane('<p>Για προσφορά πείτε μας:</p><div class="ofr"><div class="chips">' + ASK[group].map(a => `<button data-add="${a}">${a}</button>`).join('') + '</div>' + (slug === 'mesh' ? '<div class="two"><div><label for="mh">Ύψος (m)</label><input type="number" id="mh" value="1.5" step="0.25" min="0" inputmode="decimal"></div><div><label for="mw">Μήκος (m)</label><input type="number" id="mw" value="25" min="0" inputmode="decimal"></div></div>' : '') + '<div><label for="nt">Τι χρειάζεστε;</label><textarea id="nt" rows="3" placeholder="Διάσταση, ποσότητα…"></textarea></div><button class="btn big" id="ask">Προσθήκη στη λίστα προσφοράς</button></div>');
  const T = [['Γενικά', info], ['Χαρακτηριστικά', spec], ['Μεγέθη και βάρη', tab], ['Εικόνες', ims], ['Προσφορά', ofr]].filter(y => y[1].textContent.trim() || y[1].querySelector('img')), bar = mk('div', 'tabs'); bar.setAttribute('role', 'tablist');
  const go = i => { T.forEach(([, el], k) => { el.hidden = k !== i; bar.children[k].setAttribute('aria-selected', k === i); bar.children[k].tabIndex = k === i ? 0 : -1; }); };
  T.forEach(([n, el], i) => { const b = mk('button'); b.textContent = n; b.id = 'tab' + i; b.setAttribute('role', 'tab'); el.setAttribute('role', 'tabpanel'); el.setAttribute('aria-labelledby', b.id); b.onclick = () => { go(i); const s = innerWidth > 900 ? B : B.parentNode; s.scrollTop = Math.min(s.scrollTop, innerWidth > 900 ? 0 : B.offsetTop - B.parentNode.offsetTop); }; bar.append(b); });
  bar.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const i = ([...bar.children].indexOf(document.activeElement) + d + T.length) % T.length; bar.children[i].click(); bar.children[i].focus(); e.stopPropagation(); } };
  B.replaceChildren(bar, ...T.map(y => y[1])); go(0);
  B.querySelectorAll('[data-rel]').forEach(b => b.onclick = () => show(P[+b.dataset.rel])); B.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { const n = $('nt'); n.value += (n.value ? ', ' : '') + b.dataset.add + ': '; n.focus(); });
  B.querySelector('[data-calc]')?.addEventListener('click', () => toCalc(slug)); B.querySelector('[data-laser]')?.addEventListener('click', () => { $('dlg').close(); $('lz').scrollIntoView(); });
  $('ask').onclick = () => { const n = $('nt').value.trim(); push(name + (slug === 'mesh' ? ': ύψος ' + f(val('mh')) + ' m × μήκος ' + f(val('mw')) + ' m' : '') + (n ? ': ' + n.replace(/\s*\n\s*/g, ', ') : '')); $('dlg').close(); };
  const V = around(), k = V.indexOf(p); $('dpos').textContent = (k + 1) + ' από ' + V.length; if (!$('dlg').open) $('dlg').showModal(); B.scrollTop = B.parentNode.scrollTop = 0;
}
const around = () => { const L = visible(); return L.includes(CUR) ? L : ALL }, step = d => { const L = around(); show(L[(L.indexOf(CUR) + d + L.length) % L.length]); };
$('dprev').onclick = () => step(-1); $('dnext').onclick = () => step(1); $('dx').onclick = () => $('dlg').close();
for (const d of [$('dlg'), $('lb')]) d.addEventListener('click', e => { if (e.target === d) d.close(); });
let s0; $('dlg').addEventListener('touchstart', e => { s0 = e.target.closest('.scroll,.chips,.tabs,input,textarea') ? null : e.touches[0]; }, { passive: true });
$('dlg').addEventListener('touchend', e => { if (!s0) return; const dx = e.changedTouches[0].clientX - s0.clientX, dy = e.changedTouches[0].clientY - s0.clientY; if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) step(dx < 0 ? 1 : -1); }, { passive: true });

/* ---------- ιστορία: ο σκελετός χτίζεται με την κύλιση ---------- */
$('tl').innerHTML = H.map(([y, s]) => `<li><b>${y}</b><p>${s}</p></li>`).join('');
{
  const bx = 14, bw = 146.5, col = 'stroke="var(--link)"', fr = i => { const x = bx + i * bw; return `<path class="s" d="M${x} 300V120" ${col} stroke-width="11"/>`; };
  const truss = i => { const x = bx + i * bw; let d = `M${x} 120H${x + bw}M${x} 78H${x + bw}`; for (let k = 0; k < 4; k++) d += `M${x + k * bw / 4} ${k % 2 ? 78 : 120}L${x + (k + 1) * bw / 4} ${k % 2 ? 120 : 78}`; return `<path class="s" d="${d}" ${col} stroke-width="5"/>`; }, bay = i => fr(i) + truss(i) + fr(i + 1);
  const wall = i => { const x = bx + i * bw; let o = `<rect x="${x + 6}" y="124" width="${bw - 12}" height="${i === 7 ? 0 : 172}" fill="light-dark(#c4cdd4,#2a435a)"/>`; for (let k = 1; k < 9; k++) if (i !== 7) o += `<path d="M${x + k * bw / 9} 124V296" stroke="light-dark(#aab6bf,#1f364b)" stroke-width="3"/>`; return `<g class="q">${o}</g>`; };
  $('shed').innerHTML = `<path d="M0 303H1200" stroke="currentColor" stroke-width="6"/>` + `<g>${bay(0)}${bay(1)}</g><g>${[2, 3, 4, 5].map(bay).join('')}</g><g>${[6, 7].map(bay).join('')}<path class="s" d="M320 146H900" stroke="#e8a33d" stroke-width="13"/><path class="s" d="M610 150V214" stroke="currentColor" stroke-width="4"/><path class="s" d="M540 226H680M540 238H680" stroke="currentColor" stroke-width="8"/></g><g>${[0, 1, 6].map(wall).join('')}<path class="q" d="M6 78L14 44H1186L1194 78Z" fill="var(--link)"/><g class="q" transform="translate(1035 166) scale(.8)"><g class="lb1"><rect x="40" y="35" width="30" height="110"/><rect x="130" y="35" width="30" height="110"/><rect x="22" y="22" width="156" height="32"/></g><g fill="#E8A33D"><rect x="33" y="54" width="44" height="10"/><rect x="123" y="54" width="44" height="10"/></g></g></g>`;
}
addEventListener('load', () => {
  if (!window.gsap || !window.ScrollTrigger) return; gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add('(prefers-reduced-motion:no-preference)', () => {
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.hs', start: 'top 72%', end: () => innerWidth > 900 ? 'bottom 78%' : 'bottom 62%', scrub: .5 } });
    [...$('shed').querySelectorAll(':scope>g')].forEach((g, i) => {
      g.querySelectorAll('.s').forEach((e, k) => { const L = e.getTotalLength(); e.style.strokeDasharray = L; tl.fromTo(e, { strokeDashoffset: L }, { strokeDashoffset: 0, duration: .6 }, i + k * .03); });
      if (g.querySelector('.q')) tl.from(g.querySelectorAll(':scope>.q'), { opacity: 0, duration: .5, stagger: .1 }, i);
    });
  });
});

/* ---------- φωτογραφίες ---------- */
let gi = 0; const sh = i => { gi = (i + G.length) % G.length; $('lbi').src = 'img/' + G[gi][0] + '.jpg'; $('lbi').alt = G[gi][1]; $('lbn').textContent = G[gi][1]; $('lbk').textContent = (gi + 1) + ' από ' + G.length; if (!$('lb').open) $('lb').showModal(); };
G.forEach(([n, a], i) => { const b = mk('button', '', `<img src="img/${n}.jpg" alt="${a}" height="240" loading="lazy">`); b.onclick = () => sh(i); $('gal').append(b); });
$('lbp').onclick = () => sh(gi - 1); $('lbx').onclick = () => sh(gi + 1); $('lbc').onclick = () => $('lb').close(); $('lb').onkeydown = e => { if (e.key === 'ArrowLeft') sh(gi - 1); if (e.key === 'ArrowRight') sh(gi + 1); };
const gs = d => $('gal').scrollBy({ left: d * $('gal').clientWidth * .8, behavior: reduce ? 'auto' : 'smooth' }); $('gp').onclick = () => gs(-1); $('gx').onclick = () => gs(1);

/* ---------- αίτημα ---------- */
const body = () => ['Αίτημα προσφοράς προς Παναγιώτου ΑΕΒΕ', '', ...(list.length ? list.map((i, k) => (k + 1) + '. ' + i.text) : ['(χωρίς υλικά στη λίστα)']), list.some(i => i.kg) ? 'Σύνολο βάρους: ' + f(list.reduce((a, b) => a + b.kg, 0)) + ' kg' : '', '', ...[['Όνομα', 'nm'], ['Τηλέφωνο', 'te'], ['Περιοχή', 'pl'], ['Σχόλια', 'mo']].filter(x => $(x[1]).value.trim()).map(x => x[0] + ': ' + $(x[1]).value.trim())].join('\n').replace(/\n{3,}/g, '\n\n');
function mail() { $('ml_').href = 'mailto:info@panagiotou.com.gr?subject=' + encodeURIComponent('Αίτημα προσφοράς') + '&body=' + encodeURIComponent(body()); }
const bad = (id, m) => { $('err').textContent = m; if (id) { $(id).setAttribute('aria-invalid', 'true'); $(id).focus(); } };
$('fm').oninput = () => { $('err').textContent = ''; $('te').removeAttribute('aria-invalid'); mail(); keep(); };
$('fm').onsubmit = e => { e.preventDefault(); $('msg').textContent = ''; if ($('te').value.replace(/\D/g, '').length < 10) return bad('te', 'Γράψτε ένα τηλέφωνο με 10 ψηφία, για να σας απαντήσουμε.'); if (!list.length && !$('mo').value.trim()) return bad('mo', 'Προσθέστε ένα υλικό στη λίστα ή γράψτε στα σχόλια τι χρειάζεστε.'); navigator.clipboard.writeText(body()).then(() => $('msg').textContent = 'Αντιγράφηκε. Επικολλήστε το σε email στο info@panagiotou.com.gr ή σε μήνυμα.', () => bad(0, 'Δεν επιτράπηκε η αντιγραφή. Δοκιμάστε το «Άνοιγμα στο email» ή καλέστε στο 23210 65943.')); };

/* ---------- ωράριο, μενού, κατάσταση ---------- */
{
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Athens', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value])), m = +p.hour * 60 + +p.minute, end = p.weekday === 'Sun' ? 0 : p.weekday === 'Sat' ? 870 : 960;
  $('open').textContent = m >= 450 && m < end ? 'Τώρα είμαστε ανοιχτά, εκτός αν είναι αργία.' : 'Τώρα είμαστε κλειστά.';
}
const menu = o => { $('nav').classList.toggle('open', o); $('mn').setAttribute('aria-expanded', o); $('mn').textContent = o ? 'Κλείσιμο' : 'Μενού'; };
$('mn').onclick = () => menu(!$('nav').classList.contains('open')); $('nav').onclick = e => { if (e.target.hash) menu(false); }; $('hd').onkeydown = e => { if (e.key === 'Escape' && $('nav').classList.contains('open')) { menu(false); $('mn').focus(); } };
const secs = [...document.querySelectorAll('nav a')].map(a => [a, $(a.hash.slice(1))]), spy = () => { let on; for (const [a, s] of secs) if (s.getBoundingClientRect().top < innerHeight * .4) on = a; if ($('list').getBoundingClientRect().top < innerHeight * .4) on = null; secs.forEach(([a]) => a.classList.toggle('on', a === on)); };
addEventListener('scroll', spy, { passive: true });
const FD = ['nm', 'te', 'pl', 'mo', 'ln'];
function keep() { window.claude?.hot?.snapshot(() => ({ c, t, sz: $('sz').value, col: $('col').value, len: $('len').value, qty: $('qty').value, lmi, lsi, drw, vals, thick, lq: $('lq').value, grp, rk, list, fd: FD.map(i => $(i).value) })); }
$('ln').addEventListener('input', () => { $('lerr').textContent = ''; $('ln').removeAttribute('aria-invalid'); keep(); });
let flat = false;
function start(d = {}) {
  if (d.list) list = d.list; if (d.fd) FD.forEach((i, k) => $(i).value = d.fd[k] || ''); if (C[d.c]?.tables[d.t]) { c = d.c; t = d.t; $('len').value = d.len; $('qty').value = d.qty; }
  if (SH[d.lsi] && LM[d.lmi] && d.vals) { lsi = d.lsi; lmi = d.lmi; vals = SH.map((s, i) => d.vals[i] || s.f.map(x => x[1])); drw = d.drw ? 1 : 0; thick = d.thick; $('lq').value = d.lq; } if (GR.includes(d.grp)) grp = d.grp;
  cat(); if (d.sz != null) { $('sz').value = d.sz; size(); if (d.col) { $('col').value = d.col; calc(); } } laserUI(); grid(); render(); pick(RK[d.rk] ? d.rk : 0); spy();
  const no3 = () => { flat = true; $('hint').hidden = true; calc(); };
  Steel.load().then(() => {
    try { rackApi = Steel.rack($('rack'), RK, i => pick(i, 1)); window.__rack = rackApi; document.querySelector('.rk').classList.add('on3'); setTimeout(() => rackApi.select(rk), reduce ? 0 : 500); } catch { return no3(); }
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); try { view3 = Steel.piece($('pc'), $('dims')); calc(); } catch { no3(); } } }, { rootMargin: '600px' }); io.observe($('pc'));
  }).catch(no3);
  const cu = new IntersectionObserver(es => { if (es[0].isIntersecting) { cu.disconnect(); if (!reduce) run(); } }, { threshold: .7 }); cu.observe($('lsvg'));
}
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
