#!/usr/bin/env node
/**
 * Adds the Grunewaldstraße 82 photo to the prices article. Keeps author and published_at.
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

const dir = path.join(__dirname, 'w2');
const en = fs.readFileSync(path.join(dir, 'prices-en.html'), 'utf8').trim();
const de = fs.readFileSync(path.join(dir, 'prices-de.html'), 'utf8').trim();

function check(name, html) {
  if (!html.includes('/images/blog/w2-prices-schoeneberg.jpg')) {
    throw new Error(name + ' missing photo');
  }
  if (html.includes('\u2014') || html.includes('\u2013')) throw new Error(name + ' dash');
  if ((html.match(/w2-prices-schoeneberg/g) || []).length !== 1) throw new Error(name + ' photo count');
}

check('en', en);
check('de', de);

async function main() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: String(process.env.DATABASE_URL || '').includes('localhost') ? false : { rejectUnauthorized: false }
  });
  await client.connect();
  try {
    const found = await client.query(
      `SELECT id, author_id, published_at, content_i18n
       FROM blog_posts WHERE slug = $1 AND status = 'published'`,
      ['immobilienpreise-berlin']
    );
    if (found.rowCount !== 1) throw new Error('row count ' + found.rowCount);
    const row = found.rows[0];
    if (Number(row.author_id) !== 12) throw new Error('author ' + row.author_id);
    const contentI18n = { ...(row.content_i18n || {}), de, en };
    const updated = await client.query(
      `UPDATE blog_posts SET
         content = $1,
         content_i18n = $2::jsonb,
         updated_at = NOW()
       WHERE id = $3
       RETURNING id, author_id, published_at`,
      [de, JSON.stringify(contentI18n), row.id]
    );
    const out = updated.rows[0];
    if (String(out.published_at) !== String(row.published_at)) throw new Error('published_at changed');
    if (Number(out.author_id) !== 12) throw new Error('author changed');
    console.log('updated prices id', out.id, 'author', out.author_id);
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
