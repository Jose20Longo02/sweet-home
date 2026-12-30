#!/usr/bin/env node
/**
 * Phase X6. Adds one internal link per language to the prices post and the selling guide.
 * Dry run by default. Pass --apply to write. Keeps author_id, published_at and slugs.
 */
require('dotenv').config({ quiet: true });
const { Client } = require('pg');

const EDITS = [
  {
    slug: 'immobilienpreise-berlin',
    de: {
      target: '/blog/wohnung-kaufen-berlin-mitte-ratgeber',
      from: ' und <a href="/blog/wohnung-kaufen-prenzlauer-berg-ratgeber">Wohnung kaufen Prenzlauer Berg</a>.',
      to: ', <a href="/blog/wohnung-kaufen-prenzlauer-berg-ratgeber">Wohnung kaufen Prenzlauer Berg</a> und <a href="/blog/wohnung-kaufen-berlin-mitte-ratgeber">Wohnung kaufen Berlin-Mitte</a>.'
    },
    en: {
      target: '/en/blog/buying-apartment-mitte-guide',
      from: ', and <a href="/en/blog/buying-apartment-prenzlauer-berg-guide">buying an apartment in Prenzlauer Berg</a>.',
      to: ', <a href="/en/blog/buying-apartment-prenzlauer-berg-guide">buying an apartment in Prenzlauer Berg</a>, and <a href="/en/blog/buying-apartment-mitte-guide">buying an apartment in Berlin Mitte</a>.'
    }
  },
  {
    slug: 'wohnung-verkaufen-berlin',
    de: {
      target: '/blog/grunderwerbsteuer-berlin',
      from: 'und 6 % Grunderwerbsteuer zahlt der Käufer.',
      to: 'und 6 % <a href="/blog/grunderwerbsteuer-berlin">Grunderwerbsteuer</a> zahlt der Käufer.'
    },
    en: {
      target: '/en/blog/berlin-transfer-tax-grunderwerbsteuer',
      from: 'and the 6% transfer tax.',
      to: 'and the 6% <a href="/en/blog/berlin-transfer-tax-grunderwerbsteuer">transfer tax</a>.'
    }
  }
];

const count = (html, needle) => html.split(needle).length - 1;

function applyEdit(html, edit, label) {
  const href = `href="${edit.target}"`;
  if (count(html, edit.target) > 0) {
    if (count(html, href) !== 1) throw new Error(`${label}: unexpected existing link to ${edit.target}`);
    console.log(`${label}: already linked`);
    return html;
  }
  if (count(html, edit.from) !== 1) throw new Error(`${label}: anchor text found ${count(html, edit.from)} times`);
  const next = html.replace(edit.from, edit.to);
  if (count(next, href) !== 1) throw new Error(`${label}: expected exactly one link`);
  console.log(`${label}: ${edit.to.trim()}`);
  return next;
}

async function main() {
  const apply = process.argv.includes('--apply');
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: String(process.env.DATABASE_URL || '').includes('localhost') ? false : { rejectUnauthorized: false }
  });
  await client.connect();
  try {
    await client.query('BEGIN');
    for (const edit of EDITS) {
      const { rows } = await client.query(
        `SELECT id, status, content, content_i18n FROM blog_posts WHERE slug = $1 FOR UPDATE`,
        [edit.slug]
      );
      if (rows.length !== 1) throw new Error(`${edit.slug}: row count ${rows.length}`);
      const row = rows[0];
      if (row.status !== 'published') throw new Error(`${edit.slug} is ${row.status}`);
      const i18n = row.content_i18n || {};
      if (!i18n.de || !i18n.en) throw new Error(`${edit.slug}: missing a language`);
      const de = applyEdit(i18n.de, edit.de, `${edit.slug} de`);
      const en = applyEdit(i18n.en, edit.en, `${edit.slug} en`);
      if (de === i18n.de && en === i18n.en) continue;
      const content = row.content === i18n.de ? de : row.content === i18n.en ? en : row.content;
      await client.query(
        `UPDATE blog_posts SET content = $1, content_i18n = $2::jsonb, updated_at = NOW() WHERE id = $3`,
        [content, JSON.stringify({ ...i18n, de, en }), row.id]
      );
    }
    await client.query(apply ? 'COMMIT' : 'ROLLBACK');
    console.log(apply ? 'applied' : 'dry run, nothing written');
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
