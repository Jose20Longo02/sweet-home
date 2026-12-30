#!/usr/bin/env node
/**
 * Phase X5. Publishes five refreshes and the new Mitte guide.
 * Refreshes keep author_id, published_at, slug and slug_i18n, and merge i18n.
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

const dir = path.join(__dirname, 'x5');
const read = (name) => fs.readFileSync(path.join(dir, name), 'utf8').trim();

function validate(name, html, lang, required) {
  const problems = [];
  if (html.includes('\u2014') || html.includes('\u2013')) problems.push('em or en dash');
  if (/LINK NEEDED|LINK FEHLT/i.test(html)) problems.push('placeholder link');
  if (/<h1[\s>]/i.test(html)) problems.push('h1 in body');
  if (!html.includes('Sweet Home Berlin')) problems.push('missing Sweet Home Berlin');
  if (!/<h3[\s>]/i.test(html)) problems.push('missing FAQ h3');
  if (!/<table[\s>]/i.test(html)) problems.push('missing table');
  const tags = [...html.matchAll(/<a\s+[^>]*>/gi)];
  const internal = [];
  for (const m of tags) {
    const tag = m[0];
    const href = (tag.match(/href="([^"]+)"/) || [])[1] || '';
    if (!href) {
      problems.push('anchor without href');
      continue;
    }
    if (/^https?:/i.test(href)) {
      if (!/target="_blank"/.test(tag) || !/rel="noopener noreferrer"/.test(tag)) {
        problems.push('external tab: ' + href);
      }
    } else {
      internal.push(href);
      if (lang === 'en' && !href.startsWith('/en/') && !href.startsWith('/images/')) {
        problems.push('english link off /en: ' + href);
      }
      if (lang === 'de' && (href.startsWith('/en/') || href.startsWith('/en"'))) {
        problems.push('german link to /en: ' + href);
      }
    }
  }
  const seen = {};
  internal.forEach((href) => {
    seen[href] = (seen[href] || 0) + 1;
  });
  Object.entries(seen).forEach(([href, count]) => {
    if (count > 1) problems.push('duplicate internal ' + href);
  });
  (required || []).forEach((needle) => {
    if (!html.includes(needle)) problems.push('missing ' + needle);
  });
  if (problems.length) {
    console.error(name);
    problems.forEach((item) => console.error('  ' + item));
    process.exit(1);
  }
  console.log(name + ' ok, internal links ' + internal.length);
}

const rentsEn = read('rents-en.html');
const rentsDe = read('rents-de.html');
const tenantedEn = read('tenanted-en.html');
const tenantedDe = read('tenanted-de.html');
const furnishedEn = read('furnished-en.html');
const furnishedDe = read('furnished-de.html');
const taxEn = read('tax-en.html');
const taxDe = read('tax-de.html');
const hausgeldEn = read('hausgeld-en.html');
const hausgeldDe = read('hausgeld-de.html');
const mitteEn = read('mitte-en.html');
const mitteDe = read('mitte-de.html');

validate('rents-en', rentsEn, 'en', [
  '€7.71', '29.4%', '49.9%', '20.7%', '31 December 2029', '10 May 2028',
  '/images/blog/x5-rents-row.jpg',
  '/en/blog/furnished-apartments-berlin',
  '/en/blog/buying-tenanted-apartment-berlin',
  '/en/blog/berlin-rental-laws-explained-for-property-buyers',
  '/en/blog/berlin-property-prices-2026',
  '/en/properties-for-sale-berlin',
  'pressemitteilung.1674998.php',
  'mietspiegel.berlin.de',
  '260707-Mietspiegeldokumentation-Berlin-2026.pdf'
]);
validate('rents-de', rentsDe, 'de', [
  '7,71 €', '29,4 %', '49,9 %', '20,7 %', '31. Dezember 2029', '10. Mai 2028',
  '/images/blog/x5-rents-row.jpg',
  '/blog/moeblierte-wohnung-berlin',
  '/blog/vermietete-wohnung-kaufen-berlin',
  '/blog/mietrecht-berlin-kaeufer',
  '/blog/immobilienpreise-berlin',
  '/wohnungen-berlin-kaufen'
]);
validate('tenanted-en', tenantedEn, 'en', [
  '€252,000', '62.7 m²', '23% lower', '2.1%', '30 September 2033',
  '/images/blog/x5-tenanted-stucco.jpg',
  '/en/blog/how-to-calculate-rental-yield-berlin',
  '/en/blog/berlin-rents-by-district-2026',
  '/en/blog/hausgeld-service-charges-germany',
  '/en/berlin-tenant-occupied-entry-strategy',
  '/en/properties-for-sale-berlin'
]);
validate('tenanted-de', tenantedDe, 'de', [
  '252.000 €', '62,7 m²', '23 % niedriger', '2,1 %', '30. September 2033',
  '/images/blog/x5-tenanted-stucco.jpg',
  '/blog/mietrendite-berechnen',
  '/blog/mietpreise-berlin-bezirk',
  '/blog/hausgeld-eigentumswohnung',
  '/blog/mietrecht-berlin-kaeufer',
  '/wohnungen-berlin-kaufen'
]);
if (tenantedDe.includes('/berlin-mieter-belegte-einstiegsstrategie') || tenantedDe.includes('tenant-occupied-entry-strategy')) {
  console.error('tenanted-de must not link the strategy page');
  process.exit(1);
}
validate('furnished-en', furnishedEn, 'en', [
  '48%', '€24.12', '€520.75', '€470.75', '20 December 2026', 'not in force yet',
  '/images/blog/x5-furnished-building.jpg',
  '/en/blog/berlin-rents-by-district-2026',
  '/en/blog/how-to-calculate-rental-yield-berlin',
  '/en/blog/berlin-rental-laws-explained-for-property-buyers',
  '/en/furnished-apartments-berlin'
]);
validate('furnished-de', furnishedDe, 'de', [
  '48 %', '24,12 €', '520,75 €', '470,75 €', '20. Dezember 2026', 'In Kraft ist sie noch nicht',
  '/images/blog/x5-furnished-building.jpg',
  '/blog/mietpreise-berlin-bezirk',
  '/blog/mietrendite-berechnen',
  '/blog/mietrecht-berlin-kaeufer',
  '/wohnungen-berlin-kaufen'
]);
if (furnishedDe.includes('/furnished-apartments-berlin') || furnishedDe.includes('/moeblierte-wohnungen-berlin')) {
  console.error('furnished-de must not use the English furnished landing');
  process.exit(1);
}
validate('tax-en', taxEn, 'en', [
  '6%', '€24,000', 'Finanzamt Spandau', '2020',
  '/images/blog/x5-tax-building.jpg',
  '/en/blog/how-foreigners-can-buy-property-in-berlin',
  '/en/blog/cost-of-buying-property-berlin',
  '/en/blog/down-payment-for-buying-apartment-berlin',
  '/en/blog/financing-purchase-costs-germany',
  '/en/properties-for-sale-berlin',
  'Finanztip'
]);
if (taxEn.includes('finanztip.de/')) {
  console.error('tax-en must keep Finanztip as text');
  process.exit(1);
}
validate('tax-de', taxDe, 'de', [
  '6 %', '24.000 €', 'Finanzamt Spandau', '2020',
  '/images/blog/x5-tax-building.jpg',
  '/blog/kaufnebenkosten-berlin',
  '/blog/eigenkapital-wohnungskauf',
  '/blog/mietrendite-berechnen',
  '/wohnungen-berlin-kaufen',
  'Finanztip'
]);
if (taxDe.includes('/blog/how-foreigners') || taxDe.includes('financing-purchase-costs')) {
  console.error('tax-de has an English-only link');
  process.exit(1);
}
validate('hausgeld-en', hausgeldEn, 'en', [
  '€284', '€97', '€3.00', '€4.50',
  '/en/rental-yield-calculator-germany',
  '/en/blog/how-to-calculate-rental-yield-berlin',
  '/en/blog/what-to-check-before-buying-an-apartment-in-berlin',
  '/en/blog/german-rental-property-taxes'
]);
validate('hausgeld-de', hausgeldDe, 'de', [
  '284 €', '97 €', '3,00 €', '4,50 €',
  '/blog/mietrendite-berechnen',
  '/blog/kaufnebenkosten-berlin',
  '/blog/vermietete-wohnung-kaufen-berlin'
]);
if (hausgeldDe.includes('rental-yield-calculator')) {
  console.error('hausgeld-de must not link the calculator page');
  process.exit(1);
}
validate('mitte-en', mitteEn, 'en', [
  '€9,374', '€562,440', '€627,500', '€225,750', '54 m²',
  '/images/blog/x5-mitte-altbau.jpg',
  '/en/blog/berlin-property-prices-2026',
  '/en/blog/new-build-vs-altbau-in-berlin-which-is-better',
  '/en/blog/cost-of-buying-property-berlin',
  '/en/properties-for-sale-mitte',
  '/en/blog/buying-tenanted-apartment-berlin',
  '/en/blog/buying-apartment-prenzlauer-berg-guide',
  '/en/blog/how-foreigners-can-buy-property-in-berlin',
  'berlin.de/ba-mitte'
]);
validate('mitte-de', mitteDe, 'de', [
  '9.374 €', '562.440 €', '627.500 €', '225.750 €', '54 m²',
  '/images/blog/x5-mitte-altbau.jpg',
  '/blog/immobilienpreise-berlin',
  '/blog/neubau-oder-altbau-berlin',
  '/blog/kaufnebenkosten-berlin',
  '/wohnung-kaufen-berlin-mitte',
  '/blog/vermietete-wohnung-kaufen-berlin',
  '/wohnung-kaufen-prenzlauer-berg',
  'berlin.de/ba-mitte'
]);
if (mitteDe.includes('how-foreigners-can-buy-property-in-berlin')) {
  console.error('mitte-de must not link the foreigners guide');
  process.exit(1);
}

function merge(existing, de, en) {
  const base = existing && typeof existing === 'object' ? existing : {};
  return { ...base, de, en };
}

async function updatePost(client, spec) {
  const found = await client.query(
    `SELECT id, author_id, published_at, status, slug, slug_i18n, title_i18n, excerpt_i18n, content_i18n
     FROM blog_posts WHERE slug = $1`,
    [spec.slug]
  );
  if (found.rowCount !== 1) throw new Error(spec.slug + ' row count ' + found.rowCount);
  const row = found.rows[0];
  if (Number(row.author_id) !== spec.authorId) {
    throw new Error(spec.slug + ' author ' + row.author_id + ' expected ' + spec.authorId);
  }
  if (row.status !== 'published') throw new Error(spec.slug + ' is ' + row.status);
  const slugI18n = row.slug_i18n && typeof row.slug_i18n === 'object' ? row.slug_i18n : {};
  if (spec.enSlug && slugI18n.en && slugI18n.en !== spec.enSlug) {
    throw new Error(spec.slug + ' english slug changed to ' + slugI18n.en);
  }
  const titleI18n = merge(row.title_i18n, spec.titleDe, spec.titleEn);
  const excerptI18n = merge(row.excerpt_i18n, spec.excerptDe, spec.excerptEn);
  const contentI18n = merge(row.content_i18n, spec.contentDe, spec.contentEn);
  const updated = await client.query(
    `UPDATE blog_posts SET
       title = $1,
       excerpt = $2,
       content = $3,
       title_i18n = $4::jsonb,
       excerpt_i18n = $5::jsonb,
       content_i18n = $6::jsonb,
       cover_image = $7,
       updated_at = NOW()
     WHERE id = $8
     RETURNING id, author_id, published_at, slug, slug_i18n`,
    [
      spec.titleDe,
      spec.excerptDe,
      spec.contentDe,
      JSON.stringify(titleI18n),
      JSON.stringify(excerptI18n),
      JSON.stringify(contentI18n),
      spec.cover,
      row.id
    ]
  );
  const out = updated.rows[0];
  if (String(out.published_at) !== String(row.published_at)) {
    throw new Error(spec.slug + ' published_at changed');
  }
  if (Number(out.author_id) !== spec.authorId) throw new Error(spec.slug + ' author changed');
  if (out.slug !== spec.slug) throw new Error(spec.slug + ' slug changed');
  console.log('updated', out.slug, 'id', out.id, 'author', out.author_id);
}

async function insertMitte(client) {
  const existing = await client.query(
    `SELECT id FROM blog_posts WHERE slug = $1 OR slug_i18n->>'en' = $2`,
    ['wohnung-kaufen-berlin-mitte-ratgeber', 'buying-apartment-mitte-guide']
  );
  if (existing.rowCount > 0) throw new Error('mitte slug already exists id ' + existing.rows[0].id);
  const now = new Date().toISOString();
  const inserted = await client.query(
    `INSERT INTO blog_posts (
       author_id, slug, status, cover_image,
       title, excerpt, content,
       title_i18n, excerpt_i18n, content_i18n, slug_i18n,
       published_at, created_at, updated_at
     ) VALUES (
       $1, $2, 'published', $3,
       $4, $5, $6,
       $7::jsonb, $8::jsonb, $9::jsonb, $10::jsonb,
       $11::timestamptz, $11::timestamptz, $11::timestamptz
     ) RETURNING id, author_id, slug`,
    [
      12,
      'wohnung-kaufen-berlin-mitte-ratgeber',
      '/images/blog/x5-mitte-hero.jpg',
      'Wer eine Wohnung in Berlin-Mitte kaufen will, zahlt im Schnitt 9.374 € pro m², und die Straße entscheidet über den Rest',
      'Mitte ist mit 9.374 € pro m² die teuerste Lage Berlins. Sechs Kieze im Vergleich, mit Haustypen, Nebenkosten und den wichtigsten Prüfpunkten.',
      mitteDe,
      JSON.stringify({
        de: 'Wer eine Wohnung in Berlin-Mitte kaufen will, zahlt im Schnitt 9.374 € pro m², und die Straße entscheidet über den Rest',
        en: 'Buying an apartment in Berlin Mitte costs €9,374 per m² on average, and the street decides the rest'
      }),
      JSON.stringify({
        de: 'Mitte ist mit 9.374 € pro m² die teuerste Lage Berlins. Sechs Kieze im Vergleich, mit Haustypen, Nebenkosten und den wichtigsten Prüfpunkten.',
        en: 'Mitte is Berlin’s most expensive area at €9,374 per m² on average. Six parts of Mitte compared, with building types, costs and what to check.'
      }),
      JSON.stringify({ de: mitteDe, en: mitteEn }),
      JSON.stringify({
        de: 'wohnung-kaufen-berlin-mitte-ratgeber',
        en: 'buying-apartment-mitte-guide'
      }),
      now
    ]
  );
  console.log('inserted', inserted.rows[0].slug, 'id', inserted.rows[0].id, 'author', inserted.rows[0].author_id);
}

async function main() {
  if (process.env.X5_VALIDATE_ONLY === '1') {
    console.log('validation only');
    return;
  }
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: String(process.env.DATABASE_URL || '').includes('localhost') ? false : { rejectUnauthorized: false }
  });
  await client.connect();
  try {
    await client.query('BEGIN');
    await updatePost(client, {
      slug: 'mietpreise-berlin-bezirk',
      enSlug: 'berlin-rents-by-district-2026',
      authorId: 12,
      titleDe: 'Der Mietspiegel Berlin 2026 nennt 7,71 € pro m² und bestimmt, welche Miete zulässig ist',
      titleEn: 'The Berlin rent index 2026 puts the typical rent at €7.71 per m² and decides what a landlord may charge',
      excerptDe: 'Der Berliner Mietspiegel 2026 nennt 7,71 € pro m² als mittlere Miete. So finden Sie Wohnlage, Tabellenfeld und die zulässige Miete Ihrer Wohnung.',
      excerptEn: 'Berlin’s Mietspiegel 2026 puts the median rent at €7.71 per m². How to read the table, find your street’s rating and work out a legal rent.',
      contentDe: rentsDe,
      contentEn: rentsEn,
      cover: '/images/blog/x5-rents-hero.jpg'
    });
    await updatePost(client, {
      slug: 'vermietete-wohnung-kaufen-berlin',
      enSlug: 'buying-tenanted-apartment-berlin',
      authorId: 12,
      titleDe: 'Wer eine vermietete Wohnung in Berlin kaufen will, zahlt weniger, weil der Mieter bleibt, und das Gesetz bestimmt, wie lange',
      titleEn: 'Buying a tenanted apartment in Berlin costs less because the tenant stays, and the law decides for how long',
      excerptDe: 'Vermietete Wohnungen kosten weniger, weil der Mieter bleibt. Eigenbedarf, Sperrfrist, Mieterhöhung und ein echtes Angebot mit Zahlen.',
      excerptEn: 'A let flat in Berlin costs less because the tenant stays. Notice rules, the ten year block, rent caps and a real listing with the numbers.',
      contentDe: tenantedDe,
      contentEn: tenantedEn,
      cover: '/images/blog/x5-tenanted-hero.jpg'
    });
    await updatePost(client, {
      slug: 'moeblierte-wohnung-berlin',
      enSlug: 'furnished-apartments-berlin',
      authorId: 12,
      titleDe: 'Wohnen auf Zeit in Berlin ist erlaubt, aber für möblierte Wohnungen gilt die Mietpreisbremse',
      titleEn: 'Furnished apartments in Berlin fall under the rent brake, and a new federal law caps the furniture surcharge',
      excerptDe: 'Wohnen auf Zeit in Berlin ist erlaubt, aber eng geregelt. Möblierungszuschlag, Höchstdauer, Mietpreisbremse und Genehmigung im Überblick.',
      excerptEn: 'Furnished flats in Berlin fall under the rent brake. What the furniture surcharge may be, how long a short let can run and when you need a permit.',
      contentDe: furnishedDe,
      contentEn: furnishedEn,
      cover: '/images/blog/x5-furnished-hero.jpg'
    });
    await updatePost(client, {
      slug: 'grunderwerbsteuer-berlin',
      enSlug: 'berlin-transfer-tax-grunderwerbsteuer',
      authorId: 12,
      titleDe: 'Die Grunderwerbsteuer in Berlin beträgt 6 % und ist einen Monat nach dem Bescheid fällig',
      titleEn: 'Berlin’s property transfer tax is 6% of the price and due one month after the tax notice',
      excerptDe: 'In Berlin beträgt die Grunderwerbsteuer 6 % des Kaufpreises, bei 400.000 € also 24.000 €. Fälligkeit, Ausnahmen und was die Steuer senkt.',
      excerptEn: 'Berlin charges 6% Grunderwerbsteuer on the purchase price, €24,000 on a €400,000 flat. When it is due, who is exempt and what lowers the bill.',
      contentDe: taxDe,
      contentEn: taxEn,
      cover: '/images/blog/x5-tax-hero.jpg'
    });
    await updatePost(client, {
      slug: 'hausgeld-eigentumswohnung',
      enSlug: 'hausgeld-service-charges-germany',
      authorId: 12,
      titleDe: 'Das Hausgeld einer Eigentumswohnung zahlen Sie jeden Monat, und nur einen Teil davon trägt der Mieter',
      titleEn: 'Hausgeld is the monthly bill every apartment owner in Germany pays, and a tenant covers only part of it',
      excerptDe: 'Hausgeld zahlt jeder Wohnungseigentümer monatlich an die Gemeinschaft. Was drinsteckt, was Mieter tragen und ein Rechenbeispiel für 70 m².',
      excerptEn: 'Hausgeld is the monthly payment every flat owner makes to the building. What it covers, what a tenant can be charged and a 70 m² example.',
      contentDe: hausgeldDe,
      contentEn: hausgeldEn,
      cover: '/images/blog/x5-hausgeld-hero.jpg'
    });
    await insertMitte(client);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
