import { describe, it, expect } from 'vitest';
import { isolateYearRanges, isolateYearRangesPage, isolateYearRangesText } from '../scripts/bidi-years.mjs';

const B = (s) => `<bdi dir="ltr">${s}</bdi>`;

describe('year ranges on right-to-left pages', () => {
  it('wraps year ranges in <bdi dir="ltr">', () => {
    expect(isolateYearRangesText('سوئی گیس کا بل 2026-27: سلیب')).toBe(`سوئی گیس کا بل ${B('2026-27')}: سلیب`);
    expect(isolateYearRangesText('1446-47 ہجری')).toBe(`${B('1446-47')} ہجری`);
    expect(isolateYearRangesText('پلان 2027-2030 (27 جولائی)')).toBe(`پلان ${B('2027-2030')} (27 جولائی)`);
    expect(isolateYearRangesText('سروے 2024-25، اور 2025-26۔')).toBe(`سروے ${B('2024-25')}، اور ${B('2025-26')}۔`);
  });
  it('makes other dashes a plain hyphen inside the range', () => {
    expect(isolateYearRangesText('2026–27')).toBe(B('2026-27'));
  });
  it('leaves dates, phone numbers and other numbers alone', () => {
    for (const s of ['2026-12-26', '10-06-2026', '2026-12', '051-9244360', 'Rs 1,500-3,000', '2026-10']) {
      expect(isolateYearRangesText(s)).toBe(s);
    }
  });
  it('leaves attributes, scripts and existing <bdi> alone', () => {
    const html = '<a href="/AR%202024-25.pdf" title="2024-25">رپورٹ 2024-25</a><script>{"name":"2026-27"}</script><bdi dir="ltr">2026-27</bdi>';
    expect(isolateYearRanges(html)).toBe(`<a href="/AR%202024-25.pdf" title="2024-25">رپورٹ ${B('2024-25')}</a><script>{"name":"2026-27"}</script><bdi dir="ltr">2026-27</bdi>`);
  });
  it('changes only the body, so the title and meta keep plain text', () => {
    const page = '<html dir="rtl"><head><title>بل 2026-27</title><meta content="2026-27"></head><body><h1>بل 2026-27</h1></body></html>';
    expect(isolateYearRangesPage(page)).toBe(`<html dir="rtl"><head><title>بل 2026-27</title><meta content="2026-27"></head><body><h1>بل ${B('2026-27')}</h1></body></html>`);
  });
  it('runs once only', () => {
    const once = isolateYearRanges('<p>بل 2026-27</p>');
    expect(isolateYearRanges(once)).toBe(once);
  });
});
