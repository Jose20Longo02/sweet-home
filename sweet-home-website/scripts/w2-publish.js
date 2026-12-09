#!/usr/bin/env node
/**
 * Phase W2. Publishes the prices refresh, the families refresh, and the new
 * Charlottenburg guide. Does not touch the selling article.
 * Refreshes keep author_id and published_at and merge i18n so extra keys stay.
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

const dir = path.join(__dirname, 'w2');
const read = (name) => fs.readFileSync(path.join(dir, name), 'utf8').trim();

function validate(name, html, lang, required) {
  const problems = [];
  if (html.includes('\u2014') || html.includes('\u2013')) problems.push('em or en dash');
  if (/LINK NEEDED|LINK FEHLT/i.test(html)) problems.push('placeholder link');
  if (/<h1[\s>]/i.test(html)) problems.push('h1 in body');
  if (!html.includes('Sweet Home Berlin')) problems.push('missing Sweet Home Berlin');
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
      if (lang === 'en' && !href.startsWith('/en/')) problems.push('english link off /en: ' + href);
      if (lang === 'de' && (href.startsWith('/en/') || href.startsWith('/en"'))) problems.push('german link to /en: ' + href);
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

const pricesEn = read('prices-en.html');
const pricesDe = read('prices-de.html');
const familiesEn = read('families-en.html');
const familiesDe = read('families-de.html');
const charEn = read('charlottenburg-en.html');
const charDe = read('charlottenburg-de.html');

validate('prices-en', pricesEn, 'en', [
  '€5,511', '€9,374', '€3,235', '€5,017', '11,110', '18,303', '€5,321', '€22,350',
  '/en/blog/where-to-buy-apartment-in-berlin',
  '/en/blog/best-berlin-districts-for-families',
  '/en/blog/cost-of-buying-property-berlin',
  '/en/blog/berlin-transfer-tax-grunderwerbsteuer',
  '/en/property-purchase-costs-calculator-germany',
  '/en/blog/new-build-vs-altbau-in-berlin-which-is-better',
  '/en/blog/buying-tenanted-apartment-berlin',
  '/en/blog/berlin-rents-by-district-2026',
  '/en/blog/how-to-calculate-rental-yield-berlin',
  '/en/blog/is-buying-property-in-berlin-worth-it',
  '/en/properties-for-sale-berlin',
  '/en/blog/buying-apartment-moabit-guide',
  '/en/blog/buying-apartment-neukoelln-guide',
  '/en/blog/buying-apartment-charlottenburg-guide',
  'pressemitteilung.1699073.php',
  '04-03-010-2500.pdf',
  'artikel.175633.php',
  'artikel.9062.php',
  '__656c.html',
  'hausundgrund.de',
  'finanztip.de'
]);
validate('prices-de', pricesDe, 'de', [
  '5.511 €', '9.374 €', '3.235 €', '5.017 €', '11.110', '18.303', '5.321 €',
  '/blog/wo-in-berlin-wohnung-kaufen',
  '/blog/berlin-stadtteile-familien',
  '/blog/kaufnebenkosten-berlin',
  '/blog/grunderwerbsteuer-berlin',
  '/kaufnebenkosten-rechner',
  '/blog/neubau-oder-altbau-berlin',
  '/blog/vermietete-wohnung-kaufen-berlin',
  '/blog/mietpreise-berlin-bezirk',
  '/blog/mietrendite-berechnen',
  '/blog/lohnt-sich-immobilie-kaufen-berlin',
  '/wohnungen-berlin-kaufen',
  '/blog/wohnung-kaufen-moabit-ratgeber',
  '/blog/wohnung-kaufen-neukoelln-ratgeber',
  '/blog/wohnung-kaufen-charlottenburg-ratgeber'
]);
validate('families-en', familiesEn, 'en', [
  '€6,300', '€3,235', '€290,000', '1 August 2018', '€242,600',
  '/images/blog/w2-families-playground.jpg',
  'Playground in the Lietzensee park in Charlottenburg',
  '/en/blog/berlin-property-prices-2026',
  '/en/blog/cost-of-buying-property-berlin',
  '/en/properties-for-sale-prenzlauer-berg',
  '/en/properties-for-sale-schoeneberg',
  '/en/properties-for-sale-charlottenburg',
  '/en/properties-for-sale-pankow',
  '/en/properties-for-sale-tempelhof',
  '/en/properties-for-sale-reinickendorf',
  '/en/properties-for-sale-spandau',
  '/en/blog/down-payment-for-buying-apartment-berlin',
  '/en/properties-for-sale-berlin',
  'kindertagesbetreuung/',
  'grundschule/anmeldung/',
  'staatliche-europaschule/',
  'artikel.118280.php',
  'kriminalitaetsatlas.berlin.de'
]);
validate('families-de', familiesDe, 'de', [
  '6.300 €', '3.235 €', '1. August 2018', '242.600 €',
  'Spielplatz im Lietzenseepark in Charlottenburg',
  '/blog/immobilienpreise-berlin',
  '/blog/kaufnebenkosten-berlin',
  '/wohnung-kaufen-prenzlauer-berg',
  '/wohnung-kaufen-schoeneberg',
  '/wohnung-kaufen-charlottenburg',
  '/wohnung-kaufen-pankow',
  '/wohnung-kaufen-tempelhof',
  '/wohnung-kaufen-reinickendorf',
  '/wohnung-kaufen-spandau',
  '/blog/eigenkapital-wohnungskauf',
  '/wohnungen-berlin-kaufen'
]);
validate('char-en', charEn, 'en', [
  '€5,201', '€252,000', '62.70', '€194,250', '41.17', '€455,616', '44.93',
  'Klausenerplatz', 'Gierkeplatz', 'Karl-August-Platz', 'Richard-Wagner-Straße',
  'Alt-Lietzow', 'Mierendorff-Insel', 'Jungfernheide',
  'about €435,200', '€45,100',
  '/en/properties-for-sale-charlottenburg',
  '/en/blog/new-build-vs-altbau-in-berlin-which-is-better',
  '/en/blog/down-payment-for-buying-apartment-berlin',
  '/en/blog/best-berlin-districts-for-families',
  '/en/blog/buying-tenanted-apartment-berlin',
  '/en/blog/berlin-property-prices-2026',
  '/en/properties-for-sale-berlin',
  'artikel.652304.php',
  '2026_flyer_erhaltungsgebiet_klausenerplatz.pdf'
]);
validate('char-de', charDe, 'de', [
  '5.201 €', '252.000 €', '62,70', '194.250 €', '41,17', '455.616 €', '44,93',
  'rund 435.200 €', '45.100 €',
  '/wohnung-kaufen-charlottenburg',
  '/blog/neubau-oder-altbau-berlin',
  '/blog/eigenkapital-wohnungskauf',
  '/blog/berlin-stadtteile-familien',
  '/blog/vermietete-wohnung-kaufen-berlin',
  '/blog/immobilienpreise-berlin',
  '/wohnungen-berlin-kaufen'
]);

const charListingCount = (charEn.match(/\/en\/properties-for-sale-charlottenburg/g) || []).length;
if (charListingCount !== 1) {
  console.error('charlottenburg listings linked ' + charListingCount + ' times');
  process.exit(1);
}

function merge(existing, de, en) {
  const base = existing && typeof existing === 'object' ? existing : {};
  return { ...base, de, en };
}

async function updatePost(client, spec) {
  const found = await client.query(
    `SELECT id, author_id, published_at, status, title_i18n, excerpt_i18n, content_i18n, slug_i18n
     FROM blog_posts WHERE slug = $1`,
    [spec.slug]
  );
  if (found.rowCount !== 1) throw new Error(spec.slug + ' row count ' + found.rowCount);
  const row = found.rows[0];
  if (Number(row.author_id) !== spec.authorId) {
    throw new Error(spec.slug + ' author ' + row.author_id + ' expected ' + spec.authorId);
  }
  if (row.status !== 'published') throw new Error(spec.slug + ' is ' + row.status);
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
     RETURNING id, author_id, published_at, slug`,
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
  const esKept = spec.expectEs ? Boolean(titleI18n.es) : true;
  console.log('updated', out.slug, 'id', out.id, 'author', out.author_id, 'es title kept', esKept);
  if (!esKept) throw new Error('families es title was dropped');
}

async function insertCharlottenburg(client) {
  const existing = await client.query(
    `SELECT id FROM blog_posts WHERE slug = $1 OR slug_i18n->>'en' = $2`,
    ['wohnung-kaufen-charlottenburg-ratgeber', 'buying-apartment-charlottenburg-guide']
  );
  if (existing.rowCount > 0) throw new Error('charlottenburg slug already exists id ' + existing.rows[0].id);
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
      'wohnung-kaufen-charlottenburg-ratgeber',
      '/images/blog/w2-charlottenburg-hero.jpg',
      'Wer in Charlottenburg eine Wohnung kaufen will, entscheidet sich zuerst für eine Ecke',
      'In Charlottenburg kosteten Wohnungen 2025 im Schnitt 5.201 € pro m². Fünf Lagen im Vergleich, mit Milieuschutz, Anbindung und Rechenbeispiel.',
      charDe,
      JSON.stringify({
        de: 'Wer in Charlottenburg eine Wohnung kaufen will, entscheidet sich zuerst für eine Ecke',
        en: 'Buying an apartment in Charlottenburg comes down to which corner you pick'
      }),
      JSON.stringify({
        de: 'In Charlottenburg kosteten Wohnungen 2025 im Schnitt 5.201 € pro m². Fünf Lagen im Vergleich, mit Milieuschutz, Anbindung und Rechenbeispiel.',
        en: 'Charlottenburg flats sold for €5,201 per m² on average in 2025. Five areas compared, with trains, protected zones and a worked example.'
      }),
      JSON.stringify({ de: charDe, en: charEn }),
      JSON.stringify({
        de: 'wohnung-kaufen-charlottenburg-ratgeber',
        en: 'buying-apartment-charlottenburg-guide'
      }),
      now
    ]
  );
  console.log('inserted', inserted.rows[0].slug, 'id', inserted.rows[0].id, 'author', inserted.rows[0].author_id);
}

async function main() {
  if (process.env.W2_VALIDATE_ONLY === '1') {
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
      slug: 'immobilienpreise-berlin',
      authorId: 12,
      titleDe: 'Immobilienpreise in Berlin lagen zuletzt bei 5.511 € pro m², in Mitte fast dreimal so hoch wie in Spandau',
      titleEn: 'Berlin property prices stand at €5,511 per m² going into 2026 and differ almost threefold by district',
      excerptDe: 'Eigentumswohnungen in Berlin kosteten 2025 im Schnitt 5.511 € pro m², 5 % mehr als 2024. Alle 27 Lagen von Spandau bis Mitte in einer Tabelle.',
      excerptEn: 'Berlin condos sold for €5,511 per m² on average in 2025, up 5%. All 27 areas compared, from Spandau at €3,235 to Mitte at €9,374.',
      contentDe: pricesDe,
      contentEn: pricesEn,
      cover: '/images/blog/w2-prices-hero.jpg'
    });
    await updatePost(client, {
      slug: 'berlin-stadtteile-familien',
      authorId: 18,
      expectEs: true,
      titleDe: 'Die 7 besten Berliner Bezirke für Familien 2026',
      titleEn: 'The 7 best Berlin neighborhoods for families in 2026',
      excerptDe: 'Sieben Berliner Bezirke für Familien im Vergleich nach Preis pro m², Parks und Schulen, von Spandau mit 3.235 € bis Prenzlauer Berg mit 6.300 €.',
      excerptEn: 'Seven Berlin districts for families compared by price per m², parks, schools and commute, from Spandau at €3,235 to Prenzlauer Berg at €6,300.',
      contentDe: familiesDe,
      contentEn: familiesEn,
      cover: '/images/blog/w2-families-hero.jpg'
    });
    await insertCharlottenburg(client);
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
