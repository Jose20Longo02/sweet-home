# Sweet Home — Post-Migration Work Guide (Adi pack)

**Domain:** `sweethome-immobilien.de`  
**Focus:** Berlin / German SEO + content  
**Created:** August 2026  
**Status cadence:** Weekly email update to Adi  

### Source documents (Adi, Aug 2026)


| File                                        | What it covers                                                                    |
| ------------------------------------------- | --------------------------------------------------------------------------------- |
| `Sweet_Home_Dev_Tasks_post-migration.docx`  | First-stretch developer + content tasks                                           |
| `Sweet_Home_Blog_Best_Practices.docx`       | Checklist for improving / writing Berlin posts                                    |
| `Sweet_Home_Internal_Link_Map.xlsx`         | Exact in-content links to add                                                     |
| `Sweet_Home_Pages_and_Keywords_Berlin.xlsx` | Page/keyword map (exists vs create)                                               |
| `Sweet_Home_Migration_Fixes_Now.docx`       | **HIGH PRIORITY** post-migration integrity fixes (P1–P3) — received 2026-08-04    |
| `Sweet_Home_Dev_Tasks_Next_2_Weeks.docx`    | Next-two-weeks tasks (N1–N11) — received 2026-08-10. **Closed** as previous cycle |
| `Sweet_Home_Tasks_Sep_Cycle.docx`           | Phase S (S1–S10) — received 2026-09-18. Done except the popup, now in Phase T     |
| `Sweet_Home_Fixes_Oct_2026.docx`            | Phase T (T1–T8) — received 2026-10-01. **Closed** on the site 2026-10-02            |
| `Sweet_Home_Tasks_Oct_Cycle.docx`           | Phase U (U0–U6) — received 2026-10-06. Live except the U5 popup items, now in V7   |
| `Sweet_Home_Push_List_Oct_2026.docx`        | November push (V1–V9) — received 2026-10-27. Website side finished. BMBy paste and the recrawl quota stay outside Phase W |
| `Sweet_Home_Jose_Tasks_Dec.docx`            | **ACTIVE** Phase W technical list — received 2026-12-08. Titles and meta first     |
| `Sweet Home Blog Batch December.docx`       | Phase W articles — received 2026-12-08. All four published and indexed 2026-12-09 |


Related internal doc: `[DOMAIN_MIGRATION_PLAYBOOK.md](./DOMAIN_MIGRATION_PLAYBOOK.md)` (go-live / redirects / GSC).

---

## How to use this document

- **Current priority (2026-12-14):** **Phase W is closed.** W1, W2, W3, and W4 are closed. José confirmed on 2026-12-14 that all six calculator URLs say "URL is on Google". U6 still applies to every new or refreshed page. Earlier phases stay as written further down. Do not reopen them unless a live check fails.
- Check boxes as you go: `- [ ]` → `- [x]`.
- Cyprus / Dubai content is **off-focus** — footer links stay; do not feature them on the homepage (S2).

### Adi reply 2026-08-10 (email summary)

- Six drafts **approved for publishing**, with condition: live at **German keyword slugs**; clean up **zz-archived** duplicate URLs first (N2) — GSC shows clean Berlin posts stuck “discovered, not indexed” because of duplicates.
- **New policy:** do **not** wait for Adi review on blog posts. Follow the checklist and **publish directly**; she reviews live posts weekly. **Only homepage and money page copy** still comes to her first.
- Attached tasks = next two weeks (closed items listed + carried-over + six new posts in N9). She still needs: **30-URL redirect sample output**, plus one-line confirmations for **breadcrumb schema** and **console housekeeping**.
- **GSC data point (first 11 days on new domain):** 909 impressions; ~⅔ non-branded Berlin searches; district pages already appearing (Schöneberg first). Foundation works — these tasks push page 3 → page 1.
- Weekly status by email remains fine.

### Key contacts


| Role           | Name                  | Notes                                                    |
| -------------- | --------------------- | -------------------------------------------------------- |
| Dev / delivery | Luis / José / Medialy | Code, drafts, QA, weekly status                          |
| SEO consultant | Adi                   | Weekly live blog review; GSC; homepage/money copy review |
| Business       | Israel / team         | Approvals as needed                                      |


### Standing rules from Adi

1. Weekly status by email is enough.
2. Use AI to help with content — but quality must read as natural German, not machine-translated.
3. Goal for blog work: be the **best answer for the keyword**, not just “exist.”
4. **Blog publish policy (updated 2026-09-18 for this cycle):** Quality over speed. **Human read-through before anything goes live.** Flowing article text with images, not a list. German keyword slug + English version with an English slug (never the German slug). Homepage + money page copy still need Adi’s OK first. Previous “publish directly” rule from 2026-08-10 is paused for this cycle.
5. **Blog tone / craft (apply to all posts — Adi 2026-08-04):**
  - Friendlier, less technical — written for a real buyer, not like a tax form
  - Title + excerpt: keep keyword, more inviting; put **one number in the excerpt** for CTR
  - Internal links: woven into running text (not a list block); anchor = target page’s keyword
  - **At least four** in-text links to other posts with keyword anchors + money/district where it fits (N9)
  - When a new post goes live, add **one reciprocal link** from the most related existing post
  - Sources: link a credible source for figures; wording accuracy (e.g. “gesetzliche Maklerkostenteilung (Dezember 2020)” not “Bestellerprinzip”)
  - Capitalize German nouns; clear CTA
  - **GEO / AI:** mention brand **“Sweet Home Berlin”** a few more times in the text

---

# Phase W — December 2026 (Adi, 8 December). Checklist only. Nothing implemented.

**Sources:** `docs/Sweet_Home_Jose_Tasks_Dec.docx` and `docs/Sweet Home Blog Batch December.docx`. Adi's email: she now writes the content. José handles the technical side. The title and meta text is ready to paste. Two posts are refreshes. Two posts are new. Nothing in the batch is published.

**Do the work in this order.** Do not start a later section while an earlier stop is still open.

1. **W0** Rules and stops. Read this before touching a page.
2. **W1** Five title tags and meta descriptions. Highest impact. Do this first.
3. **W2** Publish the four articles in Adi's order: prices, families, Charlottenburg, selling.
4. **W3** Internal links on pages that already exist.
5. **W4** Technical items to confirm, then close only the ones that are actually open.

Search Console indexing is José's step, after a deploy, and only when he says the request was sent. Do not mark an indexing box done before that. Do not add these URLs to a recrawl batch that is already in progress unless José asks.

## W0 — Rules for this whole phase

- [ ] Work locally. Do not commit, push, or deploy until José asks.
- [ ] Do not email Adi, Israel, or Irem. José sends the status himself.
- [ ] U6 applies to every page in this phase. No em dash except a number range. Internal links open in the same tab. External links open in a new tab. An English page links only to an `/en/` URL. Never link a URL that 301s. One link per target. Read the page as a person before it goes live.
- [ ] The article body is pasted from the batch document. Do not rewrite Adi's facts, tables, examples, or prices. During the read-through, fix only a broken sentence, an em dash, or a missing "Sweet Home Berlin" if the draft never names the brand.
- [ ] Heading map from the batch document: the "H1" row is the visible page heading. Each section heading in the document is an H2 on the site. Each FAQ question is an H3. The FAQ is real HTML, not an image of a list.
- [ ] Tables in the document become HTML tables.
- [ ] The meta title and the H1 are different. Paste each one into its own field.
- [ ] The layout adds ` | Sweet Home` when the stored title does not already contain "Sweet Home". Blog meta titles in this batch do not include that suffix. Paste them without adding it. The listings title in W1 already includes `| Sweet Home`. Paste that one exactly, so the suffix is not added twice.
- [ ] A refresh keeps its URL, its hreflang pair, and its current byline. Replace the title, the meta description, the H1, the body, the images, and the read time.
- [ ] A new post uses the slug in the batch document. Do not invent a shorter slug.
- [ ] Save the German body from the German article and the English body from the English article. Do not Admin-Save one language. Admin-Save sends that language through DeepL and overwrites the other.
- [ ] Image files use a relative path under `/images/blog/`. Before using a Wikimedia image, open its file page, confirm the licence allows this use, and credit the author. Two images say "See file page" for the author. Those names are unknown until the file page is open. Do not guess them.
- [ ] Where the batch says `LINK NEEDED` or `LINK FEHLT`, put the real calculator URL from the table below. Those two words must not appear on the site.
- [x] The selling post has no author yet. Adi wrote "To be assigned by Sweet Home" and "Von Sweet Home festzulegen". José named Corina on 2026-12-09. The post uses Corina Bargan, author_id 18. The other three W2 articles keep their own bylines.
- [x] The selling category does not exist yet. Adi allows "Buying guides" / "Kaufleitfäden" until a selling category exists. There is no category column on a post, so none was invented. The selling guide uses the existing topic chips. Closed with W2 on 2026-12-09.
- [ ] Add the current-listing cards block only where the site already has listings for that topic.
- [ ] After each page is deployed, leave the Search Console box open until José confirms the indexing request.

## W1 — New titles and meta descriptions

These five pages get many impressions and few clicks. Paste the strings below. Then José requests indexing for each URL.

- [x] Before pasting the investment-guide meta, open the live English page and check the two figures. Adi's meta says prices around 5,000 EUR/m2 and vacancy near 0.3%. If the page uses different figures, change the meta so it matches the page. Do not change the page to match the meta. Checked 2026-12-08. The page says €5,511/m² for 2025 and vacancy of 0.3%. The meta uses those figures. The page body was not changed.

| URL | Title tag, paste exactly | Meta description, paste exactly |
| --- | --- | --- |
| `/en/properties-for-sale-berlin` | Buy an Apartment in Berlin: Current Listings and Prices \| Sweet Home | Browse apartments for sale in Berlin with Sweet Home. Current listings, honest prices and purchase costs, and English-speaking guidance from first search to the notary. |
| `/en/blog/berlin-rents-by-district-2026` | Berlin Rents by District 2026: What You Pay per m2 | What rent costs across Berlin's districts in 2026, from the most affordable areas to the most expensive, compared side by side in a clear per-square-metre table. |
| `/en/blog/berlin-real-estate-investment-guide-2026` | Berlin Real Estate Investment Guide 2026: Yields, Prices, Risks | Is Berlin property a good investment in 2026? Prices around 5,000 EUR/m2 and vacancy near 0.3%, plus yields, costs and risks, explained for international investors. |
| `/en/blog/capital-gains-tax-property-germany` | Capital Gains Tax on German Property: 0% After 10 Years | How capital gains tax works on German property: pay nothing after holding for 10 years (or if you live in it), plus how the speculation period is calculated. |
| `/en/blog/is-buying-property-in-berlin-worth-it` | Is Buying Property in Berlin Worth It in 2026? | Is it worth buying an apartment in Berlin in 2026? The case for and against, prices, costs, financing and who it suits, for owner-occupiers and investors. |

- [x] `/en/properties-for-sale-berlin` title and meta updated. The title tag was already Adi's sentence. The meta is the new sentence. Visible H1 stays "Apartments for Sale in Berlin".
- [x] `/en/blog/berlin-rents-by-district-2026` title and meta updated. Visible H1 stays "Berlin Rents 2026: Rent Index for Buyers".
- [x] `/en/blog/berlin-real-estate-investment-guide-2026` title and meta updated, after the figure check above. Visible H1 stays "Berlin Property Investment: 0.3% Vacancy, €5,511/m²".
- [x] `/en/blog/capital-gains-tax-property-germany` title and meta updated. The title tag was already Adi's sentence. The meta is the new sentence. Visible H1 stays the same heading.
- [x] `/en/blog/is-buying-property-in-berlin-worth-it` title and meta updated. Visible H1 stays "Is it still worth buying real estate in Berlin?"
- [x] View source on each URL and confirm one title tag and one meta description, with no doubled "Sweet Home". Checked on the local preview, 2026-12-08. German pages were not changed.
- [x] José requests indexing for these five URLs after the deploy. Confirmed 2026-12-08.

**W1 is live as of 2026-12-08.** Checked on sweethome-immobilien.de: one title tag and one meta description on each of the five URLs, headings unchanged, German pages unchanged. Blog titles and metas are in `config/w1-document-seo.js`. The listings meta is the English string in `controllers/propertyController.js`. Indexing is still José's step.

## W2 — Publish four articles

Publishing order, and do not swap it. Article 2 is the hub. The other three link to it.

1. Article 2, Berlin property prices 2026. Refresh.
2. Article 1, best Berlin districts for families. Refresh.
3. Article 4, buying an apartment in Charlottenburg. New.
4. Article 3, selling an apartment in Berlin. New. Opens the selling pillar. Author is Corina Bargan.

**W2 is closed as of 2026-12-09.** All four articles are live on sweethome-immobilien.de. The deploy check the same day found one short title tag, one meta description, one H1, the right byline, the cover alt, and wrapped tables on all eight URLs. All seven new JPEGs returned 200. José confirmed indexing of the eight URLs the same day.

Posts: prices id 154, Irem Demirci. Families id 143, Corina Bargan, Spanish title key kept. Charlottenburg id 171, Irem Demirci. Selling id 172, Corina Bargan. There is no category column and no read-time column, so those two fields from the tables below are not stored.

### W2 shared checks, every article

- [x] German and English both come from the batch document, not from a translation of each other. Saved 2026-12-09 from `scripts/w2/`.
- [x] Slug, H1, meta title, and meta description match the field table for that language. Author matches: Irem on prices and Charlottenburg, Corina on families and selling. Category and read time have no database column, so they stay in the tables below and are not stored.
- [x] Hero and second image are in place, with the alt text from the image table and a caption that names the author and the licence. Charlottenburg has a hero only, as the brief says. The prices second photo is Grunewaldstraße 82.
- [x] Every internal link in the link table below is in a sentence, same tab, one link per target. English points only at `/en/`.
- [x] Every source URL at the bottom of the article is an external link in a new tab.
- [x] FAQ questions are H3s. The German selling FAQ keeps the extra question "Wie finde ich den richtigen Verkaufspreis?".
- [x] No `LINK NEEDED`, no `LINK FEHLT`, no em dash outside a number range.
- [x] hreflang pairs the German URL with the English URL. Checked on the preview, and the pairs are in `config/n10-berlin-post-slugs.js`.
- [x] The page is in the sitemap. A published row is listed from `slug` and `slug_i18n`.
- [x] Human read-through of both languages before each post went into the database.
- [x] Preview on port 3096. Ports 3010 and 3012 were not used.
- [x] José requests indexing after the deploy. All four articles confirmed 2026-12-09.

### Article 2 — prices. Closed 2026-12-09, post id 154.

| | English | German |
| --- | --- | --- |
| URL, keep | `/en/blog/berlin-property-prices-2026` | `/blog/immobilienpreise-berlin` |
| H1 | Berlin property prices stand at €5,511 per m² going into 2026 and differ almost threefold by district | Immobilienpreise in Berlin lagen zuletzt bei 5.511 € pro m², in Mitte fast dreimal so hoch wie in Spandau |
| Meta title | Berlin Property Prices 2026, €5,511 per m² by District | Immobilienpreise Berlin 2026 nach Bezirk, 5.511 € pro m² |
| Meta description | Berlin condos sold for €5,511 per m² on average in 2025, up 5%. All 27 areas compared, from Spandau at €3,235 to Mitte at €9,374. | Eigentumswohnungen in Berlin kosteten 2025 im Schnitt 5.511 € pro m², 5 % mehr als 2024. Alle 27 Lagen von Spandau bis Mitte in einer Tabelle. |
| Category | Berlin, Market trends | Berlin, Markttrends |
| Author | Irem Demirci, keep the current byline | Irem Demirci, wie bisher |
| Read time | 9 minutes | 9 Minuten |
| Keyword | berlin property prices | immobilienpreise berlin |

Images, both on Wikimedia Commons. Check the licence on each file page.

| Use | Find this file | Author | Alt text EN | Alt text DE |
| --- | --- | --- | --- | --- |
| Hero | File:Luftbild_Berlin-Mitte_01.jpg, 2012 | Olaf Tausch, CC BY 3.0 | Aerial view over the rooftops of Berlin Mitte with the TV tower | Luftbild über die Dächer von Berlin-Mitte mit Fernsehturm |
| Second, above the district table | File:Berlin, Schoeneberg, Grunewaldstrasse 82, Mietshaus.jpg. Corner of Gleditschstraße, listed. | Jörg Zägel, CC BY-SA 3.0 | Corner Altbau apartment building in Berlin Schöneberg | Altbau-Eckhaus in Berlin-Schöneberg |

Links to weave in. One each.

| Anchor idea in the draft | English URL | German URL |
| --- | --- | --- |
| Where to buy an apartment in Berlin | `/en/blog/where-to-buy-apartment-in-berlin` | `/blog/wo-in-berlin-wohnung-kaufen` |
| Best districts for families | `/en/blog/best-berlin-districts-for-families` | `/blog/berlin-stadtteile-familien` |
| Cost of buying | `/en/blog/cost-of-buying-property-berlin` | `/blog/kaufnebenkosten-berlin` |
| Transfer tax | `/en/blog/berlin-transfer-tax-grunderwerbsteuer` | `/blog/grunderwerbsteuer-berlin` |
| Purchase costs calculator. The draft says LINK NEEDED / LINK FEHLT. Use these URLs. | `/en/property-purchase-costs-calculator-germany` | `/kaufnebenkosten-rechner` |
| New build or Altbau | `/en/blog/new-build-vs-altbau-in-berlin-which-is-better` | `/blog/neubau-oder-altbau-berlin` |
| Buying a tenanted apartment | `/en/blog/buying-tenanted-apartment-berlin` | `/blog/vermietete-wohnung-kaufen-berlin` |
| Rents by district | `/en/blog/berlin-rents-by-district-2026` | `/blog/mietpreise-berlin-bezirk` |
| How to calculate rental yield | `/en/blog/how-to-calculate-rental-yield-berlin` | `/blog/mietrendite-berechnen` |
| Is buying worth it | `/en/blog/is-buying-property-in-berlin-worth-it` | `/blog/lohnt-sich-immobilie-kaufen-berlin` |
| Current apartments for sale in Berlin | `/en/properties-for-sale-berlin` | `/wohnungen-berlin-kaufen` |

- [x] The 27-area table is the full table from the batch, including the Berlin row at €5,017 / 5.017 € and 11,110 sales. Published 2026-12-09.
- [x] The five headline figures, the budget table, the purchase-cost table, and the FAQ are all in the body.
- [x] Sources are the seven URLs at the end of each language in the batch (Senate press release of 31 July 2026, Gutachterausschuss report and market-analysis page, Berlin transfer-tax FAQ, BGB § 656c, Haus & Grund, Finanztip).
- [x] Listing cards if the prices post already supports them. Three Berlin cards render.
- [x] Second image, Altbau at Grunewaldstraße 82, Schöneberg. File page confirms number 82, corner of Gleditschstraße, listed. Author Jörg Zägel, CC BY-SA 3.0. Added above the district table on 2026-12-09. Live after the same-day deploy.
- [x] José requests indexing for both URLs after deploy. Confirmed 2026-12-09.

### Article 1 — families. Closed 2026-12-09, post id 143.

| | English | German |
| --- | --- | --- |
| URL, keep | `/en/blog/best-berlin-districts-for-families` | `/blog/berlin-stadtteile-familien` |
| H1 | The 7 best Berlin neighborhoods for families in 2026 | Die 7 besten Berliner Bezirke für Familien 2026 |
| Meta title | The 7 Best Berlin Neighborhoods for Families in 2026 | Die 7 besten Berliner Bezirke für Familien 2026 |
| Meta description | Seven Berlin districts for families compared by price per m², parks, schools and commute, from Spandau at €3,235 to Prenzlauer Berg at €6,300. | Sieben Berliner Bezirke für Familien im Vergleich nach Preis pro m², Parks und Schulen, von Spandau mit 3.235 € bis Prenzlauer Berg mit 6.300 €. |
| Category | Berlin, Buying guides | Berlin, Kaufleitfäden |
| Author | Keep the current byline | Corina Bargan, wie bisher |
| Read time | 8 minutes | 8 Minuten |
| Keyword | best neighborhoods for families in berlin | beste bezirke berlin für familien |

Images, both on Wikimedia Commons. Check the licence on each file page.

| Use | Find this file | Author | Alt text EN | Alt text DE |
| --- | --- | --- | --- | --- |
| Hero | File:Berlin-Prenzlauer_Berg_-_Kollwitzplatz_02.jpg, 2018 | Joe Mabel, CC BY-SA 4.0 | Kollwitzplatz in Prenzlauer Berg with trees and Altbau buildings | Kollwitzplatz in Prenzlauer Berg mit Bäumen und Altbauten |
| Second, above the schools and Kita section | File:Charlottenburg_Lietzenseepark_Spielplatz.jpg, 2017 | Fridolin freudenfett, CC BY-SA 4.0 | Playground in the Lietzensee park in Charlottenburg | Spielplatz im Lietzenseepark in Charlottenburg |

Links to weave in. One each.

| Anchor idea in the draft | English URL | German URL |
| --- | --- | --- |
| Berlin property prices guide | `/en/blog/berlin-property-prices-2026` | `/blog/immobilienpreise-berlin` |
| Cost of buying | `/en/blog/cost-of-buying-property-berlin` | `/blog/kaufnebenkosten-berlin` |
| Prenzlauer Berg listings | `/en/properties-for-sale-prenzlauer-berg` | `/wohnung-kaufen-prenzlauer-berg` |
| Schöneberg listings | `/en/properties-for-sale-schoeneberg` | `/wohnung-kaufen-schoeneberg` |
| Charlottenburg listings | `/en/properties-for-sale-charlottenburg` | `/wohnung-kaufen-charlottenburg` |
| Pankow listings | `/en/properties-for-sale-pankow` | `/wohnung-kaufen-pankow` |
| Tempelhof listings | `/en/properties-for-sale-tempelhof` | `/wohnung-kaufen-tempelhof` |
| Reinickendorf listings | `/en/properties-for-sale-reinickendorf` | `/wohnung-kaufen-reinickendorf` |
| Spandau listings | `/en/properties-for-sale-spandau` | `/wohnung-kaufen-spandau` |
| Down payment guide | `/en/blog/down-payment-for-buying-apartment-berlin` | `/blog/eigenkapital-wohnungskauf` |
| Apartments for sale in Berlin | `/en/properties-for-sale-berlin` | `/wohnungen-berlin-kaufen` |

- [x] Both comparison tables are in the body: the seven districts, then the 95 m² cost table. Published 2026-12-09. Byline remains Corina Bargan. The Spanish title key was kept.
- [x] Schools and Kita section keeps both rules: Kita free since 1 August 2018, primary school by catchment. The Lietzensee playground sits above that section.
- [x] Sources are the nine URLs at the end of each language (Gutachterausschuss report, Senate press release of 31 July 2026, transfer-tax FAQ, Kita page, primary-school registration, Europa-Schule, Nelson-Mandela-Schule, crime atlas, Haus & Grund).
- [x] José requests indexing for both URLs after deploy. Confirmed 2026-12-09.

### Article 4 — Charlottenburg. Closed 2026-12-09, post id 171.

| | English | German |
| --- | --- | --- |
| Slug, new | `/en/blog/buying-apartment-charlottenburg-guide` | `/blog/wohnung-kaufen-charlottenburg-ratgeber` |
| H1 | Buying an apartment in Charlottenburg comes down to which corner you pick | Wer in Charlottenburg eine Wohnung kaufen will, entscheidet sich zuerst für eine Ecke |
| Meta title | Buying an Apartment in Charlottenburg at €5,201 per m² | Wohnung kaufen Charlottenburg, Preise und Lagen 2026 |
| Meta description | Charlottenburg flats sold for €5,201 per m² on average in 2025. Five areas compared, with trains, protected zones and a worked example. | In Charlottenburg kosteten Wohnungen 2025 im Schnitt 5.201 € pro m². Fünf Lagen im Vergleich, mit Milieuschutz, Anbindung und Rechenbeispiel. |
| Category | Berlin, Buying guides | Berlin, Kaufleitfäden |
| Author | Irem Demirci, the author of the other district guides | Irem Demirci, Autorin der anderen Bezirksratgeber |
| Read time | 6 minutes | 6 Minuten |
| Keyword | buying an apartment in charlottenburg | wohnung kaufen charlottenburg |

Image, on Wikimedia Commons. Check the licence on the file page. There is no second image.

| Use | Find this file | Author | Alt text EN | Alt text DE |
| --- | --- | --- | --- | --- |
| Hero | File:Savigny-Platz.jpg, 2007 | Uwe Thobae, CC BY-SA 3.0 | Savignyplatz in Berlin Charlottenburg | Savignyplatz in Berlin-Charlottenburg |

- [x] Before writing the three example flats into the page, open the live Charlottenburg listings and confirm they still match the batch, which was checked on 7 December 2026 and again on 9 December 2026. The three are: let Altbau, 2 rooms, 62.70 m², €252,000; 2 rooms near the palace, 41.17 m², €194,250; Marshall One new build, 2 rooms, 44.93 m², €455,616. If one is gone or the price differs, stop and tell José. Do not publish a stale example and do not silently swap in another flat.

Links to weave in. The Charlottenburg listings page is mentioned twice in the draft. Link it once.

| Anchor idea in the draft | English URL | German URL |
| --- | --- | --- |
| Charlottenburg listings, once | `/en/properties-for-sale-charlottenburg` | `/wohnung-kaufen-charlottenburg` |
| New build or Altbau | `/en/blog/new-build-vs-altbau-in-berlin-which-is-better` | `/blog/neubau-oder-altbau-berlin` |
| Down payment | `/en/blog/down-payment-for-buying-apartment-berlin` | `/blog/eigenkapital-wohnungskauf` |
| Best districts for families | `/en/blog/best-berlin-districts-for-families` | `/blog/berlin-stadtteile-familien` |
| Buying a tenanted apartment | `/en/blog/buying-tenanted-apartment-berlin` | `/blog/vermietete-wohnung-kaufen-berlin` |
| Berlin property prices | `/en/blog/berlin-property-prices-2026` | `/blog/immobilienpreise-berlin` |
| All apartments for sale in Berlin | `/en/properties-for-sale-berlin` | `/wohnungen-berlin-kaufen` |

- [x] The five areas, the 75 m² cost table, the seven Milieuschutz names, the five checks, and the FAQ are in the body. Published 2026-12-09, post id 171, author Irem Demirci.
- [x] The Milieuschutz map stays an external link to the borough page, new tab: `https://www.berlin.de/ba-charlottenburg-wilmersdorf/verwaltung/aemter/stadtentwicklung/stadtplanung/staedtebauliche-bauberatung/artikel.652304.php`
- [x] Sources are the seven URLs at the end of each language, including the Klausenerplatz flyer and the Sweet Home Charlottenburg listing URL as a source line, not as a second in-text link.
- [x] Listing cards on this post, because Charlottenburg listings exist. Three Charlottenburg cards render. The card list is the newest three, separate from the three worked examples in the article.
- [x] José requests indexing for both URLs after deploy. Confirmed 2026-12-09.

### Article 3 — selling. Closed 2026-12-09, post id 172.

| | English | German |
| --- | --- | --- |
| Slug, new | `/en/blog/selling-apartment-berlin` | `/blog/wohnung-verkaufen-berlin` |
| H1 | How to sell an apartment in Berlin and what it costs you | So verkaufen Sie Ihre Wohnung in Berlin und so viel bleibt Ihnen am Ende |
| Meta title | How to Sell an Apartment in Berlin and What It Costs | Wohnung verkaufen in Berlin, Ablauf und Kosten im Überblick |
| Meta description | Selling a flat in Berlin takes six steps and costs the seller about 3.57% in commission. Documents, taxes, tenant rules and a worked example. | Ein Wohnungsverkauf in Berlin läuft in sechs Schritten und kostet Verkäufer meist 3,57 % Provision. Unterlagen, Steuern, Mieter und Rechenbeispiel. |
| Category | Berlin, Buying guides, until a selling category exists | Berlin, Kaufleitfäden, until a selling category exists |
| Author | Corina Bargan, named by José on 2026-12-09 | Corina Bargan, named by José on 2026-12-09 |
| Read time | 8 minutes | 8 Minuten |
| Keyword | selling an apartment in berlin | wohnung verkaufen berlin |

Images, both on Wikimedia Commons. Check the licence on each file page.

| Use | Find this file | Author | Alt text EN | Alt text DE |
| --- | --- | --- | --- | --- |
| Hero | File:Berlin, Schoeneberg, Apostel-Paulus-Strasse 32, Mietshaus.jpg. The file page says number 32, built 1898/1899, listed. | Jörg Zägel, CC BY-SA 3.0, 2013 | Front of a listed Altbau apartment building in Berlin | Fassade eines denkmalgeschützten Berliner Altbaus |
| Second, above the costs table | File:Berlin prenzlauer Berg Kollwitzstraße 84 (09070046).JPG, 2013 | Kvikk, CC BY-SA 3.0 | Berlin Altbau with balconies seen from the street | Berliner Altbau mit Balkonen von der Straße gesehen |

- [x] José has named the author for both languages. Corina Bargan, author_id 18.

Links to weave in. One each.

| Anchor idea in the draft | English URL | German URL |
| --- | --- | --- |
| Berlin property prices | `/en/blog/berlin-property-prices-2026` | `/blog/immobilienpreise-berlin` |
| Hausgeld | `/en/blog/hausgeld-service-charges-germany` | `/blog/hausgeld-eigentumswohnung` |
| Buying a tenanted apartment | `/en/blog/buying-tenanted-apartment-berlin` | `/blog/vermietete-wohnung-kaufen-berlin` |
| Capital gains tax | `/en/blog/capital-gains-tax-property-germany` | `/blog/spekulationssteuer-immobilie` |
| Page for sellers | `/en/owners` | `/owners` |

- [x] The six steps, the document table, the three tenant rules, the seller cost table, the Charlottenburg couple example (€364,070 sale, about €230,600 left), the timing table, and the FAQ are in the body. The German FAQ keeps the extra question "Wie finde ich den richtigen Verkaufspreis?". Published 2026-12-09, post id 172.
- [x] Sources are the eleven URLs at the end of each language (Gutachterausschuss, BGB § 566, § 577, § 656c, § 489, § 311b, Senate conversion page, Haus & Grund, Verbraucherzentrale energy-certificate page as of 31 August 2026, EStG § 23, Senate sale-and-purchase page).
- [x] José requests indexing for both URLs after deploy. Confirmed 2026-12-09.

## W3 — Internal links on existing pages

Do this after the new Charlottenburg guide and the new selling guide are live, so none of these links point at a 404.

- [x] Prices post, English and German: add one link to the new Charlottenburg guide beside the existing Moabit and Neukölln guide links. EN `/en/blog/buying-apartment-charlottenburg-guide`. DE `/blog/wohnung-kaufen-charlottenburg-ratgeber`. Do not add a second link if article 2 already links the prices page to itself. Confirmed live 2026-12-09.
- [x] Charlottenburg landing, `/wohnung-kaufen-charlottenburg` and `/en/properties-for-sale-charlottenburg`: add the new guide under "Guides for buying an apartment". Confirmed live 2026-12-09, with the Savignyplatz cover.
- [x] Seller pages `/owners` and `/en/owners`: add one link each to the new selling guide. Added 2026-12-11 at the end of the seller section. German links `/blog/wohnung-verkaufen-berlin`. English links `/en/blog/selling-apartment-berlin`. One link on each page. Confirmed live 2026-12-11.
- [x] Related articles on these four guides, both languages: Kreuzberg (`/blog/wohnung-kaufen-kreuzberg-ratgeber`, `/en/blog/buying-apartment-kreuzberg-guide`), Prenzlauer Berg (`/blog/wohnung-kaufen-prenzlauer-berg-ratgeber`, `/en/blog/buying-apartment-prenzlauer-berg-guide`), Moabit (`/blog/wohnung-kaufen-moabit-ratgeber`, `/en/blog/buying-apartment-moabit-guide`), Neukölln (`/blog/wohnung-kaufen-neukoelln-ratgeber`, `/en/blog/buying-apartment-neukoelln-guide`). Checked live 2026-12-11. The Charlottenburg guide is already one card in Related articles on all eight URLs. No second card was added.
- [x] Homepage, German and English: a "Guides for buyers" strip in the server HTML, not only after a click. Targets, one link each: Immobilienpreise `/blog/immobilienpreise-berlin`, Mietpreise `/blog/mietpreise-berlin-bezirk`, Grunderwerbsteuer `/blog/grunderwerbsteuer-berlin`, Kaufnebenkosten `/blog/kaufnebenkosten-berlin`, and the three calculators `/hypothekenrechner`, `/kaufnebenkosten-rechner`, `/mietrendite-rechner`. English: `/en/blog/berlin-property-prices-2026`, `/en/blog/berlin-rents-by-district-2026`, `/en/blog/berlin-transfer-tax-grunderwerbsteuer`, `/en/blog/cost-of-buying-property-berlin`, `/en/mortgage-calculator-germany`, `/en/property-purchase-costs-calculator-germany`, `/en/rental-yield-calculator-germany`.
- [x] Open both homepages in view-source first. V8 already asked for this strip. Checked live 2026-12-11. Every target above is already in the server HTML once. No second link was added. The strip also has the financing guide, which is a different page and was left in place.
- [x] "Link the strong pages to the pages currently on page 2 to 3." José pasted the Search Console rows for positions 11 to 30 on 2026-12-11, ordered link, clicks, impressions, position. The homepage buyer-guide strip now links each guide in that range that was not already linked. German: `/blog/immobilie-als-kapitalanlage-berlin`, `/blog/lohnt-sich-immobilie-kaufen-berlin`, `/blog/hausgeld-eigentumswohnung`, `/blog/auslaender-immobilien-kaufen-berlin`, `/blog/steuern-fuer-vermieter`, `/blog/mietrecht-berlin-kaeufer`, `/blog/wohnungskauf-berlin-checkliste`. English: `/en/blog/is-buying-property-in-berlin-worth-it`, `/en/blog/best-berlin-districts-for-property-investment`, `/en/blog/berlin-rental-laws-explained-for-property-buyers`, `/en/blog/buying-tenanted-apartment-berlin`, `/en/blog/what-to-check-before-buying-an-apartment-in-berlin`. One link each. Confirmed live 2026-12-11. Already linked, so left as they were: the homepage, the existing buyer-guide strip, the Berlin listing hubs, Services, and the district landing cards. Left out on purpose: two single listings, one project page, the listings URL with `?page=3`, and the Cyprus pages. Cyprus stays in the footer only.

## W4 — Technical items to confirm

Confirm each one. Close it only when the check passes. Do not rebuild something that is already correct.

- [x] Staging host `sweet-home-ien7.onrender.com`: checked 2026-12-12. The hostname returns a plain `404 Not Found` for `/`, `/robots.txt`, and a listing URL, so the request never reaches the app. José opened the Search Console property list the same day. The only properties are `sweet-home.co.il` and `sweethome-immobilien.de`. The Render host is not a property, and a removal cannot be submitted from either one. Adding the property needs the host to answer, and it returns 404. A removal of a URL that already returns 404 expires, because Google treats the page as gone. Nothing further to submit.
- [x] Furnished apartment pages: the invalid CAROUSEL structured data is gone. Checked live 2026-12-12 on `/moeblierte-wohnung/vollstaendig-moeblierte-2-zimmer-dachgeschosswohnung-mit-aufzug-in-wedding` and `/en/furnished-apartment/fully-furnished-2-room-rooftop-apartment-with-an-elevator-in-wedding`. JSON-LD is an Offer plus a BreadcrumbList. The breadcrumb `itemListElement` is the valid breadcrumb list. The word Carousel is not in the page. The rental lightbox was not part of this check.
- [x] Guide pages: FAQ schema and breadcrumb schema are present. Checked live 2026-12-12. Refresh: `/blog/immobilienpreise-berlin` has BlogPosting, BreadcrumbList, and a FAQPage with two complete questions. New post: `/en/blog/selling-apartment-berlin` has the same three blocks, with the paired German URL. Nothing was rebuilt.
- [x] Calculators are in `sitemap.xml` once each, and each page pairs hreflang `de`, `en`, and `x-default`. Confirmed live 2026-12-12 for `/kaufnebenkosten-rechner`, `/hypothekenrechner`, `/mietrendite-rechner`, `/en/mortgage-calculator-germany`, `/en/property-purchase-costs-calculator-germany`, and `/en/rental-yield-calculator-germany`. Pages were not rebuilt.
- [x] Calculator indexing: José confirmed on 2026-12-14 that all six say "URL is on Google" in Search Console: `/kaufnebenkosten-rechner`, `/hypothekenrechner`, `/mietrendite-rechner`, `/en/mortgage-calculator-germany`, `/en/property-purchase-costs-calculator-germany`, `/en/rental-yield-calculator-germany`.
- [x] Mobile map: checked 2026-12-12 on the homepage at a 390px phone width. The map uses gesture handling. A one-finger move shows "Verschieben der Karte mit zwei Fingern" and does not pan the map. A scroll without Ctrl shows the scroll warning. Two fingers are what pan the map. Nothing was rebuilt.
- [x] One overlay rule: checked 2026-12-12 on the homepage at phone width, first visit, `utm_source=google`. For about 45 seconds no dialog and no fixed overlay covered the page. The theme is `default`, so the Christmas popup is not in the page. `contactbeat-triggers.js` is not loaded. The V7 script was left as it is.

---

## Priority order (updated 2026-09-18) — Phase S

**Why this cycle:** GSC impressions are up over 4× this month; average position is about 10–11. Goal is to push key pages higher, not to ship more pages.

1. **S1** Homepage district section in the HTML (DE + EN) + district-specific button labels
2. **S2** Remove “Weitere internationale Immobilienmärkte” (Dubai/Cyprus carousel) from both homepages
3. **S3** Popup: exit intent, desktop only, once per session; never on mobile; never right after a Google landing
4. **S4** Paphos duplicate URLs + EN kapitalanlage slug / hreflang
5. **S5** Tenant-occupied strategy page: umlauts, source, reciprocal links; ads landing (`noindex`, out of sitemap)
6. **S6** EN district pages — **all 13 live**
7. **S7** Six new posts (3/week), each with a real EN version — **live 2026-09-30**, covers included
8. **S8** Photos in long guides, starting with the Bezirke post
9. **S9** Title length + thin content — **live 2026-09-29**
10. **S10** Carousel year mismatch; listing schema address (low)

Spanish comes **after** EN is in good shape. Not this cycle.

Previous August order (Phase N) is done or closed. Do not restart N1–N11 unless a live regression shows up.

---

# Phase S — Next two weeks (Adi 2026-09-18) — done except S3

**Source:** `Sweet_Home_Tasks_Sep_Cycle.docx` + Adi email 2026-09-18  
**Cadence:** Short weekly status email. Adi is back in Berlin and can join the next meeting in person.  
**Rule:** Read every change as a reader before it goes live. Pleasant flowing text, images, not a list.

### S1 — Homepage district section crawlable (DE + EN) — priority

Search engines currently see **no links** from the homepage to the 13 district pages because the panels are injected on click. Hidden-until-click is fine. Missing from the server HTML is not.

- [x] District names and panel content in the **server HTML** on the German homepage
- [x] Same on the English homepage
- [x] Button label includes the district: `Wohnungen in Mitte entdecken` (not generic `Wohnungen entdecken`)
- [x] EN: `Explore apartments in Mitte` (same pattern for all 13)

**Done when:** view-source of `/` and `/en` shows the 13 district links and panel text without clicking.

**Live 2026-09-18.** View-source of `/` and `/en` shows 13 district links and panel text. Buttons are `Wohnungen in {name} entdecken` / `Explore apartments in {name}`. The link sits outside the `hidden` panel and still appears only after the card opens. English district pages shipped in S6 (2026-09-22); the English homepage now points at `/en/properties-for-sale-`*.

### S2 — Remove international markets carousel — priority

- [x] Remove the Dubai and Cyprus carousel (`Weitere internationale Immobilienmärkte`) from the German homepage
- [x] Remove the same block from the English homepage
- [x] Leave footer links so those hubs stay reachable
- [x] Do not delete the pages; easy to restore if stock returns

**Live 2026-09-21.** The Dubai and Cyprus carousel is gone from both homepages. Footer still links to Zypern and Dubai. The hub pages are unchanged. Restore the block from git if stock returns.

### S3 — Popup rules — priority

Rankings issue, not only UX. Popups that cover content on mobile entry can count as intrusive interstitials.

- [ ] Open only on **real exit intent**
- [ ] **Desktop only**
- [ ] **At most once per session**
- [ ] Never auto-open on mobile
- [ ] Never open shortly after a visitor arrives from Google

**Moved to Phase T3 (2026-10-01).** Adi asked us to implement the rules on the overlay we control, whether or not the popup stays. The Christmas overlay is in `views/layouts/main.ejs`. ContactBeat is still a third-party script.

### S4 — Paphos duplicate URLs + EN investment slug — priority

- [x] Five Paphos articles: keep `/en/blog/...`, **301** the German-path `/blog/...` copies (same English slugs) to the EN URLs
- [x] Sitemap lists only the `/en/blog/` versions
- [x] `/en/blog/immobilie-als-kapitalanlage-berlin` is English on a German slug and splits visibility with the DE post. Rename to an English slug (e.g. `/en/blog/berlin-property-investment-guide`) **or** fold into `/en/blog/berlin-real-estate-investment-guide-2026` if the content overlaps
- [x] 301 the old EN URL
- [x] hreflang pair points at the German post

**Live 2026-09-21.** The five Paphos posts stay at `/en/blog/{english-slug}`. `/blog/{slug}` and `/de/blog/{slug}` 301 there, and the sitemap lists only those English URLs. The investment post stays paired: `/en/blog/immobilie-als-kapitalanlage-berlin` 301s to `/en/blog/berlin-real-estate-investment-guide-2026`, and hreflang points at `/blog/immobilie-als-kapitalanlage-berlin`.

### S5 — Tenant-occupied strategy page — priority

Live copy already has broken umlauts in `views/berlin-investment-strategy-de.ejs` (`Zurueck`, `Fuellen`).

- [x] Fix calculator/UI strings: Füllen, Zurück, Verfügbarer, Geschätzt
- [x] Add a source for “~222k Wohnungen bis 2040”, ideally an official Berlin Senate page
- [x] Link **to** this page from `/blog/vermietete-wohnung-kaufen-berlin`
- [x] Link **back** from the strategy page to that post
- [x] **Ask Adi** (do not guess): is this page for ads/email, or for organic search? That decides the next treatment — **ads**

**Live 2026-09-22.** Calculator labels and result notes use real umlauts. The ~222k stat cites the Senate page [StEP Wohnen 2040](https://www.berlin.de/sen/stadtentwicklung/planung/stadtentwicklungsplaene/step-wohnen-2040/) (222.000 neue Wohnungen, Beschluss 3. September 2024). The strategy page links to `/blog/vermietete-wohnung-kaufen-berlin`; that post’s German body links back to `/berlin-mieter-belegte-einstiegsstrategie`. The English pair does the same with `/en/blog/buying-tenanted-apartment-berlin` and `/en/berlin-tenant-occupied-entry-strategy`. José confirmed this is an ads landing, so both language versions are `noindex, follow` and left out of the sitemap. The pages stay live for campaigns.

### S6 — English district pages

- [x] EN versions of the 13 district pages under `/en/`
- [x] EN Ratgeber cards link to `/en/blog/` guides, not German slugs
- [x] hreflang pair each DE district page with its EN twin
- [x] Language switcher on district pages must not fall back to the generic EN listing
- [x] If 13 is too much this cycle: ship **Moabit, Charlottenburg, Mitte, Prenzlauer Berg** first and tell Adi the date for the rest — **shipped all 13**

**Live 2026-09-22.** All 13 English district pages are under `/en/properties-for-sale-{district}` (Mitte: `/en/properties-for-sale-mitte`). Each pairs with its German `/wohnung-kaufen-`* twin for hreflang and the language switcher. Ratgeber cards on EN pages use `/en/blog/{english-slug}` anchors. The English homepage district CTAs point at the EN district pages. Sitemap lists the 13 EN URLs.

### S7 — Six new posts (3 per week) + English versions

Same craft as the reworked Bezirke post: one keyword in slug, title, and H1; flowing sections; varied anchors; **4–6 in-text links** plus one to the relevant money or district page; official sources only; human read before publish.

Every post also gets `/en/blog/{english-keyword-slug}`: a real adaptation, not a machine translation; hreflang to the German post; internal links to `/en/` pages.


| #   | DE slug                                    | EN slug                                          | Must link to                                                |
| --- | ------------------------------------------ | ------------------------------------------------ | ----------------------------------------------------------- |
| 1   | `/blog/immobilienfinanzierung-berlin`      | `/en/blog/mortgage-financing-berlin`             | Ausländer post, Eigenkapital, money page                    |
| 2   | `/blog/lohnt-sich-immobilie-kaufen-berlin` | `/en/blog/is-buying-property-in-berlin-worth-it` | Immobilienpreise, Kapitalanlage, money page                 |
| 3   | `/blog/steuern-fuer-vermieter`             | `/en/blog/german-rental-property-taxes`          | Kapitalanlage pillar, Grunderwerbsteuer                     |
| 4   | `/blog/spekulationssteuer-immobilie`       | `/en/blog/capital-gains-tax-property-germany`    | Steuern für Vermieter, Kapitalanlage                        |
| 5   | `/blog/wohnung-kaufen-moabit-ratgeber`     | `/en/blog/buying-apartment-moabit-guide`         | Moabit district page, Bezirke comparison, money page        |
| 6   | `/blog/wohnung-kaufen-neukoelln-ratgeber`  | `/en/blog/buying-apartment-neukoelln-guide`      | Neukölln district page. GSC: buying queries sit on page 2–3 |


District Ratgeber posts **support** the landing pages. The landing page sells listings; the post answers buying questions and sends the reader on. They must not compete.

- [x] Week 1: posts 1–3 live in DE + EN — ids **160–162** (Finanzierung, Lohnt sich Kauf, Steuern für Vermieter). Covers `/images/blog/{slug}.jpg`. Official sources only. Script: `scripts/s7-week1-publish-posts.js`
- [x] Week 2: posts 4–6 live in DE + EN — ids **163–165** (Spekulationssteuer, Moabit-Ratgeber, Neukölln-Ratgeber). Script: `scripts/s7-week2-publish-posts.js`

**Done 2026-09-25.** Week 1 live with real EN adaptations. Sources: BaFin, Bundesbank, Gutachterausschuss / Senat Berlin, gesetze-im-internet / EStG, Senatsverwaltung Finanzen (Grunderwerbsteuer).

**Done 2026-09-30.** Week 2 live in DE + EN. Sources: § 23 EStG (gesetze-im-internet), Bezirksamt Mitte (Moabit), Bezirksamt Neukölln (fünf Ortsteile). No invented €/m². Reciprocal links from Steuern für Vermieter, Kapitalanlage, and the Bezirke post. Covers verified live the same day.

### S8 — Images in long guides

- [x] A photo of the area every few sections, starting with `/blog/wo-in-berlin-wohnung-kaufen`
- [x] District photos may link to the district pages
- [x] Keep real property photos as blog covers, with the link to the listing

**Done 2026-09-25.** Eight district photos in DE + EN body of id 159 (`wo-in-berlin-wohnung-kaufen` / `where-to-buy-apartment-in-berlin`): Mitte, Charlottenburg, Kreuzberg, Schöneberg, Moabit, Neukölln, Pankow, Spandau. Each image links to its district landing. Files: `/images/blog/wo-in-berlin-{district}.jpg`. Script: `scripts/s8-insert-district-images.js` (DB update, no Admin-Save). **Needs deploy** of the new JPGs for live image URLs.

### S9 — Titles and thin content (audit)

Adi approved the lists on 2026-09-29. Apply her titles exactly. Expand only the thin pages she marked. Leave the About pages.

- [x] Export the **17 long titles** (Berlin blog; title core without `| Sweet Home`) — with proposed ~55–60 keyword-first rewrites
- [x] Export **9 thin-page candidates** for Adi before changing any of them
- [x] Adi OK on which titles to shorten + which thin pages to touch — **2026-09-29**
- [x] Apply approved title shortenings (DB / templates; no Admin-Save DeepL risk on DE bodies) — script `scripts/s9-apply-approved-titles.js`, titles + `title_i18n` only
- [x] Apply only the thin-page actions Adi marks — expand Services, Owners, Spandau (DE+EN), Reinickendorf (DE+EN). About left as-is

**Export 2026-09-25:** `docs/drafts/blog/S9-LONG-TITLES-AND-THIN-PAGES.md`.
**Applied 2026-09-29. Verified live after deploy.** Titles (H1 follows `title_i18n`), Services, Owners, Spandau, and Reinickendorf (DE+EN). About left as-is. EN Reinickendorf was expanded with its German twin so the pair stays aligned; it was not one of the nine thin URLs.

### S10 — Small fixes (low)

- [x] Homepage carousel: one card says `Eigennutzung ab 2027` but the listing page and URL say `ab 2030`. Align the year
- [x] Listing schema: address warnings are warnings, not errors. When convenient, nest `address` inside `about` with type `Apartment` instead of on `RealEstateListing` directly

**Done 2026-09-27.** Property id 101 (`sanierungsbedurftige-altbauwohnung-eigennutzung-ab-2030`): DE/EN/ES titles now say 2030, matching the slug and the German listing title. Live homepage card confirmed. Listing JSON-LD puts `address` on `about` (`Apartment`; `House` on villa lists). Verified live 2026-09-27 on `/wohnungen-berlin-kaufen` and `/properties`.

---

# Phase N — Next two weeks (Adi 2026-08-10) — CLOSED

**Source:** `Sweet_Home_Dev_Tasks_Next_2_Weeks.docx` + Adi email 2026-08-10  
**Cadence:** Short weekly status email to Adi (as before).

### Status from last cycle (Adi’s closed list)

**Done and verified (per Adi):** related-posts titles; improved posts + six new drafts; unique H1s; district links on money page; Zimmer/Bad labels; footer year; Mitte/Pankow district links; German footer.

**Still open / carried over (Adi asks):** items marked below; also **send 30-URL redirect sample output**; one-line confirmation each for **breadcrumb schema** and **console housekeeping**.

---

### N1 — Publish the six drafts on clean German slugs

Approved for publishing. **Condition:** each post goes live at its **German keyword slug**. No draft / archive / English names in the slug.


| #   | Target live slug (example)               | Notes                                     |
| --- | ---------------------------------------- | ----------------------------------------- |
| 4   | `/blog/beste-bezirke-immobilien-berlin`  | From draft id 148 / live was English slug |
| 5   | `/blog/wohnungskauf-berlin-checkliste`   |                                           |
| 6   | `/blog/mietrecht-berlin-kaeufer`         |                                           |
| 7   | `/blog/neubau-oder-altbau-berlin`        |                                           |
| 8   | `/blog/berlin-stadtteile-familien`       |                                           |
| 9   | `/blog/vermietete-wohnung-kaufen-berlin` | Replaces old 40%-discount post            |


- [x] Publish all six at `/blog/[german-keyword]` with approved DE content (done with N2 script 2026-08-10)
- [x] **301** old URL `how-smart-investors-buy-berlin-at-a-40-discount` → new vermietete-wohnung post (in redirect map — **needs deploy**)
- [x] No draft/archive/English names left as the canonical slug

**Done when:** all six live at German keyword slugs; old discount post 301s to replacement.

---

### N2 — Fix duplicate blog URLs (**URGENT**, carried over) — do before / with N1

GSC: clean Berlin posts stuck in **“discovered, not indexed”** because each improved post has a twin `zz-archived-draft-review` URL that **canonicalises to itself**.

- [x] Keep **one URL per post** (German keyword slug); **301** each `zz-archived` URL to the clean URL; only the canonical URL indexable — DB: unpublished twins 145–147; redirects in `config/blog-slug-redirects-2026-08-10.json` (**needs deploy**)
- [x] Rename remaining **English slugs on German posts** to German keywords + **301** (script `scripts/n2-blog-slug-cleanup.js`, 2026-08-10)
- [x] Same cleanup for `**/en/**` versions: zz-archived twins unpublished; EN currently shares German slug (bilingual slugs = N10 follow-up)
- [x] Fix blog **title template**: removed `clampForSeo` ellipsis on post/list titles (`blogController.js`) — **needs deploy**
- [x] Confirm **sitemap** lists only clean URLs — excludes `zz-archived`* / `*-draft-review`* even if mis-published
- [x] **Request indexing** in Search Console for each cleaned post URL (**manual — José/Luis**) — done 2026-08-10

**German live slugs (2026-08-10):**
`kaufnebenkosten-berlin`, `immobilie-als-kapitalanlage-berlin`, `auslaender-immobilien-kaufen-berlin`, `beste-bezirke-immobilien-berlin`, `wohnungskauf-berlin-checkliste`, `mietrecht-berlin-kaeufer`, `neubau-oder-altbau-berlin`, `berlin-stadtteile-familien`, `vermietete-wohnung-kaufen-berlin`

**Done when:** exactly one indexable URL per language per post; old URLs 301; full titles; clean URLs submitted for indexing. ✅ (indexing requested 2026-08-10; Google may take days to reflect)

---

### N3 — Migration integrity (carried over)

- [x] Confirm old-domain redirects return **301** (not 302); CDN cache purged (root, `/en`, `/blog` were serving old cached pages) — re-check **2026-08-10** PASS
- [x] **Re-run 30-URL sample and send output to Adi** — report: `[docs/migration-n3-redirect-sample-2026-08-10.md](./migration-n3-redirect-sample-2026-08-10.md)`; email draft: `[docs/drafts/blog/EMAIL-TO-ADI-N3-2026-08-10.md](./drafts/blog/EMAIL-TO-ADI-N3-2026-08-10.md)`
- [x] One-line confirm **breadcrumb schema** OK — money page `BreadcrumbList` present 2026-08-10
- [x] One-line confirm **console housekeeping** done — Phase D (include in status email)
- [x] Analytics 404s: top bare `/for-sale/*`, property/project/blog slugs, `/regions` → **301** via `middleware/legacyBareSlugRedirect.js` (**needs deploy**)
- [x] TTFB on `/wohnungen-berlin-kaufen` + district pages: warm **under 800ms**; cold Charlottenburg outlier noted in report

**Done when:** sample shared; all 301s; cache clean; 404 views drop; TTFB under 800ms. ✅ (send email to Adi; 404 middleware deploy)

---

### N4 — Homepage: make it Berlin-first

- [x] **Title:** `Sweet Home Berlin | Immobilien und Neubauprojekte in Berlin` (Adi OK 2026-08-19)
- [x] **Meta description:** Adi-approved Berlin-only copy
- [x] **og:image:** `/images/berlin-hero.jpg` (replaces Dubai)
- [x] Leave H1 as-is (`home.hero.berlinTitle`)
- [x] Homepage: missing image alts + empty H2s if not already done (alts/footer shipped earlier — re-verify live)

**Done when:** title, description, share image lead with Berlin; no empty H2s / missing alts. ✅ (Adi approved copy 2026-08-19; ship with og/twitter title + unique cover fixes)

---

### N5 — Reduce Cyprus and Dubai crawl weight

GSC ~120 Cyprus/Dubai pages discovered but not indexed — wasting crawl budget.

- [x] Remove Cyprus/Dubai from **main nav**; keep **one link each in footer** — headers updated; footer points to hubs
- [x] Remove their listings from **sitemap**; **noindex** bulk individual listing pages — exclude `Cyprus`/`UAE` from sitemap; detail `noindex,follow`
- [x] Keep **one Cyprus hub** + **one Dubai hub** live and reachable — hubs remain in sitemap + footer
- [x] Blog index meta description: still English + mentions Cyprus/Dubai → rewrite **German, Berlin-focused** — `blog.list.metaDescription`

**Done when:** nav + sitemap Berlin-only; one hub each for CY/DXB; blog index description DE + Berlin. ✅ (deploy)

---

### N6 — District FAQ answers in HTML (carried over)

Charlottenburg FAQ answers only via JS (empty for crawlers); Pankow SSR is correct.

- [x] Server-render FAQ answers on **every** district page (like Pankow) — removed `hidden`; answers expanded in HTML
- [x] Verify: answer text appears in **View Source**

**Done when:** FAQ answers in View Source on every district page. ✅ (2026-08-13)

---

### N7 — Fix wrong districts on listings

- [x] Correct wrong Bezirk tags — Moabit (114, 260), Mitte (227), Neukölln (255)
- [x] Duplicate Moabit Erasmusstrasse listings — kept id 87; marked id 229 sold + **301** to 87
- [x] Card typo: `Bader` → `Bäder` on district property cards

**Done when:** correct Bezirk; duplicate resolved; typo fixed. ✅ (2026-08-13)

---

### N8 — Update domain on social profiles

- [x] Instagram, Facebook, LinkedIn, directories/listings: website → `sweethome-immobilien.de`
- [x] No profile still links to `sweet-home.co.il`

**Done when:** all accessible profiles point to `.de`. ✅ (confirmed 2026-08-13)

---

### N9 — New posts, three per week, publish directly

**Policy:** no draft-and-wait. Phase E checklist; German keyword in slug, title, H1; ≥4 in-text keyword-anchor links to other posts + money/district where fit; reciprocal link from most related existing post. Adi reviews live weekly.

#### Week 1

- [x] `/blog/immobilienpreise-berlin` — price overview (official Gutachterausschuss 2025/2026) — **live** id 154 (2026-08-13); competitor Guthmann link removed 2026-08-16
- [x] `/blog/grunderwerbsteuer-berlin` — **live** id 155 (2026-08-13); source Senatsverwaltung Finanzen FAQ
- [x] `/blog/mietrendite-berechnen` — formula + worked examples — **live** id 156 (2026-08-13)

**Reciprocal links (Week 1):** kapitalanlage → immobilienpreise + mietrendite; kaufnebenkosten → grunderwerbsteuer; beste-bezirke → immobilienpreise. Script: `scripts/n9-week1-publish-posts.js`.

#### Week 2

- [x] `/blog/eigenkapital-wohnungskauf` — **live** id 157 (2026-08-20); source Verbraucherzentrale (20–30 % + Nebenkosten) + Senatsverwaltung Finanzen (6 % GrESt)
- [x] `/blog/mietpreise-berlin-bezirk` — **live** id 158 (2026-08-20); Berliner Mietspiegel 2026 (Median 7,71 €/m²; Wohnlage-Mediane Tab. 13 Dokumentation); citable Wohnlage table (no competitor rent portals)
- [x] `/blog/wo-in-berlin-wohnung-kaufen` — **live** id 159 (2026-08-20); links all 13 district landing pages with keyword anchors

**Reciprocal links (Week 2):** kaufnebenkosten → eigenkapital; immobilienpreise → mietpreise; beste-bezirke → wo-in-berlin. Script: `scripts/n9-week2-publish-posts.js`. Covers: unique listing photos via `config/blogCoverListingLinks.js`.

**Done when:** six posts live by end of two weeks, each on keyword slug. (Week 1+2 = 6/6 ✅)

---

### N10 — English versions of the Berlin posts

**After N2 is done.**

- [x] EN versions of improved Berlin posts (DeepL DE→EN base; review before next Adi cycle)
- [x] English keyword slug under `/en/blog/`; hreflang pair; self-canonical per language — **code + DB 2026-08-26**
- [ ] Exception: **How foreigners can buy property in Berlin** — proper English edit, not machine output (existing EN kept if substantial; flag for Adi)

**15 posts live at EN slugs** (see `config/n10-berlin-post-slugs.js`). Script: `scripts/n10-publish-en-posts.js`. Schema: `slug_i18n` JSONB (`mitigations/add_slug_i18n_to_blog_posts.sql`).

**Redirects:** N10 rules in `middleware/seo404Classification.js` — `/en/blog/{de-slug}` → `/en/blog/{en-slug}`; old EN slugs retargeted to EN keyword slug.

**Done when:** each Berlin post has live EN at English keyword slug, correctly paired. ✅ (deploy code to activate routing/hreflang on production)

---

### N11 — Guide links on district pages

- [x] On each district page, low on page: small **Ratgeber** block with **2–4** relevant blog posts (fit the district — not the same three everywhere)
- [x] Descriptive keyword anchors (not “mehr lesen”)

**Implementation:** `config/districtRatgeberLinks.js` + block at top of `views/partials/berlin-district-related-links.ejs` (all 13 district pages).

**Done when:** every district page links 2–4 fitting guides with keyword anchors. ✅ (deploy)

---

# Phase M — Migration Fixes Now (HIGH PRIORITY)

**Source:** `Sweet_Home_Migration_Fixes_Now.docx` (Adi, 2026-08-04)  
**Rule:** Prioritise **P1** before other SEO/content work.

## P1 — Migration integrity (today)

- [x] **Change all redirects from 302 → 301.** App middleware already uses `res.redirect(301, …)` (`middleware/domainRedirect.js`). Live re-check **2026-08-04:** Adi’s sample URLs (and full phase4-sample) return **301** to matching `.de` URLs — **no 302** observed.  
  **Done when:** sample old URLs return **301** (not 302) to the matching `.de` URL. ✅

- [x] **Purge CDN / edge cache on `sweet-home.co.il`.** Live re-check **2026-08-04:** `/`, `/en`, `/blog` (and `?cachebust=1` variants) all return **301 to `.de`** — no **200 old HTML**. Stale edge cache Adi saw earlier is **not reproducible** from this check (`CF-Cache-Status: DYNAMIC`). If Adi’s region still sees 200s, Ronli should still **purge Cloudflare** for `sweet-home.co.il` as belt-and-suspenders.  
  **Done when:** all three return a **301 to `.de` with no query string**, from a cold client. ✅ (from our probe)

- [x] **Re-run the 30-URL sample check** — report: `[docs/migration-p1-redirect-sample-2026-08-04.md](./migration-p1-redirect-sample-2026-08-04.md)` (**33 URLs**, 32 exact PASS + 1 www→apex CHAIN). **Send that file / summary to Adi.**  
  **Done when:** sample output shared and every URL is a clean **1:1 301**. ✅ (www is two-hop 301: Cloudflare www→apex, then apex→`.de`)


| Item                       | Owner                                       | Date       | Notes                                            |
| -------------------------- | ------------------------------------------- | ---------- | ------------------------------------------------ |
| 302 → 301                  | Dev                                         | 2026-08-04 | Live = 301; no code change needed                |
| CDN purge `.co.il`         | Dev verified; Ronli if Adi still sees stale | 2026-08-04 | Apex `/` `/en` `/blog` already 301               |
| 30-URL re-check + send Adi | Dev                                         | 2026-08-04 | See `migration-p1-redirect-sample-2026-08-04.md` |


## P2 — Server speed

- [x] **TTFB improvements for money/district pages** (code 2026-08-05; **needs deploy**)  
  Baseline from this session: money ~0.4–1.2s, most districts ~0.3s, Charlottenburg outlier ~5s cold.  
  Shipped: 90s in-memory landing query cache, parallelize neighborhood counts + listings, tighten Berlin `WHERE` (city + not sold), `Cache-Control: s-maxage=60` on public landings.  
  **Done when:** TTFB **under 800ms** on money page and district pages — **re-measure after deploy** (warm origin + CDN).


| Item                       | Owner | Date       | Notes                                                  |
| -------------------------- | ----- | ---------- | ------------------------------------------------------ |
| Listing/district page TTFB | Dev   | 2026-08-05 | `utils/landingPageCache.js` + berlin/district handlers |


## P3 — On-page

- [x] **Homepage:** empty `alt` on Dubai/Cyprus/about images → descriptive DE/EN alts (code; needs deploy). Live audit: only those 3 content images (+ FB pixel) lacked alts; Adi’s “13 of 29” likely included older crawl / dynamic cards that already use `property.title`.
- [x] **Homepage:** empty `<h2>` — **none found** on live homepage 2026-08-05 (verified).
- [x] **Footer on German pages** — added missing DE keys (`regions`, staff login/register/forgot, Berlin links, etc.); `features` → “Angebote” (needs deploy).
- [x] `**/es/***` — noted low priority; Spanish already redirected/removed in app (`/lang/es` → `/`, Fix #7 maps). No further change this pass.

**Done when:** homepage images have alt text, empty H2s gone, German footer reads in German. (`/es/`* fixed or noted.) ✅ (pending deploy for alts/footer)


| Item                      | Owner | Date       | Notes                                      |
| ------------------------- | ----- | ---------- | ------------------------------------------ |
| Homepage alts + empty H2s | Dev   | 2026-08-05 | Alts fixed; empty H2 none live             |
| DE footer i18n            | Dev   | 2026-08-05 | `locales/de.json` footer keys              |
| `/es/*` 1:1 or 410        | Dev   | 2026-08-05 | Noted; existing redirects cover drop of ES |


---

# Phase A — Bug: German related-posts titles

**Done when:** On a German blog post, suggested/related posts show **German titles** (not English), and links still go to the German posts.

- [x] Related/suggested posts box on DE blog pages shows the German title of each post
- [x] Prefer on-focus Berlin posts; avoid suggesting off-focus posts (e.g. Paphos / Cyprus) on Berlin pages when possible

**Notes / owner / date:**


| Item               | Owner | Date       | Notes                                                                                                      |
| ------------------ | ----- | ---------- | ---------------------------------------------------------------------------------------------------------- |
| Related titles fix | Luis  | 2026-08-03 | Fixed in `blogController.showPublic`: localize via `title_i18n[lang]`; same-geo filter for recommendations |


---

# Phase B — Improve top Berlin blog posts (drafts)

Use **Phase E checklist** + **Phase F internal link map**. Start with these 6, then the rest.

**Done when:** First 6 are improved as drafts (content + structure + FAQ where fit + in-content internal links) and shared with Adi; remaining posts follow after.

### First 6 (priority)


| #   | URL slug                                                   | Target keyword / role              | Status                                                                               |
| --- | ---------------------------------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------ |
| 1   | `/blog/hidden-costs-of-buying-property-in-berlin`          | Kaufnebenkosten Berlin             | [x] **Published live** DE (`*_i18n.de`) 2026-08-05                                   |
| 2   | `/blog/berlin-real-estate-investment-guide-2026`           | Investor pillar                    | [x] **Published live** DE 2026-08-05                                                 |
| 3   | `/blog/how-foreigners-can-buy-property-in-berlin`          | Foreign buyers (strengthen EN too) | [x] **Published live** DE 2026-08-05 (EN strengthen later)                           |
| 4   | `/blog/best-berlin-districts-for-property-investment`      | Districts for investment           | [x] **Approved** — publish as `/blog/beste-bezirke-immobilien-berlin` (N1; after N2) |
| 5   | `/blog/what-to-check-before-buying-an-apartment-in-berlin` | Pre-purchase checks                | [x] **Approved** — publish as `/blog/wohnungskauf-berlin-checkliste` (N1)            |
| 6   | `/blog/berlin-rental-laws-explained-for-property-buyers`   | Rental laws / investors            | [x] **Approved** — publish as `/blog/mietrecht-berlin-kaeufer` (N1)                  |


### Next wave (after first 6)


| #   | URL slug                                                | Notes                        | Status                                                                             |
| --- | ------------------------------------------------------- | ---------------------------- | ---------------------------------------------------------------------------------- |
| 7   | `/blog/new-build-vs-altbau-in-berlin-which-is-better`   | + district / money links     | [x] **Approved** → `/blog/neubau-oder-altbau-berlin` (N1)                          |
| 8   | `/blog/best-berlin-districts-for-families`              | + district / money links     | [x] **Approved** → `/blog/berlin-stadtteile-familien` (N1)                         |
| 9   | `/blog/how-smart-investors-buy-berlin-at-a-40-discount` | Reframe “40% discount” angle | [x] **Approved** → `/blog/vermietete-wohnung-kaufen-berlin` + **301** old URL (N1) |


**Hand-off (updated 2026-08-10):** Drafts #4–#9 **approved by Adi**. Publish on **German keyword slugs** after/with **N2 duplicate URL cleanup**. Do not leave content on English or zz-archived slugs as canonical.

**Publish checklist (drafts → live):**

- [x] Sync Adi’s edited CMS draft content into live posts’ `*_i18n.de` (Kaufnebenkosten first — most edits) — #1–3
- [x] Spot-check live DE URLs + internal links (#1–3)
- [x] Archive draft-review posts for #1–3 (`zz-archived-*`) — **N2: these twins must 301 to clean URLs and stop self-canonicalizing**
- [ ] **N1+N2:** Publish #4–#9 on German keyword slugs; 301 English + zz-archived URLs; fix title ellipsis; sitemap + GSC indexing

---

# Phase C — Headings + money page

### C1. Unique H1s on main Berlin pages

Crawl note: no missing H1 / no double H1 — but several listing / category / project pages share a generic H1 (e.g. “Immobilien zum Verkauf in Berlin, Deutschland”).

**Done when:** Main Berlin pages each have a unique, descriptive H1.

- [x] Audit main Berlin listing / hub / money pages for generic shared H1  
  - Money DE `Wohnungen in Berlin kaufen` + district landings already unique  
  - Shared generic H1 was on **property list** (city filter, incl. `?neighborhood=`) and **project list** (raw `Germany` in DE H1)
- [x] Give each main Berlin page a unique H1 (code 2026-08-05; **needs deploy**)  
  - Listing city: `Alle Immobilien in {city}` (≠ money H1)  
  - Listing neighborhood: `Immobilien in {neighborhood}, {city}`  
  - Projects: localized country/city; city H1 `Entwicklungsprojekte in {city}`; neighborhood variant when filtered

### C2. Money page: `/wohnungen-berlin-kaufen`

Content already in place.

**Done when:** Breadcrumb schema valid + district links live.

- [x] Confirm breadcrumb schema is valid — live check 2026-08-05: `BreadcrumbList` Startseite → Wohnungen in Berlin kaufen (required fields present)
- [x] Confirm in-content / structural links to district pages are live — neighborhood grid CTAs already map DE districts; curated “Beliebte Berliner Stadtteile” + best-areas bullets now include/link **Moabit, Mitte, Pankow** (+ Charlottenburg/Neukölln in best-areas). **Needs deploy** for curated/best-areas link updates.

---

# Phase D — Housekeeping + QA cleanup

### D1. Property page housekeeping

**Done when:** Browser console is clean on a property page.

- [x] Remove leftover debug code (`console.log`, etc.)
- [x] Remove forced debug inline styles (e.g. `z-index: 99999` on similar-property links)
- [x] Fix Leaflet source-map warning (don’t load `.js.map` in production, or allow it in CSP)

### D2. QA cleanup (go-live check leftovers)

**Done when:** Fixed, or noted back to Adi with a reason.

- [x] Footer “Regions”: de-emphasize Cyprus / Dubai (Berlin focus)
- [x] Property cards: localize `beds` / `bath` on German pages
- [x] Mitte and Pankow: link to their own pages, not filter URLs
- [x] Footer year: update from 2025 → current year
- [x] FAQ answers on blog + money pages: visible text (not hidden)

**Notes (2026-08-03):**

- Leaflet now served from `/js/libs/leaflet.js` (no sourceMappingURL)
- New pages: `/wohnung-kaufen-berlin-mitte`, `/wohnung-kaufen-pankow`
- Money-page + district FAQs render answers visible by default
- Blog FAQ content lives in CMS HTML (not accordion-hidden); no change needed unless a specific post hides answers

---

# Phase E — Blog best-practices checklist

Use this for every Berlin post improvement or new post. Write in the **page’s own language** (German for German posts).

### 1. Keyword placement

- [ ] One main keyword (from keyword set)
- [ ] Keyword clearly in URL slug, meta title, and H1 (wording can vary slightly)

Example: keyword `Kaufnebenkosten Berlin` → slug `.../kaufnebenkosten-berlin`, title/H1 similar.

### 2. Length and depth

- [ ] Real sentences/paragraphs (not only bullets)
- [ ] Aim ~1,000–1,800 words for buying/investment guides (match topic)
- [ ] Calibrate vs Google top 5 for the keyword (length + topics covered); write better, do not copy

### 3. Headings

- [ ] One H1 (post title)
- [ ] H2 for main sections; H3 only under H2 when needed
- [ ] No skipped heading levels

### 4. German quality

- [ ] German nouns capitalized correctly (Grunderwerbsteuer, Notargebühren, …)
- [ ] Natural German — read aloud; not machine-translated feel

### 5. Internal links (inside the text)

- [ ] 2–4 contextual links in the article body
- [ ] At least one to the relevant money page
- [ ] Plus 1–2 related posts
- [ ] Meaningful anchors including the target page keyword (not “hier klicken”)

### 6. FAQ (optional)

- [ ] Short FAQ with real related questions where it fits
- [ ] FAQ schema optional — don’t over-invest (rich results rare now)

### 7. Trust and sources

- [ ] Cite credible sources for data (with links)
- [ ] Where helpful: quote a real person (Sweet Home expert / client / external)

### 8. Author, freshness, image, meta

- [ ] Real author + role shown
- [ ] Date and figures updated
- [ ] One relevant image with alt text
- [ ] Unique meta title + meta description including the keyword

### 9. CTA

- [ ] Clear next step at the end (consultation and/or Berlin properties), linked

**Quick test:** Is this the best, most useful answer for the keyword vs what currently ranks? If yes → **publish** (Adi reviews live weekly). Homepage/money copy still needs her OK first.

---

# Phase F — Internal link map (in-content)

Add links **inside the page body** (not only menu/footer). New domain: `sweethome-immobilien.de`.

**Rule:** Every blog post = **2–4** contextual body links. At least one money page + related posts. Descriptive German anchors; vary them (avoid exact-match spam).

### Berlin blog posts


| #   | From page                                                  | Link to                                                            | Suggested anchors                                                         | Notes                                                                                             | Done      |
| --- | ---------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | --------- |
| 1   | `/blog/hidden-costs-of-buying-property-in-berlin`          | Money page; Grunderwerbsteuer post; Ablauf post                    | Wohnung kaufen in Berlin; Grunderwerbsteuer Berlin; Ablauf Immobilienkauf | Kaufnebenkosten post — draft links money + interim related posts; swap when dedicated posts exist | [x] draft |
| 2   | `/blog/berlin-real-estate-investment-guide-2026`           | Money; Kapitalanlage; Mietrendite; Immobilienpreise                | Wohnung kaufen Berlin; Immobilie als Kapitalanlage; Mietrendite berechnen | Investor pillar — draft has money + cluster links; add immobilienpreise post when live            | [x] draft |
| 3   | `/blog/how-foreigners-can-buy-property-in-berlin`          | EN money `/en/properties-for-sale-berlin`; Ablauf; Kaufnebenkosten | buy an apartment in Berlin; the buying process; cost of buying            | DE draft done; EN strengthen after Adi OK                                                         | [x] draft |
| 4   | `/blog/best-berlin-districts-for-property-investment`      | District pages with inventory; money                               | Wohnung kaufen Kreuzberg; Wohnung kaufen Berlin                           | Only districts with stock                                                                         | [x] draft |
| 5   | `/blog/what-to-check-before-buying-an-apartment-in-berlin` | Money; Kaufnebenkosten; Ablauf                                     | Wohnung kaufen Berlin; Kaufnebenkosten Berlin                             |                                                                                                   | [x] draft |
| 6   | `/blog/berlin-rental-laws-explained-for-property-buyers`   | Kapitalanlage; Mietrendite; money                                  | Immobilie als Kapitalanlage; Mietrendite berechnen                        | Investor-relevant                                                                                 | [x] draft |
| 7   | `/blog/new-build-vs-altbau-in-berlin-which-is-better`      | Money; districts                                                   | Wohnung kaufen Berlin; Altbauwohnung Berlin                               |                                                                                                   | [x] draft |
| 8   | `/blog/best-berlin-districts-for-families`                 | Districts; money                                                   | Wohnung kaufen in [Bezirk]; Wohnung kaufen Berlin                         |                                                                                                   | [x] draft |
| 9   | `/blog/how-smart-investors-buy-berlin-at-a-40-discount`    | Investor pillar; money; Kapitalanlage                              | Immobilie als Kapitalanlage Berlin; Wohnung kaufen Berlin                 | Reframed tenanted/vacant gap                                                                      | [x] draft |


### Money pages and structure (hub & spoke)


| #   | From page                                          | Link to                                           | Suggested anchors                                        | Notes                                     | Done |
| --- | -------------------------------------------------- | ------------------------------------------------- | -------------------------------------------------------- | ----------------------------------------- | ---- |
| 10  | Homepage `/`                                       | Berlin hub; money; investor pillar                | Immobilien in Berlin kaufen; Wohnung kaufen Berlin       | Lead with Berlin                          | [ ]  |
| 11  | Berlin hub `/immobilien-berlin-kaufen` *(create)*  | Money; districts; investor pillar                 | Wohnung kaufen Berlin; Wohnung kaufen [Bezirk]           | Central spoke                             | [ ]  |
| 12  | `/wohnungen-berlin-kaufen` (money)                 | Districts; hub (up); Kaufnebenkosten; Ablauf      | Wohnung kaufen [Bezirk]; Kaufnebenkosten Berlin          |                                           | [ ]  |
| 13  | District pages (e..g. `/wohnung-kaufen-kreuzberg`) | Money (up); hub (up); 1–2 neighbour districts     | Wohnung kaufen Berlin; Wohnung kaufen [Nachbarbezirk]    | Remove spammy full-list block; keep a few | [ ]  |
| 14  | `/en/properties-for-sale-berlin` (EN money)        | EN blog (foreigners, how-to-buy)                  | how to buy an apartment in Berlin; buying as a foreigner |                                           | [ ]  |
| 15  | Individual property listing                        | Its district (up); money (up); 2 similar listings | Wohnung kaufen [Bezirk]; Wohnung kaufen Berlin           | Breadcrumb up                             | [ ]  |


### Off-focus (skip)


| #   | Pages                        | Action                              |
| --- | ---------------------------- | ----------------------------------- |
| 16  | 5 Cyprus posts + Dubai pages | No internal-link work; deprioritize |


**Key URLs (money / hub)**


| Role            | URL                              |
| --------------- | -------------------------------- |
| DE money        | `/wohnungen-berlin-kaufen`       |
| DE hub (create) | `/immobilien-berlin-kaufen`      |
| EN money        | `/en/properties-for-sale-berlin` |


---

# Phase G — Pages & keywords map (beyond first stretch)

From `Sweet_Home_Pages_and_Keywords_Berlin.xlsx`. Do **after** Phases A–D and the first 6 blog drafts unless Adi says otherwise.

### German pages


| Purpose      | URL                                               | Status                   | Primary keyword                | Vol/mo | Action                                                   | Done        |
| ------------ | ------------------------------------------------- | ------------------------ | ------------------------------ | ------ | -------------------------------------------------------- | ----------- |
| Money        | `/wohnungen-berlin-kaufen`                        | Exists                   | wohnung kaufen berlin          | 8,900  | Optimize: fix double-brand title; expand; link districts | [ ]         |
| Money        | `/haus-kaufen-berlin`                             | **Missing**              | haus kaufen berlin             | 8,100  | **CREATE** — biggest gap                                 | [ ]         |
| Hub          | `/immobilien-berlin-kaufen`                       | **Missing**              | immobilien berlin kaufen       | 1,300  | **CREATE** — links wohnung/haus/districts                | [ ]         |
| District     | `/wohnung-kaufen-prenzlauer-berg`                 | Exists                   | wohnung kaufen prenzlauer berg | 350    | Optimize                                                 | [ ]         |
| District     | `/wohnung-kaufen-charlottenburg`                  | Exists                   | wohnung kaufen charlottenburg  | 300    | Optimize                                                 | [ ]         |
| District     | `/wohnung-kaufen-kreuzberg`                       | Exists                   | wohnung kaufen kreuzberg       | 150    | Optimize                                                 | [ ]         |
| District     | `/wohnung-kaufen-friedrichshain-kreuzberg`        | Exists                   | wohnung kaufen friedrichshain  | 150    | Optimize                                                 | [ ]         |
| District     | `/wohnung-kaufen-neukoelln`                       | Exists                   | wohnung kaufen neukölln        | TBC    | Optimize                                                 | [ ]         |
| District     | `/wohnung-kaufen-moabit`                          | Exists                   | wohnung kaufen moabit          | TBC    | Optimize                                                 | [ ]         |
| District     | `/wohnung-kaufen-wedding`                         | Exists                   | wohnung kaufen wedding         | TBC    | Optimize                                                 | [ ]         |
| District     | `/wohnung-kaufen-schoeneberg`                     | Exists                   | wohnung kaufen schöneberg      | TBC    | Optimize                                                 | [ ]         |
| District     | `/wohnung-kaufen-tempelhof`                       | Exists                   | wohnung kaufen tempelhof       | TBC    | Optimize                                                 | [ ]         |
| District     | `/wohnung-kaufen-spandau`                         | Exists                   | wohnung kaufen spandau         | TBC    | Optimize (low priority)                                  | [ ]         |
| District     | `/wohnung-kaufen-reinickendorf`                   | Exists                   | wohnung kaufen reinickendorf   | TBC    | Optimize (low priority)                                  | [ ]         |
| District     | `/wohnung-kaufen-berlin-mitte`                    | Exists (created Phase D) | wohnung kaufen berlin mitte    | 400    | Optimize further as needed                               | [x] created |
| District     | `/wohnung-kaufen-pankow`                          | Exists (created Phase D) | wohnung kaufen pankow          | TBC    | Optimize further as needed                               | [x] created |
| Blog refresh | `/blog/hidden-costs-of-buying-property-in-berlin` | Exists                   | kaufnebenkosten berlin         | 200    | Refresh + German QA                                      | [ ]         |
| Blog refresh | `/blog/berlin-real-estate-investment-guide-2026`  | Exists                   | immobilie als kapitalanlage    | 600    | Refresh into investor pillar                             | [ ]         |
| Blog create  | `/blog/immobilienpreise-berlin`                   | **Live** id 154          | immobilienpreise berlin        | 2,400  | **CREATE** — Phase **N9 week 1**                         | [x]         |
| Blog create  | `/blog/grunderwerbsteuer-berlin`                  | **Live** id 155          | grunderwerbsteuer berlin       | 1,500  | **CREATE** — Phase **N9 week 1**                         | [x]         |
| Blog create  | `/blog/mietrendite-berechnen`                     | **Live** id 156          | mietrendite berechnen          | TBC    | **CREATE** — Phase **N9 week 1**                         | [x]         |
| Blog create  | `/blog/eigenkapital-wohnungskauf` *(slug TBC)*    | **Missing**              | eigenkapital wohnungskauf      | TBC    | **CREATE** — Phase **N9 week 2**                         | [ ]         |
| Blog create  | `/blog/mietpreise-berlin-bezirk` *(slug TBC)*     | **Missing**              | mietpreise berlin              | TBC    | **CREATE** — Phase **N9 week 2**                         | [ ]         |
| Blog create  | `/blog/wo-in-berlin-wohnung-kaufen` *(slug TBC)*  | **Missing**              | wo in berlin wohnung kaufen    | TBC    | **CREATE** — Phase **N9 week 2**; link all districts     | [ ]         |
| Blog create  | `/blog/grundbuch-eintragung-kosten`               | **Missing**              | grundbuch eintragung kosten    | 700    | **CREATE** (later)                                       | [ ]         |
| Blog create  | `/blog/ablauf-immobilienkauf`                     | **Missing**              | ablauf immobilienkauf          | 250    | **CREATE** (later)                                       | [ ]         |


### English pages


| Purpose      | URL                                                  | Status  | Primary keyword                       | Action                                       | Done |
| ------------ | ---------------------------------------------------- | ------- | ------------------------------------- | -------------------------------------------- | ---- |
| Money        | `/en/properties-for-sale-berlin`                     | Exists  | buy apartment in berlin germany       | Optimize: fix double-brand title; strengthen | [ ]  |
| Districts EN | `/en/wohnung-kaufen-[district]`                      | Missing | buy apartment in [district] berlin    | CREATE mirrors of DE districts               | [ ]  |
| Blog refresh | `/en/blog/how-foreigners-can-buy-property-in-berlin` | Exists  | can foreigners buy property in berlin | Refresh; strengthen                          | [ ]  |
| Blog create  | `/en/blog/how-to-buy-an-apartment-in-berlin`         | Missing | how to buy an apartment in berlin     | CREATE                                       | [ ]  |
| Blog refresh | `/en/blog/berlin-real-estate-investment-guide-2026`  | Exists  | berlin real estate investment         | Refresh into EN investor pillar              | [ ]  |


### Crawl corrections (from Adi)

- **11 Berlin district pages already exist** — they need **optimizing**, not creating (Prenzlauer Berg, Charlottenburg, Kreuzberg, Friedrichshain-Kreuzberg, Neukölln, Moabit, Wedding, Schöneberg, Tempelhof, Spandau, Reinickendorf).
- Still missing to **create:** `/haus-kaufen-berlin`, hub `/immobilien-berlin-kaufen`, Mitte page, EN district pages.
- **Optimize means:** fix double-brand title; unique content (not city-swapped template); hreflang; internal links up to money + hub; target the district keyword.
- **Watch-out:** District pages look template-generated (duplicate-title groups) — need genuinely unique local content or they compete with each other.

---

# Phase T — Fixes before the next post list (Adi 2026-10-01) — CLOSED

Source: `Sweet_Home_Fixes_Oct_2026.docx`. Review of the published posts, plus items still open. The next blog list waits until these are done.

**Do first:** T1 and T3. Adi called both urgent. Google treats a popup that covers the page for search visitors as an intrusive interstitial.

### T1 — English posts link only to English pages — urgent

- [x] Audit every EN blog body. Internal links go to `/en/` pages, never to a German district page or a German post
- [x] Same for the “Relevant pages” block (example Adi named: `/en/blog/mortgage-financing-berlin`, and the EN Moabit and Neukölln guides)
- [x] Fix the landing-link map where the English URL is still the German path (`config/internalLandingPresets.js`, Moabit and the other districts)
- [x] No Admin-Save. DB update of `content_i18n.en` only

Verified live 2026-10-01. All 26 English posts: article links and the Relevant pages block point only at `/en/` URLs. Moabit and Neukölln district pages return 200. German bodies still link to German pages.

### T2 — Writing and link rules (fix existing, then keep)

- [x] No em dashes in copy from now on. Use a comma or a shorter sentence
- [x] Internal links open in the same tab. Only external links (berlin.de and other outside sources) open in a new tab. Some posts currently do the opposite
- [x] Internal links point at the final URL, not an old URL that redirects (example: `/en/blog/wohnung-kaufen-neukoelln-ratgeber` should be `/en/blog/buying-apartment-neukoelln-guide`)
- [x] Links sit inside the sentence, not as a standalone “Browse X properties” line. Apply to `/en/blog/berlin-real-estate-investment-guide-2026`, same principle as the Bezirke rework

Live in the database 2026-10-02 (no code deploy). All 26 published posts. Spaced dashes are commas. Numeric ranges such as 30–40 stay. Internal links stay in this tab and use the final path. External sources still open in a new tab. On the English investment guide, district names are linked inside the sentence. The English Bezirke post no longer has the standalone district list. Contact buttons at the end of a post stay.

### T3 — Popup rules — urgent

Even if the popup stays, it must follow these rules. If it is removed entirely, this task closes itself.

- [x] Real exit intent only
- [x] Desktop only
- [x] At most once per session
- [x] Never auto-open on mobile
- [x] Never open shortly after a visitor arrives from Google

Deployed 2026-10-02. The new script is on the server (exit intent, desktop, once per session, 45s Google grace). The live theme is `default`, so the overlay is not in the page until Christmas mode is turned on. ContactBeat is unchanged.

### T4 — Language switcher on blog posts

The switcher builds the other language by swapping the `/en/` prefix and keeping the same slug. On the EN Moabit guide, Deutsch points at `/blog/buying-apartment-moabit-guide`. German and English slugs differ, so the click often misses the paired post. A redirect only saves the cases that happen to have one.

- [x] The switcher links directly to the paired URL of the other language
- [x] The same map drives the hreflang tags
- [x] Check a post whose slugs differ (Moabit guide) and one whose slugs match

Verified live 2026-10-02. On the English Moabit guide, Deutsch goes to `/blog/wohnung-kaufen-moabit-ratgeber` and that request stays (200) even with an English cookie. hreflang uses the same pair. English-only Paphos posts keep both languages on `/en/blog/`.

### T5 — Doubled year in the title tag

On `/en/blog/berlin-real-estate-investment-guide-2026` the title tag reads `Berlin Real Estate Investment Guide 2026 (2026)`. The page H1 is fine. Google shows the title tag.

- [x] Stop appending `(2026)` when the slug ends in `-2026` (`blogController.js` treats a trailing number in the slug as a duplicate suffix)
- [x] Confirm the title tag no longer contains `(2026)` and that real duplicate slugs (`-2`, `-3`) still get a suffix

Verified live 2026-10-02. Title tag is `Berlin Real Estate Investment Guide 2026 | Sweet Home`. The H1 matches, without `(2026)`. Property-prices title is clean too. A one- or two-digit slug ending (`-2`, `-3`) still adds that number.

### T6 — Services and For Sellers — verify, then fill only what is still thin

Adi still sees these as short. S9 already expanded them on 2026-09-29. Check the live HTML before writing them again.

- [x] `/services` and `/en/services`: concrete scope for each service is in the server HTML, not only in the first tab
- [x] `/owners` and `/en/owners`: what sellers get (valuation, documents, marketing, negotiation)
- [x] Meta description on `/services` is Berlin, in the page language. It must not still say “Expert real estate services in Cyprus, Dubai, and Berlin” on the German page

Verified live 2026-10-02. Services already listed buying, management, and financing, and the German services meta is Berlin. The seller pages now name valuation, the document set, marketing, and negotiation, in German and English.

### T7 — German interface labels

- [x] “Last updated” on German blog posts is German
- [x] Footer items that still render in English on German pages are localized

Verified live 2026-10-02. German posts show `Zuletzt aktualisiert`. Footer `Support` is `Kundenservice`, and `Berlin apartments (EN)` is `Wohnungen in Berlin (Englisch)`. The English footer keeps the English labels.

### T8 — Current-listing cards in posts

- [x] A server-rendered block of 2–3 current listings (photo, title, price, link) in the middle or near the bottom of district and investment posts. Same spirit as the Ratgeber cards
- [x] Start with the Moabit and Neukölln guides, German and English

Verified live 2026-10-02. Moabit and Neukölln, German and English, each show three current listings after the article and before Relevant pages (photo, title, price, same-language link). The investment guide has no cards. A listing stored as Neukölln but titled Kreuzberg is left out. Other investment posts wait.

**Order:** T1 → T3 → T4 → T5 → T2 → T8 → T6 → T7. T1 and T3 unblock the next post list. T4 and T5 are small code fixes on the blog. T2 is one content pass after the link map is fixed, so posts are not edited twice. T8 needs that pass done. T6 starts with a live check. T7 is labels only.

---

# Phase U — Next two weeks (Adi 2026-10-06) — previous cycle

Source: `Sweet_Home_Tasks_Oct_Cycle.docx`. Adi says most Phase T fixes are in and the posts look good. Same working rule as the last batches: read the page as a reader before it goes live. Flowing text, images in long guides, no wall of links.

**Do first:** U0. The main build this cycle is U1.

**Keep for every item below (U6):**

- No em dashes. A comma or a shorter sentence. Number ranges can stay as 30–40.
- Internal links open in the same tab. External links (berlin.de, gesetze-im-internet.de, and other outside sources) open in a new tab.
- English pages link only to `/en/` pages. German pages link to German pages.
- Links point at the final URL, not a URL that redirects.
- One link per target per post. The link sits inside the sentence.
- No Admin-Save for German or English blog bodies. Update `content_i18n` with a script. Official sources only. Cover and inline images use relative `/images/blog/` paths.
- Human read-through before publish.

**Order:** U0 → U1 → U2 (the rows that wait on a new URL stay blocked until that URL is live) → U4 week 1 (Hausgeld) → U3 and the district Ratgeber posts → U5. U6 applies the whole way.

### U0 — Carry-overs Adi still sees as open

Adi says three Phase T items were reported done and are still unchanged. Check the live HTML before editing. A rewrite of a page that is already correct will fight the last deploy.

Live check on 2026-10-06, no cache:

- `/services` meta is `Leistungen von Sweet Home in Berlin: Kauf- und Verkaufsberatung, Verwaltung vermieteter Wohnungen und Finanzierung über Partner.` It does not mention Cyprus or Dubai. The German footer shows `Kundenservice`, not `Support`.
- `/owners` names `Preiseinordnung` and `Grundbuchauszug`. Meta is the Berlin seller sentence.
- `/en/blog/berlin-real-estate-investment-guide-2026` title is `Berlin Real Estate Investment Guide 2026 | Sweet Home`. No `(2026)`, no `Browse` lines, no em dashes. hreflang `de` and the Deutsch switcher both point at `/blog/immobilie-als-kapitalanlage-berlin`.
- `/blog/wohnung-kaufen-moabit-ratgeber` shows `Zuletzt aktualisiert`. Footer is `Kundenservice` and `Wohnungen in Berlin (Englisch)`.

- [x] Compare those four URLs again in a private window. If they still match the lines above, email Adi the live title, meta, and one footer label. Do not rewrite the pages.
- [x] Only if a named gap is still on the live HTML: Services and For Sellers are still a short stub, or the German `/services` meta is still the English Cyprus/Dubai sentence, or the footer on that German page is still mixed.
- [x] Only if still on the live HTML: the English investment guide still has `(2026)` in the title, standalone Browse lines, German district links, em dashes, or a language switcher that misses `/blog/immobilie-als-kapitalanlage-berlin`.
- [x] Only if still on the live HTML: German posts still say `Last updated`, or German footer items are still English.

Closed 2026-10-06. Rechecked live, no cache. No rewrite.

- `/services` meta is the Berlin German sentence. Footer: `Kundenservice`, `Wohnungen in Berlin (Englisch)`. `/en/services` meta is the Berlin English sentence.
- `/owners` and `/en/owners` include the valuation, document set, marketing, and negotiation paragraphs.
- Investment guide title has no `(2026)`. Article links and Relevant pages are `/en/` URLs. Deutsch and hreflang `de` go to `/blog/immobilie-als-kapitalanlage-berlin`.
- German Kapitalanlage post shows `Zuletzt aktualisiert`. German footer has no `Support` or `Last updated`.

Adi reviewed before this deploy landed, or from a cached page. Send her the lines above. Next is U1.

### U1 — Calculator pages (main project)

Real pages, own URL, server-rendered intro, the tool, and a visible FAQ. Built to earn links and capture leads. Two formulas are new. One tool already exists and only needs its own page.

The homepage mortgage tool is `views/home.ejs` (`#mortgage`, `#mortgageForm`) and `calculateMortgage()` in `public/js/home.js`. Keep that block on the homepage. The new page reuses it.

- [x] `/hypothekenrechner`: the homepage mortgage calculator on its own URL, still on the homepage too. Intro and FAQ like the other two. This is the quickest of the three.
- [x] `/kaufnebenkosten-rechner`. Target query: `kaufnebenkosten rechner`. Bundesland dropdown, because transfer tax differs by state. Default: Berlin. One lookup table from official state rates, not a guessed list. Inputs: purchase price, state, agent commission yes/no. Output: transfer tax, notary and land registry estimate, agent share, total, and total as % of price. Label notary and land registry as an estimate, using the ranges already in the Kaufnebenkosten post.
- [x] `/mietrendite-rechner`. Target query: `mietrendite rechner`. Gross/net toggle (`bruttomietrendite rechner` is its own query). Inputs: price, monthly cold rent, purchase costs %, non-recoverable annual costs. Output: gross yield, net yield, price-to-rent multiple. Gross yield uses monthly cold rent × 12, divided by price. Net yield uses (annual cold rent − non-recoverable costs) ÷ (price + purchase costs). Same formulas as `/blog/mietrendite-berechnen`.
- [x] Each page: 200 to 300 words of intro above or beside the tool (what it calculates, what a realistic input looks like), 4 to 5 FAQ answers in the HTML, and links to the matching guides. Kaufnebenkosten calculator links to the Kaufnebenkosten and Grunderwerbsteuer posts. Yield calculator links to the Mietrendite and Kapitalanlage posts.
- [x] Tools stay in German. Do not add a thin English twin this cycle. The English anchor `calculator (German)` waits for U2, now that the URLs are live.
- [x] Add the three URLs to the sitemap. Each returns 200, the FAQ text is in the HTML, and a sample calculation matches the published blog formula.

Live 2026-10-06, no cache. Homepage mortgage tool still present.

- `/hypothekenrechner` — 1.419 € on 350.000 / 70.000 / 30 years / 4,50 %. Intro 238 words. Five FAQ answers in the HTML.
- `/kaufnebenkosten-rechner` — Berlin default, 450.000 € with agent, 49.815–52.065 €. Intro 238 words.
- `/mietrendite-rechner` — 4,0 % gross, 2,9 % net, 25,0×. Intro 202 words.
- `/en/` twins return 404. hreflang is `de` and `x-default`. Sitemap lists each German URL once.
- Guide links return 200 in the same tab. The Berlin finance link opens in a new tab. No em dashes.

### U2 — Older guides link back to the new posts

The newer posts already link out. The older guides do not link back. Weave each link into a sentence. One link per target per post. Same links on the English version, with the English URL. Where the target is a German calculator, the English anchor is `calculator (German)`.

| Older guide (DE / EN) | Add a link to |
| --- | --- |
| Kaufnebenkosten Berlin / cost of buying | Immobilienfinanzierung Berlin, and `/kaufnebenkosten-rechner` once U1 is live |
| Eigenkapital Wohnungskauf / down payment | Immobilienfinanzierung Berlin, Lohnt sich der Immobilienkauf |
| Immobilie als Kapitalanlage / investment guide | Steuern für Vermieter, Spekulationssteuer, Lohnt sich der Immobilienkauf |
| Mietrendite berechnen / rental yield | Steuern für Vermieter, and `/mietrendite-rechner` once U1 is live |
| Immobilienpreise Berlin / property prices | Lohnt sich der Immobilienkauf, Moabit Ratgeber, Neukölln Ratgeber |
| Wo in Berlin Wohnung kaufen / where to buy | Moabit Ratgeber, Neukölln Ratgeber, then the Prenzlauer Berg and Kreuzberg Ratgeber posts once U4 is live |
| Ausländer Immobilien kaufen / foreigners | Immobilienfinanzierung Berlin |
| Wohnungskauf Checkliste / what to check | Immobilienfinanzierung Berlin, and the Hausgeld post once U4 is live |
| District pages Moabit and Neukölln | Their own Ratgeber post, from the Ratgeber card block (`config/districtRatgeberLinks.js`) |

- [x] Kaufnebenkosten Berlin, DE and EN
- [x] Eigenkapital Wohnungskauf, DE and EN
- [x] Kapitalanlage pillar, DE and EN
- [x] Mietrendite berechnen, DE and EN (calculator link waits on U1)
- [x] Immobilienpreise Berlin, DE and EN
- [x] Wo in Berlin Wohnung kaufen, DE and EN (new district posts wait on U4)
- [x] Ausländer Immobilien kaufen, DE and EN
- [x] Wohnungskauf Checkliste, DE and EN (Hausgeld link waits on U4)
- [x] Moabit and Neukölln district pages: Ratgeber card includes that district’s guide, DE and EN. Live 2026-10-06. The district guide is the first card. English cards use the English guide URL.

Live 2026-10-06, no cache. Each new link is one sentence in the article, same tab. English calculator links use the German URL and the anchor `calculator (German)`. Spekulationssteuer was already linked from the investment guide. Moabit and Neukölln were already linked from the where-to-buy guide. Prenzlauer Berg, Kreuzberg, and Hausgeld still wait on U4.

No Admin-Save. Script update of `content_i18n.de` and `content_i18n.en` only.

### U3 — English district pages, batch 2

S6 already published all 13 English district URLs, including these four. Do not create a second URL.

Same pattern as the live Moabit and Spandau English pages: unique intro, FAQ in the HTML, listings, hreflang to the German twin, language switcher to that twin, Ratgeber cards pointing at `/en/blog/` guides.

Order:

1. Prenzlauer Berg: `/en/properties-for-sale-prenzlauer-berg` pairs with `/wohnung-kaufen-prenzlauer-berg`
2. Neukölln: `/en/properties-for-sale-neukoelln` pairs with `/wohnung-kaufen-neukoelln`
3. Charlottenburg: `/en/properties-for-sale-charlottenburg` pairs with `/wohnung-kaufen-charlottenburg`
4. Mitte: `/en/properties-for-sale-mitte` pairs with `/wohnung-kaufen-berlin-mitte`

More districts only if these four are done.

- [x] Confirm each of the four URLs returns 200 and the switcher and hreflang use the German twin, not the generic Berlin listings page. Live 2026-10-13, no cache.
- [x] English Ratgeber cards on these four link to `/en/blog/` guides. Neukölln already leads with `buying-apartment-neukoelln-guide`. Prenzlauer Berg and Kreuzberg guide cards went live with U4 on 2026-10-13.
- [x] The four pages were the short S6 template next to Spandau. English copy now names the localities, who the page suits, and four FAQ answers in the HTML. Live 2026-10-13, no cache. Moabit was not rewritten.

### U4 — Three new guides, German and English

Three topics, both languages. Pace: three posts a week means one topic (DE + EN) at a flagship standard, then the next. Same structure as the Moabit and Neukölln guides. Listing cards where current listings exist (`loadBlogListingCards` in `controllers/blogController.js`). Author id 12. Cover `/images/blog/{german-slug}.jpg`, relative path. Official sources only. Publish with a script, no Admin-Save.

Live 2026-10-13, no cache. Six URLs return 200, hreflang is paired, and `/en/blog/{german-slug}` redirects to the English slug. District cards lead with the new guides. Prenzlauer Berg shows three listing cards. Kreuzberg shows one. The Checkliste links to Hausgeld in both languages. An English machine translation had replaced the adaptations on publish; the English bodies were restored the same day. Covers are still the existing district photos and the keys image.

| # | DE slug | EN slug | Must do |
| --- | --- | --- | --- |
| 1 | `/blog/hausgeld-eigentumswohnung` | `/en/blog/hausgeld-service-charges-germany` | Flagship. Keyword `hausgeld eigentumswohnung`. Opening answers `was ist hausgeld`. An H2 answers `hausgeld umlagefähig`. Link to Wohnungskauf Checkliste, Kaufnebenkosten, and Mietrendite. Source: Wohnungseigentumsgesetz, not a competitor blog. |
| 2 | `/blog/wohnung-kaufen-prenzlauer-berg-ratgeber` | `/en/blog/buying-apartment-prenzlauer-berg-guide` | Same pattern as Moabit: localities, who it suits, link to the Prenzlauer Berg district page, the Bezirke comparison, and the money page. Listing cards for Prenzlauer Berg. |
| 3 | `/blog/wohnung-kaufen-kreuzberg-ratgeber` | `/en/blog/buying-apartment-kreuzberg-guide` | Same pattern. Link to the Kreuzberg district page. Friedrichshain-Kreuzberg is a separate page: link it where the sentence is about the borough, and keep the post about Kreuzberg. Listing cards for Kreuzberg. |

- [x] Hausgeld guide live, DE and EN, hreflang paired, reciprocal links on the Checkliste post
- [x] Prenzlauer Berg Ratgeber live, DE and EN, listing cards, district page card updated
- [x] Kreuzberg Ratgeber live, DE and EN, listing cards, district page card updated
- [x] Each new slug is in `config/n10-berlin-post-slugs.js` so the language switcher, hreflang, and `/en/blog/{german-slug}` redirect use the English slug

### U5 — Popup triggers

The popup stays. It brings leads. Phase T turned our Christmas overlay off (`ICON_THEME=default`) and left ContactBeat as it was. Find which popup is the one that produces leads before changing either.

Live check 2026-10-13: the lead popup is **ContactBeat**, widget code `e73dec`. The Christmas overlay is not in the page (`data-icon-theme="default"`). ContactBeat runs four widgets: a bottom-left button (`Was passt, ansehen`), a full-screen form after 45 seconds, a full-screen form on leave, and a full-screen form after 35 seconds of inactivity. The two timers cover the article.

On 2026-10-13, `public/js/contactbeat-triggers.js` was closing ContactBeat’s timed full-screen forms and allowing one desktop exit form per session. Israel reported a drop in ContactBeat leads and named that file. On 2026-10-16 the script tag was removed from the layout and the file was emptied. ContactBeat’s own widgets run again: corner button, 45-second form, exit form, and 35-second inactivity form. This is local until the next deploy.

Triggers Adi wants:

- Desktop: exit intent, or after a meaningful scroll. Not on page load.
- Mobile: never an overlay on arrival. A banner or a tap-to-open control instead.
- Once per session.
- Test: a visitor who lands from Google on a phone can read the page with no overlay on top of it.

- [x] Name the live lead popup (ContactBeat widget, or our overlay) before editing
- [ ] Desktop trigger is exit intent or meaningful scroll, not a timer on load
- [ ] Mobile does not auto-open an overlay. Banner or tap-to-open only
- [ ] Once per session
- [ ] Phone + Google referrer: the article is readable, no overlay

### U6 — Quality gate before anything in U1–U5 goes live

- [ ] No em dashes in the new copy
- [ ] Internal links, same tab. External links, new tab
- [ ] English pages link to English pages. Calculator links from English posts use the German tool URL and say `calculator (German)`
- [ ] No href that 301s
- [ ] One link per target per post, inside a sentence
- [ ] Someone has read the page as a reader: flowing text, images in the long guides, anchors that are not all the same phrase

---

# Phase V — Push list (Adi, received 2026-10-27) — ACTIVE

**Source:** `Sweet_Home_Push_List_Oct_2026.docx`. Adi titled it “task list, November.” Email: “The focus is on pages that already appear in Google and should earn more clicks.”

**Do first:** email Adi the V4 list below. Do not publish it before she replies. V1 and V2 are live. V3 blog edits are live. The homepage financing card and the German mortgage-calculator link are local until deploy. V9’s furnished-rental slug waits on Adi.

**Keep for every item below (same gate as U6):**

- No em dashes. A comma or a shorter sentence. Number ranges can stay as 5–12.
- Internal links open in the same tab. External links open in a new tab.
- English pages link only to `/en/` pages. The English calculators are live, so an English page links to the English calculator, not to the German tool with the anchor `calculator (German)`.
- Links point at the final URL, not a URL that redirects.
- One link per target per page. The link sits inside the sentence.
- No Admin-Save for German or English blog bodies. Update `content_i18n` with a script. Official sources only. Cover and inline images use relative `/images/blog/` paths.
- Human read-through before publish.
- Homepage and money-page copy still goes to Adi first. V4 is the same rule: she reviews the batch before it goes live.

**Order:** V1 through V5, V7, and V8 are live. V4 descriptions went live with the 2026-11-09 deploy. V6 campaign names are confirmed; the BMBy emails still have to use the six links. V9’s financing post is live. The furnished guide is live as post 170. The catalogue sentence that links back to it is local until the next deploy.

### V1 — Homepage, German and English

Live 2026-10-28. No cache. `/` shows `Ratgeber für Käufer`. `/en` shows `Guides for buyers`. The gesture-handling script is on both homepages.

- [x] Add a guide strip: `Ratgeber für Käufer` on `/` and `Guides for buyers` on `/en`
- [x] The strip links these four guides and the three calculators. Plain links or small cards. The links are in the server HTML, not injected on click
- [x] German targets: `/blog/immobilienpreise-berlin`, `/blog/mietpreise-berlin-bezirk`, `/blog/grunderwerbsteuer-berlin`, `/blog/kaufnebenkosten-berlin`, `/hypothekenrechner`, `/kaufnebenkosten-rechner`, `/mietrendite-rechner`
- [x] English targets: `/en/blog/berlin-property-prices-2026`, `/en/blog/berlin-rents-by-district-2026`, `/en/blog/berlin-transfer-tax-grunderwerbsteuer`, `/en/blog/cost-of-buying-property-berlin`, `/en/mortgage-calculator-germany`, `/en/property-purchase-costs-calculator-germany`, `/en/rental-yield-calculator-germany`
- [x] One link per target. Same tab. No URL that 301s
- [x] Mobile map: scrolling over the map scrolls the page, it does not pan the map. One finger scrolls. Two fingers pan. Use Leaflet gesture handling
- [x] Check the map on a phone-sized viewport on both homepages

**Done when:** view-source of `/` and `/en` shows the seven links without clicking, and a one-finger drag over the map moves the page.

Verified live on `https://sweethome-immobilien.de/` and `/en` on 2026-10-28. The strip is in the server HTML, and the gesture-handling script is loaded.

### V2 — District price table on the Immobilienpreise guide

Live 2026-10-28. Confirmed on both public URLs.

- [x] Add a table of official purchase prices per district to `/blog/immobilienpreise-berlin`. Figures from the Gutachterausschuss, not a competitor blog
- [x] Add a simple chart of the same figures
- [x] Mirror the table and the chart on `/en/blog/berlin-property-prices-2026`
- [x] Name the source and the year of the figures in the text
- [x] Request indexing for both URLs after the change. Done 2026-10-28 in Search Console: `/blog/immobilienpreise-berlin` and `/en/blog/berlin-property-prices-2026`. Both were already indexed; a recrawl was requested for the new table and the key-figures layout.

**Done when:** both pages show the same district figures, the source is on the page, and both URLs are submitted for indexing.

The table is figure 42 of the Immobilienmarktbericht Berlin 2025/2026, data year 2025. The committee still publishes the former boroughs, not the 12 current ones. Means are after a 10 percent outlier trim, so Berlin in the table is 5.017 €/m². The untrimmed average of non-package sales stays 5.511 €/m², and the page says so. Köpenick is 7.134 €/m² with the micro-apartments, and 5.321 €/m² without them. Highest is Mitte at 9.374 €/m². Lowest former borough is Spandau at 3.235 €/m².

### V3 — Pages that rank and earn no clicks

For each page: rework the title and the meta description so the concrete number or the answer comes first. Add one direct-answer paragraph right under the H1. Request indexing after the edit. Do not rewrite the rest of the article.

- [x] `/en/blog/capital-gains-tax-property-germany`. Title: `Capital Gains Tax on German Property: 0% After 10 Years`
- [x] `/en/blog/berlin-real-estate-investment-guide-2026`. Vacancy 0.3% is the CBRE-empirica market-active vacancy at the end of 2024. The post’s €5,130/m² figure is not in an official source, so the title, description, and the price sentence now use the Gutachterausschuss average of €5,511/m² for 2025
- [x] `/blog/mietpreise-berlin-bezirk`. Leads with the Mietspiegel median of 7,71 €/m². The small district table is IBB asking rents for 2025, because the Mietspiegel does not publish a rent per Bezirk
- [x] `/blog/eigenkapital-wohnungskauf`. 400.000 Euro example: 80.000 Euro at 20 percent, about 124.000 Euro with purchase costs. Short paragraph on what the bank finances
- [ ] `/en/properties-for-sale-berlin`. Held for Adi with the V4 batch. Proposed title: `Buy an Apartment in Berlin: Current Listings and Prices` (the layout adds `| Sweet Home`). Proposed description: `Berlin condominiums averaged 5,511 €/m² in 2025. Compare current listings, districts, and prices with Sweet Home.`
- [x] `/en/blog/best-berlin-districts-for-families`. Title names Prenzlauer Berg and Charlottenburg
- [x] `/blog/vermietete-wohnung-kaufen-berlin`. Leads with 30–40 percent below a vacant comparable, and the 280.000 / 400.000 example
- [x] `/blog/immobilienfinanzierung-berlin`. Opening uses 20 percent equity on 400.000 Euro, plus purchase costs, and says the law sets no fixed income line. Homepage guide card and the visible German mortgage-calculator link are in the code, local until deploy
- [x] Request indexing after the edit. Done 2026-10-28 in Search Console for the seven changed URLs below. The listings page was not included

**Indexing requested 2026-10-28:**

- https://sweethome-immobilien.de/en/blog/capital-gains-tax-property-germany
- https://sweethome-immobilien.de/en/blog/berlin-real-estate-investment-guide-2026
- https://sweethome-immobilien.de/blog/mietpreise-berlin-bezirk
- https://sweethome-immobilien.de/blog/eigenkapital-wohnungskauf
- https://sweethome-immobilien.de/en/blog/best-berlin-districts-for-families
- https://sweethome-immobilien.de/blog/vermietete-wohnung-kaufen-berlin
- https://sweethome-immobilien.de/blog/immobilienfinanzierung-berlin

**Done when:** each URL has the new title, the new description, the opening paragraph, and an indexing request.

### V4 — Meta descriptions, round 2

Number-first pattern. First sentence: the concrete number or the answer. Second sentence: why this page. **Send the whole batch in one list. Adi reviews it before it goes live.**

- [x] Draft the descriptions. Do not publish them. Drafted 2026-10-29. Every line is under 155 characters
- [x] The 13 district pages, German and English (the S6 set)
- [x] `/wohnungen-berlin-kaufen` and `/en/properties-for-sale-berlin`
- [x] The six newest topics, German and English: Hausgeld, Prenzlauer Berg Ratgeber, Kreuzberg Ratgeber, Spekulationssteuer, Moabit Ratgeber, Neukölln Ratgeber
- [x] The three calculators, German and English
- [x] Email Adi the list. Review PDF: `docs/Sweet_Home_V4_Meta_Descriptions_for_Adi.pdf`. Sent 2026-11-08 in the joint email to Adi and Israel. The PDF was the one from the previous email.
- [x] Apply only what she approves. Approved 2026-11-09: the whole batch, with the shorter English capital-gains line. Guide excerpts are in the database. District, listings, and calculator descriptions went live with the 2026-11-09 deploy.
- [ ] Request indexing. The guide excerpts, the 13 district pairs, both listings pages, and the six calculators are live as of 2026-11-09. Waiting on Search Console.

District €/m² figures are Gutachterausschuss means for 2025 after the 10 percent outlier trim (Immobilienmarktbericht 2025/2026, figure 42). The citywide 5.511 €/m² is the untrimmed mean. Moabit has no row in that table. Hausgeld has no official Berlin average, so the description leads with the legal answer.

**Money pages**

| URL | Proposed description |
| --- | --- |
| `/wohnungen-berlin-kaufen` | 2025 lag der mittlere Kaufpreis bei 5.511 €/m², vor Ausreißerbereinigung. Vergleichen Sie aktuelle Wohnungen in Berlin. |
| `/en/properties-for-sale-berlin` | Berlin condominiums averaged €5,511/m² in 2025, before outlier trimming. Compare current listings and districts. |

Proposed English title, still not live: `Buy an Apartment in Berlin: Current Listings and Prices`. The layout adds `\| Sweet Home`.

**District pages**

| URL | Proposed description |
| --- | --- |
| `/wohnung-kaufen-charlottenburg` | Charlottenburg: 5.201 €/m² mittlere Kaufpreise 2025 (Gutachterausschuss). Vergleichen Sie hier aktuelle Wohnungen. |
| `/en/properties-for-sale-charlottenburg` | Charlottenburg: €5,201/m² Gutachterausschuss mean for 2025. Compare current apartments here. |
| `/wohnung-kaufen-moabit` | Für Moabit gibt es keinen eigenen amtlichen Mittelwert. Vergleichen Sie hier aktuelle Wohnungen im Ortsteil. |
| `/en/properties-for-sale-moabit` | Moabit has no separate official price average. Compare current apartments in this locality. |
| `/wohnung-kaufen-friedrichshain-kreuzberg` | Friedrichshain 5.887 €/m², Kreuzberg 5.647 €/m², Mittelwerte 2025. Vergleichen Sie Wohnungen im Bezirk. |
| `/en/properties-for-sale-friedrichshain-kreuzberg` | Friedrichshain €5,887/m² and Kreuzberg €5,647/m², Gutachterausschuss means for 2025. Compare apartments in the borough. |
| `/wohnung-kaufen-schoeneberg` | Schöneberg: 5.421 €/m² mittlere Kaufpreise 2025 (Gutachterausschuss). Vergleichen Sie hier aktuelle Wohnungen. |
| `/en/properties-for-sale-schoeneberg` | Schöneberg: €5,421/m² Gutachterausschuss mean for 2025. Compare current apartments here. |
| `/wohnung-kaufen-prenzlauer-berg` | Prenzlauer Berg: 6.300 €/m² mittlere Kaufpreise 2025 (Gutachterausschuss). Vergleichen Sie hier aktuelle Wohnungen. |
| `/en/properties-for-sale-prenzlauer-berg` | Prenzlauer Berg: €6,300/m² Gutachterausschuss mean for 2025. Compare current apartments here. |
| `/wohnung-kaufen-wedding` | Wedding: 4.197 €/m² mittlere Kaufpreise 2025 (Gutachterausschuss). Vergleichen Sie hier aktuelle Wohnungen. |
| `/en/properties-for-sale-wedding` | Wedding: €4,197/m² Gutachterausschuss mean for 2025. Compare current apartments here. |
| `/wohnung-kaufen-tempelhof` | Tempelhof: 4.011 €/m² mittlere Kaufpreise 2025 (Gutachterausschuss). Vergleichen Sie hier aktuelle Wohnungen. |
| `/en/properties-for-sale-tempelhof` | Tempelhof: €4,011/m² Gutachterausschuss mean for 2025. Compare current apartments here. |
| `/wohnung-kaufen-neukoelln` | Neukölln: 4.425 €/m² mittlere Kaufpreise 2025 (Gutachterausschuss). Vergleichen Sie hier aktuelle Wohnungen. |
| `/en/properties-for-sale-neukoelln` | Neukölln: €4,425/m² Gutachterausschuss mean for 2025. Compare current apartments here. |
| `/wohnung-kaufen-reinickendorf` | Reinickendorf: 3.755 €/m² mittlere Kaufpreise 2025 (Gutachterausschuss). Vergleichen Sie hier aktuelle Wohnungen. |
| `/en/properties-for-sale-reinickendorf` | Reinickendorf: €3,755/m² Gutachterausschuss mean for 2025. Compare current apartments here. |
| `/wohnung-kaufen-kreuzberg` | Kreuzberg: 5.647 €/m² mittlere Kaufpreise 2025 (Gutachterausschuss). Vergleichen Sie hier aktuelle Wohnungen. |
| `/en/properties-for-sale-kreuzberg` | Kreuzberg: €5,647/m² Gutachterausschuss mean for 2025. Compare current apartments here. |
| `/wohnung-kaufen-spandau` | Spandau: 3.235 €/m² mittlere Kaufpreise 2025 (Gutachterausschuss). Vergleichen Sie hier aktuelle Wohnungen. |
| `/en/properties-for-sale-spandau` | Spandau: €3,235/m² Gutachterausschuss mean for 2025. Compare current apartments here. |
| `/wohnung-kaufen-berlin-mitte` | Ortsteil Mitte: 9.374 €/m², der höchste Mittelwert 2025. Vergleichen Sie hier zentrale Wohnungen. |
| `/en/properties-for-sale-mitte` | Ortsteil Mitte: €9,374/m², the highest Gutachterausschuss mean for 2025. Compare central apartments here. |
| `/wohnung-kaufen-pankow` | Pankow ohne Prenzlauer Berg: 5.194 €/m² mittlere Kaufpreise 2025. Vergleichen Sie hier aktuelle Wohnungen. |
| `/en/properties-for-sale-pankow` | Pankow without Prenzlauer Berg: €5,194/m² Gutachterausschuss mean for 2025. Compare current apartments here. |

**Guides**

| URL | Proposed description |
| --- | --- |
| `/blog/hausgeld-eigentumswohnung` | Hausgeld ist der beschlossene Vorschuss auf Kosten und Rücklage. Nur der Betriebskostenanteil kann auf den Mieter fallen. |
| `/en/blog/hausgeld-service-charges-germany` | Hausgeld is the voted advance for costs and the reserve. Only the operating-cost share can pass to a tenant. |
| `/blog/wohnung-kaufen-prenzlauer-berg-ratgeber` | Prenzlauer Berg: 6.300 €/m² mittlere Kaufpreise 2025. Der Ratgeber prüft Straße und Haus, nicht nur den Namen. |
| `/en/blog/buying-apartment-prenzlauer-berg-guide` | Prenzlauer Berg: €6,300/m² mean purchase price in 2025. The guide checks the street and the building. |
| `/blog/wohnung-kaufen-kreuzberg-ratgeber` | Kreuzberg: 5.647 €/m² mittlere Kaufpreise 2025. Der Ratgeber prüft Kiez, Lärm und das Haus. |
| `/en/blog/buying-apartment-kreuzberg-guide` | Kreuzberg: €5,647/m² mean purchase price in 2025. The guide checks the pocket, the noise, and the building. |
| `/blog/spekulationssteuer-immobilie` | Nach mehr als 10 Jahren fällt ein privater Verkauf nicht unter § 23. Die Seite erklärt Frist und Eigennutzung. |
| `/en/blog/capital-gains-tax-property-germany` | After more than 10 years, a private sale falls outside section 23. This page explains the period and owner-occupation. |
| `/blog/wohnung-kaufen-moabit-ratgeber` | Moabit hat keinen eigenen amtlichen €/m²-Mittelwert. Der Ratgeber trennt die Lagen im Ortsteil. |
| `/en/blog/buying-apartment-moabit-guide` | Moabit has no separate official price average. The guide separates the pockets inside Mitte. |
| `/blog/wohnung-kaufen-neukoelln-ratgeber` | Neukölln: 4.425 €/m² mittlere Kaufpreise 2025. Die fünf Ortsteile sind nicht derselbe Kauf. |
| `/en/blog/buying-apartment-neukoelln-guide` | Neukölln: €4,425/m² mean purchase price in 2025. The five localities are not the same purchase. |

Adi chose the shorter English capital-gains line above. The longer V3 line is replaced.

**Calculators**

| URL | Proposed description |
| --- | --- |
| `/hypothekenrechner` | Im Beispiel: 350.000 Euro, 70.000 Euro Eigenkapital, 4,50 % und 30 Jahre, rund 1.419 Euro im Monat. Ohne Kaufnebenkosten. |
| `/en/mortgage-calculator-germany` | Sample: €350,000 price, €70,000 down, 4.50% and 30 years, about €1,419 a month. Purchase costs are not included. |
| `/kaufnebenkosten-rechner` | Berlin: 6 % Grunderwerbsteuer. Bei 400.000 Euro sind das 24.000 Euro, plus Notar und Grundbuch. |
| `/en/property-purchase-costs-calculator-germany` | Berlin transfer tax is 6%. On €400,000 that is €24,000, before notary and land registry. |
| `/mietrendite-rechner` | Im Beispiel werden aus 4,0 % brutto rund 2,9 % netto. Der Rechner nutzt Kaltmiete, Kaufpreis und Kaufnebenkosten. |
| `/en/rental-yield-calculator-germany` | The sample turns 4.0% gross into about 2.9% net. It uses cold rent, price, and purchase costs. |

**Done when:** the approved descriptions are live. Guide excerpts are live in the database. The other pages in this batch go live with the next deploy.

### V5 — Turn readers into enquiries

The three guides are Immobilienpreise, Mietpreise, and Grunderwerbsteuer. German and English.

- [x] Mid-article contact block on `/blog/immobilienpreise-berlin` and `/en/blog/berlin-property-prices-2026`: one sentence plus a contact link or a short form, in the flow of the text, not a popup
- [x] Same block on `/blog/mietpreise-berlin-bezirk` and `/en/blog/berlin-rents-by-district-2026`
- [x] Same block on `/blog/grunderwerbsteuer-berlin` and `/en/blog/berlin-transfer-tax-grunderwerbsteuer`
- [x] Current-listing cards on those three guides where the block is not live yet. Reuse `loadBlogListingCards`. Skip a guide that already shows cards

**Done when:** each of the six URLs has the contact line in the article, and each guide that was missing cards now shows them.

Live 2026-11-05. The sentence sits after the first figure in each article. German links to `/contact`, English to `/en/contact`, same tab. Three current Berlin apartments follow the article. Moabit and the other district guides are unchanged. The article text in the database was not edited. Recrawl requested 2026-11-05 for the six URLs below.

**Recrawl requested 2026-11-05:**

- https://sweethome-immobilien.de/blog/immobilienpreise-berlin
- https://sweethome-immobilien.de/en/blog/berlin-property-prices-2026
- https://sweethome-immobilien.de/blog/mietpreise-berlin-bezirk
- https://sweethome-immobilien.de/en/blog/berlin-rents-by-district-2026
- https://sweethome-immobilien.de/blog/grunderwerbsteuer-berlin
- https://sweethome-immobilien.de/en/blog/berlin-transfer-tax-grunderwerbsteuer

### V6 — Calculator mailers: add tracking

The three mailers are the BMBy calculator emails. Every link in each mailer gets UTM parameters so that mailer’s visits and enquiries show separately in Analytics.

- [x] Kaufnebenkosten mailer: `utm_source=bmby`, `utm_medium=email`, `utm_campaign=kaufnebenkosten-rechner`
- [x] Mortgage mailer: same source and medium, `utm_campaign=hypothekenrechner`
- [x] Yield mailer: same source and medium, `utm_campaign=mietrendite-rechner`
- [x] Confirm the campaign names with whoever owns the BMBy mailers before the emails go out. Adi confirmed the six names on 2026-11-09. The emails themselves are still edited in BMBy, not in this site.
- [x] Check one opened link from each mailer lands on the matching calculator with the query string intact. Checked 2026-11-05: each URL below returns 200 and keeps the query. No redirect strips it. GA4 reads the parameters from the address. The site's page view stores the same query. A later enquiry keeps the first visit through the existing attribution script.

**Done when:** a visit from each mailer is distinguishable in Analytics. That starts once the BMBy emails use these addresses.

German:

- https://sweethome-immobilien.de/kaufnebenkosten-rechner?utm_source=bmby&utm_medium=email&utm_campaign=kaufnebenkosten-rechner
- https://sweethome-immobilien.de/hypothekenrechner?utm_source=bmby&utm_medium=email&utm_campaign=hypothekenrechner
- https://sweethome-immobilien.de/mietrendite-rechner?utm_source=bmby&utm_medium=email&utm_campaign=mietrendite-rechner

English:

- https://sweethome-immobilien.de/en/property-purchase-costs-calculator-germany?utm_source=bmby&utm_medium=email&utm_campaign=en-purchase-costs
- https://sweethome-immobilien.de/en/mortgage-calculator-germany?utm_source=bmby&utm_medium=email&utm_campaign=en-mortgage
- https://sweethome-immobilien.de/en/rental-yield-calculator-germany?utm_source=bmby&utm_medium=email&utm_campaign=en-rental-yield

### V7 — One popup rule for every overlay

Adi’s rule: a mobile visitor arriving from Google must be able to read the page without an overlay covering it. Desktop and returning-visitor behavior can stay as it is. She names ContactBeat and the Christmas popup.

**Do not repeat the 2026-10-16 mistake.** Israel reported that `public/js/contactbeat-triggers.js` was closing ContactBeat forms and cutting leads. That file stays empty and stays unloaded. ContactBeat stays on its own loader.

Adi and Israel both agreed on 2026-11-09. The only change is in `public/js/contactbeat-google-mobile.js`: on a first visit, on a phone, after an arrival from Google, an automatic full-screen form is closed so it does not cover the page. Desktop stays untouched. A later visit stays untouched. The corner button stays, and a form opened from that button is never closed. The Christmas popup already follows desktop exit-intent, no mobile auto-open, and once per session, and it is off while `ICON_THEME` is `default`. Checked live 2026-11-09: theme `default`, no Christmas popup in the page.

- [x] Write down what a phone visitor from Google sees today from ContactBeat (corner button, timed full-screen forms) before changing anything. In the 2026-11-08 email: corner button stays, full-screen form after 45 seconds, another after 35 seconds of inactivity, and one when the visitor leaves.
- [x] Ask Israel before any ContactBeat change. Asked 2026-11-08. He replied on 2026-11-09: the change is OK. Adi replied the same day: go ahead, and keep ContactBeat fully on desktop, for returning visitors, and on the corner button.
- [x] Christmas popup: confirm a phone landing from Google never opens it. Leave it off while the theme is `default`. Confirmed in the script and on the live homepage 2026-11-09.
- [x] Test: phone, Google referrer, the article is readable, no overlay on top of it. Live 2026-11-09 on a 390px first visit with `utm_source=google`. An automatic full-screen form closed. A form opened from the corner button stayed. A returning visit left the form alone. Desktop was not touched.

**Done when:** the phone test passes on the live site after deploy. Passed 2026-11-09. ContactBeat was not closed or retimed except for the case Adi and Israel approved.

### V8 — Furnished-rental section

Furnished apartments are not a Google carousel type (Recipe, Course, Restaurant, Movie), so the catalogue `ItemList` was the invalid carousel. It is removed. Apartment pages share one head partial.

- [x] Fix the invalid CAROUSEL structured data (`itemListElement`) on `/moeblierte-wohnung/` and `/en/furnished-apartment/` pages, once in the template
- [x] Every list item needs `@type` `ListItem`, `position`, and `url`. If that cannot be done cleanly, remove the carousel markup
- [x] Validate with the Rich Results Test
- [x] Same standard as the rest of the site: title pattern, number-first meta description, hreflang pairing between the German page and the English page
- [x] Catalogue URLs stay `/moeblierte-wohnungen-berlin` and `/en/furnished-apartments-berlin`. Apartment URLs stay `/moeblierte-wohnung/{slug}` and `/en/furnished-apartment/{slug}`

Live 2026-11-05. Catalogue pages no longer emit an `ItemList`. Each apartment page has a number-first description, the title pattern, and hreflang to its twin. Structured data is an `Offer` for the apartment plus a breadcrumb list. Schema.org validator: 0 errors. Rich Results Test: one valid breadcrumb, no carousel error. Recrawl requested the same day for both catalogues and the Tempelhof apartment pair.

**Done when:** the Rich Results Test no longer reports the carousel error, and each apartment page pairs with its English twin.

### V9 — Two new posts, beside the push work

Both with English versions. Same quality rules as U4: official sources, relative cover, author id 12, publish with a script, no Admin-Save, hreflang paired, one reciprocal link from the most related existing post.

- [x] `Kaufnebenkosten finanzieren: geht das?` Slug `/blog/kaufnebenkosten-finanzieren`. English slug `/en/blog/financing-purchase-costs-germany`. What banks finance, what must be equity, how buyers bridge the gap. Live 2026-11-08, post id 169. Author 12. Cover `/images/blog/immobilienfinanzierung-berlin.jpg`. Sources: Verbraucherzentrale, BelWertV § 3, Berlin finance FAQ, BGB §§ 656c and 656d, ErbStG § 16
- [x] Link that post both ways with the Kaufnebenkosten calculator, plus the Kaufnebenkosten, Eigenkapital, and Immobilienfinanzierung guides. English links use the English URLs. Guide backlinks are in the database. The calculator sentence is in the page template and goes live with the next deploy. Recrawl requested 2026-11-08 for the new pair and the three guide pairs.
- [x] A guide for the furnished-rental section: furnished renting in Berlin, for tenants and for owners considering furnished letting. Published 2026-11-12, post id 170. Sources: Senate Zweckentfremdung page, Steglitz-Zehlendorf Wohnungsamt, furniture-surcharge guideline, BGB §§ 549 and 575, Senate press release of 17 April 2026.
- [x] Wait for Adi’s main keyword and slug. She chose `möblierte wohnung berlin` for the slug and the H1. `wohnung auf zeit berlin` is a secondary term, as an H2 and in the text. Slugs: `/blog/moeblierte-wohnung-berlin` and `/en/blog/furnished-apartments-berlin`. Answered 2026-11-09. The live post uses those slugs.
- [ ] That post links both ways with the furnished-listing pages, plus Mietpreise and Vermietete Wohnung where the sentence is natural. The post and the two guide backlinks are live. The catalogue sentence is in the template and shows on the local preview. The live catalogue gets it with the next deploy.

**Done when:** both posts are live in German and English, the switcher uses the English slug, and the furnished post used Adi’s slug.

---

# Suggested weekly workflow


| Day         | Focus                                                                                          |
| ----------- | ---------------------------------------------------------------------------------------------- |
| Now         | **Phase V.** Email Adi the V4 list. Do not publish those descriptions before she replies. |
| Then        | Draft the V4 description list and send it to Adi before anything in that batch goes live.      |
| After that  | V6 mailer UTMs still open in BMBy. V7 only after Israel agrees. V9 posts. V5 and V8 are live. |
| Friday      | Email Adi: done / live / blockers / next week                                                  |


### Weekly status email template

```
Subject: Sweet Home SEO — weekly status (YYYY-MM-DD)

Done this week:
- …

Published live (for your weekly review):
- …

In progress / next week:
- …

Blockers / questions:
- …

Confirmations you asked for:
- Redirect sample: …
- Breadcrumb schema: …
- Console housekeeping: …
```

---

# Progress log


| Date       | What shipped / drafted                                                                         | Shared with Adi?              | Notes                                                                                                                                                             |
| ---------- | ---------------------------------------------------------------------------------------------- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-08-03 | Phase A: DE related-post titles + same-geo filter                                              | Validated by Luis             | `blogController.showPublic`                                                                                                                                       |
| 2026-08-03 | Phase B #1 draft: Kaufnebenkosten Berlin                                                       | Sent / Adi edited             | CMS draft → **publish her version to live**                                                                                                                       |
| 2026-08-03 | Phase B #2 draft: investment guide 2026                                                        | Sent / Adi OK                 | **Publish to live**                                                                                                                                               |
| 2026-08-03 | Phase B #3 draft: foreigners buy Berlin                                                        | Sent / Adi OK                 | **Publish to live** (EN later)                                                                                                                                    |
| 2026-08-03 | Phase D housekeeping + QA                                                                      | Pending deploy                | Console clean, footer Berlin-first, beds/bath DE, Mitte/Pankow pages, FAQ visible                                                                                 |
| 2026-08-04 | Adi: blogs approved + Migration Fixes Now                                                      | Received                      | **Phase M** added as HIGH PRIORITY (P1 today)                                                                                                                     |
| 2026-08-04 | Phase M P1 verified live                                                                       | **Send sample report to Adi** | 33 URLs all 301; report `migration-p1-redirect-sample-2026-08-04.md`                                                                                              |
| 2026-08-05 | Blog drafts #1–3 → live `*_i18n.de`                                                            | Notify Adi                    | Live slugs unchanged; draft posts renamed `zz-archived-*`                                                                                                         |
| 2026-08-05 | Phase C: unique list/project H1s + money district links                                        | After deploy                  | Listing/neighborhood H1s; projects localized; curated+best-areas district links                                                                                   |
| 2026-08-05 | Phase M P2/P3                                                                                  | After deploy                  | Landing query cache + Cache-Control; homepage alts; DE footer i18n                                                                                                |
| 2026-08-09 | Phase B #4 draft: best Berlin districts for investment                                         | Send to Adi                   | CMS draft id 148; live post 136 unchanged                                                                                                                         |
| 2026-08-09 | Phase B #5 draft: what to check before buying in Berlin                                        | Send to Adi                   | CMS draft id 149; live post 138 unchanged                                                                                                                         |
| 2026-08-09 | Phase B #6 draft: Berlin rental laws for buyers                                                | Send to Adi                   | CMS draft id 150; live post 140 unchanged                                                                                                                         |
| 2026-08-09 | Phase B #7–#9 drafts + full pack #4–#9                                                         | **Send email to Adi**         | Draft ids 151–153; email in `docs/drafts/blog/EMAIL-TO-ADI-DRAFTS-2026-08-09.md`                                                                                  |
| 2026-08-10 | Adi: six drafts approved + Next 2 Weeks pack                                                   | Received                      | **Phase N** added; N2 duplicates URGENT before N1 German-slug publish; blog policy = publish direct; homepage/money still need Adi; GSC 909 impressions / 11 days |
| 2026-08-10 | **N2+N1:** German keyword slugs + unpublish zz twins + draft DE live + title/sitemap/redirects | Deploy redirects              | Script `n2-blog-slug-cleanup.js`; map `blog-slug-redirects-2026-08-10.json`; **GSC indexing still manual**                                                        |
| 2026-08-10 | **N3:** redirect sample re-run + TTFB + breadcrumb confirm + bare-slug 404 301s                | **Sent to Adi** (email + PDF) | Report `migration-n3-redirect-sample-2026-08-10.md`; PDF `Sweet-Home-Migration-N3-Redirect-Sample-2026-08-10.pdf`                                                 |
| 2026-08-13 | **N5:** reduce Cyprus/Dubai crawl weight                                                       | Deploy                        | Nav Berlin-only; footer hubs; sitemap exclude CY/UAE listings; noindex CY/UAE details; blog meta DE Berlin                                                        |
| 2026-08-13 | **N6:** district FAQ answers in HTML (Pankow pattern)                                          | Deploy                        | Removed `hidden` on FAQ answers across district templates                                                                                                         |
| 2026-08-13 | **N7:** wrong Bezirk + Erasmusstrasse duplicate + Bäder typo                                   | Deploy                        | DB neighborhood fixes; sold+301 id 229→87; card label Bäder                                                                                                       |
| 2026-08-13 | **N8:** social profiles → sweethome-immobilien.de                                              | Done (manual)                 | Instagram / Facebook / LinkedIn / directories updated                                                                                                             |
| 2026-08-13 | **N8:** social profiles → sweethome-immobilien.de                                              | Done (manual)                 | Confirmed by Luis/José                                                                                                                                            |
| 2026-08-13 | **N9 week 1:** 3 new posts published on keyword slugs                                          | Live (DB)                     | ids 154–156; script `n9-week1-publish-posts.js`; reciprocal links on kapitalanlage / kaufnebenkosten / beste-bezirke; EN stub → N10                               |
| 2026-08-13 | Status PDF + email draft for Adi (post-N3)                                                     | **Send to Adi**               | PDF `Sweet-Home-Status-Update-2026-08-13.pdf`; email `docs/drafts/blog/EMAIL-TO-ADI-STATUS-2026-08-13.md`                                                         |
| 2026-08-19 | Adi: N9 week 1 pass; N4 homepage copy OK; Week 2 green light                                   | Ship                          | og/twitter titles no ellipsis; unique listing covers + link; homepage Berlin title/meta/og:image                                                                  |
| 2026-09-02 | Adi week-2 review notes                                                                        | Ship / confirm                | Bezirke post rework (DB); Ratgeber visual cards; sitemap exclude 301 Moabit slug; reopen N8 IG/FB bios                                                            |
| 2026-09-02 | **N8 reconfirm:** IG/FB website → sweethome-immobilien.de                                      | Done (manual)                 | Luis has access; bios updated after Adi’s note                                                                                                                    |
| 2026-09-02 | Singapore GA4 junk traffic                                                                     | Adi decision                  | Managed Challenge (not Block) in Cloudflare; exclude SG from GA4 reviews; revisit Block in 1–2 weeks if needed                                                    |
| 2026-09-15 | Lead attribution: organic fill + GA4 client_id                                                 | Deploy                        | First-touch fill-if-empty; Google/Bing referrer → organic UTMs; store `ga_client_id` on leads for later GA4 source lookup                                         |
| 2026-09-16 | Lead attribution Phase 2: GA4 acquisition lookup                                               | Deploy + GA4 setup            | Data API enrich by `sh_ga_cid`; delayed + batch enrich; see `docs/GA4_LEAD_ATTRIBUTION.md`                                                                        |
| 2026-09-18 | Adi September cycle received                                                                   | Plan                          | **Phase S** added. Do S1–S5 first. Human review before live. Spanish waits until EN is solid                                                                      |
| 2026-09-18 | **S1** homepage district links + distinct CTAs                                                 | Live                          | DE + EN view-source: 13 `/wohnung-kaufen-`* links, district button labels. EN still points at German district pages until S6                                      |
| 2026-09-21 | **S2** remove Dubai/Cyprus homepage carousel                                                   | Live                          | Gone on `/` and `/en`. Footer Zypern and Dubai links stay                                                                                                         |
| 2026-09-21 | **S3** ContactBeat popup rules                                                                 | ContactBeat                   | Exit intent, desktop only, once per session, never mobile, never right after Google. Not our code                                                                 |
| 2026-09-21 | **S4** Paphos duplicate URLs                                                                   | Live                          | Five `/blog/` and `/de/blog/` English slugs 301 to `/en/blog/`. Sitemap EN only. Investment EN slug already paired with DE post                                   |
| 2026-09-21 | **S5** tenant-occupied strategy page                                                           | Live                          | Umlauts, StEP Wohnen 2040 source, reciprocal blog links. Ads: `noindex, follow`, out of sitemap                                                                   |
| 2026-09-22 | **S6** English district pages                                                                  | Live                          | All 13 `/en/properties-for-sale-`* twins. hreflang + switcher paired. EN Ratgeber → `/en/blog/`. EN homepage CTAs updated                                         |
| 2026-09-25 | **S7** week-1 posts (1–3)                                                                      | Live                          | ids 160–162; Finanzierung, Lohnt sich Kauf, Steuern für Vermieter — DE+EN, official sources only; covers fixed to relative `/images/blog/` paths                  |
| 2026-09-25 | **S8** district photos in Bezirke guide                                                        | Live                          | 8 linked area photos in DE+EN; CSS inline imgs max 480px left-aligned                                                                                             |
| 2026-09-25 | **S9** long titles + thin pages export                                                         | Waiting on Adi                | Lists + drafts in `docs/drafts/blog/S9-LONG-TITLES-AND-THIN-PAGES.md` — no live edits yet                                                                         |
| 2026-09-27 | **S10** carousel year + listing schema                                                         | Live                          | Property 101 titles aligned to 2030. `address` nested under `about` (`Apartment` / villa `House`), verified on money page and `/properties`                       |
| 2026-09-29 | **S9** Adi OK applied and verified live                                                        | Live                          | 17 titles via `scripts/s9-apply-approved-titles.js` (no body edit). Expanded Services, Owners, Spandau, Reinickendorf DE+EN. About left.                           |
| 2026-09-29 | Yield per-m² formula + `llms.txt` (Adi on Israel’s scan)                                      | Live                          | Post 156 DE+EN: monthly rent × 12 in the m² gross-yield line. `llms.txt` Berlin-first, verified live 2026-09-30. Checklist and seller series wait. |
| 2026-09-30 | **S7** week 2 posts 4–6 + covers                                                               | Live                          | ids 163–165. Spekulationssteuer § 23 EStG; Moabit and Neukölln ratgeber. DE+EN. Reciprocal links on 162, 131, 159. Three cover JPGs return 200. Phase S closed except S3. |
| 2026-10-01 | **Phase T** checklist from Adi’s October fixes                                                         | Plan                          | `Sweet_Home_Fixes_Oct_2026.docx`. Urgent: EN links to EN pages, popup rules. Next post list waits. |
| 2026-10-01 | **T1** English posts link only to English pages                                                        | Live                          | All 26 EN posts checked. Article and Relevant pages use `/en/` only. Moabit and Neukölln landings return 200. |
| 2026-10-01 | **T3** Christmas popup rules                                                                           | Deployed 2026-10-02           | Exit intent, desktop only, once per session, no mobile, 45s grace after a Google arrival. ContactBeat unchanged. |
| 2026-10-01 | **T4** Blog language switcher and hreflang                                                            | Live 2026-10-02               | Paired slugs. EN Moabit Deutsch → `/blog/wohnung-kaufen-moabit-ratgeber`. English cookie does not bounce that switch. |
| 2026-10-02 | **T5** Stop doubling the year in the title tag                                                        | Live                          | Investment guide title is `Berlin Real Estate Investment Guide 2026 \| Sweet Home`. No `(2026)`. |
| 2026-10-02 | **T4** Blog language switcher and hreflang                                                            | Live                          | EN Moabit Deutsch → German Moabit URL and stays. hreflang matches. |
| 2026-10-02 | **T3** Christmas popup script                                                                         | Deployed, overlay off         | Exit-intent script is on the server. Live theme is `default`, so the popup is not rendered. |
| 2026-10-02 | **T6** Services and For Sellers                                                                       | Live                          | Seller pages name valuation, documents, marketing, and negotiation, DE and EN. |
| 2026-10-02 | **T7** German labels + **T8** listing cards on Moabit and Neukölln                                    | Live                          | Zuletzt aktualisiert; footer Kundenservice and Wohnungen in Berlin (Englisch). Three listing cards on both guides, DE and EN. |
| 2026-10-02 | **T2** Writing and link rules                                                                         | Live (database)               | 26 posts. Dashes to commas, internal links same tab and final URL, browse lines folded into the sentence. |
| 2026-10-06 | **Phase U** from Adi’s October cycle                                                                  | Plan                          | `Sweet_Home_Tasks_Oct_Cycle.docx`. U0 first. Main build is the calculator pages. Live re-check: the three carry-overs already match the October fixes. |
| 2026-10-06 | **U0** three carry-overs                                                                               | Closed, no rewrite            | Live services meta, owners scope, investment guide, and German labels already match. Email Adi the live lines. |
| 2026-10-06 | **U1** three German calculator pages                                                                   | Live                          | `/hypothekenrechner`, `/kaufnebenkosten-rechner`, `/mietrendite-rechner`. Samples match the posts. No `/en/` twin. English `calculator (German)` links are U2. |
| 2026-10-06 | **U2** older guides link back                                                                          | Live                          | One in-sentence link per target, DE and EN. English calculators say `calculator (German)`. Moabit and Neukölln Ratgeber cards lead with that district’s guide. Hausgeld and the two new district guides wait on U4. |
| 2026-10-13 | **U4** Hausgeld, Prenzlauer Berg, and Kreuzberg guides                                                  | Live                          | Six URLs 200, hreflang paired, sitemap once each. Checkliste links to Hausgeld. District cards lead with the new guides. English adaptations restored after a machine translation on publish. |
| 2026-10-13 | **U5** popup triggers                                                                                   | Live                          | ContactBeat `e73dec` is the lead popup. Christmas overlay is off. Timed forms close. Corner button and one desktop exit stay. Phone article stays readable. |
| 2026-10-16 | **U5** popup guard removed                                                                              | Tell Israel                   | `contactbeat-triggers.js` no longer closes ContactBeat forms. Layout no longer loads it. Live after deploy. |
| 2026-10-27 | **Phase V** from Adi’s November push list                                                               | Plan                          | `Sweet_Home_Push_List_Oct_2026.docx`. Do V1–V3 first. V4 waits on Adi’s review. V7 does not close ContactBeat unless Israel agrees. |
| 2026-10-28 | **V1** homepage guide strip and mobile map                                                              | Live                          | Strip on `/` and `/en`, seven links each, same tab. Leaflet gesture handling: one finger scrolls, two fingers pan. |
| 2026-10-28 | **V2** district purchase-price table and chart                                                          | Live                          | Immobilienmarktbericht 2025/2026, figure 42. Same figures on DE and EN. Key-figures table restyled. Indexing requested the same day. |
| 2026-10-28 | **V3** titles, descriptions, and opening answers                                                        | Live in the database          | Seven blog URLs. €5,130 was not published. Listings page held for Adi. Homepage card and calculator link wait on deploy. Indexing requested the same day. |
| 2026-10-29 | **V4** number-first meta descriptions                                                                   | Draft, not live               | 13 district pairs, two money pages, six guide pairs, three calculator pairs. Waiting on Adi. |
| 2026-11-05 | **V5** contact line and listing cards on the three guides                                               | Live                          | Prices, rents, and transfer tax, DE and EN. Contact sentence after the first figure. Three Berlin apartments after the article. Database text unchanged. Recrawl requested the same day for all six URLs. |
| 2026-11-05 | **V6** calculator mailer URLs                                                                           | Links ready, BMBy still open  | Six calculator URLs keep `utm_source=bmby`, `utm_medium=email`, and one campaign per mailer. 200, query intact. Emails are edited in BMBy. |
| 2026-11-05 | **V8** furnished apartment schema                                                                       | Live                          | Catalogue carousel `ItemList` removed. Apartment pages share one head: number-first description, paired hreflang, offer plus breadcrumb. Rich Results Test: one valid breadcrumb, no carousel error. Recrawl requested the same day for both catalogues and the Tempelhof apartment pair. |
| 2026-11-08 | **V9** financing the purchase costs                                                                       | Live in the database          | `/blog/kaufnebenkosten-finanzieren` and `/en/blog/financing-purchase-costs-germany`, id 169. Equity covers the costs. Backlinks from the three guides. Recrawl requested the same day for those eight URLs. Calculator sentence waits on deploy. Furnished guide still waits on Adi’s slug. |
| 2026-11-08 | Email to Adi and Israel                                                                                 | Sent                          | V4 descriptions (PDF from the previous email), furnished keyword, ContactBeat on a phone from Google, and the six BMBy calculator links. |
| 2026-11-09 | Adi and Israel replies                                                                                  | Applied locally               | Whole V4 batch approved. Shorter capital-gains line. Furnished slug `moeblierte-wohnung-berlin`. ContactBeat phone-from-Google limit agreed. BMBy campaign names confirmed. Guide excerpts updated in the database. Page descriptions and the ContactBeat limit wait on deploy. Furnished post not written yet. |
| 2026-11-12 | **V9** furnished guide                                                                                  | Live in the database          | Post id 170. `/blog/moeblierte-wohnung-berlin` and `/en/blog/furnished-apartments-berlin`. Switcher pairs them. Backlinks from Mietpreise and Vermietete Wohnung. Catalogue sentence is local until deploy. |


---

*End of guide. Update checkboxes and the progress log as work proceeds.*