// Who lives in the home: adults, children and (optionally) how many people earn.
//
// `state.household` is null when it isn't known (budgets saved before this
// question existed); the calculator then works exactly as before, from the
// household type alone. When it is known:
//  - typical amounts are scaled from the household type's own figures to this
//    household, using official figures by household size where the country's
//    data file has them (`bySize`, `byHousehold`), otherwise the
//    OECD-modified equivalence scale (first adult 1.0, each additional adult
//    0.5, each child 0.3), and those are marked as estimates;
//  - bills that can't apply (school fees with no children, rent or mortgage
//    for a home owned outright) are left out of the questions.
// Pure functions only: no DOM, no storage.

import { t } from '../i18n/index.js';

export const LIMITS = { adults: [1, 15], children: [0, 10], earners: [0, 25] };

/** The household each type's figures describe (see src/data/countries/SCHEMA.md). */
export const REFERENCE = {
  single: { adults: 1, children: 0 },
  youngpro: { adults: 2, children: 0 },
  suburban: { adults: 2, children: 2 }
};

const int = (v, [lo, hi]) => {
  const x = Math.round(Number(v));
  return Number.isFinite(x) && x >= lo && x <= hi ? x : null;
};

/** A clean household from untrusted data, or null (unknown). */
export function normalizeHousehold(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const adults = int(raw.adults, LIMITS.adults);
  if (adults == null) return null;
  const children = int(raw.children, LIMITS.children) ?? 0;
  const earners = raw.earners == null ? null : int(raw.earners, [0, adults + children]);
  return { adults, children, earners };
}

/** Everyone in the home. */
export const householdSize = (h) => (h ? h.adults + h.children : 0);

/** OECD-modified equivalence scale: first adult 1.0, each additional adult 0.5, each child 0.3. */
export const equivalence = (h) => 1 + 0.5 * (h.adults - 1) + 0.3 * h.children;

/**
 * The budget style people see, picked from the counters: living alone, a
 * couple, a family with children, or a shared or large household (3+ adults).
 */
export function householdStyle(h) {
  if (h.children > 0) return 'family';
  if (h.adults === 1) return 'alone';
  return h.adults === 2 ? 'couple' : 'shared';
}

/**
 * The benchmark profile behind each style. A shared or large household starts
 * from the couple's figures, scaled up to its size (scaleBenchmarks).
 */
export const STYLE_PROFILE = { alone: 'single', couple: 'youngpro', family: 'suburban', shared: 'youngpro' };

/** The household type whose figures fit best. */
export const profileFor = (h) => STYLE_PROFILE[householdStyle(h)];

/** What the counters show before the household is set: the type's own household, or one adult for a new budget. */
export function shownHousehold(state, fresh) {
  if (state.household) return state.household;
  const ref = fresh ? REFERENCE.single : REFERENCE[state.profile] || REFERENCE.suburban;
  return { ...ref, earners: null };
}

/**
 * The household the automatic budget style is picked from, or null when the
 * style was picked by hand (or an old budget keeps its type). Before the
 * household is set, a new budget follows the adults and children the counters
 * show: how many people earn never changes the style.
 */
export function autoHousehold(state, fresh) {
  if (state.household) return state.profile === profileFor(state.household) ? state.household : null;
  return fresh ? shownHousehold(state, true) : null;
}

// How each typical amount changes with the household:
//  'scale'  needs grow with the people in the home (official figures by size, else OECD)
//  'child'  school fees and childcare: per child, from the family-of-four figures
//  bills not listed are one per home (insurance, car loan, giving…) and don't change,
//  unless the country publishes them by household size (`bySize`).
// Housing costs (rent or mortgage, maintenance, home insurance and the country's own
// housing bills) are never scaled: they depend on the home and the city more than
// on how many people live there (see HOUSING_FIELDS).
const SCALE = {
  income: 'scale', electricity: 'scale', waterGas: 'scale', fuel: 'scale', transit: 'scale',
  groceries: 'scale', dining: 'scale', misc: 'scale', medical: 'scale', other: 'scale', school: 'child'
};
// Thresholds (rules) that are bills, or sums of them
const THRESHOLD_FIELDS = {
  utilities: ['electricity', 'waterGas'], fuel: ['fuel'], transit: ['transit'], internet: ['internet'],
  school: ['school'], diningFloor: ['dining']
};

/** Housing costs: kept at the household type's own typical range for every household size. */
export const HOUSING_FIELDS = ['rent', 'maintenance', 'homeIns'];

/** An official monthly figure for this household: by its exact make-up first, then by its size. */
function official(C, field, h) {
  const byH = C.byHousehold?.[field]?.values;
  const key = `${h.adults}+${h.children}`;
  if (byH && byH[key] != null) return byH[key];
  const byS = C.bySize?.[field]?.values;
  const n = String(householdSize(h));
  if (byS && byS[n] != null) return byS[n];
  return null;
}

/**
 * How much a typical amount for `fields` changes from the household type's
 * own household to this one. `basis`: 'same' (no change), 'official'
 * (country figures by household size) or 'estimate' (OECD scale, or per child).
 */
export function fieldFactor(C, profile, h, fields) {
  const ref = REFERENCE[profile] || REFERENCE.suburban;
  if (h.adults === ref.adults && h.children === ref.children) return { factor: 1, basis: 'same' };
  const list = Array.isArray(fields) ? fields : [fields];
  if (list.some((f) => HOUSING_FIELDS.includes(f))) return { factor: 1, basis: 'same' };
  // Official figures for both households, for every part of the amount
  const target = list.map((f) => official(C, f, h));
  const base = list.map((f) => official(C, f, ref));
  if (target.every((x) => x != null) && base.every((x) => x > 0)) {
    return { factor: target.reduce((a, b) => a + b, 0) / base.reduce((a, b) => a + b, 0), basis: 'official' };
  }
  const kind = SCALE[list[0]];
  if (kind === 'scale') return { factor: equivalence(h) / equivalence(ref), basis: 'estimate' };
  if (kind === 'child') return { factor: h.children / 2, basis: 'estimate', fromFamily: true };
  return { factor: 1, basis: 'same' };
}

const roundMoney = (n) => (n >= 100 ? Math.round(n) : Math.round(n * 100) / 100);

/**
 * Benchmarks (from benchmarkFor) adjusted to the household. `C` is the
 * country's data, `familyRanges` the family-of-four ranges (school fees per
 * child come from them). Adds `estimates` (fields scaled by the OECD scale
 * or per child) and `household`.
 */
export function scaleBenchmarks(B, C, profile, h, familyRanges) {
  const ranges = {};
  const estimates = new Set();
  for (const [field, range] of Object.entries(B.ranges)) {
    const f = fieldFactor(C, profile, h, field);
    const src = f.fromFamily ? familyRanges[field] || range : range;
    ranges[field] = f.basis === 'same' ? range : src.map((x) => roundMoney(x * f.factor));
    if (f.basis === 'estimate') estimates.add(field);
  }
  const thresholds = {};
  for (const [key, value] of Object.entries(B.thresholds)) {
    const fields = THRESHOLD_FIELDS[key];
    if (!fields) { thresholds[key] = value; continue; }
    const f = fieldFactor(C, profile, h, fields);
    thresholds[key] = f.basis === 'same' ? value : roundMoney(value * f.factor);
  }
  return { ...B, ranges, thresholds, estimates, household: h };
}

/**
 * Input fields that don't apply to this household, so the questions leave
 * them out. A box that already has an amount is always kept, so nothing typed
 * is ever hidden (or silently left out of the totals).
 */
export function fieldsNotApplying(state) {
  const out = [];
  const v = state.values || {};
  const h = state.household;
  if (h && h.children === 0 && !(v.school > 0)) out.push('school');
  if (state.housingFree === true && !(v.rent > 0)) out.push('rent');
  return out;
}

/** Once-a-year suggestions that only fit homes with children. */
export const CHILD_PRESETS = ['schoolBooks'];

// ---------------- Wording ----------------
/** "2 adults and 2 children", "8 adults". */
export function whoLabel(h) {
  const adults = t('inputs.household.adultsCount', { count: h.adults });
  if (!h.children) return adults;
  return t('inputs.household.adultsAndChildren', { adults, children: t('inputs.household.childrenCount', { count: h.children }) });
}

/** "a person living alone", "a household of 8 adults": reads after "for" / "typical for". */
export function householdPhrase(h) {
  if (h.adults === 1 && h.children === 0) return t('inputs.household.alone');
  return t('inputs.household.of', { who: whoLabel(h) });
}

/** A monthly amount shared by everyone in the home. */
export const perPerson = (amount, h) => (h && householdSize(h) > 0 ? amount / householdSize(h) : null);
