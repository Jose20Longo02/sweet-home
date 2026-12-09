#!/usr/bin/env node
/**
 * Phase W2 article 3. Publishes the selling guide with Corina Bargan (author_id 18).
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

const dir = path.join(__dirname, 'w2');
const en = fs.readFileSync(path.join(dir, 'selling-en.html'), 'utf8').trim();
const de = fs.readFileSync(path.join(dir, 'selling-de.html'), 'utf8').trim();

function validate(name, html, lang, required) {
  const problems = [];
  if (html.includes('\u2014') || html.includes('\u2013')) problems.push('dash');
  if (/<h1[\s>]/i.test(html)) problems.push('h1');
  if (!html.includes('Sweet Home Berlin')) problems.push('brand');
  const internal = [];
  for (const tag of html.match(/<a\s+[^>]*>/gi) || []) {
    const href = (tag.match(/href="([^"]+)"/) || [])[1] || '';
    if (/^https?:/i.test(href)) {
      if (!/target="_blank"/.test(tag) || !/rel="noopener noreferrer"/.test(tag)) problems.push('external ' + href);
    } else {
      internal.push(href);
      if (lang === 'en' && !href.startsWith('/en/')) problems.push('off /en ' + href);
      if (lang === 'de' && href.startsWith('/en/')) problems.push('de /en ' + href);
    }
  }
  const seen = {};
  internal.forEach((href) => { seen[href] = (seen[href] || 0) + 1; });
  Object.entries(seen).forEach(([href, count]) => { if (count > 1) problems.push('duplicate ' + href); });
  required.forEach((needle) => { if (!html.includes(needle)) problems.push('missing ' + needle); });
  if (problems.length) {
    console.error(name);
    problems.forEach((item) => console.error('  ' + item));
    process.exit(1);
  }
  console.log(name, 'ok', internal.length);
}

validate('selling-en', en, 'en', [
  '€364,070', '€230,600', '3.57%', '30 September 2033', '€10,000',
  '/images/blog/w2-selling-altbau.jpg',
  '/en/blog/berlin-property-prices-2026',
  '/en/blog/hausgeld-service-charges-germany',
  '/en/blog/buying-tenanted-apartment-berlin',
  '/en/blog/capital-gains-tax-property-germany',
  '/en/owners',
  '__566.html', '__577.html', '__656c.html', '__489.html', '__311b.html', '__23.html',
  'umwandlung/', 'hausundgrund.de', 'vermietung-und-verkauf-5774', 'artikel.1049925.php'
]);
validate('selling-de', de, 'de', [
  '364.070 €', '230.600 €', '3,57 %', '30. September 2033',
  'Berliner Altbau mit Balkonen von der Straße gesehen',
  '/blog/immobilienpreise-berlin',
  '/blog/hausgeld-eigentumswohnung',
  '/blog/vermietete-wohnung-kaufen-berlin',
  '/blog/spekulationssteuer-immobilie',
  '/owners',
  'Wie finde ich den richtigen Verkaufspreis?'
]);

async function main() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: String(process.env.DATABASE_URL || '').includes('localhost') ? false : { rejectUnauthorized: false }
  });
  await client.connect();
  try {
    const author = await client.query('SELECT id, name FROM users WHERE id = 18');
    const name = author.rows[0] && author.rows[0].name;
    if (!name || !/corina/i.test(name)) throw new Error('author 18 is not Corina');
    const existing = await client.query(
      `SELECT id FROM blog_posts WHERE slug = $1 OR slug_i18n->>'en' = $2`,
      ['wohnung-verkaufen-berlin', 'selling-apartment-berlin']
    );
    if (existing.rowCount) throw new Error('slug already exists id ' + existing.rows[0].id);
    const now = new Date().toISOString();
    const inserted = await client.query(
      `INSERT INTO blog_posts (
         author_id, slug, status, cover_image,
         title, excerpt, content,
         title_i18n, excerpt_i18n, content_i18n, slug_i18n,
         published_at, created_at, updated_at
       ) VALUES (
         18, $1, 'published', $2,
         $3, $4, $5,
         $6::jsonb, $7::jsonb, $8::jsonb, $9::jsonb,
         $10::timestamptz, $10::timestamptz, $10::timestamptz
       ) RETURNING id, author_id, slug`,
      [
        'wohnung-verkaufen-berlin',
        '/images/blog/w2-selling-hero.jpg',
        'So verkaufen Sie Ihre Wohnung in Berlin und so viel bleibt Ihnen am Ende',
        'Ein Wohnungsverkauf in Berlin läuft in sechs Schritten und kostet Verkäufer meist 3,57 % Provision. Unterlagen, Steuern, Mieter und Rechenbeispiel.',
        de,
        JSON.stringify({
          de: 'So verkaufen Sie Ihre Wohnung in Berlin und so viel bleibt Ihnen am Ende',
          en: 'How to sell an apartment in Berlin and what it costs you'
        }),
        JSON.stringify({
          de: 'Ein Wohnungsverkauf in Berlin läuft in sechs Schritten und kostet Verkäufer meist 3,57 % Provision. Unterlagen, Steuern, Mieter und Rechenbeispiel.',
          en: 'Selling a flat in Berlin takes six steps and costs the seller about 3.57% in commission. Documents, taxes, tenant rules and a worked example.'
        }),
        JSON.stringify({ de, en }),
        JSON.stringify({ de: 'wohnung-verkaufen-berlin', en: 'selling-apartment-berlin' }),
        now
      ]
    );
    console.log('inserted', inserted.rows[0].id, 'author', name);
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
