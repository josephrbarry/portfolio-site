/* Fictional San Antonio households. `plan` is the current plan; `ask` is the question that opened the file. */
(function (root) {
const common = { order: 'taxable', convMode: 'none', convAmount: 100000, convCeiling: '22', convFrom: 2029, convTo: 2038, realReturn: .035, volatility: .105,
  inflation: .025, cashReturn: .005, dividend: .018, survivorSpend: .75, stepUp: true, heirRate: .22, oneTime: 0, oneTimeYear: 2030, shock: 0, shockYear: 2027 };
const HOUSEHOLDS = {
  moreno: { id: 'moreno', name: 'David and Elena Moreno', short: 'The Morenos', place: 'Stone Oak, San Antonio',
    story: 'David runs operations at an engineering firm and Elena is a hospital nursing administrator. They planned to work until 65. After a health scare for David, they want to know if they can stop at 63, travel while they are well, and help pay for their new granddaughter\u2019s college.',
    question: 'Can we retire at 63 instead of 65?',
    people: [{ name: 'David', born: 1964, month: 3, salary: 240000, deferral: 24500, match: .05, traditional: 1900000, pia: 3900 },
             { name: 'Elena', born: 1964, month: 9, salary: 115000, deferral: 24500, match: .04, traditional: 650000, pia: 2900 }],
    roth: 250000, brokerage: 1000000, basis: 550000, cash: 200000, home: 650000, priorMagi: 330000,
    goals: [{ label: 'Granddaughter\u2019s college', amount: 30000, from: 2044, to: 2047 }],
    health: { kind: 'market', marketMonthly: 1300, employerAnnual: 7200, medigapMonthly: 220, partD: true },
    plan: { ...common, retireAgeA: 65, retireAgeB: 65, ssAgeA: 67, ssAgeB: 67, spending: 140000, travel: 25000, travelYears: 10, lifeA: 88, lifeB: 95 },
    ask: { retireAgeA: 63, retireAgeB: 63 },
    prompts: ['What if they retire at 63 and convert $100k a year to Roth starting at 65?', 'Should David wait until 70 for Social Security?', 'What if David dies at 75?'] },
  hill: { id: 'hill', name: 'Marcus and Denise Hill', short: 'The Hills', place: 'Converse, San Antonio',
    story: 'Marcus retired from the Air Force and now works for a defense contractor. Denise manages a dental practice. His military pension and TRICARE cover a lot, but the pension also fills their lower tax brackets for life.',
    question: 'How much should we convert to Roth when the pension already fills our lower brackets?',
    people: [{ name: 'Marcus', born: 1968, month: 5, salary: 135000, deferral: 20000, match: .05, traditional: 620000, pia: 3000, pension: 58000, survivorPct: .55 },
             { name: 'Denise', born: 1970, month: 10, salary: 62000, deferral: 8000, match: .03, traditional: 310000, pia: 1700 }],
    roth: 140000, brokerage: 180000, basis: 120000, cash: 60000, home: 380000, priorMagi: 230000, goals: [],
    health: { kind: 'tricare', tricareAnnual: 1500, employerAnnual: 1500, medigapMonthly: 0, partD: false },
    plan: { ...common, retireAgeA: 62, retireAgeB: 62, ssAgeA: 67, ssAgeB: 67, spending: 105000, travel: 12000, travelYears: 10, lifeA: 88, lifeB: 95, convFrom: 2032, convTo: 2042 },
    ask: { convMode: 'fill', convCeiling: '22', convFrom: 2032, convTo: 2042 },
    prompts: ['What if they only convert up to the top of the 12% bracket?', 'Can Marcus stop working at 60?', 'What if Marcus dies at 72?'] },
  whitaker: { id: 'whitaker', name: 'Ray and Carol Whitaker', short: 'The Whitakers', place: 'Alamo Heights, San Antonio',
    story: 'Ray and Carol are selling the HVAC company they built over 30 years for $6 million in cash, in 2027. Almost all of it is taxable gain. They need to know what is left, how to live on it, and what to do in the quiet tax years that follow.',
    question: 'After the sale, should we use the low-income years to convert to Roth?',
    people: [{ name: 'Ray', born: 1960, month: 6, salary: 180000, deferral: 0, match: 0, traditional: 700000, pia: 3600 },
             { name: 'Carol', born: 1962, month: 11, salary: 0, deferral: 0, match: 0, traditional: 250000, pia: 1100 }],
    roth: 80000, brokerage: 500000, basis: 350000, cash: 150000, home: 900000, priorMagi: 260000, sale: { year: 2027, price: 6000000, basis: 400000 }, goals: [],
    health: { kind: 'market', marketMonthly: 1350, employerAnnual: 7200, medigapMonthly: 220, partD: true },
    plan: { ...common, retireAgeA: 67, retireAgeB: 65, ssAgeA: 67, ssAgeB: 67, spending: 210000, travel: 30000, travelYears: 10, lifeA: 88, lifeB: 95, convFrom: 2028, convTo: 2034 },
    ask: { convMode: 'fill', convCeiling: '24', convFrom: 2028, convTo: 2034 },
    prompts: ['What if Ray waits until 70 for Social Security?', 'What if they spend $300k a year?', 'What if they give their daughter $500k in 2029?'] }
};
root.HOUSEHOLDS = HOUSEHOLDS; if (typeof module !== 'undefined') module.exports = HOUSEHOLDS;
})(typeof window !== 'undefined' ? window : globalThis);
