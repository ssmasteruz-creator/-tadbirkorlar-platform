// Финансовые формулы оценки инвестпроекта (стандарты Всемирного банка / АБР).
// Модель: единовременная инвестиция I0 в год 0 + чистые денежные потоки CF по годам.

// NPV = Σ CF_n/(1+r)^n − I0
export function npv(rate, cashflows, initial) {
  let sum = -initial
  for (let n = 0; n < cashflows.length; n++) {
    sum += cashflows[n] / Math.pow(1 + rate, n + 1)
  }
  return sum
}

// IRR: ставка, при которой NPV = 0 (метод бисекции).
export function irr(cashflows, initial) {
  const f = (r) => npv(r, cashflows, initial)
  let lo = -0.9
  let hi = 10
  let flo = f(lo)
  let fhi = f(hi)
  if (isNaN(flo) || isNaN(fhi) || flo * fhi > 0) return null
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2
    const fm = f(mid)
    if (Math.abs(fm) < 1e-7) return mid
    if (flo * fm < 0) { hi = mid; fhi = fm } else { lo = mid; flo = fm }
  }
  return (lo + hi) / 2
}

// Простой срок окупаемости (лет), с дробной частью года.
export function paybackPeriod(cashflows, initial) {
  let cum = 0
  for (let n = 0; n < cashflows.length; n++) {
    const cf = cashflows[n]
    if (cf <= 0) continue
    if (cum + cf >= initial) return n + (initial - cum) / cf
    cum += cf
  }
  return null
}

// Дисконтированный срок окупаемости (лет).
export function discountedPayback(rate, cashflows, initial) {
  let cum = 0
  for (let n = 0; n < cashflows.length; n++) {
    const dcf = cashflows[n] / Math.pow(1 + rate, n + 1)
    if (dcf <= 0) continue
    if (cum + dcf >= initial) return n + (initial - cum) / dcf
    cum += dcf
  }
  return null
}

// Индекс прибыльности PI = PV(CF) / I0 (для чистых потоков совпадает с BCR).
export function profitabilityIndex(rate, cashflows, initial) {
  let pv = 0
  for (let n = 0; n < cashflows.length; n++) {
    pv += cashflows[n] / Math.pow(1 + rate, n + 1)
  }
  return initial ? pv / initial : 0
}

// ROI = (ΣCF − I0) / I0 × 100%
export function roi(cashflows, initial) {
  const total = cashflows.reduce((a, b) => a + b, 0)
  return initial ? ((total - initial) / initial) * 100 : 0
}

// Точка безубыточности = Постоянные затраты / (Цена − Переменные затраты на единицу)
export function breakEven(fixed, price, variable) {
  const margin = price - variable
  if (margin <= 0) return null
  return fixed / margin
}

// CAPM: требуемая доходность капитала E(r) = Rf + β(Rm − Rf). Всё в %.
export function capm(rf, beta, rm) {
  return Number(rf) + Number(beta) * (Number(rm) - Number(rf))
}

// WACC = (E/V)·re + (D/V)·rd·(1−tax). Ставки в %, tax в %. Возвращает %.
export function wacc(equity, debt, re, rd, taxPct = 0) {
  const V = Number(equity) + Number(debt)
  if (V <= 0) return null
  const e = Number(equity) / V
  const d = Number(debt) / V
  return e * Number(re) + d * Number(rd) * (1 - Number(taxPct) / 100)
}

// EIRR: экономическая внутренняя норма (норма, при которой PV эконом. выгод = эконом. затратам).
// Порог одобрения Всемирного банка — 12%.
export function eirr(economicInitial, economicBenefits) {
  return irr(economicBenefits.map((x) => Number(x) || 0), Number(economicInitial) || 0)
}

// verdict: 'good' | 'warn' | 'bad'
function verdict(cond, warnCond) {
  if (cond) return 'good'
  if (warnCond) return 'warn'
  return 'bad'
}

// Комплексный анализ проекта: все показатели + вердикты + общий итог.
export function analyzeProject({ initial, ratePct, cashflows }) {
  const r = (Number(ratePct) || 0) / 100
  const I0 = Number(initial) || 0
  const cf = cashflows.map((x) => Number(x) || 0)

  const _npv = npv(r, cf, I0)
  const _irr = irr(cf, I0)
  const _pi = profitabilityIndex(r, cf, I0)
  const _pp = paybackPeriod(cf, I0)
  const _dpp = discountedPayback(r, cf, I0)
  const _roi = roi(cf, I0)
  const horizon = cf.length

  const metrics = {
    npv: {
      value: _npv,
      verdict: verdict(_npv > 0, Math.abs(_npv) < I0 * 0.02)
    },
    irr: {
      value: _irr, // доля (0.15 = 15%)
      verdict: _irr == null ? 'bad' : verdict(_irr > r, _irr >= r * 0.95)
    },
    pi: {
      value: _pi,
      verdict: verdict(_pi > 1, _pi >= 0.98)
    },
    pp: {
      value: _pp, // лет или null
      verdict: _pp == null ? 'bad' : verdict(_pp <= horizon * 0.6, _pp <= horizon)
    },
    dpp: {
      value: _dpp,
      verdict: _dpp == null ? 'bad' : verdict(_dpp <= horizon * 0.7, _dpp <= horizon)
    },
    roi: {
      value: _roi, // %
      verdict: verdict(_roi > 0, _roi > -5)
    }
  }

  // Общий вердикт: жизнеспособен, если NPV>0, PI>1 и IRR>ставки.
  const viable = _npv > 0 && _pi > 1 && _irr != null && _irr > r
  const borderline = !viable && _npv >= -I0 * 0.05 && _pi >= 0.95
  const overall = viable ? 'good' : borderline ? 'warn' : 'bad'

  return { metrics, overall, rate: r }
}
