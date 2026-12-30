export interface Shot {
  src: string;
  caption: string;
}

export interface Project {
  slug: string;
  title: string;
  kicker: string;
  card: string;
  story?: { lead: string; body: string };
  question: string;
  verdictOnCard?: boolean;
  verdict: string;
  stats: { value: string; label: string }[];
  findings: { head: string; body: string }[];
  built?: string[];
  steps?: { title: string; detail: string }[];
  stepsNote?: string;
  builtHeading?: string;
  trueup?: TrueUp;
  tools: string[];
  cover: string;
  shots: Shot[];
  databook?: Shot[];
  download?: { href: string; label: string };
  github?: string;
  note?: string;
  discrepancies?: Discrepancies;
  sources?: { group: string; items: { cite: string; use: string; links?: { label: string; href: string }[] }[] }[];
}

export interface TrueUp {
  headline: string;
  sub: string;
  unit: string;
  groups: { name: string; rows: { metric: string; estimate: string; actual: string; variance: string; pct: string; flag?: boolean }[] }[];
  notes: string[];
}

export interface Discrepancies {
  title: string;
  intro: string;
  table: {
    caption: string;
    head: string[];
    rows: string[][];
    foot: string[];
  };
  witnesses: { caption: string; items: { source: string; finding: string; evidence?: string; evidenceLabel?: string; link?: { label: string; href: string } }[] };
  items: { head: string; body: string }[];
}

export const projects: Project[] = [
  {
    slug: 'paramount-wbd',
    title: 'Paramount–Warner Bros. Discovery merger',
    kicker: 'Buy-side M&A analysis · 2026',
    story: {
      lead: 'This project came from an idea: how could I use AI not just to build an analysis, but to predict what a closing statement would look like in the world of mergers and acquisitions?',
      body: 'I tested it on Paramount Skydance’s acquisition of Warner Bros. Discovery. Claude, an AI model, was my analyst and developer. I set the rules and made the judgment calls. Using only public SEC filings, my AI tool wrote Python to pull 15 SEC sources, including both companies’ XBRL data, from EDGAR. It then built an Alteryx workflow, which I ran in Alteryx Designer, to standardize 436 financial values for both companies and reconcile them in 60 checks. From that data it generated an Excel databook and a Power BI dashboard. I decided what the model should assume, such as the closing date. When the deal closed on October 6, 2026, I had it build a second Alteryx workflow that tied the pre-closing figures to 7 closing documents across 195 more checks, which brought the databook to 23 tabs and the dashboard to nine pages. Separate AI audits checked the numbers before and after closing, and the last round led to the restatement shown below. The red flags held. My closing date didn’t: the deal closed eight months before I assumed, and Paramount raised $4.9bn more new debt than I modelled.',
    },
    card: 'Paramount agreed to pay $31.00 a share, 147% above WBD’s unaffected price. Before the deal closed, I analyzed it from the buyer’s side: price, earnings quality, leverage, goodwill and the cable networks. Then I checked it against the closing filings, including what I got wrong.',
    verdictOnCard: false,
    question:
      'This is my buy-side analysis of Paramount Skydance’s $110 billion acquisition of Warner Bros. Discovery. Before the deal closed, I built a full estimate of how it would finalize, working only from 15 SEC sources: what Paramount was really paying, what it was buying, how much debt it would carry, and, using Paramount’s own July allocation, how the purchase price would land on its balance sheet.',
    verdict: 'This is my complete report: the figures from before the deal closed, each marked as my estimate or Paramount’s own, set against Paramount’s closing filings.',
    stats: [
      { value: '$113.9bn', label: 'Enterprise value at assumed closing' },
      { value: '6.4x', label: 'Net leverage before synergies (5.5x covenant)' },
      { value: '60%', label: 'Share of the price that is goodwill' },
      { value: '113%', label: 'Premium and fees vs. capitalized synergies' },
    ],
    findings: [
      {
        head: 'Paramount overpaid.',
        body: 'The premium, ticking fee and $2.8bn Netflix termination fee total $50.9bn, 113% of the $45bn the $6bn synergy target is worth at Paramount’s own 7.5x multiple. Breaking even needs $6.8bn of synergies a year. On closing terms it’s still 109%. The multiple decides it: at the 13x Paramount paid for WBD, the ratio is 65%. I use 7.5x because it’s Paramount’s own figure for the combined deal.',
      },
      {
        head: 'Leverage depends on synergies that don’t exist yet.',
        body: 'Pro forma net leverage is 6.4x before synergies against a 5.5x covenant, with all debt at face value. It passes only because the credit agreement counts projected synergies before they’re achieved: 4.4x with the full target (Paramount states 4.3x), and about 36% of the target is enough to meet 5.5x. At closing it’s 6.2x before synergies.',
      },
      {
        head: 'WBD’s earnings are softer than management’s figure.',
        body: 'A quality-of-earnings view that charges share-based pay and recurring restructuring puts WBD’s adjusted EBITDA at $7.5bn, not the $8.8bn management reports.',
      },
      {
        head: 'Goodwill carries the risk.',
        body: 'Paramount’s own July allocation puts $58.1bn, 60% of the price, in goodwill. On a like-for-like basis that’s 53% vs. 26% in WBD’s own 2022 deal, twice the level, after WBD already wrote off $9.1bn in 2024. Paramount’s closing allocation still puts 57% in goodwill.',
      },
      {
        head: 'Keep the cable networks unless a buyer pays above $18.5bn.',
        body: 'That’s the break-even for a sale on 1-Jan-27, the first year-start after the early closing (5.1x 2027E EBITDA, before tax). At the 4.5x WBD’s bankers used for listed network companies, keeping them is worth $2.2bn more in present value, and a sale would raise leverage before synergies, not reduce it. At the 6.0x trailing multiple from past network deals, selling wins by $8.4bn on the same basis. My pre-closing case, a sale on 1-Jan-28, broke even at $17.3bn.',
      },
    ],
    trueup: {
      headline: 'The red flags held. My closing date didn’t.',
      sub: 'Model built from SEC filings to 6-Aug-26 · trued up to the closing 8-Ks of 6-Oct-26 · 195 automated checks, all passing',
      unit: '$ billions unless stated',
      groups: [
        {
          name: 'My model',
          rows: [
            { metric: 'Ticking fee', estimate: '1.70', actual: '0.04', variance: '(1.66)', pct: '(97.5%)', flag: true },
            { metric: 'Price per WBD share ($)', estimate: '31.68', actual: '31.02', variance: '(0.66)', pct: '(2.1%)' },
            { metric: 'Enterprise value', estimate: '113.9', actual: '112.2', variance: '(1.7)', pct: '(1.5%)' },
            { metric: 'New acquisition debt', estimate: '52.0', actual: '56.9', variance: '4.9', pct: '9.5%', flag: true },
            { metric: 'Net debt', estimate: '81.8', actual: '78.8', variance: '(3.0)', pct: '(3.6%)' },
            { metric: 'Net leverage', estimate: '6.4x', actual: '6.2x', variance: '(0.2x)', pct: '(3.6%)' },
          ],
        },
        {
          name: 'Paramount’s own July 2026 figures',
          rows: [
            { metric: 'Purchase price', estimate: '97.3', actual: '97.2', variance: '(0.1)', pct: '(0.1%)' },
            { metric: 'Goodwill', estimate: '58.1', actual: '55.3', variance: '(2.8)', pct: '(4.9%)' },
            { metric: 'Intangible assets', estimate: '38.4', actual: '40.1', variance: '1.7', pct: '4.5%' },
          ],
        },
      ],
      notes: [
        'Closing date: I assumed 1-Jun-27, the end of the litigation postponement. The deal closed on 6-Oct-26. That one date explains the ticking fee, share price and enterprise value differences.',
        'New debt: Paramount’s July filing already planned $56.9bn. I modelled only what the committed equity didn’t cover, and Paramount raised the full amount.',
        'Restated 27-Oct-26, after closing: an audit moved Paramount’s debt to face value and removed a double count of share-based pay. My leverage estimate went from 6.3x to 6.4x and net debt from $80.5bn to $81.8bn, which made both misses larger.',
        'All three red flags (price, leverage and goodwill) still stand on closing terms. Variance % is measured against the pre-closing figure.',
      ],
    },
    steps: [
      { title: 'Python + SEC EDGAR', detail: 'Pulled 22 SEC sources (15 before closing, 7 at closing), including XBRL data.' },
      { title: 'Alteryx', detail: 'Standardized 436 financial values for both companies and reconciled them in 60 checks.' },
      { title: 'Excel databook', detail: '23 tabs, 1,332 formulas, 61 checks, all passing: deal math, quality of earnings, net debt, purchase price allocation, leverage and the networks analysis, every number tagged to its filing.' },
      { title: 'Power BI', detail: 'Nine-page story, executive summary first.' },
      { title: 'True-up at closing', detail: 'After the deal closed on 6-Oct-26, a second Alteryx workflow (195 checks, all passing) trued the model up to the closing filings and fed the Post_Close tab and four post-closing databook tabs. Results above.' },
    ],
    stepsNote: '316 of 316 checks pass across Alteryx and the databook.',
    builtHeading: 'How I built this model',
    tools: ['Alteryx', 'Excel', 'Power BI', 'Python', 'SEC EDGAR'],
    cover: '/projects/paramount/page1.png',
    shots: [
{ src: '/projects/paramount/page1.png', caption: 'Executive summary (pre-closing view)' },
      { src: '/projects/paramount/page2.png', caption: 'The deal: bidding history, bankers’ valuation ranges, equity value to enterprise value' },
      { src: '/projects/paramount/page3.png', caption: 'What Paramount is buying' },
      { src: '/projects/paramount/page4.png', caption: 'Where the money goes' },
      { src: '/projects/paramount/page5.png', caption: 'Can they afford it: sources and uses, leverage by case, covenant sensitivity' },
      { src: '/projects/paramount/page6.png', caption: 'Findings and basis of preparation' },
      { src: '/projects/paramount/page7.png', caption: 'Sell the networks? Keep vs. sell by date, with the break-even updated for the early closing' },
      { src: '/projects/paramount/page8.png', caption: 'After closing: pre-closing figures vs the closing filings (top of the table; every row is in the databook’s Post_Close tab)' },
      { src: '/projects/paramount/page9.png', caption: 'Project overview: how it was built and how far each figure moved at closing' },
    ],
    databook: [
      { src: '/projects/paramount/databook/databook_cover.png', caption: 'Cover: contents and tab groups' },
      { src: '/projects/paramount/databook/databook_summary.png', caption: 'Executive summary: headline metrics, findings and red flags, closing update' },
      { src: '/projects/paramount/databook/databook_qoe.png', caption: 'Quality of earnings: management vs. diligence EBITDA, LTM Jun-26' },
      { src: '/projects/paramount/databook/databook_deal_math.png', caption: 'Deal math: offer price, ticking fee, equity value to enterprise value' },
      { src: '/projects/paramount/databook/databook_ppa.png', caption: 'Purchase price allocation: assets, liabilities and goodwill vs. WBD’s 2022 deal' },
      { src: '/projects/paramount/databook/databook_leverage.png', caption: 'Leverage: sources and uses, pro forma net debt at face value, covenant test' },
      { src: '/projects/paramount/databook/databook_networks.png', caption: 'Sell the networks? Keep value vs. sale value by date, break-even' },
      { src: '/projects/paramount/databook/databook_post_close.png', caption: 'Post_Close: pre-closing estimates trued up to the closing filings (top of tab)' },
      { src: '/projects/paramount/databook/databook_checks.png', caption: 'Checks: 61 automated checks, all passing' },
    ],
    download: { href: '/projects/paramount/Paramount_WBD_Databook.xlsx', label: 'Download the databook (Excel)' },
    note: 'Public SEC filings through 6 August 2026; closing filings through 13 October 2026. Synergies are Paramount’s stated $6bn target, a forecast that can’t be verified from public filings.',
  },
  {
    slug: 'hamilton',
    title: 'Hamilton’s 1790 debt assumption',
    kicker: 'Historical reconciliation and statistical analysis · 1790–1793',
    card: 'Was the federal assumption of $21.5 million in state war debt fair? I rebuilt five ledgers from primary sources, footed every one, and found the published record didn’t add up. My answer: yes, it’s defensible.',
    question:
      'The Funding Act of 1790 let the new federal government absorb up to $21.5 million of the states’ Revolutionary War debt. If you had to defend that allocation to an auditor, could you? My answer is yes. The method was rough: only six of thirteen states had filed returns. But 85% of the authorized sum was taken up, and the 1793 settlement found that the two biggest recipients, Massachusetts and South Carolina, were also the two states the Union owed most.',
    verdict: 'Before I could analyze the numbers, I had to establish what the numbers were. When I did, they told a different story than I expected.',
    stats: [
      { value: '$21.5M', label: 'Authorized by the Funding Act, 1790' },
      { value: '$18.27M', label: 'Actually assumed' },
      { value: '85%', label: 'Utilization of the authorized sum' },
      { value: '4', label: 'Printings of the 1792 table compared' },
    ],
    findings: [
      {
        head: 'The published record doesn’t foot, and the Treasury was right.',
        body: 'The version of the 1792 subscription table most people read today states a total its rows don’t add up to. Of four printings, only the original 1792 pamphlet is correct; the 1832 official reprint and Founders Online carry three cell errors, likely from the handwritten copy sent to Congress. Corrected, every column foots to the Treasury’s printed total to the penny.',
      },
      {
        head: 'The quotas were set on a balance sheet with no return from seven of thirteen states.',
        body: 'Six states sent returns, Hamilton estimated three, and four had nothing on file but were assigned $3.1M anyway.',
      },
      {
        head: 'Virginia was a debtor state.',
        body: 'The 1793 commissioners found Virginia owed the Union $100,879, contradicting Madison’s argument that it had over-paid for the war.',
      },
      {
        head: 'Relief tracked contribution.',
        body: 'Creditor states received $6.12 per head of relief, debtor states $2.67 (exact permutation p = 0.047). With 13 states, the 2.3x effect size is the reliable statement.',
      },
    ],
    built: [
      'Five ledgers built from primary sources and footed against their stated totals.',
      'Line-level tie-out across four printings of the 1792 subscription table.',
      'Statistical tests (exact permutation, Spearman rank correlation) on relief vs. the 1793 settlement.',
      'Eight-schedule Power BI report laid out like an audit file, generated from code.',
      'Claude, an AI model, assisted with transcription, scripting and review. Footing every table to its stated total is what makes the figures trustworthy.',
    ],
    tools: ['Python', 'Power BI', 'Statistics', 'Primary sources'],
    cover: '/projects/hamilton/A-summary.png',
    shots: [
      { src: '/projects/hamilton/A-summary.png', caption: 'Schedule A · Summary and opinion' },
      { src: '/projects/hamilton/B-tieout.png', caption: 'Schedule B · Tie-out of every source document' },
      { src: '/projects/hamilton/C-ledger.png', caption: 'Schedule C · Ledger' },
      { src: '/projects/hamilton/D-takeup.png', caption: 'Schedule D · Take-up' },
      { src: '/projects/hamilton/E-taccount.png', caption: 'Schedule E · The 1793 settlement as a T-account' },
      { src: '/projects/hamilton/F-fairness.png', caption: 'Schedule F · The fairness test' },
      { src: '/projects/hamilton/G-apportionment.png', caption: 'Schedule G · Apportionment' },
      { src: '/projects/hamilton/H-statistics.png', caption: 'Schedule H · Statistics and sources' },
    ],
    download: { href: '/projects/hamilton/Hamilton_Debt_Assumption_Report.pdf', label: 'Read the eight-schedule report (PDF)' },
    github: 'https://github.com/josephrbarry/hamilton-debt-assumption',
    note: 'Dollars shown in 1790 dollars; the report also shows 2025 dollars at 36.3x CPI.',
    discrepancies: {
      title: 'What didn’t add up',
      intro:
        'There was no dataset for this project. I built each table from published copies of the original documents, with help from Claude, an AI model, and footed it against its stated total before running any analysis. The Act’s quotas and the census counts were first read from a secondary copy, then checked against the official publications. Most tables tied. One didn’t, and tracing why turned into half the project.',
      table: {
        caption:
          'Enclosure D, Statement of Subscriptions, Treasury Department, 25 January 1792. Each row has to satisfy quota − subscribed = unsubscribed. Three cells don’t.',
        head: ['State', 'Cell', 'As published', 'Reconciled', 'Difference'],
        rows: [
          ['North Carolina', 'Subscribed', '$1,166,355.57', '$1,666,355.57', '$500,000.00'],
          ['Massachusetts', 'Subscribed', '$4,447,013.81', '$4,477,013.81', '$30,000.00'],
          ['Maryland', 'Unsubscribed', '$500,744.60', '$500,774.60', '$30.00'],
        ],
        foot: ['Subscribed column', 'Total', '$17,798,186.21', '$18,328,186.21', 'Ties to printed total'],
      },
      witnesses: {
        caption:
          'To find where the errors came from, I compared four printings of the same table, cell by cell.',
        items: [
          { source: 'Childs & Swaine pamphlet, 1792', finding: 'Printed the year the statement was issued. Every figure is correct, checked against the original page (Evans 24926, p. 15).', evidence: '/projects/hamilton/evidence/childs-swaine-1792-p15.pdf' },
          { source: 'Seybert, Statistical Annals, 1818', finding: 'Nearly correct: Virginia $60 low, Connecticut marked (d) for (a), and “received” for “revived” in a note.', evidence: '/projects/hamilton/evidence/seybert-1818-p726.pdf' },
          { source: 'American State Papers: Finance, 1832', finding: 'North Carolina $500,000 low, Massachusetts $30,000 low, Maryland $30 low, and the subscribed column headed “Amount unsubscribed.”', evidence: '/projects/hamilton/evidence/american-state-papers-1832-pp150-151.pdf' },
          { source: 'Founders Online (National Archives)', finding: 'Reproduces the 1966 Papers of Alexander Hamilton, transcribed from a manuscript: same three errors, header corrected. The version most people read today.', evidence: '/projects/hamilton/evidence/syrett-1966-pp555-556.pdf', evidenceLabel: 'View Syrett pp. 555–556 (PDF)', link: { label: 'Founders Online', href: 'https://founders.archives.gov/documents/Hamilton/01-10-02-0124-0005' } },
        ],
      },
      items: [
        {
          head: 'The Treasury was right.',
          body: 'With those three cells corrected, all five columns foot to the totals the Treasury printed in 1792, to the penny. The arithmetic was sound, and the 1792 pamphlet printed it correctly. I found no published source that notes the errors.',
        },
        {
          head: 'I got it wrong first.',
          body: 'My first pass fixed the Massachusetts over-subscribed line instead of the subscribed line, and concluded the Treasury had made a $30,000 error. Comparing the four printings reversed that. I rewrote the finding and kept the correction in the project history.',
        },
        {
          head: 'Unreadable scans, settled by footing.',
          body: 'Three figures in the 1881 Treasury history of the national loans (New York, Delaware, South Carolina) were partly illegible. I used the digits that appear in both surviving scans and make the column foot exactly to the printed $18,271,786.47.',
        },
        {
          head: 'Hamilton’s own rounding.',
          body: 'The nine states in his January 1790 schedule sum to $21,501,206. He called it “about twenty-one millions and a half.” I recorded it as a tie within rounding rather than an error.',
        },
      ],
    },
    sources: [
      {
        group: 'Primary documents',
        items: [
          {
            cite: 'Alexander Hamilton, Report Relative to a Provision for the Support of Public Credit, Schedule E, “Abstract of the Public Debt of the States,” 9 January 1790.',
            use: 'What Hamilton knew: six state returns, three of his own estimates, four blanks.',
            links: [{ label: 'Founders Online', href: 'https://founders.archives.gov/documents/Hamilton/01-06-02-0076-0002-0006' }],
          },
          {
            cite: 'U.S. Congress, An Act making provision for the Debt of the United States (Funding Act), 4 August 1790, 1 Stat. 138, section 13.',
            use: 'Each state’s quota, $21.5 million in total. All thirteen checked against the Statutes at Large.',
            links: [{ label: 'Statutes at Large (GovInfo)', href: 'https://www.govinfo.gov/content/pkg/STATUTE-1/pdf/STATUTE-1-Pg138.pdf' }],
          },
          {
            cite: 'U.S. Census Bureau, Return of the Whole Number of Persons within the Several Districts of the United States (First Census), 1790.',
            use: 'Total and enslaved population for each state. All thirteen checked against the Census Bureau publication.',
            links: [{ label: 'Census Bureau', href: 'https://www.census.gov/library/publications/1793/dec/number-of-persons.html' }],
          },
          {
            cite: 'Treasury Department, Enclosure D, “Statement of Subscriptions to the Loan payable in Certificates or Notes issued by the respective States,” 25 January 1792, with Hamilton’s Report on the Public Debt and Loans, 23 January 1792.',
            use: 'What creditors actually turned in during the first subscription window. The table that didn’t foot.',
            links: [{ label: 'Founders Online', href: 'https://founders.archives.gov/documents/Hamilton/01-10-02-0124-0005' }],
          },
          {
            cite: 'Report of the Commissioners for Settling Accounts between the United States and the Individual States, to George Washington, 29 June 1793.',
            use: 'The final accounting of which states were owed money for the war and which owed the Union.',
            links: [{ label: 'Founders Online', href: 'https://founders.archives.gov/documents/Washington/05-13-02-0110' }],
          },
        ],
      },
      {
        group: 'Printings compared for the 1792 table',
        items: [
          {
            cite: 'U.S. Treasury Department, Report of the Secretary of the Treasury, on the Subject of the Public Debt. Presented to the House of Representatives, February 7th, 1792. Philadelphia: Childs and Swaine, 1792, p. 15 (Evans Early American Imprints, N19158).',
            use: 'Witness 1. The only fully correct printing.',
          },
          {
            cite: 'Adam Seybert, Statistical Annals of the United States of America, Philadelphia, 1818, p. 726.',
            use: 'Witness 2. Nearly correct ($60 Virginia slip).',
          },
          {
            cite: 'American State Papers: Finance, vol. 1, Gales & Seaton, Washington, 1832, pp. 150–151.',
            use: 'Witness 3. Three cell errors.',
            links: [{ label: 'Scan (Internet Archive)', href: 'https://archive.org/details/americanstatepap01inunit' }],
          },
          {
            cite: 'Founders Online, National Archives, transcription of Enclosure D.',
            use: 'Witness 4. Follows Syrett’s 1966 edition, from a manuscript; same three errors.',
            links: [{ label: 'Founders Online', href: 'https://founders.archives.gov/documents/Hamilton/01-10-02-0124-0005' }],
          },
        ],
      },
      {
        group: 'Treasury history and conversions',
        items: [
          {
            cite: 'Rafael A. Bayley, History of the National Loans of the United States from July 4, 1776, to June 30, 1880, U.S. Treasury Department, 1881, p. 33.',
            use: 'The final amount assumed for each state, $18,271,786.47 in total.',
            links: [
              { label: 'Scan 1 (Internet Archive)', href: 'https://archive.org/details/cu31924030228245' },
              { label: 'Scan 2 (Internet Archive)', href: 'https://archive.org/details/nationalloansun00treagoog' },
            ],
          },
          {
            cite: 'MeasuringWorth, Purchasing Power of the U.S. Dollar and relative-share series.',
            use: '1790 dollars to 2025 dollars at 36.3x CPI; the $21.5 million as a share of 1790 GDP.',
            links: [{ label: 'MeasuringWorth', href: 'https://www.measuringworth.com/calculators/uscompare/' }],
          },
          {
            cite: 'Federal Reserve Bank of Minneapolis, Consumer Price Index, 1800–.',
            use: 'Cross-check on the inflation conversion.',
            links: [{ label: 'Minneapolis Fed', href: 'https://www.minneapolisfed.org/about-us/monetary-policy/inflation-calculator/consumer-price-index-1800-' }],
          },
        ],
      },
    ],
  },
  {
    slug: 'automakers',
    title: 'Automaker peer benchmarking',
    kicker: 'Peer benchmarking · 2016–2025',
    card: 'I compared GM, Ford, Stellantis, Tesla, Toyota and Honda over ten years, using only their SEC filings. Margins fell at all six after 2021. I wanted to know what squeezed them, and who held up best.',
    question:
      'All six automakers hit their best operating margin of the decade between 2021 and 2023. By 2025 every one of them had fallen, and three had operating losses. I used ten years of annual reports to find out why, who defended their margins best, and how the six compare on growth, returns, investment, efficiency, financial strength and payouts to shareholders.',
    verdict: 'Toyota held up best, but not by as much as the headline numbers suggest.',
    stats: [
      { value: '6 of 6', label: 'Automakers whose operating margin fell from 2021 to 2025' },
      { value: '7.4%', label: 'Toyota’s 2025 operating margin, the highest of the six' },
      { value: '−17.1%', label: 'Stellantis’s 2025 operating margin, down from 11.8% in 2023' },
      { value: '60', label: 'Annual reports used, all from the SEC' },
    ],
    findings: [
      {
        head: 'Margins fell at all six.',
        body: 'In 2025 Toyota earned an operating margin of 7.4%, Tesla 4.6% and GM 1.6%. Honda (−1.9%), Ford (−4.9%) and Stellantis (−17.1%) had operating losses. In 2021 all six made an operating profit.',
      },
      {
        head: 'EV write-offs did much of the damage.',
        body: 'GM, Ford, Honda and Stellantis booked large EV and product-plan write-offs in 2025. Without them, GM’s margin would be 5.8%, Honda’s 4.8%, Ford’s 0.8% and Stellantis’s −5.6%. The write-offs explain all of Honda’s gross margin fall since 2021, about half of GM’s and Ford’s, and under a third of Stellantis’s. Tariffs also cost GM, Ford and Toyota 1.6% to 2.7% of 2025 revenue.',
      },
      {
        head: 'Toyota held up best, with two caveats.',
        body: 'It had the highest 2025 margin and the smallest reported fall since 2021, 2.1 points. But without the EV write-offs, Honda fell 1.2 points and GM 1.5. The weak yen helped too: by Toyota’s own estimates, currency added ¥2.4 trillion to operating income over 2022–25, against the ¥3.8 trillion it earned in 2025.',
      },
      {
        head: 'Fewer vehicles, more revenue on each one.',
        body: 'GM, Ford and Honda each sold over a quarter fewer vehicles in 2025 than in 2016. Revenue per vehicle rose 64%, 86% and 34% in dollars. GM’s figures leave out Opel, which it sold in 2017.',
      },
      {
        head: 'Toyota ranks first on the scorecard.',
        body: 'On eight metrics averaged over 2023–25, Toyota is first, then Honda, Tesla, GM, Ford and Stellantis. I tested five other versions of the ranking. Toyota led four of them, and Tesla led the 2021–25 average. The order below first place moves with the years chosen.',
      },
    ],
    steps: [
      { title: 'Python + SEC EDGAR', detail: 'Pulled 60 annual reports (10-K and 20-F) and took the numbers from two places: the SEC’s XBRL data, and the filing text, where Claude, an AI model, recorded each value with its page and label.' },
      { title: 'Alteryx', detail: 'One workflow, which I ran in Alteryx Designer, standardizes 1,577 values, calculates every metric and runs the checks.' },
      { title: 'Excel workbook', detail: '17 tabs and 2,618 formulas: a summary, a scorecard, a tab for each question, the checks, and a link to every filing.' },
      { title: 'Review', detail: 'I had a separate AI review challenge the first version. It found real errors. Stellantis’s debt included its finance arm, and Tesla’s cash left out $27.5bn of short-term investments. Both are fixed.' },
    ],
    stepsNote: '824 of the 1,577 values were read both ways, and all 824 agree. The rest trace to a filing but have one read.',
    tools: ['Alteryx', 'Excel', 'Python', 'SEC EDGAR'],
    cover: '/projects/automakers/card.png',
    shots: [
      { src: '/projects/automakers/summary.png', caption: 'Summary: headline metrics and an answer to each research question' },
      { src: '/projects/automakers/scorecard.png', caption: 'Scorecard: eight metrics, and how the ranking holds up under five alternatives' },
      { src: '/projects/automakers/margins.png', caption: 'Margins: operating, gross and net margin, and operating income per vehicle, 2016–2025' },
      { src: '/projects/automakers/drivers.png', caption: 'What squeezed margins: write-offs, tariffs, currency, and Honda’s cars on their own' },
      { src: '/projects/automakers/growth.png', caption: 'Growth: revenue, vehicles sold and revenue per vehicle' },
      { src: '/projects/automakers/returns.png', caption: 'Returns: return on invested capital and return on equity' },
      { src: '/projects/automakers/strength.png', caption: 'Financial strength: free cash flow and net cash, without the finance arms' },
      { src: '/projects/automakers/capital.png', caption: 'Capital allocation: dividends, buybacks and payout ratios' },
      { src: '/projects/automakers/checks.png', caption: 'Checks: every validation result and every documented gap' },
    ],
    download: { href: '/projects/automakers/Automaker_Peer_Benchmarking.xlsx', label: 'Download the workbook (Excel)' },
    note: 'SEC filings only. 35 values the companies don’t disclose are listed with reasons in the workbook, including the split of Honda’s finance arm. Each company defines its own write-offs, so the figures without them show scale and aren’t strictly comparable.',
  },
];
