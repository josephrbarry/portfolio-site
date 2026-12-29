/* Retirement tax engine. Pure functions, no AI, no network.
   Everything is in 2026 dollars. Tax tables are the 2026 tables (Rev. Proc. 2025-32) and are assumed
   to keep pace with inflation, except the thresholds Congress never indexed, which are deflated each year. */
(function (root) {
'use strict';
const BASE_YEAR = 2026;
const T = root.TAX || require('./tax2026.js'), v = k => T.items[k].value;
const side = (j, s) => ({ std: v('std' + s), aged: v(j ? 'agedMarried' : 'agedSingle'), tops: [...v('tops' + s), Infinity], cg: v('gains' + s), ss: v('ss' + s), niit: v('niit')[j ? 0 : 1], addl: v('addlMedicare')[j ? 0 : 1],
  amtEx: v('amtExempt' + s), amtStart: v('amtPhase' + s), irmaa: v('irmaa' + s), fpl: v('fpl')[j ? 0 : 1], senior: v('seniorStart')[j ? 0 : 1] });
const LAW = { joint: side(true, 'Joint'), single: side(false, 'Single'), rates: v('rates'), amtBreak: v('amtBreak'), amtPhase: v('amtPhaseRate'), oasdiMax: v('oasdiMax'),
  partB: v('partB'), irmaaB: v('irmaaB'), irmaaD: v('irmaaD'), acaPct: v('acaPct'), seniorAmount: v('seniorAmount'), seniorRate: v('seniorRate'), niitRate: v('niitRate') };
const RMD = v('rmd');
const sum = a => a.reduce((x, y) => x + y, 0), clamp = (x, a, b) => Math.min(b, Math.max(a, x));

function bracketTax(income, tops) {
  let t = 0, lo = 0;
  for (let i = 0; i < tops.length && income > lo; i++) { t += (Math.min(income, tops[i]) - lo) * LAW.rates[i]; lo = tops[i]; }
  return t;
}
/* Social Security Benefits Worksheet (Form 1040, line 6b) */
function taxableSS(ss, other, status, defl) {
  const [b1, b2] = LAW[status].ss.map(x => x / defl), prov = other + ss / 2;
  if (ss <= 0 || prov <= b1) return 0;
  if (prov <= b2) return Math.min(ss / 2, (prov - b1) / 2);
  return Math.min(.85 * ss, .85 * (prov - b2) + Math.min(ss / 2, (b2 - b1) / 2));
}
/* 0/15/20% stacking of long-term gains and qualified dividends on top of ordinary income */
function gainTax(ord, pref, status) {
  const [z, f] = LAW[status].cg;
  const at0 = clamp(z - ord, 0, pref), at15 = clamp(f - Math.max(ord, z), 0, pref - at0);
  return { tax: .15 * at15 + .20 * (pref - at0 - at15), at0, at15, at20: pref - at0 - at15 };
}
/* i: {status, year, wages, interest, qdiv, ltcg, exemptGain, ordinary, ss, exempt, n65, inflation}   exempt = tax-exempt interest
   exemptGain = long-term gain that is not net investment income (sale of an actively run business) */
function federalTax(i) {
  const L = LAW[i.status], defl = Math.pow(1 + (i.inflation || 0), (i.year || BASE_YEAR) - BASE_YEAR);
  const pref = (i.qdiv || 0) + (i.ltcg || 0) + (i.exemptGain || 0);
  const other = (i.wages || 0) + (i.interest || 0) + (i.ordinary || 0) + pref;
  const ssTaxable = taxableSS(i.ss || 0, other + (i.exempt || 0), i.status, defl);
  const agi = other + ssTaxable;
  const std = L.std + L.aged * (i.n65 || 0);
  const seniorEach = (i.year || BASE_YEAR) <= 2028 ? Math.max(0, LAW.seniorAmount - LAW.seniorRate * Math.max(0, agi - L.senior)) / defl : 0;
  const senior = seniorEach * (i.n65 || 0);
  const taxable = Math.max(0, agi - std - senior), prefT = Math.min(pref, taxable), ord = taxable - prefT;
  const g = gainTax(ord, prefT, i.status);
  const regular = Math.min(bracketTax(ord, L.tops) + g.tax, bracketTax(taxable, L.tops));
  // alternative minimum tax: the standard deduction is not allowed
  const amti = agi,   // Form 6251 line 1a and 2a: neither the standard nor the senior deduction counts
     ex = Math.max(0, L.amtEx - LAW.amtPhase * Math.max(0, amti - L.amtStart));
  const aBase = Math.max(0, amti - ex), aOrd = Math.max(0, aBase - pref);   // Form 6251 Part III uses the full preferential gain
  const flat = x => .26 * Math.min(x, LAW.amtBreak) + .28 * Math.max(0, x - LAW.amtBreak);
  const tmt = Math.min(flat(aOrd) + gainTax(ord, Math.min(pref, aBase), i.status).tax, flat(aBase));
  const amt = Math.max(0, tmt - regular);
  const nii = (i.interest || 0) + (i.qdiv || 0) + (i.ltcg || 0);
  const niit = LAW.niitRate * Math.min(nii, Math.max(0, agi - L.niit / defl));
  let k = 0; while (k < 6 && ord > L.tops[k]) k++;
  return { agi, magi: agi + (i.exempt || 0), std, senior, gains: g, magiAca: agi + (i.exempt || 0) + (i.ss || 0) - ssTaxable, ssTaxable, deduction: std + senior, taxable, ord, pref: prefT,
           regular, amt, niit, total: regular + amt + niit, bracket: LAW.rates[k] };
}
function payrollTax(wagesEach, status, defl) {
  const w = sum(wagesEach);
  return sum(wagesEach.map(x => .062 * Math.min(x, LAW.oasdiMax) + .0145 * x)) + .009 * Math.max(0, w - LAW[status].addl / defl);
}
function irmaaTier(magi, status) { const t = LAW[status].irmaa; let k = 0; while (k < 5 && (k < 4 ? magi > t[k] : magi >= t[k])) k++; return k; }
/* Premium tax credit under the 2026 rules: nothing at or below 100% or above 400% of the poverty line */
function premiumCredit(magi, size, benchmark, share) {
  const r = magi / (size === 2 ? LAW.joint.fpl : LAW.single.fpl);
  if (r < 1 || r > 4 || benchmark <= 0) return 0;
  let lo = 1; for (const [hi, a, b] of LAW.acaPct) {
    if (r <= hi) return Math.max(0, benchmark - magi * share * (a + (b - a) * (r - lo) / (hi - lo)) / 100);
    lo = hi;
  }
  return 0;
}
/* Full retirement age 67 (everyone modelled was born in 1960 or later) */
function ownFactor(age) { const m = Math.round((age - 67) * 12); return m >= 0 ? 1 + Math.min(m, 36) / 150 : 1 - Math.min(-m, 36) * 5 / 900 - Math.max(0, -m - 36) * 5 / 1200; }
function spouseFactor(age) { const m = Math.round((67 - age) * 12); return m <= 0 ? 1 : 1 - Math.min(m, 36) * 25 / 3600 - Math.max(0, m - 36) * 5 / 1200; }
const rmdAge = born => born >= 1960 ? 75 : 73;
const rmdDivisor = age => RMD[clamp(age, 73, 100) - 73];

/* h = household file, p = plan settings. returns = optional real return for each year. */
function simulate(h, p, returns) {
  const P = h.people, n = P.length, infl = p.inflation, rows = [];
  let trad = P.map(x => x.traditional), roth = h.roth, brk = h.brokerage, basis = h.basis, cash = h.cash;
  const retire = [p.retireAgeA, p.retireAgeB], claim = [p.ssAgeA, p.ssAgeB], die = [p.lifeA, p.lifeB];
  const past = {}; let shortfall = 0, firstShort = null, converted = 0;
  const last = Math.max(...P.map((x, k) => x.born + die[k]));
  for (let y = BASE_YEAR + 1; y <= last; y++) {
    const t = y - BASE_YEAR, defl = Math.pow(1 + infl, t);
    const age = P.map(x => y - x.born), alive = P.map((x, k) => age[k] <= die[k]);
    const heads = alive.filter(Boolean).length, status = heads === 2 ? 'joint' : 'single';
    basis = basis / (1 + infl);                                   // tax basis is fixed in nominal dollars
    if (heads === 1 && rows.length && rows[rows.length - 1].heads === 2) {
      const s = alive[0] ? 0 : 1, d = 1 - s;                      // spousal rollover and Texas community-property step-up
      trad[s] += trad[d]; trad[d] = 0; if (p.stepUp) basis = Math.max(basis, brk); else basis += Math.max(0, brk - basis) / 2;
    }
    const working = P.map((x, k) => alive[k] && age[k] < retire[k]);
    const wages = P.map((x, k) => working[k] ? x.salary : 0);
    const defer = P.map((x, k) => working[k] ? Math.min(x.deferral, wages[k]) : 0);
    P.forEach((x, k) => { if (working[k]) trad[k] += defer[k] + x.salary * x.match; });
    // Social Security, prorated for the first year
    const months = k => age[k] < claim[k] ? 0 : age[k] === claim[k] ? 13 - P[k].month : 12;
    const pia = P.map(x => x.pia * 12);
    let ss = 0;
    if (heads === 2) P.forEach((x, k) => {
      const o = 1 - k, both = Math.min(months(k), months(o));
      ss += pia[k] * ownFactor(claim[k]) * months(k) / 12 + Math.max(0, pia[o] / 2 - pia[k]) * spouseFactor(claim[k]) * both / 12;
    }); else {
      const s = alive[0] ? 0 : 1, d = 1 - s;
      const own = pia[s] * ownFactor(claim[s]) * months(s) / 12;
      const dead = die[d] >= claim[d] ? Math.max(pia[d] * ownFactor(claim[d]), .825 * pia[d]) : pia[d] * Math.max(1, ownFactor(Math.min(70, die[d])));
      ss = Math.max(own, age[s] >= 60 ? dead : 0);
    }
    const pension = sum(P.map((x, k) => !x.pension ? 0 : alive[k] ? x.pension : x.pension * (x.survivorPct || 0)));
    // spending
    const retiredYears = y - Math.min(...P.map((x, k) => x.born + retire[k]));
    let spend = p.spending * (heads === 2 ? 1 : p.survivorSpend);
    if (heads === 2 && retiredYears >= 0 && retiredYears < p.travelYears) spend += p.travel;
    for (const g of h.goals || []) if (y >= g.from && y <= g.to) spend += g.amount;
    if (p.oneTime && y === p.oneTimeYear) spend += p.oneTime;
    // health coverage in person-months
    const med = P.map((x, k) => !alive[k] || age[k] < 65 ? 0 : age[k] === 65 ? 13 - x.month : 12);
    const pre = P.map((x, k) => alive[k] ? 12 - med[k] : 0);
    const anyWork = working.some(Boolean), H = h.health;
    const lookY = past[y - 2], appeal = !anyWork && (lookY ? lookY.wages > 0 : sum(P.map(x => x.salary)) > 0);     // SSA-44: work stoppage
    const n65 = P.filter((x, k) => alive[k] && age[k] >= 65).length;
    const sale = h.sale && h.sale.year === y ? h.sale : null;
    // required distributions on the opening balance
    const rmd = P.map((x, k) => alive[k] && age[k] >= rmdAge(x.born) ? trad[k] / rmdDivisor(age[k]) : 0);
    P.forEach((x, k) => trad[k] -= rmd[k]);
    const rmdT = sum(rmd), T0 = sum(trad);
    const interest = cash * (p.cashReturn + infl), qdiv = brk * p.dividend;
    const fixedIn = sum(wages) - sum(defer) + pension + ss + rmdT + (sale ? sale.price : 0);
    const fica = payrollTax(wages, status, defl);

    function solve(conv) {
      const tAvail = T0 - conv; let draw = 0, prev = -1, r;
      for (let it = 0; it < 40; it++) {
        let need = Math.max(0, draw), w = { cash: 0, brk: 0, trad: 0, roth: 0 };
        const take = (key, avail) => { const x = Math.min(need, avail); w[key] += x; need -= x; };
        if (p.order === 'proportional') {
          const tot = cash + brk + tAvail + roth, f = tot > 0 ? Math.min(1, need / tot) : 0;
          w = { cash: cash * f, brk: brk * f, trad: tAvail * f, roth: roth * f }; need -= tot * f;
        } else for (const key of p.order === 'traditional' ? ['cash', 'trad', 'brk', 'roth'] : ['cash', 'brk', 'trad', 'roth'])
          take(key, { cash, brk, trad: tAvail, roth }[key]);
        const ltcg = brk > 0 ? w.brk * Math.max(-1, 1 - basis / brk) : 0;
        const tx = federalTax({ status, year: y, inflation: infl, wages: sum(wages) - sum(defer), interest, qdiv, ltcg: Math.max(0, ltcg),
          exemptGain: sale ? sale.price - sale.basis : 0, ordinary: pension + rmdT + w.trad + conv, ss, n65 });
        const early = P.some((x, k) => alive[k] && age[k] < 60 && !(age[k] >= 55 && !working[k])) ? .10 * w.trad * (T0 > 0 ? sum(P.map((x, k) => age[k] < 60 ? trad[k] : 0)) / T0 : 0) : 0;
        const look = lookY || { magi: h.priorMagi || 0, status };
        const tier = !sum(med) ? 0 : Math.min(irmaaTier(look.magi, look.status), appeal ? irmaaTier(tx.agi, status) : 5);
        const irmaa = sum(med) * (LAW.irmaaB[tier] + (H.partD ? LAW.irmaaD[tier] : 0));
        const medicare = sum(med) * (LAW.partB + H.medigapMonthly);
        let preCost, credit = 0;
        if (anyWork) preCost = H.employerAnnual * sum(pre) / (12 * heads);
        else if (H.kind === 'tricare') preCost = H.tricareAnnual * sum(pre) / (12 * heads);
        else { preCost = H.marketMonthly * sum(pre); credit = premiumCredit(tx.magiAca, heads, preCost, Math.max(...pre) / 12); }
        const health = irmaa + medicare + preCost - credit;
        r = { w, tx, early, irmaa, tier, credit, health, unmet: need, ltcg, tax: tx.total + early };
        const next = spend + fica + r.tax + health - fixedIn;
        if (Math.abs(next - draw) < .5) { draw = next; break; }
        // cliffs (400% of poverty, IRMAA) can make this oscillate: settle on the more expensive side
        if (it > 24) { if (next > draw) draw = next; else break; } else { prev = draw; draw = next; }
      }
      r.surplus = Math.max(0, sum(Object.values(r.w)) + fixedIn - spend - fica - r.tax - r.health);
      return r;
    }
    let conv = 0, r;
    const window = y >= p.convFrom && y <= p.convTo;
    if (p.convMode === 'amount' && window) conv = Math.min(p.convAmount, T0);
    if (p.convMode === 'fill' && window) {
      const top = { '12': 1, '22': 2, '24': 3, '32': 4 }[p.convCeiling];
      const over = c => { const x = solve(c); return p.convCeiling === 'irmaa' ? x.tx.agi - (LAW[status].irmaa[0] - 1000)
        : p.convCeiling === 'aca' ? x.tx.magiAca - (4 * LAW[status].fpl - 500) : x.tx.ord - LAW[status].tops[top]; };
      if (T0 > 0 && over(0) < 0) {
        let lo = 0, hi = Math.min(T0, 1e6);
        if (over(hi) <= 0) lo = hi; else for (let b = 0; b < 13; b++) { const m = (lo + hi) / 2; over(m) > 0 ? hi = m : lo = m; }
        conv = lo;
      }
    }
    r = solve(conv); converted += conv;
    if (r.unmet > 1) { shortfall += r.unmet; firstShort = firstShort || y; }
    // apply
    const g = p.shock && y === p.shockYear ? -p.shock : returns ? returns[t - 1] : p.realReturn;
    const outT = r.w.trad + conv; P.forEach((x, k) => trad[k] = T0 > 0 ? trad[k] * Math.max(0, 1 - outT / T0) * (1 + g) : 0);
    if (r.w.brk > 0) basis -= basis * r.w.brk / brk;
    brk = brk - r.w.brk; const divs = brk * p.dividend;
    brk = (brk + r.surplus) * (1 + g); basis += r.surplus + divs;
    roth = (roth - r.w.roth + conv) * (1 + g); cash = (cash - r.w.cash) * (1 + p.cashReturn);
    past[y] = { magi: r.tx.agi, status, wages: sum(wages) };
    rows.push({ year: y, ages: age.map((a, k) => alive[k] ? a : null), heads, status, wages: sum(wages), pension, ss, rmd: rmdT,
      sale: sale ? sale.price : 0, spend, conv, wCash: r.w.cash, wBrk: r.w.brk, wTrad: r.w.trad, wRoth: r.w.roth, gain: r.ltcg,
      magi: r.tx.agi, taxable: r.tx.taxable, ord: r.tx.ord, bracket: r.tx.bracket, tax: r.tax, niit: r.tx.niit, amt: r.tx.amt, fica, health: r.health,
      irmaa: r.irmaa, tier: r.tier, credit: r.credit, surplus: r.surplus, unmet: r.unmet,
      trad: sum(trad), roth, brk, basis, cash, total: sum(trad) + roth + brk + cash });
  }
  const e = rows[rows.length - 1], tot = k => sum(rows.map(x => x[k]));
  const ret = rows.find(x => x.wages === 0), widow = rows.find(x => x.heads === 1), before = widow && rows[rows.indexOf(widow) - 1];
  const rm = rows.find(x => x.rmd > 0);
  return { rows, lifetimeTax: tot('tax'), irmaa: tot('irmaa'), health: tot('health'), credit: tot('credit'), converted, fica: tot('fica'),
    ending: e.total, afterTax: e.total - e.trad * p.heirRate, firstRmd: rm ? rm.rmd : 0, firstRmdYear: rm ? rm.year : null,
    firstRetired: ret, widow, beforeWidow: before, shortfall, firstShort, ok: shortfall < 1 };
}
/* Seeded random real returns whose median compounds at the plan's expected return */
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function paths(count, years, p, seed) {
  const u = rng(seed || 1836), out = [], s = p.volatility, m = Math.log(1 + p.realReturn);
  for (let i = 0; i < count; i++) { const a = []; for (let y = 0; y < years; y++) a.push(Math.exp(m + s * Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u())) - 1); out.push(a); }
  return out;
}
function marketTest(h, p, count) {
  const N = count || 500, runs = paths(N, 60, p).map(a => simulate(h, p, a));
  const ends = runs.map(r => r.afterTax).sort((a, b) => a - b), q = f => ends[Math.floor(f * (N - 1))];
  return { count: N, success: runs.filter(r => r.ok).length / N, p10: q(.1), p50: q(.5), p90: q(.9) };
}
/* Tries a grid of Roth-conversion ceilings, claiming ages and withdrawal orders; ranks by after-tax estate */
function optimize(h, p) {
  const out = [], first = Math.min(...h.people.map((x, k) => x.born + [p.retireAgeA, p.retireAgeB][k]));
  const allRetired = Math.max(...h.people.map((x, k) => x.born + [p.retireAgeA, p.retireAgeB][k])), med = Math.max(...h.people.map(x => x.born + 65));
  const end = Math.min(...h.people.map(x => x.born + rmdAge(x.born))) - 1;
  for (const c of ['none', '12', '22', '24', '32', 'irmaa']) for (const from of c === 'none' ? [allRetired] : [...new Set([Math.max(BASE_YEAR + 1, allRetired), med])].filter(y => y <= end))
    for (const a of [62, 65, 67, 70]) for (const b of [62, 65, 67, 70]) {
      if (h.people[0].born + a <= BASE_YEAR || h.people[1].born + b <= BASE_YEAR) continue;
      for (const order of ['taxable', 'proportional']) {
        const ch = { convMode: c === 'none' ? 'none' : 'fill', convCeiling: c === 'none' ? p.convCeiling : c, convFrom: from, convTo: end, ssAgeA: a, ssAgeB: b, order };
        const r = simulate(h, { ...p, ...ch }); out.push({ changes: ch, afterTax: r.afterTax, tax: r.lifetimeTax, ok: r.ok });
      }
    }
  return out.sort((x, y) => y.ok - x.ok || y.afterTax - x.afterTax);
}
root.Engine = { BASE_YEAR, LAW, VERSION: '1.2', bracketTax, gainTax, federalTax, taxableSS, payrollTax, irmaaTier, premiumCredit, ownFactor, spouseFactor, rmdAge, rmdDivisor, simulate, paths, marketTest, optimize };
if (typeof module !== 'undefined') module.exports = root.Engine;
})(typeof window !== 'undefined' ? window : globalThis);
