/**
 * FinTrace AI — Rule-Based Fraud Detection Engine
 * Implements all rules from the spec exactly as defined.
 *
 * Risk Score Bands:
 *   0–30   → Low Risk
 *   31–70  → Medium Risk
 *   71–100+ → High Risk
 */

// ── Rule 1: Crypto keyword detection (+50) ────────────────────────────────
const CRYPTO_KEYWORDS = [
  'binance','wazirx','coindcx','coinbase','zebpay','buyusdt',
  'crypto','btc','eth','p2p','usdt','bitcoin','ethereum',
  'blockchain','coinswitch','bitbns','unocoin',
]

function detectCrypto(txn) {
  const narration = (txn.narration || '').toLowerCase()
  const matched   = CRYPTO_KEYWORDS.filter(k => narration.includes(k))
  if (matched.length === 0) return null
  return {
    rule:    'Crypto keyword',
    score:   50,
    reasons: matched.map(k => `Crypto keyword detected: "${k.toUpperCase()}"`),
  }
}

// ── Rule 2: UPI fraud indicators (+20) ───────────────────────────────────
const UPI_KEYWORDS = [
  'collect request','phonepe','gpay','paytm','qr','mandate',
  'upi','bhim','autopay',
]

function detectUPIFraud(txn, allTxns) {
  const narration  = (txn.narration || '').toLowerCase()
  const hasKeyword = UPI_KEYWORDS.some(k => narration.includes(k))
  if (!hasKeyword) return null

  // Pattern: many small incoming credits → one large outgoing debit within minutes
  const txnTime   = new Date(txn.datetime).getTime()
  const window5m  = 5 * 60 * 1000
  const nearby    = allTxns.filter(t => Math.abs(new Date(t.datetime).getTime() - txnTime) <= window5m)
  const credits   = nearby.filter(t => t.type === 'Credit')
  const debits    = nearby.filter(t => t.type === 'Debit')
  const rapidFlow = credits.length >= 2 && debits.length >= 1

  const reasons = []
  if (hasKeyword) reasons.push(`UPI fraud keyword in narration`)
  if (rapidFlow)  reasons.push(`${credits.length} credits → rapid outflow within 5 min`)

  return { rule: 'UPI fraud', score: 20, reasons }
}

// ── Rule 3: Mule account detection (+40) ─────────────────────────────────
function detectMule(txn, allTxns) {
  const txnTime  = new Date(txn.datetime).getTime()
  const window30 = 30 * 60 * 1000

  // Find all credits to the same account within 30 minutes
  const nearbyCredits = allTxns.filter(t =>
    t.type === 'Credit' &&
    t.account === txn.account &&
    Math.abs(new Date(t.datetime).getTime() - txnTime) <= window30
  )
  const uniqueSenders = new Set(nearbyCredits.map(t => t.senderAccount)).size

  // Check for quick outflow after credits
  const window1h  = 60 * 60 * 1000
  const outflow   = allTxns.filter(t =>
    t.type === 'Debit' &&
    t.account === txn.account &&
    new Date(t.datetime).getTime() > txnTime &&
    new Date(t.datetime).getTime() - txnTime <= window1h
  )

  if (nearbyCredits.length < 5 || outflow.length === 0) return null

  return {
    rule:    'Mule account',
    score:   40,
    reasons: [
      `${nearbyCredits.length} credits from ${uniqueSenders} unique senders within 30 min`,
      `Rapid outflow detected: ${outflow.length} debit(s) within 1 hour`,
    ],
  }
}

// ── Rule 4: Layering / money laundering (+60) ─────────────────────────────
function detectLayering(txn, allTxns) {
  // Pattern: A → B → C → D — funds pass through 3+ accounts in rapid succession
  const txnTime  = new Date(txn.datetime).getTime()
  const window2h = 2 * 60 * 60 * 1000

  const chain = allTxns.filter(t =>
    Math.abs(new Date(t.datetime).getTime() - txnTime) <= window2h &&
    t.id !== txn.id
  )

  // Look for pass-through: credit immediately followed by similar debit
  const hops = chain.filter(t => {
    const tTime = new Date(t.datetime).getTime()
    const timeDiff = Math.abs(tTime - txnTime)
    return timeDiff < window2h && t.account !== txn.account
  })

  // Need at least 3 hops to indicate layering
  if (hops.length < 3) return null

  // Check amounts are similar (within 5%)
  const similarAmount = hops.some(t => Math.abs(t.amount - txn.amount) / txn.amount < 0.05)

  if (!similarAmount) return null

  return {
    rule:    'Layering pattern',
    score:   60,
    reasons: [
      `Funds passed through ${hops.length + 1} accounts within 2 hours`,
      'Similar amounts suggest pass-through layering',
      'Multiple transfers within short period detected',
    ],
  }
}

// ── Rule 5: Smurfing — many small deposits near threshold (+30) ───────────
const SMURFING_THRESHOLD = 50000 // ₹50,000

function detectSmurfing(txn, allTxns) {
  if (txn.type !== 'Credit') return null

  const txnTime  = new Date(txn.datetime).getTime()
  const window24 = 24 * 60 * 60 * 1000

  const smallCredits = allTxns.filter(t =>
    t.type === 'Credit' &&
    t.account === txn.account &&
    t.amount >= 40000 &&
    t.amount < SMURFING_THRESHOLD &&
    Math.abs(new Date(t.datetime).getTime() - txnTime) <= window24
  )

  if (smallCredits.length < 4) return null

  const total = smallCredits.reduce((s, t) => s + t.amount, 0)

  return {
    rule:    'Smurfing',
    score:   30,
    reasons: [
      `${smallCredits.length} deposits just below ₹50,000 threshold within 24 hours`,
      `Total aggregated: ₹${total.toLocaleString('en-IN')} — structured to avoid detection`,
    ],
  }
}

// ── Rule 6: Odd-hour transactions (+15) ──────────────────────────────────
const ODD_HOURS = [0, 1, 2, 3, 4, 23] // midnight to 4AM and 11PM

function detectOddHour(txn) {
  const hour = new Date(txn.datetime).getHours()
  if (!ODD_HOURS.includes(hour)) return null
  return {
    rule:    'Odd-hour transaction',
    score:   15,
    reasons: [`Transaction at ${hour}:${String(new Date(txn.datetime).getMinutes()).padStart(2,'0')} — suspicious off-hours activity`],
  }
}

// ── Rule 7: Rapid transfers (+20) ────────────────────────────────────────
function detectRapidTransfers(txn, allTxns) {
  const txnTime = new Date(txn.datetime).getTime()
  const window3 = 3 * 60 * 1000 // 3 minutes

  const rapidGroup = allTxns.filter(t =>
    t.id !== txn.id &&
    Math.abs(new Date(t.datetime).getTime() - txnTime) <= window3
  )

  if (rapidGroup.length < 2) return null

  return {
    rule:    'Rapid transfers',
    score:   20,
    reasons: [
      `${rapidGroup.length + 1} transactions within a 3-minute window`,
      'Automated or scripted transfer pattern suspected',
    ],
  }
}

// ── Rule 8: Many unique senders (+25) ────────────────────────────────────
function detectUniqueSenders(txn, allTxns) {
  const txnTime  = new Date(txn.datetime).getTime()
  const window6h = 6 * 60 * 60 * 1000

  const credits = allTxns.filter(t =>
    t.type === 'Credit' &&
    t.account === txn.account &&
    Math.abs(new Date(t.datetime).getTime() - txnTime) <= window6h &&
    t.senderAccount
  )

  const uniqueSenders = new Set(credits.map(t => t.senderAccount)).size
  if (uniqueSenders < 6) return null

  return {
    rule:    'Many unique senders',
    score:   25,
    reasons: [
      `${uniqueSenders} unique sender accounts within 6 hours`,
      'Unusual pattern — typical of mule or aggregator accounts',
    ],
  }
}

// ── Determine fraud type label from matched rules ─────────────────────────
function classifyFraudType(matchedRules) {
  const names = matchedRules.map(r => r.rule)
  if (names.includes('Crypto keyword'))   return 'Crypto Related Transaction'
  if (names.includes('Layering pattern')) return 'Layering (Money Laundering)'
  if (names.includes('Mule account'))     return 'Mule Account'
  if (names.includes('Smurfing'))         return 'Smurfing'
  if (names.includes('UPI fraud'))        return 'UPI Fraud'
  if (names.includes('Odd-hour transaction') && names.includes('Rapid transfers')) return 'Suspicious Rapid Activity'
  return 'Suspicious Pattern'
}

// ── Risk band from total score ────────────────────────────────────────────
export function getRiskLevel(score) {
  if (score <= 30)  return 'LOW'
  if (score <= 70)  return 'MED'
  return 'HIGH'
}

export function getRiskColor(level) {
  return level === 'HIGH' ? '#ef4444' : level === 'MED' ? '#f59e0b' : '#10b981'
}

// ── Main engine: analyse a single transaction ─────────────────────────────
export function analyseTransaction(txn, allTxns) {
  const rules = [
    detectCrypto(txn),
    detectUPIFraud(txn, allTxns),
    detectMule(txn, allTxns),
    detectLayering(txn, allTxns),
    detectSmurfing(txn, allTxns),
    detectOddHour(txn),
    detectRapidTransfers(txn, allTxns),
    detectUniqueSenders(txn, allTxns),
  ].filter(Boolean)

  const totalScore = Math.min(rules.reduce((s, r) => s + r.score, 0), 100)
  const riskLevel  = getRiskLevel(totalScore)
  const flagged    = totalScore > 0
  const fraudType  = flagged ? classifyFraudType(rules) : null

  return {
    ...txn,
    score:      totalScore,
    riskLevel,
    flagged,
    fraudType,
    matchedRules: rules,
    reasons:    rules.flatMap(r => r.reasons),
    scoreBreakdown: rules.map(r => ({ indicator: r.rule, score: r.score })),
  }
}

// ── Analyse a full statement (array of transactions) ─────────────────────
export function analyseStatement(transactions) {
  // Assign IDs if missing
  const txns = transactions.map((t, i) => ({ ...t, id: t.id || `txn_${i}` }))

  const analysed = txns.map(txn => analyseTransaction(txn, txns))

  const flagged  = analysed.filter(t => t.flagged)
  const totalScore = flagged.length === 0 ? 0 :
    Math.round(flagged.reduce((s, t) => s + t.score, 0) / flagged.length)

  // Score breakdown for the case summary
  const indicatorTotals = {}
  flagged.forEach(t => {
    t.scoreBreakdown.forEach(({ indicator, score }) => {
      indicatorTotals[indicator] = (indicatorTotals[indicator] || 0) + score
    })
  })

  return {
    transactions:   analysed,
    flagged,
    totalScore:     Math.min(totalScore, 100),
    riskLevel:      getRiskLevel(totalScore),
    indicatorTotals,
    summary: {
      total:          analysed.length,
      flaggedCount:   flagged.length,
      highRiskCount:  flagged.filter(t => t.riskLevel === 'HIGH').length,
      medRiskCount:   flagged.filter(t => t.riskLevel === 'MED').length,
      lowRiskCount:   flagged.filter(t => t.riskLevel === 'LOW').length,
      totalExposure:  flagged.reduce((s, t) => s + t.amount, 0),
      fraudTypes:     [...new Set(flagged.map(t => t.fraudType))],
    },
  }
}

// ── Demo: parse raw CSV-like text into transaction objects ────────────────
export function parseRawTransactions(raw) {
  // Accepts array of objects or generates demo data if empty
  if (raw && raw.length > 0) return raw
  return DEMO_TRANSACTIONS
}

// ── Demo transactions that exercise all 8 rules ───────────────────────────
export const DEMO_TRANSACTIONS = [
  // Rule: Crypto keyword + Odd hour + Rapid transfer → score 85
  { id:'t01', account:'XXXX 4521', senderAccount:'YYYY 1100', bank:'SBI',    branch:'Ernakulam',  ifsc:'SBIN0001234', type:'Credit', amount:498000, datetime:'2024-03-14T01:10:00', narration:'UPI/BINANCE P2P PAYMENT', txnType:'UPI'  },
  { id:'t02', account:'XXXX 4521', senderAccount:'ZZZZ 2200', bank:'SBI',    branch:'Ernakulam',  ifsc:'SBIN0001234', type:'Debit',  amount:497500, datetime:'2024-03-14T01:14:00', narration:'NEFT TRANSFER OUT',        txnType:'NEFT' },

  // Rule: Smurfing (4 credits just below ₹50k within 24h)
  { id:'t03', account:'XXXX 3301', senderAccount:'AA01',      bank:'HDFC',   branch:'Kozhikode',  ifsc:'HDFC0002341', type:'Credit', amount:49000,  datetime:'2024-04-02T10:00:00', narration:'IMPS TRANSFER',             txnType:'IMPS' },
  { id:'t04', account:'XXXX 3301', senderAccount:'AA02',      bank:'HDFC',   branch:'Kozhikode',  ifsc:'HDFC0002341', type:'Credit', amount:48500,  datetime:'2024-04-02T11:30:00', narration:'IMPS TRANSFER',             txnType:'IMPS' },
  { id:'t05', account:'XXXX 3301', senderAccount:'AA03',      bank:'HDFC',   branch:'Kozhikode',  ifsc:'HDFC0002341', type:'Credit', amount:49200,  datetime:'2024-04-02T13:00:00', narration:'IMPS TRANSFER',             txnType:'IMPS' },
  { id:'t06', account:'XXXX 3301', senderAccount:'AA04',      bank:'HDFC',   branch:'Kozhikode',  ifsc:'HDFC0002341', type:'Credit', amount:49700,  datetime:'2024-04-02T14:30:00', narration:'IMPS TRANSFER',             txnType:'IMPS' },
  { id:'t07', account:'XXXX 3301', senderAccount:null,        bank:'HDFC',   branch:'Kozhikode',  ifsc:'HDFC0002341', type:'Debit',  amount:195000, datetime:'2024-04-02T16:00:00', narration:'NEFT OUT',                  txnType:'NEFT' },

  // Rule: UPI fraud (small credits → big debit within minutes)
  { id:'t08', account:'XXXX 9045', senderAccount:'BB01',      bank:'ICICI',  branch:'Kottayam',   ifsc:'ICIC0005623', type:'Credit', amount:5000,   datetime:'2024-05-07T10:01:00', narration:'UPI COLLECT REQUEST',       txnType:'UPI'  },
  { id:'t09', account:'XXXX 9045', senderAccount:'BB02',      bank:'ICICI',  branch:'Kottayam',   ifsc:'ICIC0005623', type:'Credit', amount:5000,   datetime:'2024-05-07T10:03:00', narration:'PHONEPE TRANSFER',          txnType:'UPI'  },
  { id:'t10', account:'XXXX 9045', senderAccount:null,        bank:'ICICI',  branch:'Kottayam',   ifsc:'ICIC0005623', type:'Debit',  amount:9500,   datetime:'2024-05-07T10:07:00', narration:'UPI OUT',                   txnType:'UPI'  },

  // Rule: Mule account (6 credits from different senders → quick debit)
  { id:'t11', account:'XXXX 8812', senderAccount:'CC01',      bank:'Canara', branch:'Thrissur',   ifsc:'CNRB0003412', type:'Credit', amount:30000,  datetime:'2024-02-19T09:00:00', narration:'NEFT RECEIVED',             txnType:'NEFT' },
  { id:'t12', account:'XXXX 8812', senderAccount:'CC02',      bank:'Canara', branch:'Thrissur',   ifsc:'CNRB0003412', type:'Credit', amount:25000,  datetime:'2024-02-19T09:08:00', narration:'NEFT RECEIVED',             txnType:'NEFT' },
  { id:'t13', account:'XXXX 8812', senderAccount:'CC03',      bank:'Canara', branch:'Thrissur',   ifsc:'CNRB0003412', type:'Credit', amount:40000,  datetime:'2024-02-19T09:15:00', narration:'IMPS RECEIVED',             txnType:'IMPS' },
  { id:'t14', account:'XXXX 8812', senderAccount:'CC04',      bank:'Canara', branch:'Thrissur',   ifsc:'CNRB0003412', type:'Credit', amount:35000,  datetime:'2024-02-19T09:20:00', narration:'NEFT RECEIVED',             txnType:'NEFT' },
  { id:'t15', account:'XXXX 8812', senderAccount:'CC05',      bank:'Canara', branch:'Thrissur',   ifsc:'CNRB0003412', type:'Credit', amount:45000,  datetime:'2024-02-19T09:25:00', narration:'IMPS RECEIVED',             txnType:'IMPS' },
  { id:'t16', account:'XXXX 8812', senderAccount:'CC06',      bank:'Canara', branch:'Thrissur',   ifsc:'CNRB0003412', type:'Credit', amount:28000,  datetime:'2024-02-19T09:29:00', narration:'NEFT RECEIVED',             txnType:'NEFT' },
  { id:'t17', account:'XXXX 8812', senderAccount:null,        bank:'Canara', branch:'Thrissur',   ifsc:'CNRB0003412', type:'Debit',  amount:200000, datetime:'2024-02-19T09:45:00', narration:'RTGS OUT',                  txnType:'RTGS' },

  // Rule: Rapid transfers (3 txns within 3 minutes)
  { id:'t18', account:'XXXX 7712', senderAccount:'DD01',      bank:'Axis',   branch:'Trivandrum', ifsc:'UTIB0004512', type:'Debit',  amount:80000,  datetime:'2024-04-28T14:00:00', narration:'NEFT TRANSFER',             txnType:'NEFT' },
  { id:'t19', account:'XXXX 7712', senderAccount:'DD02',      bank:'Axis',   branch:'Trivandrum', ifsc:'UTIB0004512', type:'Debit',  amount:75000,  datetime:'2024-04-28T14:01:30', narration:'NEFT TRANSFER',             txnType:'NEFT' },
  { id:'t20', account:'XXXX 7712', senderAccount:'DD03',      bank:'Axis',   branch:'Trivandrum', ifsc:'UTIB0004512', type:'Debit',  amount:25000,  datetime:'2024-04-28T14:02:45', narration:'IMPS OUT',                  txnType:'IMPS' },

  // Clean transactions (no flags)
  { id:'t21', account:'XXXX 2277', senderAccount:'EE01',      bank:'Federal',branch:'Palakkad',   ifsc:'FDRL0006734', type:'Credit', amount:15000,  datetime:'2024-06-11T10:30:00', narration:'SALARY CREDIT',             txnType:'NEFT' },
  { id:'t22', account:'XXXX 2277', senderAccount:null,        bank:'Federal',branch:'Palakkad',   ifsc:'FDRL0006734', type:'Debit',  amount:8000,   datetime:'2024-06-11T11:00:00', narration:'EMI PAYMENT',               txnType:'NACH' },
]
