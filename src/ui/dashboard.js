// Results: the plain summary sentence and three numbers, budget health,
// how the money is split, spending by category, banners and the phone bar.
// Everything is plain HTML bars, so no chart library is needed here.

import { hasData } from '../state.js';
import { PROFILES, benchmarkFor } from '../engine/profiles.js';
import { pct } from '../utils/format.js';
import { $, esc, icon, setText, setHTML, setAttr, setMoney, animateNumber } from './dom.js';
import { t } from '../i18n/index.js';
import { withSign } from '../utils/format.js';
import { canSave } from '../engine/calculate.js';
import { householdPhrase, householdSize, perPerson, fieldsNotApplying } from '../engine/household.js';

// Validated categorical palette (needs / wants / savings); legend text carries identity too
const SPLIT_COLORS = { needs: '#475569', wants: '#d97706', savings: '#047857' };
const TONE = {
  good: { bar: 'bg-emerald-600', text: 'text-emerald-700 dark:text-emerald-400', pill: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' },
  look: { bar: 'bg-amber-500', text: 'text-amber-700 dark:text-amber-400', pill: 'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300' },
  bad: { bar: 'bg-rose-600', text: 'text-rose-700 dark:text-rose-400', pill: 'bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-300' }
};
const CATEGORY_ICON = { housing: 'home', utilities: 'bolt', transport: 'car', family: 'cart', care: 'heart-pulse', yearly: 'calendar', debt: 'card', subscriptions: 'repeat' };
// Same cut-offs as the score labels: 60+ Good/Excellent, 40–59 Okay, under 40 Needs attention
const toneFor = (ratio) => (ratio >= 0.6 ? TONE.good : ratio >= 0.4 ? TONE.look : TONE.bad);

/**
 * "You earn X and spend Y. By following 2 easy tips, you could save an extra Z every month."
 * With a known `household`: "For a household of 8 adults, you earn X and spend Y…"
 */
export function plainSummary(result, view, household = null) {
  const { income, spend } = result.totals;
  const committed = result.plan.filter((p) => p.committed && p.kind === 'cash' && p.monthly > 0);
  // Switched-on spending limits are part of the plan too
  const limits = (result.balance?.lines || []).filter((l) => l.committed).length;
  const n = committed.length + limits;
  const allEasy = n > 0 && !limits && committed.every((p) => p.effort === 'Easy');
  const tips = t(allEasy ? 'dashboard.summary.easyTips' : 'dashboard.summary.tips', { count: n });
  const per = view.f === 12 ? 'year' : 'month';
  // With no ideas switched on, the big number is 0, so say what is already left over
  const save = n
    ? t(`dashboard.summary.save.${per}`, { tips, amount: view.s(result.savings) })
    : income > spend ? t('dashboard.summary.noTipsLeft', { left: view.m(income - spend) }) : t('dashboard.summary.noTips');
  const base = household ? 'dashboard.summary.household' : 'dashboard.summary';
  const who = household ? householdPhrase(household) : '';
  if (!(income > 0)) return `${t(`${base}.spendOnly.${per}`, { spend: view.m(spend), who })} ${save}`;
  if (spend > income) return `${t(`${base}.overspend.${per}`, { income: view.m(income), spend: view.m(spend), gap: view.m(spend - income), who })} ${save}`;
  return `${t(`${base}.earnSpend.${per}`, { income: view.m(income), spend: view.m(spend), who })} ${save}`;
}

/** The headline label: money you could save, extra from ideas (no income yet), or how much you're short. */
function canSaveLabel(result) {
  const amount = canSave(result);
  if (!(result.totals.income > 0)) return t('dashboard.headline.extra');
  return amount < 0 ? t('dashboard.headline.short') : t('dashboard.headline.save');
}

/** "$4,800 a month · $1,200 per person" (empty while the household isn't known, or for one person). */
function perPersonLine(amount, household, view) {
  const each = perPerson(amount, household);
  if (each == null || !(amount > 0) || householdSize(household) < 2) return '';
  return t(`dashboard.perPerson.${view.f === 12 ? 'year' : 'month'}`, { total: view.m(amount), each: view.m(each) });
}

function renderSummary(state, result, view) {
  const { totals, savings, optimized } = result;
  // The headline is what's left after bills plus the ideas' savings (the receipt's
  // "Left with your plan"), so a budget that already works never shows a bare 0
  const headline = Math.abs(canSave(result));
  setText($('sumLabel'), canSaveLabel(result));
  animateNumber($('sumCurrent'), totals.spend * view.f, (n) => view.raw(n));
  animateNumber($('sumOptimized'), optimized * view.f, (n) => view.rawS(n));
  animateNumber($('sumMonthly'), headline, (n) => view.raw(n));
  setAttr($('sumCurrent'), 'title', view.full(totals.spend * view.f));
  setAttr($('sumOptimized'), 'title', view.full(optimized * view.f));
  setAttr($('sumMonthly'), 'title', view.full(headline));
  setMoney($('sumAnnual'), view.raw(headline * 12), view.full(headline * 12));
  const per = view.f === 12 ? 'year' : 'month';
  setText($('sumOptimizedSub'), totals.spend > 0 && savings > 0 ? t(`dashboard.optimizedSub.less.${per}`, { pct: pct(savings / totals.spend, 1) }) : t(`dashboard.optimizedSub.plain.${per}`));
  $('optBar').style.width = `${totals.spend > 0 ? Math.max(2, (optimized / totals.spend) * 100) : 100}%`;
  renderReceipt(result, view);
  $('interestNote').hidden = !(result.interestAvoided > 0);
  if (result.interestAvoided > 0) setHTML($('interestAmount'), `${view.tag(view.s(result.interestAvoided), result.interestAvoided * view.f)}${view.per}`);
  setText($('plainSummary'), plainSummary(result, view, state.household));
  // Per-person amounts next to the totals, for a known household
  const h = state.household;
  setText($('sumCurrentSub'), perPersonLine(totals.spend, h, view));
  const each = (n) => (householdSize(h) > 1 && n > 0 ? t('dashboard.perPerson.each', { each: view.m(perPerson(n, h)) }) : '');
  setText($('rcIncomeEach'), each(totals.income));
  setText($('rcBillsEach'), each(totals.spend));
}

/**
 * The till receipt's labels and amounts ([shown, exact] pairs): income − bills
 * = left over, + plan savings = left with your plan. No DOM, so the build uses
 * it too for the example figures in the static HTML (src/prerender-figures.js).
 */
export function receiptFigures(result, view) {
  const { income, spend, pay, extrasMonthly } = result.totals;
  const left = income - spend;
  // With bonuses, show take-home pay and the bonuses' monthly share separately
  const split = extrasMonthly > 0;
  const first = split ? pay : income;
  const total = left + result.savings;
  return {
    periodWord: view.periodWord,
    incomeLabel: split ? t('dashboard.receipt.takeHome') : t('dashboard.receipt.income'),
    income: [first > 0 ? view.m(first) : split ? view.m(0) : t('dashboard.receipt.notAdded'), first > 0 ? view.full(first * view.f) : ''],
    extras: split ? [withSign('+', view.m(extrasMonthly)), withSign('+', view.full(extrasMonthly * view.f))] : null,
    bills: [withSign('−', view.m(spend)), withSign('−', view.full(spend * view.f))],
    leftLabel: left < 0 && income > 0 ? t('dashboard.receipt.shortBy') : t('dashboard.receipt.leftOver'),
    left: [income > 0 ? view.m(Math.abs(left)) : '–', income > 0 ? view.full(Math.abs(left) * view.f) : ''],
    leftClass: `tabular-nums ${left < 0 && income > 0 ? 'font-semibold text-rose-700 dark:text-rose-400' : ''}`,
    plan: [withSign('+', view.s(result.savings)), withSign('+', view.full(result.savings * view.f))],
    total: [income > 0 ? withSign(total < 0 ? '−' : '', view.m(Math.abs(total))) : '–', income > 0 ? view.full(total * view.f) : ''],
    note: income > 0
      ? (total >= 0 ? t('dashboard.receipt.noteLeft') : t('dashboard.receipt.noteShort'))
      : t('dashboard.receipt.noteNoIncome')
  };
}

function renderReceipt(result, view) {
  const r = receiptFigures(result, view);
  document.querySelectorAll('[data-period-word]').forEach((el) => setText(el, r.periodWord));
  const put = (id, [text, exact]) => setMoney($(id), text, exact);
  setText($('rcIncomeLabel'), r.incomeLabel);
  put('rcIncome', r.income);
  $('rcExtrasRow').hidden = !r.extras;
  if (r.extras) put('rcExtras', r.extras);
  put('rcBills', r.bills);
  setText($('rcLeftLabel'), r.leftLabel);
  put('rcLeft', r.left);
  $('rcLeft').className = r.leftClass;
  put('rcPlan', r.plan);
  put('rcTotal', r.total);
  setText($('rcNote'), r.note);
}

function renderBanners(state, result, view) {
  const { income, spend } = result.totals;
  const over = income > 0 && spend > income;
  $('overBanner').hidden = !over;
  if (over) {
    const gap = spend - income;
    const after = income - result.optimized;
    setHTML($('overText'), after >= 0
      ? t('dashboard.over.fixed_html', { gap: esc(view.m(gap)), left: esc(view.s(after)), per: view.per })
      : t('dashboard.over.stillShort_html', { gap: esc(view.m(gap)), left: esc(view.s(-after)), per: view.per }));
  }
  $('incomeBanner').hidden = !(hasData(state) && !(income > 0));
  $('sampleBanner').hidden = !state.ui.sample;
  setText($('sampleProfile'), PROFILES[state.profile].name);
  // Only the family example fills in everything; point people to it from the others
  $('sampleTip').hidden = !state.ui.sample || state.profile === 'suburban';
  const empty = !hasData(state);
  $('emptyState').hidden = !empty;
  $('dashboard').hidden = empty;
}

/** Label + value on top, a bar (with an optional target marker) and one plain note below. */
function meterRow({ lead, value, fill, fillColor = '', fillClass = '', marker = null, markerTitle = '', note = '', noteClass = 'muted' }) {
  return `<div class="flex items-baseline justify-between gap-3 text-sm">
      <span class="flex min-w-0 items-center gap-2 font-medium text-slate-900 dark:text-white">${lead}</span>
      <span class="shrink-0 whitespace-nowrap tabular-nums">${value}</span>
    </div>
    <div class="relative mt-2 h-2 rounded-full bg-slate-100 dark:bg-slate-800">
      <div class="h-full rounded-full ${fillClass}" style="width:${Math.max(0, Math.min(100, fill))}%${fillColor ? `;background:${fillColor}` : ''}"></div>
      ${marker == null ? '' : `<span class="absolute -top-1 h-4 w-0.5 rounded-full bg-slate-900 dark:bg-white" style="inset-inline-start:${Math.min(100, marker)}%" title="${esc(markerTitle)}"></span>`}
    </div>
    ${note ? `<p class="mt-1.5 text-xs ${noteClass}">${note}</p>` : ''}`;
}

/** Budget health's score, label pill, tip and breakdown as markup (no DOM; the build uses it too). */
export function healthMarkup(h) {
  const tone = toneFor(h.score / 100);
  // The one thing to do next, as a callout rather than another line of body text
  const perfect = h.parts.every((p) => p.earned >= p.max);
  return {
    score: String(Math.round(h.score)),
    label: h.label,
    labelClass: `ms-1 rounded-full px-2.5 py-0.5 text-sm font-medium ${tone.pill}`,
    tipHtml: `${icon(perfect ? 'check-circle' : 'lightbulb', 'icon-sm mt-0.5 shrink-0')}<span>${esc(h.tip)}</span>`,
    tipClass: `mt-4 flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm ${perfect
      ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200'
      : 'bg-amber-50 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200'}`,
    partsHtml: h.parts.map((p) => {
      const ratio = p.earned / p.max;
      const t = toneFor(ratio);
      return `<li class="py-3 first:pt-0 last:pb-0">${meterRow({
        lead: `${icon(ratio >= 0.6 ? 'check-circle' : 'alert', `icon-sm shrink-0 ${t.text}`)}${esc(p.label)}`,
        value: `<span class="font-semibold ${t.text}">${Math.round(p.earned)}</span><span class="muted"> / ${p.max}</span>`,
        fill: ratio * 100, fillClass: t.bar, note: esc(p.text)
      })}</li>`;
    }).join('')
  };
}

function renderHealth(result) {
  const h = result.health;
  $('healthEmpty').hidden = !!h;
  $('healthBody').hidden = !h;
  if (!h) return;
  const m = healthMarkup(h);
  animateNumber($('healthScore'), h.score, (n) => String(Math.round(n)));
  setText($('healthLabel'), m.label);
  $('healthLabel').className = m.labelClass;
  setHTML($('healthTip'), m.tipHtml);
  $('healthTip').className = m.tipClass;
  setHTML($('healthParts'), m.partsHtml);
}

function renderSplit(result, view) {
  const s = result.split;
  $('splitEmpty').hidden = !!s;
  $('splitBody').hidden = !s;
  if (!s) return;
  const ROWS = [
    { key: 'needs', label: t('dashboard.split.needs'), target: 50 },
    { key: 'wants', label: t('dashboard.split.wants'), target: 30 },
    { key: 'savings', label: t('dashboard.split.savings'), target: 20 }
  ];
  setHTML($('splitRows'), ROWS.map(({ key, label, target }) => {
    const gap = s.diffs[key]; // > 0 means over the guideline (or, for savings, short of it)
    const off = gap > 0;
    const note = !off
      ? t('dashboard.split.within', { icon: icon('check', 'icon-sm -mt-0.5 inline'), target })
      : key === 'savings'
        ? t('dashboard.split.short', { amount: esc(view.s(gap)), per: view.per, target })
        : t('dashboard.split.over', { amount: esc(view.s(gap)), per: view.per, target });
    return `<li>${meterRow({
      lead: `<span class="h-2.5 w-2.5 shrink-0 rounded-sm" style="background:${SPLIT_COLORS[key]}"></span>${label}`,
      value: t('dashboard.split.ofIncome_html', { pct: pct(s.share[key]) }),
      fill: s.share[key] * 100, fillColor: SPLIT_COLORS[key],
      marker: target, markerTitle: t('dashboard.split.guideline', { target }),
      note, noteClass: off ? 'text-amber-700 dark:text-amber-400' : 'text-emerald-700 dark:text-emerald-400'
    })}</li>`;
  }).join(''));
}

function renderCategories(state, result, view) {
  const { categories, income, spend } = result.totals;
  const denom = income > 0 ? income : spend || 1;
  const h = state.household;
  const B = benchmarkFor(state.country, state.profile, income, h);
  $('categoryLegend').hidden = !(income > 0);
  const basis = income > 0
    ? t(B.approximate ? 'dashboard.categories.basisIncomeApprox' : 'dashboard.categories.basisIncome', { profile: PROFILES[state.profile].name })
    : t('dashboard.categories.basisSpend');
  // A known household also gets typical amounts for its own size, per category
  setText($('categoryBasis'), h && income > 0 ? t('dashboard.categories.basisHousehold', { who: householdPhrase(h) }) : basis);
  const typical = h ? typicalByCategory(state, B, categories) : {};
  // Biggest first; empty categories go in one line at the end instead of a row each
  const used = categories.filter((c) => c.amount > 0).sort((a, b) => b.amount - a.amount);
  const unused = categories.filter((c) => !(c.amount > 0));
  const maxShare = Math.max(...used.map((c) => Math.max(c.amount / denom, income > 0 ? c.benchmark : 0)), 0.01);
  setHTML($('categoryBars'), used.map((c) => {
    const share = c.amount / denom;
    const over = income > 0 && c.over;
    const usual = typical[c.key];
    const above = usual && usual.max > 0 && c.amount > usual.max;
    const usualNote = usual
      ? t(above ? 'dashboard.categories.typicalAbove' : 'dashboard.categories.typicalFor', { min: view.m(usual.min), max: view.m(usual.max) })
        + (usual.estimate ? ` ${t('dashboard.categories.estimate')}` : '')
        // Housing isn't scaled to the household, so say why
        + (c.key === 'housing' ? `. ${t('inputs.typical.rentNote')}` : '')
      : '';
    const incomeNote = over ? t('dashboard.categories.higher', { pct: pct(c.benchmark) }) : '';
    return `<li>${meterRow({
      lead: `${icon(CATEGORY_ICON[c.key], 'icon-sm shrink-0 text-slate-400')}<span class="truncate">${esc(c.label)}</span>`,
      value: `<span class="font-semibold text-slate-900 dark:text-white">${view.tag(view.m(c.amount), c.amount * view.f)}</span> <span class="muted">· ${pct(share)}</span>`,
      fill: (share / maxShare) * 100, fillClass: over ? 'bg-amber-500' : 'bg-slate-500 dark:bg-slate-400',
      marker: income > 0 ? (c.benchmark / maxShare) * 100 : null, markerTitle: t('dashboard.categories.typical', { pct: pct(c.benchmark) }),
      note: [incomeNote, usualNote].filter(Boolean).map(esc).join(' · '),
      noteClass: over || above ? 'text-amber-700 dark:text-amber-400' : 'muted'
    })}</li>`;
  }).join(''));
  $('categoryEmpty').hidden = !unused.length;
  setText($('categoryEmpty'), unused.length ? t('dashboard.categories.nothingFor', { list: unused.map((c) => c.label).join(', ') }) : '');
}

/**
 * Typical monthly amount for each bill category for this household: the sum
 * of its bills' typical ranges (scaled to the household), leaving out bills
 * that don't apply. `estimate` when any part was scaled without official figures.
 */
function typicalByCategory(state, B, categories) {
  const skip = new Set(fieldsNotApplying(state));
  const out = {};
  for (const c of categories) {
    if (!c.fields) continue;
    const fields = c.fields.filter((f) => !skip.has(f) && B.ranges[f]);
    if (!fields.length) continue;
    const min = fields.reduce((a, f) => a + B.ranges[f][0], 0);
    const max = fields.reduce((a, f) => a + B.ranges[f][1], 0);
    if (max > 0) out[c.key] = { min, max, estimate: B.approximate || fields.some((f) => B.estimates.has(f)) };
  }
  return out;
}

function renderMobileBar(state, result, view) {
  const bar = $('mobileBar');
  const amount = canSave(result);
  const show = amount > 0 && state.ui.mode === 'results';
  bar.classList.toggle('translate-y-[150%]', !show);
  bar.setAttribute('aria-hidden', String(!show));
  bar.querySelectorAll('a').forEach((a) => (a.tabIndex = show ? 0 : -1));
  setMoney($('mbAmount'), view.m(amount), view.full(amount * view.f));
  setText($('mbPer'), view.per);
  setText($('mbLabel'), view.f === 12 ? t('dashboard.mobile.saveYear') : t('dashboard.mobile.saveMonth'));
}

export function renderDashboard(state, result, view) {
  // The static HTML's results are an example budget, marked "Example" by the
  // build (scripts/prerender-locales.mjs, fillFigures); real figures replace them
  document.querySelectorAll('[data-example-badge]').forEach((el) => el.remove());
  renderBanners(state, result, view);
  renderSummary(state, result, view);
  renderHealth(result);
  renderSplit(result, view);
  renderCategories(state, result, view);
  renderMobileBar(state, result, view);
}
