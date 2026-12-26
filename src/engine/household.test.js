import { describe, it, expect, beforeAll } from 'vitest';
import {
  normalizeHousehold, equivalence, profileFor, fieldsNotApplying, fieldFactor, perPerson,
  householdPhrase, whoLabel, shownHousehold, householdStyle, STYLE_PROFILE, autoHousehold
} from './household.js';
import { benchmarkFor, groupLabel } from './profiles.js';
import { computeBudget } from './calculate.js';
import { countryData, loadCountry } from './countries.js';
import { normalizeState, defaultState } from '../state.js';
import { plainSummary } from '../ui/dashboard.js';

beforeAll(() => Promise.all(['US', 'GB', 'PK'].map(loadCountry)));

const ONE = { adults: 1, children: 0, earners: 1 };
const TWO = { adults: 2, children: 0, earners: 2 };
const FAMILY = { adults: 2, children: 2, earners: 2 };
const EIGHT = { adults: 8, children: 0, earners: 4 };

const budget = (household, over = {}) => ({
  ...defaultState(),
  country: 'US',
  currency: 'USD',
  profile: household ? profileFor(household) : 'suburban',
  household,
  values: { income: 6000, rent: 1800, groceries: 900, electricity: 200, dining: 300, school: 0 },
  ...over
});

// Plain view for sentences: whole dollars, monthly
const view = { m: (n) => `$${Math.round(n).toLocaleString('en-US')}`, s: (n) => `$${Math.round(n).toLocaleString('en-US')}`, f: 1 };

describe('household: counting people', () => {
  it('uses the OECD-modified equivalence scale', () => {
    expect(equivalence(ONE)).toBe(1);
    expect(equivalence(TWO)).toBe(1.5);
    expect(equivalence(FAMILY)).toBeCloseTo(2.1);
    expect(equivalence(EIGHT)).toBe(4.5);
  });

  it('picks the closest household type', () => {
    expect(profileFor(ONE)).toBe('single');
    expect(profileFor(TWO)).toBe('youngpro');
    expect(profileFor(FAMILY)).toBe('suburban');
    expect(profileFor(EIGHT)).toBe('youngpro');
  });

  it('names a budget style that fits any household, backed by an existing profile', () => {
    const cases = [
      [ONE, 'alone', 'single'], [TWO, 'couple', 'youngpro'], [FAMILY, 'family', 'suburban'],
      [{ adults: 1, children: 2 }, 'family', 'suburban'], [{ adults: 3, children: 0 }, 'shared', 'youngpro'],
      [{ adults: 6, children: 0 }, 'shared', 'youngpro'], [EIGHT, 'shared', 'youngpro']
    ];
    for (const [h, style, profile] of cases) {
      expect(householdStyle(h)).toBe(style);
      expect(STYLE_PROFILE[style]).toBe(profile);
      expect(profileFor(h)).toBe(profile);
    }
  });

  it('cleans untrusted values and treats anything unusable as unknown', () => {
    expect(normalizeHousehold(null)).toBeNull();
    expect(normalizeHousehold({})).toBeNull();
    expect(normalizeHousehold({ adults: 0 })).toBeNull();
    expect(normalizeHousehold({ adults: 99 })).toBeNull();
    expect(normalizeHousehold({ adults: '2', children: 'x' })).toEqual({ adults: 2, children: 0, earners: null });
    // More earners than people can't happen
    expect(normalizeHousehold({ adults: 2, children: 1, earners: 9 })).toEqual({ adults: 2, children: 1, earners: null });
    expect(normalizeHousehold(EIGHT)).toEqual(EIGHT);
  });

  it('shares totals per person', () => {
    expect(perPerson(60000, EIGHT)).toBe(7500);
    expect(perPerson(4000, FAMILY)).toBe(1000);
    expect(perPerson(4000, ONE)).toBe(4000);
    expect(perPerson(4000, null)).toBeNull();
  });

  it('starts a new budget at one adult, an older one at its household type', () => {
    expect(shownHousehold({ household: null, profile: 'suburban' }, true)).toEqual({ adults: 1, children: 0, earners: null });
    expect(shownHousehold({ household: null, profile: 'suburban' }, false)).toEqual({ adults: 2, children: 2, earners: null });
    expect(shownHousehold({ household: EIGHT, profile: 'youngpro' }, false)).toBe(EIGHT);
  });
});

describe('household: typical amounts', () => {
  it('1 adult, 2 adults and 2 adults + 2 children keep their household type\'s own figures', () => {
    const C = countryData('US');
    expect(benchmarkFor('US', 'single', 0, ONE).ranges).toEqual(C.profiles.single.ranges);
    expect(benchmarkFor('US', 'youngpro', 0, TWO).ranges).toEqual(C.profiles.youngpro.ranges);
    expect(benchmarkFor('US', 'suburban', 0, FAMILY).ranges).toEqual(C.profiles.suburban.ranges);
    expect(benchmarkFor('US', 'suburban', 0, FAMILY).estimates.size).toBe(0);
  });

  it('8 adults: scaled from the couple by the OECD scale (4.5 / 1.5 = 3), marked as estimates', () => {
    const C = countryData('US');
    const B = benchmarkFor('US', 'youngpro', 0, EIGHT);
    const [lo, hi] = C.profiles.youngpro.ranges.groceries;
    expect(B.ranges.groceries).toEqual([lo * 3, hi * 3]);
    expect(B.estimates.has('groceries')).toBe(true);
    // One per home: not scaled
    expect(B.ranges.carIns).toEqual(C.profiles.youngpro.ranges.carIns);
    expect(B.estimates.has('carIns')).toBe(false);
    expect(B.thresholds.diningFloor).toBe(C.profiles.youngpro.thresholds.diningFloor * 3);
  });

  it('uses official figures by household size where the country has them (US groceries, 3 people)', () => {
    const C = countryData('US');
    const three = { adults: 2, children: 1, earners: null };
    const f = fieldFactor(C, 'suburban', three, 'groceries');
    expect(f.basis).toBe('official');
    expect(f.factor).toBeCloseTo(644 / 743);
    expect(benchmarkFor('US', 'suburban', 0, three).estimates.has('groceries')).toBe(false);
    // From one person to two: BLS electricity $105 -> $162
    expect(fieldFactor(C, 'single', TWO, 'electricity')).toEqual({ factor: 162 / 105, basis: 'official' });
  });

  it('uses UK figures by household make-up (ONS groceries)', () => {
    const f = fieldFactor(countryData('GB'), 'suburban', { adults: 2, children: 1 }, 'groceries');
    expect(f.basis).toBe('official');
    expect(f.factor).toBeCloseTo(353.6 / 425.97);
  });

  it('never scales rent or mortgage and other housing costs', () => {
    const C = countryData('US');
    for (const [profile, h] of [['single', ONE], ['youngpro', TWO], ['suburban', FAMILY], ['youngpro', EIGHT], ['suburban', { adults: 6, children: 4 }]]) {
      const B = benchmarkFor('US', profile, 6000, h);
      expect(B.ranges.rent).toEqual(C.profiles[profile].ranges.rent);
      expect(B.ranges.homeIns).toEqual(C.profiles[profile].ranges.homeIns);
      expect(B.estimates.has('rent')).toBe(false);
    }
  });

  it('scales school fees by the number of children', () => {
    const C = countryData('US');
    const [lo, hi] = C.profiles.suburban.ranges.school;
    expect(benchmarkFor('US', 'suburban', 0, { adults: 2, children: 4 }).ranges.school).toEqual([lo * 2, hi * 2]);
    expect(benchmarkFor('US', 'youngpro', 0, EIGHT).ranges.school).toEqual([0, 0]);
  });

  it('says who "typical" means', () => {
    expect(groupLabel({ household: EIGHT, profile: 'youngpro' })).toBe('a household of 8 adults');
    expect(groupLabel({ household: FAMILY, profile: 'suburban' })).toBe('a household of 2 adults and 2 children');
    expect(groupLabel({ household: ONE, profile: 'single' })).toBe('a person living alone');
    expect(groupLabel({ household: null, profile: 'suburban' })).toBe('families');
  });
});

describe('household: questions that apply', () => {
  it('leaves out school fees without children, unless an amount is already there', () => {
    expect(fieldsNotApplying(budget(ONE))).toEqual(['school']);
    expect(fieldsNotApplying(budget(TWO))).toEqual(['school']);
    expect(fieldsNotApplying(budget(EIGHT))).toEqual(['school']);
    expect(fieldsNotApplying(budget(FAMILY))).toEqual([]);
    expect(fieldsNotApplying(budget(ONE, { values: { school: 300 } }))).toEqual([]);
  });

  it('leaves out rent or mortgage for a home owned outright', () => {
    expect(fieldsNotApplying(budget(FAMILY, { housingFree: true, values: {} }))).toEqual(['rent']);
    expect(fieldsNotApplying(budget(FAMILY, { housingFree: false, values: {} }))).toEqual([]);
  });

  it('asks everything when the household is unknown', () => {
    expect(fieldsNotApplying(budget(null))).toEqual([]);
  });
});

describe('household: results', () => {
  it('mentions the household in the summary sentence', () => {
    for (const [h, who] of [[ONE, 'For a person living alone'], [TWO, 'For a household of 2 adults'], [FAMILY, 'For a household of 2 adults and 2 children'], [EIGHT, 'For a household of 8 adults']]) {
      const s = budget(h);
      const text = plainSummary(computeBudget(s), view, s.household);
      expect(text.startsWith(`${who}, you earn $6,000 and spend`)).toBe(true);
    }
    const unknown = budget(null);
    expect(plainSummary(computeBudget(unknown), view, null).startsWith('You earn $6,000')).toBe(true);
  });

  it('labels households in words', () => {
    expect(whoLabel(ONE)).toBe('1 adult');
    expect(whoLabel({ adults: 1, children: 1 })).toBe('1 adult and 1 child');
    expect(householdPhrase(EIGHT)).toBe('a household of 8 adults');
  });

  it('compares bills with typical amounts for the same household size', () => {
    // $900 of groceries: well above typical for one person, within it for eight adults
    expect(benchmarkFor('US', 'youngpro', 6000, EIGHT).ranges.groceries[1]).toBeGreaterThan(900);
    expect(benchmarkFor('US', 'single', 6000, ONE).ranges.groceries[1]).toBeLessThan(900);
    // Savings ideas that compare with "typical" name the household
    const why = computeBudget(budget(ONE, { values: { income: 6000, electricity: 400, waterGas: 200 } })).plan.map((p) => p.why).join(' ');
    expect(why).toContain('a person living alone');
  });
});

describe('household: saved budgets and share links', () => {
  it('treats a budget saved before the question as unknown and calculates exactly as before', () => {
    const old = { profile: 'suburban', country: 'US', currency: 'USD', values: { income: 6000, groceries: 900, school: 400 }, ui: { mode: 'results', step: 2 } };
    const s = normalizeState(old);
    expect(s.household).toBeNull();
    expect(s.ui.step).toBe(2);
    const before = computeBudget({ ...s, household: undefined });
    const after = computeBudget(s);
    expect(after.savings).toBeCloseTo(before.savings);
    expect(after.plan.map((p) => p.id)).toEqual(before.plan.map((p) => p.id));
    expect(fieldsNotApplying(s)).toEqual([]);
  });

  it('keeps the household through a save or share link', () => {
    const s = normalizeState(JSON.parse(JSON.stringify(budget(EIGHT))));
    expect(s.household).toEqual(EIGHT);
  });

  it('starts new budgets on the household step', () => {
    expect(defaultState().ui.step).toBe(0);
    expect(normalizeState({ ui: { step: 0 } }).ui.step).toBe(0);
  });
});

describe('household: budget style before earners are set', () => {
  it('picks the style from adults and children alone when earners is unset', () => {
    // New budget: nothing tapped yet, the default type is the family of four
    const fresh = { household: null, profile: 'suburban' };
    expect(householdStyle(autoHousehold(fresh, true))).toBe('alone');
    // Counters tapped, earners still unset (–)
    const cases = [
      [{ adults: 1, children: 0, earners: null }, 'alone'],
      [{ adults: 2, children: 0, earners: null }, 'couple'],
      [{ adults: 1, children: 2, earners: null }, 'family'],
      [{ adults: 3, children: 0, earners: null }, 'shared']
    ];
    for (const [h, style] of cases) {
      const st = { household: h, profile: profileFor(h) };
      expect(householdStyle(autoHousehold(st, false))).toBe(style);
      // Adding an earner doesn't change it
      expect(householdStyle({ ...h, earners: 1 })).toBe(style);
    }
  });
  it('keeps a style picked by hand, and an old budget its type', () => {
    expect(autoHousehold({ household: { adults: 1, children: 0, earners: null }, profile: 'suburban' }, false)).toBeNull();
    expect(autoHousehold({ household: null, profile: 'suburban' }, false)).toBeNull();
  });
});
