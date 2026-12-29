{
const $ = id => document.getElementById(id), { simulate, marketTest, optimize } = Engine, { money, pct, fields, show, validate, diff, buildFacts, check, fill, plain } = Copilot;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const k$ = x => Math.abs(x) >= 1e6 ? '$' + (x / 1e6).toFixed(1) + 'M' : '$' + Math.round(x / 1e3) + 'K', full = x => Math.round(x).toLocaleString('en-US');
let h, base, prop, a, b, ma, mb, F = {}, past = [], view = 'b', sample = null, ctl = null, turn = 0, mcTimer;
const S = { hid: 'moreno', changes: null };
let log = []; try { log = JSON.parse(localStorage.getItem('copilot-log') || '[]'); } catch {}
const saveLog = () => { log = log.slice(-60); try { localStorage.setItem('copilot-log', JSON.stringify(log)); } catch {} drawLog(); };

/* ---------- state ---------- */
function load(id, changes) {
  h = HOUSEHOLDS[id] || HOUSEHOLDS.moreno; S.hid = h.id; base = h.plan; past = []; ctl?.abort(); turn++;
  $('title').textContent = h.question; $('q').value = ''; $('q').placeholder = h.prompts[0]; $('thread').replaceChildren(); $('bestout').textContent = '';
  $('tabs').innerHTML = Object.values(HOUSEHOLDS).map(x => `<button data-h="${x.id}" aria-pressed="${x.id === h.id}">${esc(x.short)}</button>`).join('');
  $('chips').innerHTML = h.prompts.map(x => `<button type="button">${esc(x)}</button>`).join('');
  $('story').textContent = h.story;
  const n = h.people, sav = n[0].traditional + n[1].traditional + h.roth + h.brokerage + h.cash;
  $('facts').innerHTML = [[`${n[0].name}, ${2026 - n[0].born}`, n[0].salary ? money(n[0].salary) + ' salary' : 'No salary'], [`${n[1].name}, ${2026 - n[1].born}`, n[1].salary ? money(n[1].salary) + ' salary' : 'No salary'], ['Home, not counted in savings', `${money(h.home)}, ${h.place}`],
    [`${n[0].name}\u2019s traditional account`, money(n[0].traditional)], [`${n[1].name}\u2019s traditional account`, money(n[1].traditional)], ['Roth accounts', money(h.roth)], ['Brokerage', `${money(h.brokerage)}, cost ${money(h.basis)}`], ['Cash', money(h.cash)], ['Total savings', money(sav)],
    ...n.filter(x => x.pension).map(x => [`${x.name}\u2019s pension`, money(x.pension) + ' a year']), ...(h.sale ? [['Business sale, 2027', money(h.sale.price)]] : []), ['Social Security at 67', `${money(n[0].pia)} and ${money(n[1].pia)} a month`], ...h.goals.map(g => [g.label, `${money(g.amount)} a year, ${g.from} to ${g.to}`])]
    .map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('');
  const p = base, H = h.health;
  $('assume').innerHTML = ['Everything is in today\u2019s dollars. 2026 tax brackets rise with inflation; the Social Security and investment-tax thresholds that Congress never indexed do not.',
    `Savings earn ${(p.realReturn * 100).toFixed(1)}% above inflation of ${(p.inflation * 100).toFixed(1)}%, with ${(p.volatility * 100).toFixed(1)}% yearly swings in the market test. Brokerage pays ${(p.dividend * 100).toFixed(1)}% in dividends.`,
    H.kind === 'tricare' ? `TRICARE costs ${money(H.tricareAnnual)} a year for the couple before Medicare. TRICARE for Life then needs only Part B.` : `Before Medicare, marketplace coverage costs ${money(H.marketMonthly)} a month each. This is a placeholder: use a real quote. Medigap and drug coverage cost ${money(H.medigapMonthly)} a month each.`,
    'Medicare surcharges use income from two years earlier. When work stops, the couple appeals using current income.',
    'Required distributions start at 75. The survivor takes over the accounts, files as single, keeps the larger Social Security benefit and spends 75% as much.',
    'Texas community property: the whole brokerage account gets a new cost basis at the first death.', 'Money left in traditional accounts at the end is reduced by 22% for heirs\u2019 tax.',
    ...(h.sale ? ['The company is sold for cash as stock, at long-term gain rates. Ray and Carol ran it, so the 3.8% investment tax does not apply to the sale.'] : [])].map(x => `<li>${esc(x)}</li>`).join('');
  drawControls(); set(changes || h.ask);
}
function set(changes, remember) {
  if (remember) past.push(prop); prop = { ...base, ...changes }; S.changes = Object.fromEntries(Object.keys(prop).filter(k => prop[k] !== base[k]).map(k => [k, prop[k]]));
  a = simulate(h, base); b = simulate(h, prop); ma = mb = null; F = buildFacts(h, base, prop, a, b);
  syncControls(); draw(); $('mc').innerHTML = '<p>Running 500 markets\u2026</p>'; clearTimeout(mcTimer); mcTimer = setTimeout(markets, 60);
}
function markets() { if (!mb) { ma = marketTest(h, base); mb = marketTest(h, prop); F = buildFacts(h, base, prop, a, b, ma, mb); drawMarkets(); drawFigs(); } }

/* ---------- drawing ---------- */
const num = id => `<button type="button" class="num" data-f="${id}">${esc(F[id].value)}</button>`;
function draw() {
  const d = diff(h, base, prop), e = F.ESTATE_CHANGE;
  $('verdict').innerHTML = !d.length ? 'This is the current plan' : !b.ok ? `The money runs out in ${b.firstShort}` : `The money lasts, and leaves ${e.dir === 'same' ? 'about the same' : `${esc(e.value)} ${e.dir === 'higher' ? 'more' : 'less'}`} after tax`;
  $('changes').textContent = d.length ? 'This scenario: ' + d.map(x => `${x.label.toLowerCase().replace(/^(\w+)/, m => h.people.some(p => p.name.toLowerCase() === m) ? m[0].toUpperCase() + m.slice(1) : m).replace(/social security/, 'Social Security').replace(/roth/, 'Roth')} ${x.to}`).join('; ') + '.' : 'Ask a question or change a setting to compare.';
  const two = [['Current plan', 'var(--s1)'], ['This scenario', 'var(--s2)']], lg = (id, L) => $(id).innerHTML = L.map(([t, c]) => `<span><i style="background:${c}"></i>${t}</span>`).join('');
  lg('lg1', two); lg('lg2', two); lg('lg3', ACC.map(x => [x[1], x[2]])); drawFigs(); charts(); ledger();
}
function drawFigs() {
  const row = (t, id, good) => { const c = F[id + '_CHANGE']; return `<div><dt>${t}</dt><dd>${num(id + '_NEW')}<small>${c.dir === 'same' ? 'About the same as the current plan' : `${esc(c.value)} ${c.dir} than the current plan`}</small></dd></div>`; };
  $('figs').innerHTML = row('Lifetime federal income tax', 'TAX') + row('Left at the end, after tax', 'ESTATE') + row('Lifetime health premiums', 'HEALTH') + row('Lifetime Medicare surcharges', 'SURCHARGE') + (F.SUCCESS_NEW ? `<div><dt>Markets where the money lasts</dt><dd>${num('SUCCESS_NEW')}<small>${esc(F.SUCCESS_NOW.value)} under the current plan</small></dd></div>` : '');
}
const ACC = [['trad', 'Traditional', 'var(--s2)'], ['brk', 'Brokerage', 'var(--s1)'], ['roth', 'Roth', 'var(--s3)'], ['cash', 'Cash', 'var(--s4)']];
function frame(svg, max) {
  const W = svg.clientWidth || 600, HH = svg.clientHeight, L = 52, R = 14, T = 12, B = 26, ys = b.rows.map(r => r.year), n = Math.max(ys.length, a.rows.length), yr0 = ys[0];
  const raw = max / 4, mag = 10 ** Math.floor(Math.log10(raw || 1)), step = [1, 2, 2.5, 5, 10].map(x => x * mag).find(x => x >= raw) || 1, top = step * Math.max(1, Math.ceil(max / step));
  const x = i => L + (W - L - R) * i / (n - 1), y = v => T + (HH - T - B) * (1 - v / top); let g = '';
  for (let v = 0; v <= top + 1; v += step) g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--rule)"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v ? k$(v).replace('.0M', 'M') : '$0'}</text>`;
  const ev = W < 480 ? 10 : 5; for (let i = 0; i < n; i++) if ((yr0 + i) % ev === 0) g += `<text x="${x(i)}" y="${HH - 6}" text-anchor="middle">${yr0 + i}</text>`;
  svg.setAttribute('viewBox', `0 0 ${W} ${HH}`); return { W, HH, L, R, T, B, n, yr0, x, y, g };
}
const path = (rows, k, f) => rows.map((r, i) => `${i ? 'L' : 'M'}${f.x(i).toFixed(1)},${f.y(r[k]).toFixed(1)}`).join('');
function hover(svg, f, text) {
  const line = svg.querySelector('.cross');
  svg.onpointermove = e => { const r = svg.getBoundingClientRect(), i = Math.max(0, Math.min(f.n - 1, Math.round((e.clientX - r.left - f.L) / (f.W - f.L - f.R) * (f.n - 1)))); line.setAttribute('x1', f.x(i)); line.setAttribute('x2', f.x(i)); line.style.display = '';
    const t = $('tip'); t.textContent = text(i); t.hidden = false; t.style.left = Math.min(innerWidth - t.offsetWidth - 8, e.clientX + 14) + 'px'; t.style.top = Math.max(8, e.clientY - t.offsetHeight - 10) + 'px'; };
  svg.onpointerleave = () => { line.style.display = 'none'; $('tip').hidden = true; };
}
const cross = f => `<line class="cross" y1="${f.T}" y2="${f.HH - f.B}" stroke="var(--dim)" style="display:none"/>`;
function charts() {
  if (!b) return;
  const who = r => h.people.map((p, i) => r.ages[i] ? `${p.name} ${r.ages[i]}` : null).filter(Boolean).join(', ');
  for (const [id, k] of [['c1', 'total'], ['c2', 'tax']]) {
    const s = $(id), f = frame(s, Math.max(...a.rows.map(r => r[k]), ...b.rows.map(r => r[k]), 1));
    s.innerHTML = f.g + cross(f) + [[a, 'var(--s1)'], [b, 'var(--s2)']].map(([r, c]) => `<path d="${path(r.rows, k, f)}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round"/>`).join('');
    hover(s, f, i => { const x = b.rows[i], y = a.rows[i]; return `${f.yr0 + i}: ${who(x || y)}\nThis scenario: ${x ? '$' + full(x[k]) : 'n/a'}\nCurrent plan: ${y ? '$' + full(y[k]) : 'n/a'}`; });
  }
  const s = $('c3'), f = frame(s, Math.max(...b.rows.map(r => r.total), 1)); let lo = b.rows.map(() => 0), o = '';
  for (const [k, , c] of ACC) { const hi = b.rows.map((r, i) => lo[i] + Math.max(0, r[k])); o += `<path d="${hi.map((v, i) => `${i ? 'L' : 'M'}${f.x(i)},${f.y(v)}`).join('')}${lo.map((v, i) => [v, i]).reverse().map(([v, i]) => `L${f.x(i)},${f.y(v)}`).join('')}Z" fill="${c}" stroke="var(--bg)" stroke-width="1.5"/>`; lo = hi; }
  s.innerHTML = f.g + o + cross(f); hover(s, f, i => { const r = b.rows[i]; return r ? `${r.year}: ${who(r)}\n` + ACC.map(x => `${x[1]}: $${full(r[x[0]])}`).join('\n') : ''; });
}
function drawMarkets() {
  const max = Math.max(ma.p90, mb.p90, 1), w = v => Math.max(0, v) / max * 100;
  $('mc').innerHTML = [['Current plan', ma, 'var(--s1)'], ['This scenario', mb, 'var(--s2)']].map(([t, m, c]) => `<div class="mc"><div>${t}<br><b>${pct(m.success)}</b></div><div><div class="track"><span style="left:${w(m.p10)}%;width:${w(m.p90) - w(m.p10)}%;background:${c}"></span><i style="left:${w(m.p50)}%"></i></div><p>Poor market ${money(m.p10)}, middle ${money(m.p50)}, strong market ${money(m.p90)}</p></div></div>`).join('') + '<p class="quiet">The percentage is the share of markets where savings cover every year. The bar runs from the 10th to the 90th percentile.</p>';
}
const COLS = [['year', 'Year'], ['ages', 'Ages'], ['wages', 'Wages'], ['pension', 'Pension'], ['ss', 'Social Security'], ['rmd', 'Required distribution'], ['sale', 'Business sale'], ['draw', 'Withdrawals'], ['conv', 'Roth conversion'], ['spend', 'Spending'], ['magi', 'Income for tax tests'], ['bracket', 'Bracket'], ['tax', 'Income tax'], ['fica', 'Payroll tax'], ['health', 'Health premiums'], ['irmaa', 'Medicare surcharge'], ['credit', 'Health subsidy'], ['trad', 'Traditional'], ['roth', 'Roth'], ['brk', 'Brokerage'], ['cash', 'Cash'], ['total', 'Total savings']];
const cell = (r, k) => k === 'ages' ? r.ages.map(x => x ?? '\u2013').join(' / ') : k === 'year' ? r.year : k === 'bracket' ? Math.round(r.bracket * 100) + '%' : full(k === 'draw' ? r.wCash + r.wBrk + r.wTrad + r.wRoth : r[k]);
const table = () => { const R = (view === 'a' ? a : b).rows, C = COLS.filter(c => !['pension', 'sale', 'conv', 'credit', 'wages', 'rmd'].includes(c[0]) || R.some(r => r[c[0]] > 0)); return { R, C }; };
function ledger() {
  const { R, C } = table(); $('which').innerHTML = [['b', 'This scenario'], ['a', 'Current plan']].map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${v === view}">${t}</button>`).join('');
  $('led').innerHTML = `<thead><tr>${C.map(c => `<th>${c[1]}</th>`).join('')}</tr></thead><tbody>${R.map(r => `<tr>${C.map(c => `<td>${cell(r, c[0])}</td>`).join('')}</tr>`).join('')}</tbody>`;
}
function trace(id) {
  const f = F[id]; if (!f) return; const c = f.col; $('dt').textContent = f.value; let p = f.label + '. ', t = '';
  const two = (k, name, tot) => { const R = b.rows.length >= a.rows.length ? b.rows : a.rows; return `<thead><tr><th>Year</th><th>Current plan</th><th>This scenario</th></tr></thead><tbody>${tot ? `<tr><td><b>Total</b></td><td><b>${full(a.rows.reduce((s, r) => s + k(r), 0))}</b></td><td><b>${full(b.rows.reduce((s, r) => s + k(r), 0))}</b></td></tr>` : ''}${R.map((_, i) => `<tr><td>${R[i].year}</td><td>${a.rows[i] ? full(k(a.rows[i])) : ''}</td><td>${b.rows[i] ? full(k(b.rows[i])) : ''}</td></tr>`).join('')}</tbody>`; };
  if (f.input) p += 'This is a setting, not a result.';
  else if (c === 'end') { const L = [['Traditional accounts', r => r.trad], ['Less heirs\u2019 tax at 22%', r => -r.trad * base.heirRate], ['Roth', r => r.roth], ['Brokerage', r => r.brk], ['Cash', r => r.cash]], A = a.rows.at(-1), B = b.rows.at(-1); p += 'Balances in the last year of the plan.';
    t = `<thead><tr><th></th><th>Current plan</th><th>This scenario</th></tr></thead><tbody>${L.map(([n, g]) => `<tr><td>${n}</td><td>${full(g(A))}</td><td>${full(g(B))}</td></tr>`).join('')}<tr><td><b>Total</b></td><td><b>${full(a.afterTax)}</b></td><td><b>${full(b.afterTax)}</b></td></tr></tbody>`; }
  else if (c === 'mc') p += 'From 500 simulated markets with a fixed seed, so the same settings always give the same answer.';
  else if (c === 'draw') { p += 'Withdrawals plus required distributions.'; t = two(r => r.wCash + r.wBrk + r.wTrad + r.wRoth + r.rmd); }
  else if (c) { const tot = ['tax', 'health', 'irmaa', 'credit', 'conv'].includes(c) && !/^SURVIVOR/.test(id); p += tot ? 'The sum of every year below.' : 'Read from the yearly figures below.'; t = two(r => r[c], '', tot); }
  $('dp').textContent = p; $('dtab').innerHTML = t; $('dlg').showModal();
}

/* ---------- controls ---------- */
const SHOWN = ['retireAgeA', 'retireAgeB', 'ssAgeA', 'ssAgeB', 'spending', 'travel', 'travelYears', 'convMode', 'convAmount', 'convCeiling', 'convFrom', 'convTo', 'order', 'realReturn', 'lifeA', 'lifeB', 'oneTime', 'oneTimeYear', 'shock', 'shockYear'], PC = ['realReturn', 'shock', 'inflation'];
function drawControls() {
  const L = fields(h); $('controls').innerHTML = SHOWN.map(k => { const f = L[k]; return `<div data-k="${k}"><label for="f-${k}">${esc(f.label)}${PC.includes(k) ? ', %' : f.fmt ? ', $' : ''}</label>${f.opts ? `<select id="f-${k}">${Object.entries(f.opts).map(([v, t]) => `<option value="${v}">${esc(t[0].toUpperCase() + t.slice(1))}</option>`).join('')}</select>` : `<input id="f-${k}" type="number" inputmode="decimal" step="${k === 'realReturn' ? .1 : f.int || PC.includes(k) ? 1 : 1000}">`}<small></small></div>`; }).join('');
}
function syncControls() {
  const L = fields(h); for (const d of $('controls').children) { const k = d.dataset.k, i = d.querySelector('input,select'); i.value = PC.includes(k) ? +(prop[k] * 100).toFixed(2) : prop[k]; const c = prop[k] !== base[k]; d.className = c ? 'chg' : ''; d.lastChild.textContent = c ? 'Current plan: ' + show(L[k], base[k]) : '';
    i.disabled = (k === 'convAmount' && prop.convMode !== 'amount') || (k === 'convCeiling' && prop.convMode !== 'fill') || (/convFrom|convTo/.test(k) && prop.convMode === 'none') || (k === 'oneTimeYear' && !prop.oneTime) || (k === 'shockYear' && !prop.shock); }
  $('undo').disabled = !past.length;
}
$('controls').addEventListener('submit', e => e.preventDefault());
$('controls').addEventListener('change', e => { const d = e.target.closest('[data-k]'), k = d.dataset.k, v = PC.includes(k) ? e.target.value === '' ? '' : e.target.value / 100 : e.target.value, r = validate(h, { [k]: v });
  if (r.errors.length) { e.target.value = PC.includes(k) ? prop[k] * 100 : prop[k]; d.lastChild.textContent = r.errors[0]; return; } set({ ...prop, ...r.changes }, true); });
$('undo').onclick = () => { const p = past.pop(); if (p) { set(p); $('bestout').textContent = ''; } };
$('reset').onclick = () => { set({}, true); $('bestout').textContent = ''; };
$('best').onclick = () => { const btn = $('best'); btn.disabled = true; $('bestout').textContent = 'Searching\u2026'; setTimeout(() => {
  const list = optimize(h, prop), t = list[0], before = b.afterTax; btn.disabled = false;
  if (!t) { $('bestout').textContent = 'No combinations to try for these settings.'; return; }
  if (t.afterTax <= before + 1) { $('bestout').textContent = `Tried ${list.length} combinations. None beats this scenario.`; return; }
  set({ ...prop, ...t.changes }, true); $('bestout').textContent = `Tried ${list.length} combinations of conversion ceiling, Social Security ages and withdrawal order. This one leaves the most after tax: ${money(t.afterTax - before)} more than your scenario. It assumes both live to the ages above, which favors claiming Social Security late.`;
}, 40); };

/* ---------- the AI layer ---------- */
const ERR = { rate_limited: 'Claude is busy or you have reached a usage limit. Try again later.', not_granted: 'Claude was not allowed on this page, so questions are off. The settings below still work.', session_expired: 'Sign in to Claude again, then retry.', refused: 'Claude declined that question. Try rewording it.', invalid_json: 'Claude\u2019s reply was not usable. Try again.', cancelled: 'Stopped.' };
const errText = e => ERR[e?.code] || 'Claude could not be reached. Try again, or use the settings below.';
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
function rich(node, text) { text.split(/(\{\{\w+\}\})/).forEach(s => { const m = s.match(/^\{\{(\w+)\}\}$/); if (m && F[m[1]]) { const n = el('button', 'num', F[m[1]].value); n.type = 'button'; n.dataset.f = m[1]; node.append(n); } else node.append(s); }); return node; }
function busy(text) { ctl = new AbortController(); const c = el('div', 'card'), p = el('p', 'full', text + ' '), s = el('button', '', 'Stop'); s.type = 'button'; const me = ctl; s.onclick = () => me.abort(); c.append(p, s); $('thread').replaceChildren(c); $('askbtn').disabled = true; return ctl.signal; }
const done = () => { $('askbtn').disabled = false; };
function note(text, cls) { const c = el('div', 'card'); c.append(el('p', 'full ' + (cls || ''), text)); $('thread').replaceChildren(c); }
async function ask(question) {
  question = question.trim(); if (!question) { $('q').focus(); return; }
  if (!sample) { note('Claude is not available in this view, so questions are off. The settings below still work. Open the page on claude.ai to ask questions.'); return; }
  const me = ++turn, sig = busy('Reading the question\u2026'), rec = { time: new Date().toString().slice(0, 24), household: h.short, question };
  try {
    const r = await sample.json(Copilot.interpretPrompt(h, base, prop, question), { signal: sig, cache: false }); if (me !== turn) return;
    const v = validate(h, r?.changes); rec.reading = r?.reading; rec.status = r?.status;
    if (r?.status !== 'ok' || v.errors.length) { rec.status = r?.status === 'ok' ? 'blocked' : rec.status; rec.reason = v.errors.join('; ') || r?.reason; log.push(rec); saveLog(); note((r?.status === 'clarify' ? 'One question first: ' : 'I can\u2019t answer that with this model. ') + (r?.status === 'ok' ? v.errors.join('. ') + '.' : String(r?.reason || 'Try rewording it.'))); return; }
    const next = { ...(r.buildOn === 'shown' ? prop : base), ...v.changes }, d = diff(h, base, next); rec.changes = v.changes; rec.buildOn = r.buildOn;
    if (next.convMode !== 'none' && next.convFrom > next.convTo) { note('The last conversion year is before the first one. Try rewording the years.'); return; }
    const c = el('div', 'card'), L = el('div'), R = el('div'); L.append(el('h3', '', 'Is this what you mean?'), el('p', '', String(r.reading || ''))); const row = el('div', 'row acts'), go = el('button', 'main', 'Yes, run it'), no = el('button', '', 'Cancel'); go.type = no.type = 'button'; row.append(go, no); L.append(row);
    if (d.length) { const ul = el('ul', 'set'); d.forEach(x => { const li = el('li'); li.append(el('span', '', x.label), el('b', '', x.from === x.to ? x.to : `${x.from} \u2192 ${x.to}`)); ul.append(li); }); R.append(el('p', 'quiet', 'Settings, against the current plan'), ul); } else R.append(el('p', 'quiet', 'No settings change. This looks at the current plan.'));
    c.append(L, R); $('thread').replaceChildren(c); no.onclick = () => { rec.status = 'cancelled by advisor'; log.push(rec); saveLog(); $('thread').replaceChildren(); $('q').focus(); }; go.onclick = () => explain(question, next, rec); go.focus();
  } catch (e) { if (me === turn) note(errText(e), 'no'); } finally { if (me === turn) done(); }
}
async function explain(question, next, rec) {
  const me = ++turn; set(next, true); markets(); const facts = F, sig = busy('The numbers are ready below. Claude is writing the explanation\u2026');
  rec.results = Object.fromEntries(['TAX_NOW', 'TAX_NEW', 'ESTATE_NOW', 'ESTATE_NEW', 'SUCCESS_NOW', 'SUCCESS_NEW'].map(k => [k, facts[k].value]));
  let ans = null, bad = null, err = null;
  try { for (let i = 0; i < 2; i++) { ans = await sample.json(Copilot.explainPrompt(h, question, facts, bad), { signal: sig, cache: false }); if (me !== turn) return; bad = check(ans, facts); if (!bad.length) break; rec.rejected = [...(rec.rejected || []), ...bad]; } }
  catch (e) { err = errText(e); } if (me !== turn) return; done();
  if (facts !== F) { note('The scenario changed while Claude was writing, so its explanation was dropped. Ask again for the new one.'); return; }
  const okay = !err && bad && !bad.length, x = okay ? ans : plain(facts, prop); rec.check = okay ? 'passed' : err || 'failed twice, replaced by the engine\u2019s summary'; if (okay) rec.answer = [x.headline, ...x.points, x.risk].map(s => fill(s, facts)); log.push(rec); saveLog();
  const c = el('div', 'card'), L = el('div'), R = el('div'); L.append(rich(el('h3'), x.headline)); x.points.forEach(p => L.append(rich(el('p'), String(p)))); if (x.risk) L.append(rich(el('p'), x.risk));
  const n = new Set([x.headline, ...x.points, x.risk, x.email].join(' ').match(/\{\{\w+\}\}/g) || []).size;
  L.append(el('p', okay ? 'ok' : 'no', okay ? `\u2713 Checked: all ${n} figures came from the tax engine. Select one to see where it comes from.` : err ? err + ' This summary was written by the engine.' : 'Claude\u2019s explanation did not pass the number check, so this summary was written by the engine.'));
  if (x.email) { const t = fill(x.email, facts), box = el('div', 'email', t), cp = el('button', '', 'Copy email'); cp.type = 'button'; cp.onclick = () => copy(t, cp); R.append(el('p', 'quiet', 'Draft email to the clients. Read it before you send it.'), box, cp); }
  c.append(L, R); $('thread').replaceChildren(c);
}
async function copy(t, btn) { const was = btn.textContent; try { await navigator.clipboard.writeText(t); btn.textContent = 'Copied'; } catch { btn.textContent = 'Copy was blocked'; } setTimeout(() => btn.textContent = was, 1800); }

/* ---------- log and scorecard ---------- */
function drawLog() { $('logs').innerHTML = log.length ? log.slice().reverse().map(r => `<details><summary>${esc(r.question)}</summary><pre>${esc(JSON.stringify(r, null, 2))}</pre></details>`).join('') : '<p>Nothing asked yet.</p>'; $('clearlog').disabled = $('copylog').disabled = !log.length; }
$('copylog').onclick = e => copy(JSON.stringify(log, null, 2), e.currentTarget); $('clearlog').onclick = () => { log = []; saveLog(); };
$('copycsv').onclick = e => { const { R, C } = table(); copy([C.map(c => c[1]), ...R.map(r => C.map(c => String(cell(r, c[0])).replace(/,/g, '')))].map(r => r.join(',')).join('\n'), e.currentTarget); };
{ const R = window.RESULTS; $('score').innerHTML = !R ? '<p>No test results loaded.</p>' : `<div class="tests">${R.tiles.map(t => `<div><b>${esc(t.big)}</b><p>${esc(t.text)}</p></div>`).join('')}</div>${R.notes.map(n => `<p>${esc(n)}</p>`).join('')}<details><summary>See all ${R.questions.length} test questions</summary><div class="scroll"><table><thead><tr><th>Question</th><th>Household</th><th>Expected</th><th>Result</th></tr></thead><tbody>${R.questions.map(q => `<tr><td>${esc(q.q)}</td><td>${esc(q.h)}</td><td>${esc(q.want)}</td><td>${q.pass ? 'Correct' : 'Wrong: ' + esc(q.got)}</td></tr>`).join('')}</tbody></table></div></details>`; }

/* ---------- events and start ---------- */
$('askform').onsubmit = e => { e.preventDefault(); ask($('q').value); };
$('q').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask($('q').value); } };
$('chips').onclick = e => { const t = e.target.closest('button'); if (t && !$('askbtn').disabled) { $('q').value = t.textContent; ask(t.textContent); } };
$('tabs').onclick = e => { const t = e.target.closest('button'); if (t) { done(); load(t.dataset.h); } };
$('which').onclick = e => { const t = e.target.closest('button'); if (t) { view = t.dataset.v; ledger(); } };
document.addEventListener('click', e => { const t = e.target.closest('.num'); if (t) trace(t.dataset.f); });
const ro = new ResizeObserver(() => charts()); ro.observe($('c1'));
drawLog(); const hot = window.claude?.hot; hot?.snapshot?.(() => ({ ...S, q: $('q').value }));
const start = d => { load(d?.hid || 'moreno', d?.changes); if (d?.q) $('q').value = d.q; }; hot?.ready ? hot.ready(start) : start(hot?.data);
window.claude?.use?.('sample').then(s => { sample = s; }).catch(() => {});
}
