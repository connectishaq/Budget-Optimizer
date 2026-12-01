# Hindi (hi) translation notes

Source: English snapshot `en-snapshot-p1.json` (1,507 messages). Market: India. Everyday Hindi in
Devanagari, using the English loan words people actually say (EMI, बिल, बजट, लोन, क्रेडिट कार्ड,
सब्सक्रिप्शन, बैकअप, सेव, ऐप). Polite "आप" form throughout, with imperative "-एँ" ("जोड़ें", "देखें").

## Updated to the current en.json
These 9 messages changed in en.json after the snapshot was taken. hi.json follows the **new** English
so `npm run i18n:check` has no placeholder errors: `inputs.debts.aprCapped` ({max}),
`charts.returns.*.label` ({pct}), `inputs.typical.approximate`, `dashboard.categories.basisIncomeApprox`,
`page.hero.note` (13 currencies), `page.faq.a8`, `seo.faq.a8`, `seo.app.featureList[11]`.
These were translated later, with the phase 6 keys: `format.currencies.SAR/BRL/MXN/IDR/NGN`, `layout.locale.*`.

## Sentences built from pieces (please review in the running app)
- **`rules.*.evidence`** + `plan.explain.evidence` / `evidenceOfThis` / `interest`: Hindi puts the verb
  last, so each `evidence` fragment is written as "X करने से आमतौर पर" ("by doing X, usually") and
  the templates finish the sentence: "{evidence} इस खर्च का {words} बच जाता है।". Result, e.g.:
  "ख़रीदने से पहले 24 घंटे रुकने से आमतौर पर इस खर्च का लगभग पाँचवाँ हिस्सा (20%) बच जाता है।"
  If a new rule is added, its evidence must follow the same "…से आमतौर पर" pattern.
- **`rules.*.noun`** is used after "पर" in `plan.explain.start` ("हर महीने {noun} पर {amount} खर्च"),
  so nouns are in the oblique form (e.g. "किराए या होम लोन", "डॉक्टर और दवाइयों").
- **`profiles.*.group`** is always followed by "के लिए/के", so groups are oblique plural
  ("शहर में किराए पर रहने वालों", "परिवारों").
- **`historyEngine.alerts.*`**: rewritten as "{label}: लगातार {count} महीने से बढ़ोतरी।" to avoid
  gender/number agreement with the label. Singular/plural variants are therefore identical.
- **`dashboard.summary.tips` / `easyTips`** ("other" form "सुझावों") are inserted into
  "{tips} पर चलकर…", which needs the oblique plural.
- **`plan.costPayback`** reads "…लागत वसूल होने का समय: {time}।" so that `format.duration.now`
  ("तुरंत") and `plan.longTime` ("लंबा समय") both fit.
- **`page.banners.sample_html`** (fixed): now "यह एक उदाहरण बजट है (प्रोफ़ाइल: {name})।", so every profile name
  stays in its plain form (no more "…का परिवार के लिए").
- **`page.growth.extra_html`** + `charts.afterYears`: "आपके पास इतना अतिरिक्त पैसा होगा {N साल बाद}".

## Plurals
Hindi categories are `one`, `other` (Intl: "one" covers 0 and 1). Messages that had only `other` in
English (e.g. `calc.health.tip.*`, `months.banners.cap`, `backup.openDialog.overflow`) now have both.
Most Hindi nouns used here (साल, पॉइंट, दिन, लक्ष्य) don't change, so the two forms are often the same.
With count 0, "one" is used: "0 महीना" is acceptable but could be reviewed.

## payday.ordinal
All four suffixes are empty strings: "महीने की {day}{suffix} तारीख" → "महीने की 5 तारीख".

## Word choices / regional alternatives
- Groceries → "राशन" (common in North India); alternative "किराना".
- Fuel → "पेट्रोल-डीज़ल"; Fares & tolls → "किराया-भाड़ा और टोल" (note: "किराया" also means rent;
  context makes it clear, but "भाड़ा" alone is an alternative).
- Rent/mortgage → "किराया / होम लोन (की किस्त)"; "mortgage insurance" kept as "मॉर्गेज इंश्योरेंस"
  (not a common Indian product; the tip `rules.rentBurden.tips.ownerInsurance` is US-oriented).
- Excess/deductible → "डिडक्टिबल (excess)".
- Household help → "बाई, कुक, ड्राइवर"; "बाई" is common in Mumbai/West India; alternatives
  "कामवाली", "मेड".
- Toll tag → mentioned "FASTag जैसा टोल टैग" in the title of `rules.transitPass` (FASTag is the Indian
  system). Remove if the app should stay country-neutral.
- Generic medicine "active ingredient" → "साल्ट" (what pharmacists in India say).
- Committee payment → "कमेटी (चिट फ़ंड)".
- Nice-to-haves → "शौक़ की चीज़ें"; must-pay bills → "ज़रूरी बिल".
- Health score → kept as "हेल्थ स्कोर" (more natural in apps than "स्वास्थ्य अंक").
- Inflation → "महँगाई"; compound growth → "चक्रवृद्धि बढ़त (कंपाउंडिंग)".
- Payday → "सैलरी का दिन".
- Brand "Budget Optimizer" / "Household Budget Optimizer & Savings Simulator" translated as
  "बजट ऑप्टिमाइज़र" / "घरेलू बजट ऑप्टिमाइज़र और बचत सिम्युलेटर". Keep in English instead if the
  product name should not be localised (also in `contact.mail.subject` and SEO titles).
- `format.lakhShort` / `croreShort` use the full words "लाख" / "करोड़" (Hindi has no common
  abbreviation like "L"/"Cr"); slightly longer in charts.
- Gendered first-person phrases use "भरता/भरती", "करता/करती", "लूँगा/लूँगी", "होऊँगा/होऊँगी".
  These slashes are common in Hindi UI but longer; check `inputs.housing.no`, `inputs.subs.rarely`,
  `page.goals.debtTitle`, `subs.kinds.other.tip`, `page.faq.q8`.

## Money tips article (page.guide.*)
The article is US-oriented ($ amounts, °F, thermostats, toll transponders). Numbers and units were
kept as they are (not converted); "drain hundreds every month" is "हर महीने सैकड़ों निकाल ले जाते हैं"
in `page.guide.intro1_html` (for Indian readers "हज़ारों रुपये" would feel more natural, but that
would change the figure). `fix2_html` in leak1: "7–10°F (4–6°C) कम-ज़्यादा कर दें" (lower heating /
raise AC).

## Possibly long strings (small buttons)
- `plan.effort.medium` "थोड़ी मेहनत लगेगी", `plan.effort.purchase` "कुछ खरीदना होगा"
- `page.wizard.skip` "सीधे नतीजों पर जाएँ", `page.common.backToMonth` "इस महीने पर वापस जाएँ"
- `reset.deleteAll.backupFirst` "पहले बैकअप डाउनलोड करें"
- `page.share.printButton` "प्रिंट करें या PDF के रूप में सेव करें"
- `months.banners.capConfirm` "सेव करें और {month} हटाएँ"

## Legal text — needs professional review before launch
`privacy.*`, `terms.*` and `layout.footer.disclaimer.*` are translated faithfully in plain Hindi but
**need a professional legal review**. Law names: "GDPR (सामान्य डेटा संरक्षण विनियम)",
"कैलिफ़ोर्निया कंज़्यूमर प्राइवेसी एक्ट (CCPA/CPRA)", "डिजिटल व्यक्तिगत डेटा संरक्षण अधिनियम, 2023
(DPDP Act)" (official Hindi name of India's DPDP Act should be confirmed), "standard contractual
clauses" kept in English in brackets. "As is" / "as available" → "जैसी है" / "जैसी उपलब्ध है".
UI labels quoted in the legal pages (<em>…</em>) match the Hindi UI strings.

## Phase 6 additions
- `inputs.custom.need` / `want` reuse the 50/30/20 labels exactly ("ज़रूरी बिल" / "शौक़ की चीज़ें"); for a single row the singular "शौक़ की चीज़" may read better.
- `inputs.payFrequency.options.*`: "हर हफ़्ते", "हर 2 हफ़्ते", "महीने में 2 बार", "हर महीने" (short for the narrow dropdown); alternative "पाक्षिक" for every 2 weeks is too formal.
- `inputs.payFrequency.fieldLabel.semimonthly` (fixed): now "हर बार हाथ में आने वाली सैलरी" (no repeated "सैलरी").
- `inputs.custom.add` "अपना खर्च जोड़ें" ("add your own expense") rather than a literal "custom"; alternative "दूसरा खर्च जोड़ें".
- `countryFields.IN.chitFund.label`: "चिट फ़ंड / कमेटी / किटी" — "कमेटी" (North India), "किटी" (urban women's groups), "चिट फ़ंड" (South India / formal); "बीसी" is another North-Indian term.
- `countryFields.IN.powerBackup`: "DG" kept as societies write it; "इन्वर्टर" and "UPS" used interchangeably in India.
- Rotating savings groups (arisan, ajo/esusu, BC) explained as "बारी-बारी वाला बचत ग्रुप"; contribution → "किस्त".
- Foreign proper nouns (Rundfunkbeitrag, condomínio, mutuelle, taxe foncière, iqama, IPL, iuran RT/RW, LAWMA, Medicare levy surcharge) kept in Latin script with a Hindi gloss.
- `countryFields.SA.dependentFee.label` "प्रवासियों" for expats; alternative "विदेशी कर्मचारियों".
- `format.currencies.BRL` "ब्राज़ीली रियाल" (alternative "ब्राज़ीलियाई रियल"); `IDR` "इंडोनेशियाई रुपिया".

## Phase 7 additions (country savings ideas)
- `localTips.*.evidence` follows the same "…से आमतौर पर / अक्सर" pattern as `rules.*.evidence`; the rent ideas (`ae-rent-cheques`, `sa-rent-instalments`) read "कम चेक/किस्तों में किराया देने से अक्सर इस खर्च का {words} बच जाता है" — the English "lowers the yearly rent by" is folded into "इस खर्च".
- `localTips.*.noun` is oblique (after "पर"): "किराए", "किराए-भाड़े और टोल", "गाड़ी के बीमे", "पीने के पानी", "ख़रीदारी और दूसरे खर्चों", "जनरेटर के ईंधन", "जनरेटर और UPS के खर्च".
- `in-rooftop-solar`: "PM सूर्य घर योजना" (Hindi name of the scheme; official English "PM Surya Ghar"); DISCOM glossed "(बिजली कंपनी)"; "नेट मीटर" kept in English.
- `in-lpg-subsidy`: "आधार" for Aadhaar; PNG explained as "पाइप वाली गैस".
- `in-metro-card`: "last mile" → "आख़िरी हिस्से के सफ़र"; alternative "लास्ट-माइल".
- Foreign local terms kept in Latin script with a Hindi gloss: Salik (टोल), Nol, Grundversorgung, Abschlag, PVPC, potencia, TAE (सालाना ब्याज), pago aplazado, usura (सूदखोरी), abono joven/único, prime transport, tarif réglementé (TRV), chèque énergie, loi Hamon, Ofgem, rotativo, consignado, bandeira vermelha (लाल झंडा), quincena (हर 15 दिन की सैलरी), meses sin intereses/MSI, DAC, ojek (बाइक टैक्सी), galon, PDAM (नल का पानी), DisCo, Band A, Ejar, open enrollment, Marketplace, extras/excess (AU).
- `pk-protected-slab`: "protected" kept in Latin as Pakistani bills print it; alternative "सुरक्षित (protected)".
- `de-energy-switch`: "ct/kWh" → "सेंट/kWh"; `sa-6000-kwh`: "halalas" → "हलाला".
- `us-open-enrollment` tip 2 "you are both covered" → "पति-पत्नी दोनों" (assumes a couple; alternative "आप दोनों").
- `ca-phone-flanker`: "retention department" kept as "retention विभाग".
- Possibly long card titles: `ae-rent-cheques.title`, `gb-council-tax-discount.title`, `id-krl-tj.title`, `sa-rent-instalments.title`.

## About page
- `about.seo.*` keep the brand "Household Budget Optimizer" in Latin script (as requested), while `about.title` and `about.sections.who.p1` use "बजट ऑप्टिमाइज़र"; align if the brand decision changes.
- Nav and footer both use "हमारे बारे में" (English "About" / "About us").
- `about.toc.standards` "संपादकीय मानक" (editorial standards) is formal; "हमारे नियम" would be plainer.
- `about.sections.how.item1_html` utilities written as "बिजली-पानी जैसे बिल".
- `methodology.table.sourceCount`: "स्रोत" is the same in singular and plural, so `one` and `other` are identical.

## Neutral home article
- `page.guide.*` no longer has $ amounts or °F first; the "Money tips article" note above is partly superseded (figures are plain "250", "46,000"; Celsius first).
- `leak1.fix1_html` "स्विच वाले एक्सटेंशन बोर्ड" for switched power strips (what Indians call them); alternative "पावर स्ट्रिप".
- `leak1.fix2_html` / `wealth.p3` render "heating / air conditioning" as "हीटर / AC", since central heating is rare in India; (fixed) `fix2_html` now says "AC का तापमान उतना ही बढ़ा दें" (raise the AC temperature = less cooling).
- `leak4.fix4_html` "ज़्यादा डिडक्टिबल (excess)"; insurance excess is not a common idea for Indian car/home policies.
- `leak5.body_html` "किसी भी करेंसी में 3,000" and "हर महीने लगभग 60" read bare without a currency word, like the English.
- `wealth.p2_html` "(किसी भी करेंसी में)"; "मुद्रा" is the formal alternative to "करेंसी".

## Review pass (2026-10-20)
- `page.guide.leak1.fix2_html`: "हीटर … कम या AC उतना ही ज़्यादा कर दें" → "हीटर का तापमान … घटा दें या AC का तापमान उतना ही बढ़ा दें" (raise the AC setting, not more cooling).
- `page.banners.sample_html`: reworded so the inserted profile name is not followed by "के लिए" ("…का परिवार के लिए" was ungrammatical).
- `inputs.payFrequency.fieldLabel.semimonthly`: "हर सैलरी के दिन हाथ में आने वाली सैलरी" → "हर बार हाथ में आने वाली सैलरी".
- Spelling made consistent with the rest of the file: "आंकड़े/आंकड़ों/आंकड़ा" → "आँकड़…" (11 messages, mostly `about.*`, `guides.cta.title`, `guides.disclaimer`).
- "गलत/गलती" → "ग़लत/ग़लती" (`notFound.lead`, `about.sections.standards.p2_html`).
- "ख़ाली" → "खाली" (`localTips.ae-dewa-slab.tips.1`, `localTips.sa-6000-kwh.tips.2`); "तारीख़ों" → "तारीखों" (`localTips.sa-bnpl.tips.2`).
- "खरीदना" → "ख़रीदना" (`rules.effort.purchase`, `plan.effort.purchase`).
- Checked and already consistent: इमरजेंसी फ़ंड, ज़रूरी बिल, शौक़ की चीज़ें, हाथ में आने वाली सैलरी, सब्सक्रिप्शन; no stray $/°F-first; numbers match English.
- Left for a native reviewer: brand in `about.seo.*` (Latin "Household Budget Optimizer", kept as requested) vs "घरेलू बजट ऑप्टिमाइज़र" elsewhere; gendered slashes ("भरता/भरती"); regional word choices above; "0 महीना" with plural `one`; legal text.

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
- (2026-11-24) `localTips.pk-protected-slab` title, why, evidence, tips.1 and tips.3 reworded to "you may qualify; check your bill" (the 200-unit rule is unconfirmed). Translated in one pass; needs a native read.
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
- `inputs.household.of` is "परिवार ({who})" with the counts in brackets, so it works before "के लिए" without changing the counts to the oblique case. A reviewer may prefer a phrasing like "8 वयस्कों वाले परिवार".
- New: `methodology.toc.household`, `methodology.sections.household.title/p1–p4` (how typical amounts are scaled to the household, the OECD-modified equivalence scale and the official sources by household size).
- (2026-12-01) New: `inputs.typical.rentNote` (rent isn't scaled to the household), and a new last sentence in `methodology.sections.household.p3`. Needs a native read.
- (2026-12-01) Budget style and savings amounts: needs native review. New: `inputs.household.styleLine_html`, `styleChange`, `styleHide`, `styleAuto`, `styles.alone/couple/family/shared` (the line under the household counters, "Budget style: Shared or large household · Change"), `plan.saveAmount` ("Save {amount}" on each savings idea and each bill in the bill-by-bill plan; `{amount}` already includes "/month"). Changed: `page.inputs.householdType` (now "Budget style") and `help.text.profile`. Check that the verb in `plan.saveAmount` reads naturally before an amount like "Rs 3,000/month".
