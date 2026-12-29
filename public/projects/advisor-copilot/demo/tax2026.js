/* Tax constants for 2026. One place, one version. `checked` is the date the value was compared with its source page;
   null means it has not been. SSA's site refuses automated readers, so the wage base was read from IRS Publication 15. The engine reads its numbers from here and nowhere else. */
(function (root) {
const RP = 'https://www.irs.gov/pub/irs-drop/rp-25-32.pdf', CMS = 'https://www.cms.gov/newsroom/fact-sheets/2026-medicare-parts-b-premiums-deductibles';
const c = (value, source, url, checked = '2026-12-29') => ({ value, source, url, checked });
const TAX = { version: '2026.2', year: 2026, items: {
  rates: c([.10, .12, .22, .24, .32, .35, .37], 'Rev. Proc. 2025-32, tax rate tables', RP),
  topsJoint: c([24800, 100800, 211400, 403550, 512450, 768700], 'Rev. Proc. 2025-32, tax rate tables', RP),
  topsSingle: c([12400, 50400, 105700, 201775, 256225, 640600], 'Rev. Proc. 2025-32, tax rate tables', RP),
  stdJoint: c(32200, 'Rev. Proc. 2025-32, standard deduction', RP), stdSingle: c(16100, 'Rev. Proc. 2025-32, standard deduction', RP),
  agedMarried: c(1650, 'Rev. Proc. 2025-32, additional standard deduction at 65', RP), agedSingle: c(2050, 'Rev. Proc. 2025-32, additional standard deduction at 65', RP),
  gainsJoint: c([98900, 613700], 'Rev. Proc. 2025-32, maximum capital gains rate', RP), gainsSingle: c([49450, 545500], 'Rev. Proc. 2025-32, maximum capital gains rate', RP),
  amtExemptJoint: c(140200, 'Rev. Proc. 2025-32, AMT exemption', RP), amtExemptSingle: c(90100, 'Rev. Proc. 2025-32, AMT exemption', RP),
  amtPhaseJoint: c(1000000, 'Rev. Proc. 2025-32, AMT exemption phaseout', RP), amtPhaseSingle: c(500000, 'Rev. Proc. 2025-32, AMT exemption phaseout', RP),
  amtBreak: c(244500, 'Rev. Proc. 2025-32, AMT 28% rate', RP), amtPhaseRate: c(.5, 'Rev. Proc. 2025-32, AMT phaseout, from its start and end amounts', RP),
  seniorAmount: c(6000, 'Senior deduction per person 65 or older, 2025 to 2028', 'https://www.irs.gov/newsroom/one-big-beautiful-bill-act-tax-deductions-for-working-americans-and-seniors'),
  seniorStart: c([150000, 75000], 'Senior deduction phaseout start, joint and single', 'https://www.irs.gov/newsroom/one-big-beautiful-bill-act-tax-deductions-for-working-americans-and-seniors'),
  seniorRate: c(.06, 'Schedule 1-A (Form 1040), line 40, senior deduction phaseout rate', 'https://www.irs.gov/pub/irs-pdf/f1040s1a.pdf'),
  ssJoint: c([32000, 44000], 'Taxable Social Security base amounts, Publication 915', 'https://www.irs.gov/publications/p915'), ssSingle: c([25000, 34000], 'Taxable Social Security base amounts, Publication 915', 'https://www.irs.gov/publications/p915'),
  niit: c([250000, 200000], 'Net investment income tax thresholds, joint and single', 'https://www.irs.gov/taxtopics/tc559'), niitRate: c(.038, 'Net investment income tax rate', 'https://www.irs.gov/taxtopics/tc559'),
  addlMedicare: c([250000, 200000], 'Additional Medicare tax thresholds, joint and single', 'https://www.irs.gov/taxtopics/tc560'),
  irmaaJoint: c([218000, 274000, 342000, 410000, 750000], 'CMS 2026 Part B fact sheet, income limits', CMS), irmaaSingle: c([109000, 137000, 171000, 205000, 500000], 'CMS 2026 Part B fact sheet, income limits', CMS),
  irmaaPrior: c([212000, 106000], 'CMS 2025 first income limits, joint and single. Used only to explain mistakes', 'https://www.cms.gov/newsroom/fact-sheets/2025-medicare-parts-b-premiums-and-deductibles'),
  partB: c(202.90, 'CMS 2026 Part B standard premium', CMS), irmaaB: c([0, 81.20, 202.90, 324.60, 446.30, 487.00], 'CMS 2026 Part B monthly surcharge', CMS), irmaaD: c([0, 14.50, 37.50, 60.40, 83.30, 91.00], 'CMS 2026 Part D monthly surcharge', CMS),
  oasdiMax: c(184500, 'Publication 15 (2026), Social Security wage base', 'https://www.irs.gov/pub/irs-prior/p15--2026.pdf'),
  fpl: c([21150, 15650], 'HHS 2025 poverty guidelines, two people and one', 'https://aspe.hhs.gov/topics/poverty-economic-mobility/poverty-guidelines/prior-hhs-poverty-guidelines-federal-register-references'),
  acaPct: c([[1.33, 2.10, 2.10], [1.5, 3.14, 4.19], [2, 4.19, 6.60], [2.5, 6.60, 8.44], [3, 8.44, 9.96], [4, 9.96, 9.96]], 'Rev. Proc. 2025-25, applicable percentage table', 'https://www.irs.gov/pub/irs-drop/rp-25-25.pdf'),
  rmd: c([26.5,25.5,24.6,23.7,22.9,22.0,21.1,20.2,19.4,18.5,17.7,16.8,16.0,15.2,14.4,13.7,12.9,12.2,11.5,10.8,10.1,9.5,8.9,8.4,7.8,7.3,6.8,6.4], 'Publication 590-B, Uniform Lifetime Table, ages 73 to 100', 'https://www.irs.gov/publications/p590b')
} };
root.TAX = TAX; if (typeof module !== 'undefined') module.exports = TAX;
})(typeof window !== 'undefined' ? window : globalThis);
