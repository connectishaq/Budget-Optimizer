# Urdu (ur) translation notes

Pakistani Urdu, written in Nastaliq/Arabic script and shown right-to-left. I used English loan words that people in Pakistan actually say (بل، بجٹ، بونس، سبسکرپشن، کریڈٹ کارڈ، پرسنل لون، ہوم لون، اسکور، بیک اپ، ڈیوائس، سیٹنگز). The tone uses the polite "آپ" form throughout. Numbers, `{placeholders}`, currency codes, brand names and URLs are unchanged. Western digits are kept as in the English.

## Legal text: needs professional review
`privacy.*`, `terms.*` and `layout.footer.disclaimer.*` are translated faithfully but **must be reviewed by a qualified legal translator before launch**. Laws are named in Urdu with the English abbreviation (GDPR, CCPA/CPRA, DPDP, ICO). "standard contractual clauses" also keeps the English term in brackets.

## Grammar built around sentence fragments
- `rules.*.evidence*` are sentence starts that `plan.explain.*` completes. English puts the verb first ("…usually cuts {words}"), but Urdu puts it last. So each Urdu `evidence` ends with "…سے عموماً" ("by doing X, usually"), and `plan.explain.evidence` / `evidenceOfThis` / `interest*` add the verb after `{words}` ("…بچ جاتا ہے"). **If anyone edits one side, check the other side still fits.**
- `profiles.*.group` is in the oblique plural (e.g. "شہر کے کرایہ داروں") because it is always followed by "کے" ("{group} کے عام خرچ"، "{group} کے لیے").
- `payday.dayOfMonth` is "مہینے کی {day}{suffix}". Every `payday.ordinal.*` is " تاریخ", so the result reads "مہینے کی 5 تاریخ". Urdu has no st/nd/rd/th suffixes.
- `historyEngine.alerts.*` is phrased as "{label} میں … اضافہ/کمی", so it works for any label regardless of gender or number. The Singular and Plural variants are therefore identical.
- (fixed) `page.banners.sample_html` and `dashboard.categories.basisIncome` insert the profile name as it is (direct case, e.g. "…گھرانہ کے لیے"). A purist would use the oblique form ("گھرانے"), but that can't be done with a placeholder. It's acceptable but slightly unnatural.
- `inputs.housing.no` and `inputs.subs.rarely` use "دیتا/دیتی" and "کرتا/کرتی" to cover both genders, because first-person verbs in Urdu are gendered.
- `dashboard.split.ofIncome_html`: the tag order is fixed (`{pct}` first, then the text), so it reads "{pct} آمدنی کا". This is understandable but terse.
- `page.growth.extra_html`: the text now comes after the `<span id="fvYears">` (the span itself is unchanged) so the Urdu word order works.

## Plurals
Urdu uses `one` and `other`. English messages that had only `other` (e.g. `calc.health.tip.*`, `months.banners.cap`, `months.stats.sinceCurrencies`, `months.bars.fit`, `backup.openDialog.overflow`) now have both. "سال" (year) and "دن" (day) are the same in singular and plural.

## Word choices and regional alternatives
- Groceries → "راشن" (Pakistan). "سودا سلف" or "گروسری" are also used.
- Fuel → "پیٹرول". In the rules this means a car's fuel bill. Diesel users may prefer "ایندھن".
- Mortgage → "ہوم لون". Rent → "کرایہ".
- Household help → "گھریلو ملازم". The examples in the label are "ماسی، باورچی، ڈرائیور".
- Charity → "خیرات". The `inputs.fields.giving` label also adds "صدقہ اور زکوٰۃ" so it is recognisable in Pakistan.
- Nice-to-haves / wants → "شوق کی چیزیں". Must-pay bills → "لازمی بل".
- Emergency fund → "ایمرجنسی فنڈ" (loan word, widely understood).
- Thermostat, standby, excess and deductible are rare in Pakistan. I kept them as loan words ("تھرموسٹیٹ"، "ایکسیس"، "ڈیڈکٹیبل").
- Brand "Budget Optimizer" → "بجٹ آپٹیمائزر" (transliterated). The full title is "گھریلو بجٹ آپٹیمائزر اور بچت سمیولیٹر". Decide whether the brand should stay in Latin script.
- `format.lakhShort` / `croreShort` use the full words "لاکھ" / "کروڑ", because "L"/"Cr" are not Urdu abbreviations. These are slightly longer.
- The guide (`page.guide.*`) keeps the original $ amounts and °F/°C as instructed. Readers in Pakistan may find the $ amounts odd.

## Longer than English (possible overflow on small buttons)
- `plan.added` "شامل ہو گیا ✓", `plan.notAdded` "شامل نہیں"
- `page.wizard.skip` "سیدھا نتائج پر جائیں"
- `page.inputs.startOverLabel` / `page.wizard.startOver` "نئے سرے سے شروع کریں"
- `reset.startOver.clear` "میرے نمبر صاف کریں"
- `rules.groceriesPlan.title` "کھانوں کی منصوبہ بندی کریں اور اسٹور کا اپنا برانڈ لیں"
- `rules.*.effort.purchase` "کچھ خریدنا ہوگا"

## Phase 6 additions
- `inputs.payFrequency.options.semimonthly` "مہینے میں 2 بار" and `biweekly` "ہر 2 ہفتے": twice-monthly vs fortnightly pay is rare in Pakistan; check they fit the ~140px dropdown ("پندرہ روزہ" is an alternative for biweekly).
- `inputs.payFrequency.fieldLabel.semimonthly` "ہر تنخواہ والے دن ہاتھ میں آنے والی رقم" is much longer than the English; could wrap.
- `inputs.custom.need` / `want` reuse "لازمی بل" / "شوق کی چیزیں" from `dashboard.split`; `help.text.customAmount` quotes them the same way.
- `inputs.typical.approximate` / `dashboard.categories.basisIncomeApprox`: "موٹا اندازہ" for "rough guide"; "اندازاً" is a more formal alternative.
- `countryFields.PK.committee` "کمیٹی / BC کی قسط": "BC" (بیسی) is the Punjab/Karachi term; some say just "کمیٹی". `PK.generatorFuel` UPS upkeep rendered as battery care ("پانی ڈلوانا"), since that's the usual recurring cost.
- `countryFields.IN.chitFund` "چٹ فنڈ / کٹی": Indian terms kept; Pakistani readers know the idea as "کمیٹی". ID `arisan` and NG `ajo/esusu` help texts explain them as "کمیٹی جیسا" for Pakistani readers.
- Foreign proper nouns (DEWA, Empower, Rundfunkbeitrag, condomínio, mutuelle, taxe foncière, IPL, iuran RT/RW, LAWMA, Medicare levy surcharge, Marketplace) are kept in Latin script inside the Urdu; this mixes LTR runs into RTL text.
- `countryFields.SA.dependentFee` "ڈیپنڈنٹ فیس": Pakistanis in KSA also call it "مرافقین فیس" / "فیملی ٹیکس".
- `format.currencies.IDR` "انڈونیشین روپیہ" (rupiah); "روپیا" is a closer transliteration.

## Phase 7 additions (country savings ideas)
- `localTips.*.evidence` follow the `rules.*.evidence` pattern ("…سے عموماً" / "…سے اکثر"), so `plan.explain.*` adds "{words} بچ جاتا ہے" after them.
- `ae-rent-cheques` / `sa-rent-instalments` evidence "…سالانہ کرایے میں سے اکثر" + "اس خرچ کا {words}…" reads slightly doubled ("کرایے" then "اس خرچ"); acceptable, but check in context.
- `gb-council-tax-discount` evidence has no "عموماً" (English "cuts" is definite), like `subsCancelUnused`.
- Rent ideas use the oblique noun "کرایے" (and "پینے کے پانی"، "جنریٹر کے ایندھن"، "خریداری اور اضافی چیزوں"، "جنریٹر اور UPS کے خرچ") because `plan.explain.start` puts "پر" after `{noun}`.
- `pk-protected-slab`: "protected سلیب" kept in Latin as printed on bills/news; some say "محفوظ صارف". "یونٹس" in quotes matches the bill wording.
- `pk-solar-ups`: grid power called "واپڈا کی بجلی" (everyday term even though DISCOMs now bill); "لوڈشیڈنگ" used for load-shedding. Geyser electric element → "بجلی والا راڈ".
- `pk-gas-geyser`: tankless geyser → "انسٹنٹ (بغیر ٹینکی والا) گیزر".
- Foreign terms kept in Latin with a short Urdu gloss in brackets: Salik (ٹول)، rotativo، consignado، bandeira، revolving، pago aplazado، usurious، Grundversorgung، Abschlag، Deutschlandticket، PVPC، potencia، tarif réglementé (TRV)، chèque énergie، loi Hamon، Ofgem، price cap، band، KRL، ojek، galon، PDAM، DISCOM، Aadhaar، MSI/quincena، CFE، DAC، Gas LP، DisCo، Band A، Ejar، open enrollment. Mixed LTR runs in RTL text.
- `id-krl-tj`: "rupiah" rendered as "روپیہ" (as in `format.currencies.IDR`).
- `sa-6000-kwh`: "halalas" → "ہللہ"; "majlis" → "مجلس".
- `sa-bnpl` title quotes "ابھی خریدیں، بعد میں ادا کریں" for buy-now-pay-later; "BNPL" is not widely known in Pakistan.
- Longer than English: `ae-salik-nol.title`, `id-galon-depot.title`, `sa-rent-instalments.title` may wrap on small cards.

## About page
- `about.seo.*` keep the brand "Household Budget Optimizer" in Latin script (as requested), while `about.title` and `about.sections.who.p1` use "بجٹ آپٹیمائزر"; align if the brand decision changes.
- Nav and footer both use "ہمارے بارے میں" (English "About" / "About us").
- `about.toc.standards` "ادارتی اصول" (editorial standards) is formal; "ہمارے اصول" would be plainer.
- `methodology.table.sourceCount` uses "ذریعہ / ذرائع" for sources; "سورس" is a common loan word alternative.
- `about.sections.how.item1_html` utilities as "بجلی، گیس اور پانی".

## Neutral home article
- `page.guide.*` no longer uses $ or °F first; the guide note above about keeping $ amounts is superseded (plain "250"، "46,000"، Celsius first).
- `leak1.fix1_html` "سوئچ والے ایکسٹینشن بورڈ" for switched power strips (everyday Pakistani term).
- (fixed) `leak1.fix2_html` / `wealth.p3` render "heating / air conditioning" as "ہیٹر / اے سی"; "اے سی اتنا ہی زیادہ کر دیں" means raise the AC temperature — could be misread as more cooling.
- `leak4.fix4_html` "زیادہ ایکسیس (ڈیڈکٹیبل)": rare concept in Pakistan, kept as loan words.
- `leak5.body_html` "کسی بھی کرنسی میں 3,000" and "تقریباً 60 ماہانہ" read bare without a currency word, like the English.
- `wealth.p1_html` "منافع دینے والے سیونگز اکاؤنٹ" (profit, as Pakistani banks say) for "pays interest".

## Review pass (2026-10-20)
- AC direction: `rules.utilitiesEfficiency.tips.night` told users to lower the AC temperature (more cooling); now "heater a few degrees lower, AC a few degrees higher". `page.guide.leak1.fix2_html` now says the AC temperature is raised ("درجہ حرارت اتنا ہی بڑھا دیں").
- AC term: ur.json used "AC" 19 times and "اے سی" 5 times; the 5 (`page.guide.leak1.body_html`, `leak1.fix2_html`, `wealth.p3`, `countryFields.AE.chillerFee.help`) now use "AC". (The guides keep "اے سی", consistent within each guide.)
- Must-pay bills: `calc.health.emergency.*` and `help.text.emergency` said "ضروری بلوں"; now "لازمی بلوں" like `goals.emergency.*` and the FAQ.
- "Example budget": "مثالی بجٹ" reads as "ideal budget"; now "نمونے کا بجٹ" in `inputs.toast.sampleLoaded`, `months.toast.sampleNotSaved`, `months.status.sample`, `page.wizard.justLooking_html`, `page.banners.sample_html`; `seo.ogImageAlt` "نمونے کا ایک مہینہ".
- Profile-name grammar: `page.banners.sample_html`, `inputs.toast.sampleLoaded` and `dashboard.categories.basisIncome`/`basisIncomeApprox` reworded so `{profile}` stands alone (after a colon or in brackets) instead of before "کے لیے"/"کے مقابلے میں"; `page.banners.sampleTip_html` (static text) uses the oblique "گھرانے والی مثال".
- English left by mistake, now Urdu (Latin kept in brackets where it is the local term): co-payment (`countryFields.BR.planoSaude.help`), retention → "ریٹینشن", rebates → "رعایتیں (rebates)" (`ca-home-energy-rebates`), money-market → "منی مارکیٹ فنڈ", off-peak → "آف پیک", energy ombudsman → "توانائی کے قومی محتسب (ombudsman)", ride-hailing → "آن لائن ٹیکسی", extras → "ایکسٹراز" (`au-health-cover-review`, as in `countryFields.AU.privateHealth.help`), "ہیٹ" → "ہیٹنگ" (`ca-home-energy-rebates.tips.2`).
- Guides: first-salary-budget used "بلا سوچے خرچ" for impulse spending, now "بے سوچے خریداری" as in the stop-impulse-spending guide and the site; "غیر منصوبہ" → "غیر منصوبہ بند" (stop-impulse-spending ×4, family-grocery-budget ×1); family-grocery-budget "ضرورتوں والے حصے" → "لازمی خرچ والے حصے" (as in the 50/30/20 guide).
- Open questions for a native reviewer are collected in REVIEW_URDU.md at the repo root.

## Legal wording update (2026-11-24): needs native and legal review
Translated from English in one pass, not yet reviewed by a native speaker:
- `contact.faq.ads.q` / `contact.faq.ads.a_html`, `privacy.sections.summary.item4_html`, `privacy.sections.ads.p1`, the opening of `privacy.sections.ads.p2`, `terms.sections.thirdParty.p1`, `about.sections.privacy.p1_html`: the site now says it *may* show ads (none are live yet).
- `privacy.sections.ads.p3`, `privacy.toc.logs`, `privacy.sections.logs.title/p1`, new `privacy.sections.logs.p2`: hosting on Cloudflare and Cloudflare Web Analytics (cookie-free, does not track individuals).
- `privacy.sections.contactData.p2`: Web3Forms and Cloudflare Email Routing are named; messages are kept only as long as needed to reply (no fixed period).
- `privacy.sections.transfers.p1`: Cloudflare and Web3Forms added.
- `terms.sections.law.p1`: governing law is now Pakistan.
- `privacy.seo.description` / `ogDescription`, `privacy.updated_html`, `terms.updated_html` (24 Nov 2026).
Product names (Cloudflare, Cloudflare Web Analytics, Cloudflare Email Routing, Web3Forms, Google AdSense) are left in English.
- Added the same day: `privacy.sections.contactData.p2` and `privacy.sections.transfers.p1` now name Google (Gmail) as the mailbox provider; new `common.legalTranslationNote` ("If it differs from the English version, the English version applies"), shown only on translated Privacy and Terms pages. Have a lawyer check the wording of this clause.
- Pakistan data pass (2026-11-24): the monthly-budget-plan-pakistan guide (twice in the body and FAQ, once in the source title) now says Rs 40,700 is the minimum wage the federal government set for its own employees ("جو وفاقی حکومت نے 2026-27 کے لیے اپنے ملازمین کی کم از کم اجرت مقرر کی ہے"). Needs a native read.
- (2026-11-24) `localTips.pk-protected-slab` title, why, evidence, tips.1, tips.3 reworded to "you may qualify; check your bill" (the 200-unit rule is unconfirmed). Needs a native read.
- (2026-11-24) New: `app.countryNotice.text/change/close` (the home page note "Showing {country} figures in {currency} · Change", shown when the country was guessed from the browser) and `privacy.sections.device.p3` (the site may guess the country from the time zone and language, on the device only). Translated in one pass; needs a native read, and the privacy sentence a legal read.
- (2026-11-24) Home article (`page.guide`): citations added (LBNL standby power, US DOE thermostat and LED, UK HSE Legionella, UK FCA renewal pricing). The 5–10% figure now refers to electricity *use*, not the bill. `leak1.fix4` became `leak1.fix4_html` (water-heater Legionella caveat). `leak4.body_html` drops "insurers rarely reward loyalty" and adds the UK 2022 rule. Estimate labels on the per-meal claim. "Most urges fade" softened. Balance-transfer fee given without a number. `wealth.p2_html` says compounded monthly. Translated in one pass; needs a native read.
- (2026-11-24) Contact form: `contact.form.privacyNote_html` now says messages are kept only as long as needed (matches the Privacy Policy; it still said 12 months). New `contact.status.unconfirmedTitle/unconfirmedText`, shown when the form service answers without confirming the message was sent. Needs a native read.

## Household step and optional steps (2026-12-01): needs native review
Translated from English in one pass, not yet reviewed by a native speaker:
- New: `inputs.groups.household.title`, `inputs.household.*` (counters for adults, children and people who earn, their hints, button labels and counts), `inputs.subtitle.notSet`, `inputs.groups.family.blurbNoChildren`, `inputs.typical.scaled`, `inputs.fields.income.helpEarners`.
- New: `wizard.steps.0.title/sub` ("Who lives in your home?"), `wizard.optional`, `wizard.skipStep`, `wizard.needed_html`, `page.wizard.steps.household_html`; the other `page.wizard.steps.*` dots are renumbered 2–6.
- New: `dashboard.summary.household.*` (the summary sentence that starts "For a household of 8 adults…"), `dashboard.perPerson.*`, `dashboard.categories.basisHousehold/typicalFor/typicalAbove/estimate`.
- New: `page.faq.q9/a9` and `seo.faq.q9/a9` ("Which steps do I need to fill in?"); changed `seo.app.featureList[0]`.
- Changed: `inputs.fields.income.help` and `wizard.steps.1.sub` now say income is the combined take-home pay of everyone who earns.
- Removed: `page.wizard.skip` (the top "Skip to results" link; "See my results" uses `wizard.seeResults`) and `page.inputs.who`.
- `inputs.household.of` and `inputs.household.alone` are dropped into sentences after "for" / "typical for" (`inputs.typical.tip`, `inputs.typical.higher`, `plan.limits.reason.*`, `rules.*.why`) as `{group}`, and into the summary as `{who}`. Please check they read naturally in each of those places.
- `inputs.household.of` is "گھرانے ({who})" (oblique, before "کے لیے") with the counts in brackets; `inputs.household.alone` is also oblique ("اکیلے رہنے والے فرد"). A reviewer may prefer "8 بالغ افراد پر مشتمل گھرانے".
- New: `methodology.toc.household`, `methodology.sections.household.title/p1–p4` (how typical amounts are scaled to the household, the OECD-modified equivalence scale and the official sources by household size).
- (2026-12-01) New: `inputs.typical.rentNote` (rent isn't scaled to the household), and a new last sentence in `methodology.sections.household.p3`. Needs a native read.
- (2026-12-01) Budget style and savings amounts: needs native review. New: `inputs.household.styleLine_html`, `styleChange`, `styleHide`, `styleAuto`, `styles.alone/couple/family/shared` (the line under the household counters, "Budget style: Shared or large household · Change"), `plan.saveAmount` ("Save {amount}" on each savings idea and each bill in the bill-by-bill plan; `{amount}` already includes "/month"). Changed: `page.inputs.householdType` (now "Budget style") and `help.text.profile`. Check that the verb in `plan.saveAmount` reads naturally before an amount like "Rs 3,000/month".
- (2026-12-01) New first FAQ in the Urdu guides `pay-off-credit-card-debt` ("کریڈٹ کارڈ کا قرض کیسے اتاروں؟") and `emergency-fund` ("ایمرجنسی فنڈ میں کتنی رقم ہونی چاہیے؟"), added to match new English FAQs. Translated in one pass; needs a native read. The English versions also gained a new opening paragraph and a renamed H2 with US figures (Federal Reserve); the Urdu guides keep their own opening, as those US figures don't fit a Pakistani reader.
- (2026-12-01) Urdu guide `emergency-fund`: section 2's opening sentence and the first FAQ answer now attribute "three to six months" to MoneyHelper (UK) and three months to Moneysmart (Australia) instead of "بہت سے مالی ماہرین". Names kept in Latin script in brackets. Needs a native read.
