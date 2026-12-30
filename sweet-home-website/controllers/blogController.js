// controllers/blogController.js
const BlogPost = require('../models/BlogPost');
const { query } = require('../config/db');
const { ensureLocalizedFields } = require('../config/translator');
const {
  getInternalLandingPresetOptions,
  getInternalLandingPresetEntries,
  resolveInternalLandingUrl,
  getInternalLandingPresetLabel
} = require('../config/internalLandingPresets');
const { detectLanguageFromFields, getTargetLanguages } = require('../utils/languageDetection');
const { getBlogCoverListingHref } = require('../config/blogCoverListingLinks');
const { getBlogSlugForLang, withPublicBlogSlug, blogLanguagePaths } = require('../utils/blogSlugI18n');
const { rewriteEnBlogInternalLinks } = require('../config/n10-berlin-post-slugs');
const { w1DocumentSeo, w2CoverAlt } = require('../config/w1-document-seo');

const BLOG_TOPIC_DEFS = {
  berlin: ['berlin', 'mitte', 'kreuzberg', 'charlottenburg', 'pankow', 'schoneberg', 'spandau'],
  dubai: ['dubai', 'uae', 'marina', 'downtown', 'business bay', 'palm jumeirah', 'jvc'],
  cyprus: ['cyprus', 'paphos', 'limassol', 'larnaca', 'nicosia', 'peyia', 'kato paphos'],
  investment: ['invest', 'investment', 'yield', 'returns', 'roi', 'cash flow', 'portfolio'],
  market: ['market', 'trend', 'price', 'prices', 'forecast', 'demand', 'supply', 'report'],
  buying: ['buy', 'buying', 'mortgage', 'financing', 'tax', 'legal', 'guide', 'checklist']
};

function getTopicEntries() {
  return Object.entries(BLOG_TOPIC_DEFS);
}

function inferTopicIds(text) {
  const source = String(text || '').toLowerCase();
  if (!source) return [];
  return getTopicEntries()
    .filter(([, terms]) => terms.some((term) => source.includes(term)))
    .map(([id]) => id);
}

const BLOG_GEO_TOPICS = ['berlin', 'dubai', 'cyprus'];

function buildTopicSql(topicId, paramStartIndex = 1) {
  const terms = BLOG_TOPIC_DEFS[topicId];
  if (!terms || !terms.length) return null;
  const clauses = terms.map((_, idx) => {
    const p = `$${paramStartIndex + idx}`;
    return `(LOWER(COALESCE(bp.title,'')) LIKE ${p} OR LOWER(COALESCE(bp.excerpt,'')) LIKE ${p} OR LOWER(COALESCE(bp.content,'')) LIKE ${p})`;
  });
  return {
    sql: `(${clauses.join(' OR ')})`,
    values: terms.map((term) => `%${term.toLowerCase()}%`)
  };
}

function localizedBlogField(row, field, lang) {
  const i18n = row && row[`${field}_i18n`];
  if (i18n && typeof i18n === 'object' && i18n[lang]) return i18n[lang];
  return (row && row[field]) || '';
}

function getGeoTopics(topicIds = []) {
  return topicIds.filter((id) => BLOG_GEO_TOPICS.includes(id));
}

function inferPostTopicIds(row, lang) {
  return inferTopicIds([
    localizedBlogField(row, 'title', lang),
    localizedBlogField(row, 'excerpt', lang),
    row && row.title,
    row && row.excerpt,
    row && row.content
  ].filter(Boolean).join(' '));
}

/** Prefer same-market posts; skip Cyprus/Dubai fillers on Berlin pages (and vice versa). */
function isCompatibleRecommendedPost(row, currentGeoTopics, lang) {
  if (!currentGeoTopics.length) return true;
  const rowGeos = getGeoTopics(inferPostTopicIds(row, lang));
  if (!rowGeos.length) return true; // non-geo filler is fine
  return rowGeos.some((geo) => currentGeoTopics.includes(geo));
}

// Helper function to add ALT attributes to images in HTML content
function addAltToImages(htmlContent, fallbackAlt = 'Blog post image') {
  if (!htmlContent || typeof htmlContent !== 'string') return htmlContent;
  
  // Regex to match img tags without alt attribute or with empty alt
  return htmlContent.replace(/<img([^>]*?)(?:\s+alt=["']\s*["']|\s+alt=["']\s*["']|)([^>]*?)>/gi, (match, before, after) => {
    // Check if alt attribute already exists with a value
    if (/alt=["'][^"']+["']/i.test(match)) {
      return match; // Already has a non-empty alt attribute
    }
    
    // Extract src to generate descriptive alt text
    const srcMatch = match.match(/src=["']([^"']+)["']/i);
    let altText = fallbackAlt;
    
    if (srcMatch && srcMatch[1]) {
      const src = srcMatch[1];
      // Extract filename from URL
      const filename = src.split('/').pop().split('?')[0];
      // Remove extension and generate readable alt text
      const nameWithoutExt = filename.replace(/\.[^.]+$/, '');
      // Convert underscores and hyphens to spaces, capitalize words
      altText = nameWithoutExt
        .replace(/[_-]/g, ' ')
        .replace(/\b\w/g, l => l.toUpperCase())
        .trim() || fallbackAlt;
    }
    
    // Insert alt attribute before the closing >
    if (/alt=["']\s*["']/i.test(match)) {
      // Replace empty alt attribute
      return match.replace(/alt=["']\s*["']/i, `alt="${altText.replace(/"/g, '&quot;')}"`);
    } else {
      // Add alt attribute before closing >
      return match.replace(/>$/, ` alt="${altText.replace(/"/g, '&quot;')}">`);
    }
  });
}

// Helper function to convert H1 tags in content to H2 (to avoid multiple H1s per page)
function convertH1ToH2(htmlContent) {
  if (!htmlContent || typeof htmlContent !== 'string') return htmlContent;
  
  // Convert both opening and closing H1 tags to H2
  // Handle both lowercase and uppercase, and various attribute patterns
  return htmlContent
    .replace(/<h1([^>]*?)>/gi, '<h2$1>')  // Opening tags with any attributes
    .replace(/<\/h1>/gi, '</h2>');        // Closing tags
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const INTERNAL_LINK_TOKEN_REGEX = /\[\[(landing|landung):([a-z0-9_-]+)\|([^\]|]+)(?:\|([^\]|]+))?\]\]/gi;
const INTERNAL_LINK_KEY_ALIASES = {
  berlin_haupt: 'berlin_main',
  zypern_haupt: 'cyprus_main',
  dubai_haupt: 'dubai_main',
  zypern_main: 'cyprus_main',
  chipre_main: 'cyprus_main'
};
const INTERNAL_LINK_MARKUP_REGEX = /<span\b([^>]*)>([\s\S]*?)<\/span>/gi;
const INTERNAL_LINK_OPEN_PREFIX = '@@SHL_OPEN_';
const INTERNAL_LINK_CLOSE_PREFIX = '@@SHL_CLOSE_';

function normalizeInternalLinkKey(rawKey) {
  const key = String(rawKey || '').trim().toLowerCase();
  return INTERNAL_LINK_KEY_ALIASES[key] || key;
}

function protectInternalLandingTokens(content) {
  const source = String(content || '');
  const tokens = [];
  const protectedContent = source.replace(INTERNAL_LINK_TOKEN_REGEX, (full, tokenType, key, label, style) => {
    const normalizedKey = normalizeInternalLinkKey(key);
    const normalizedStyle = String(style || 'inline').toLowerCase() === 'button' ? 'button' : 'inline';
    const fallbackLabel = String(label || '').trim();
    const idx = tokens.length;
    tokens.push({ key: normalizedKey, style: normalizedStyle, fallbackLabel });
    // Keep key/style indexed while label remains plain translatable HTML text.
    const safeLabel = escapeHtml(fallbackLabel);
    return `<span data-sh-link-id="${idx}">${safeLabel}</span>`;
  });
  return { protectedContent, tokens };
}

function finalizeInternalLandingI18n(contentI18n, tokens, sourceLang, sourceOriginalContent) {
  const out = { ...(contentI18n || {}) };
  Object.keys(out).forEach((lang) => {
    let content = String(out[lang] || '');

    // Current strategy: HTML wrapper with token id (preferred, keeps label translatable).
    content = content.replace(INTERNAL_LINK_MARKUP_REGEX, (full, attrs, innerLabel) => {
      const rawId = getDataAttrValue(attrs, 'data-sh-link-id');
      if (!rawId) return full;
      const idx = parseInt(rawId, 10);
      if (Number.isNaN(idx) || !tokens || !tokens[idx]) return full;
      const token = tokens[idx];
      const translatedLabel = stripHtmlTags(innerLabel) || token.fallbackLabel;
      return `[[landing:${token.key}|${translatedLabel}|${token.style}]]`;
    });

    // Backward compatibility: marker wrapper used in previous iteration.
    (tokens || []).forEach((token, idx) => {
      const open = `${INTERNAL_LINK_OPEN_PREFIX}${idx}@@`;
      const close = `${INTERNAL_LINK_CLOSE_PREFIX}${idx}@@`;
      const start = content.indexOf(open);
      const end = content.indexOf(close, start + open.length);
      if (start === -1 || end === -1) return;
      const translatedLabel = stripHtmlTags(content.slice(start + open.length, end)) || token.fallbackLabel;
      const canonicalToken = `[[landing:${token.key}|${translatedLabel}|${token.style}]]`;
      content = content.slice(0, start) + canonicalToken + content.slice(end + close.length);
    });
    out[lang] = content;
  });
  // Preserve original tokenized source exactly as authored in the editor.
  if (sourceLang) out[sourceLang] = String(sourceOriginalContent || '');
  return out;
}

function getDataAttrValue(attrs, attrName) {
  const regex = new RegExp(`\\b${attrName}=(["'])(.*?)\\1`, 'i');
  const match = String(attrs || '').match(regex);
  return match ? match[2] : '';
}

function stripHtmlTags(value) {
  return String(value || '').replace(/<[^>]*>/g, '').trim();
}

// Token format:
// [[landing:berlin_main|See Berlin opportunities|inline]]
// [[landing:berlin_main|See Berlin opportunities|button]]
function renderInternalLandingTokens(htmlContent, lang) {
  if (!htmlContent || typeof htmlContent !== 'string') return htmlContent;
  const renderAnchor = (key, label, style, fallback) => {
    const normalizedKey = normalizeInternalLinkKey(key);
    const href = resolveInternalLandingUrl(normalizedKey, lang);
    if (!href) return fallback;
    const safeHref = escapeHtml(href);
    const safeLabel = escapeHtml(stripHtmlTags(label));
    const safeKey = escapeHtml(normalizedKey);
    const variant = String(style || 'inline').toLowerCase() === 'button' ? 'button' : 'inline';
    return `<a href="${safeHref}" class="internal-landing-link internal-landing-link--${variant}" data-landing-key="${safeKey}">${safeLabel}</a>`;
  };

  const withMarkup = htmlContent.replace(INTERNAL_LINK_MARKUP_REGEX, (full, attrs, innerLabel) => {
    const key = getDataAttrValue(attrs, 'data-sh-link-key');
    if (!key) return full;
    const style = getDataAttrValue(attrs, 'data-sh-link-style') || 'inline';
    return renderAnchor(key, innerLabel, style, full);
  });

  return withMarkup.replace(INTERNAL_LINK_TOKEN_REGEX, (full, tokenType, key, label, style) => {
    return renderAnchor(key, label, style, full);
  });
}

function detectPrimaryMarketFromText(sourceText) {
  const source = String(sourceText || '').toLowerCase();
  if (!source) return '';
  const candidates = ['berlin', 'cyprus', 'dubai'];
  let bestMarket = '';
  let bestScore = 0;
  candidates.forEach((market) => {
    const terms = BLOG_TOPIC_DEFS[market] || [];
    const score = terms.reduce((sum, term) => sum + (source.includes(term) ? 1 : 0), 0);
    if (score > bestScore) {
      bestScore = score;
      bestMarket = market;
    }
  });
  return bestMarket;
}

function buildRelatedLandingLinks({ title, excerpt, content, lang }) {
  const sourceTitle = String(title || '').toLowerCase();
  const sourceBody = `${title || ''} ${excerpt || ''} ${content || ''}`.toLowerCase();
  const market = detectPrimaryMarketFromText(sourceBody);
  if (!market) return { market: '', links: [] };

  const presets = getInternalLandingPresetEntries().filter((preset) => preset.market === market);
  if (!presets.length) return { market, links: [] };

  const scored = presets.map((preset) => {
    const keywords = Array.isArray(preset.keywords) ? preset.keywords : [];
    let score = preset.type === 'main' ? 100 : 0;
    let hits = 0;
    let titleHits = 0;
    keywords.forEach((keyword) => {
      const term = String(keyword || '').toLowerCase();
      if (!term) return;
      const bodyMatched = sourceBody.includes(term);
      const titleMatched = sourceTitle.includes(term);
      if (bodyMatched) {
        score += 4;
        hits += 1;
      }
      if (titleMatched) {
        score += 6;
        titleHits += 1;
      }
    });
    return { ...preset, score, hits, titleHits };
  }).sort((a, b) => b.score - a.score);

  const maxByMarket = { berlin: 5, cyprus: 4, dubai: 4 };
  const maxLinks = maxByMarket[market] || 4;
  const minScoreByMarket = { berlin: 4, cyprus: 4, dubai: 4 };
  const minScore = minScoreByMarket[market] || 4;

  const main = scored.find((item) => item.type === 'main');
  let selected = scored.filter((item) => {
    if (item.type === 'main') return false;
    // Only keep pages explicitly relevant to the article body/title.
    if (item.hits <= 0 && item.titleHits <= 0) return false;
    return item.score >= minScore;
  });

  // Avoid broad overlap: if only "Kreuzberg" is mentioned, prefer the specific Kreuzberg page
  // and skip "Friedrichshain-Kreuzberg" unless Friedrichshain is also present.
  const mentionsFriedrichshain = sourceBody.includes('friedrichshain') || sourceTitle.includes('friedrichshain') || sourceBody.includes('fhain');
  if (!mentionsFriedrichshain) {
    selected = selected.filter((item) => item.key !== 'berlin_friedrichshain_kreuzberg');
  }

  selected = selected.slice(0, Math.max(0, maxLinks - 1));
  if (main) selected.unshift(main);

  const deduped = [];
  const seenKeys = new Set();
  selected.forEach((item) => {
    if (seenKeys.has(item.key)) return;
    const href = resolveInternalLandingUrl(item.key, lang);
    if (!href) return;
    deduped.push({
      key: item.key,
      href,
      label: getInternalLandingPresetLabel(item.key, lang),
      type: item.type
    });
    seenKeys.add(item.key);
  });

  return { market, links: deduped.slice(0, maxLinks) };
}

function buildSourceOnlyI18n(fields, sourceLang) {
  return {
    title_i18n: { [sourceLang]: fields.title || '' },
    excerpt_i18n: { [sourceLang]: fields.excerpt || '' },
    content_i18n: { [sourceLang]: fields.content || '' }
  };
}

async function getBlogAuthorOptions() {
  const { rows } = await query(`
    SELECT id, name, email
    FROM users
    WHERE approved = true
      AND role IN ('Admin', 'SuperAdmin')
    ORDER BY name ASC, email ASC
  `);
  return rows || [];
}

function resolveSelectedAuthorId(rawAuthorId, authorOptions, fallbackAuthorId) {
  const parsed = parseInt(rawAuthorId, 10);
  if (!Number.isFinite(parsed)) return fallbackAuthorId;
  const exists = (authorOptions || []).some((member) => Number(member.id) === parsed);
  return exists ? parsed : fallbackAuthorId;
}

// X6: related-article cards that stay in place when newer posts are published.
// German slug of the page -> German slug of the card to keep.
const PINNED_RELATED_POSTS = {
  'wohnung-kaufen-kreuzberg-ratgeber': 'wohnung-kaufen-berlin-mitte-ratgeber',
  'wohnung-kaufen-prenzlauer-berg-ratgeber': 'wohnung-kaufen-berlin-mitte-ratgeber',
  'wohnung-kaufen-moabit-ratgeber': 'wohnung-kaufen-berlin-mitte-ratgeber',
  'wohnung-kaufen-neukoelln-ratgeber': 'wohnung-kaufen-berlin-mitte-ratgeber',
  'wohnung-kaufen-charlottenburg-ratgeber': 'wohnung-kaufen-berlin-mitte-ratgeber'
};

const BLOG_LISTING_CARDS = {
  'wohnung-kaufen-moabit-ratgeber': {
    district: 'Moabit',
    where: `LOWER(COALESCE(p.neighborhood, '')) LIKE $1
      AND (
        p.title ILIKE '%moabit%'
        OR COALESCE(p.title_i18n->>'de', '') ILIKE '%moabit%'
        OR COALESCE(p.title_i18n->>'en', '') ILIKE '%moabit%'
      )`,
    params: ['%moabit%']
  },
  'wohnung-kaufen-prenzlauer-berg-ratgeber': {
    district: 'Prenzlauer Berg',
    where: `LOWER(COALESCE(p.neighborhood, '')) LIKE $1
      AND (
        p.title ILIKE '%prenzlauer%'
        OR COALESCE(p.title_i18n->>'de', '') ILIKE '%prenzlauer%'
        OR COALESCE(p.title_i18n->>'en', '') ILIKE '%prenzlauer%'
      )`,
    params: ['%prenzlauer berg%']
  },
  'wohnung-kaufen-kreuzberg-ratgeber': {
    district: 'Kreuzberg',
    where: `LOWER(COALESCE(p.neighborhood, '')) LIKE $1
      AND (
        p.title ILIKE '%kreuzberg%'
        OR COALESCE(p.title_i18n->>'de', '') ILIKE '%kreuzberg%'
        OR COALESCE(p.title_i18n->>'en', '') ILIKE '%kreuzberg%'
      )`,
    params: ['%kreuzberg%']
  },
  'immobilienpreise-berlin': {
    district: 'Berlin',
    citywide: true,
    where: `p.slug IS NOT NULL AND BTRIM(p.slug) <> '' AND p.type = 'Apartment'`,
    params: []
  },
  'mietpreise-berlin-bezirk': {
    district: 'Berlin',
    citywide: true,
    where: `p.slug IS NOT NULL AND BTRIM(p.slug) <> '' AND p.type = 'Apartment'`,
    params: []
  },
  'grunderwerbsteuer-berlin': {
    district: 'Berlin',
    citywide: true,
    where: `p.slug IS NOT NULL AND BTRIM(p.slug) <> '' AND p.type = 'Apartment'`,
    params: []
  },
  'wohnung-kaufen-charlottenburg-ratgeber': {
    district: 'Charlottenburg',
    where: `LOWER(COALESCE(p.neighborhood, '')) LIKE $1`,
    params: ['%charlottenburg%']
  },
  'wohnung-kaufen-berlin-mitte-ratgeber': {
    district: 'Mitte',
    where: `LOWER(COALESCE(p.neighborhood, '')) LIKE $1`,
    params: ['%mitte%']
  },
  'berlin-stadtteile-familien': {
    district: 'Berlin',
    citywide: true,
    where: `p.slug IS NOT NULL AND BTRIM(p.slug) <> '' AND p.type = 'Apartment'`,
    params: []
  },
  'wohnung-kaufen-neukoelln-ratgeber': {
    district: 'Neukölln',
    where: `(LOWER(COALESCE(p.neighborhood, '')) LIKE $1 OR LOWER(COALESCE(p.neighborhood, '')) LIKE $2)
      AND (
        p.title ILIKE '%neukölln%' OR p.title ILIKE '%neukolln%' OR p.title ILIKE '%neukoelln%'
        OR COALESCE(p.title_i18n->>'de', '') ILIKE '%neukölln%'
        OR COALESCE(p.title_i18n->>'de', '') ILIKE '%neukolln%'
        OR COALESCE(p.title_i18n->>'en', '') ILIKE '%neukölln%'
        OR COALESCE(p.title_i18n->>'en', '') ILIKE '%neukolln%'
        OR COALESCE(p.title_i18n->>'en', '') ILIKE '%neukoelln%'
      )`,
    params: ['%neukölln%', '%neukolln%']
  }
};

function listingPhoto(photos) {
  const list = Array.isArray(photos) ? photos : (photos ? [photos] : []);
  const first = list[0];
  if (!first) return '';
  if (typeof first === 'string') return first;
  if (first && typeof first === 'object' && first.url) return String(first.url);
  return '';
}

function listingTitle(row, lang) {
  const i18n = row && row.title_i18n && typeof row.title_i18n === 'object' ? row.title_i18n : null;
  return (i18n && (i18n[lang] || i18n.en || i18n.de)) || (row && row.title) || '';
}

function formatListingPrice(amount) {
  const value = Number(amount);
  if (!Number.isFinite(value) || value <= 0) return '';
  return `€${new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 }).format(value)}`;
}

async function loadBlogListingCards(deSlug, lang) {
  const spec = BLOG_LISTING_CARDS[String(deSlug || '').trim()];
  if (!spec) return { district: '', cards: [] };
  try {
    const { rows } = await query(
      `SELECT p.title, p.title_i18n, p.slug, p.price, p.photos
         FROM properties p
        WHERE p.country = 'Germany'
          AND p.city = 'Berlin'
          AND COALESCE(p.sold, false) IS NOT TRUE
          AND ${spec.where}
        ORDER BY p.created_at DESC
        LIMIT 3`,
      spec.params
    );
    const prefix = lang === 'en' ? '/en' : '';
    const cards = (rows || []).map((row) => ({
      title: listingTitle(row, lang),
      href: `${prefix}/properties/${row.slug}`,
      photo: listingPhoto(row.photos),
      priceLabel: formatListingPrice(row.price)
    })).filter((card) => card.title && card.href);
    return { district: spec.district, citywide: !!spec.citywide, cards };
  } catch (err) {
    console.error('Blog listing cards failed', err);
    return { district: spec.district, citywide: !!spec.citywide, cards: [] };
  }
}

const BLOG_ENQUIRY_LINES = {
  'immobilienpreise-berlin': {
    de: 'Wenn Sie einen Angebotspreis mit diesen Mittelwerten vergleichen, <a href="/contact">schreiben Sie uns kurz</a>.',
    en: 'If you want to compare an asking price with these averages, <a href="/en/contact">send us a short note</a>.'
  },
  'mietpreise-berlin-bezirk': {
    de: 'Wenn Sie eine Wohnung anhand dieser Mieten prüfen möchten, <a href="/contact">schreiben Sie uns kurz</a>.',
    en: 'If you want to check an apartment against these rents, <a href="/en/contact">send us a short note</a>.'
  },
  'grunderwerbsteuer-berlin': {
    de: 'Wenn Sie die Grunderwerbsteuer für eine konkrete Wohnung einordnen möchten, <a href="/contact">schreiben Sie uns kurz</a>.',
    en: 'If you want to apply the transfer tax to a specific apartment, <a href="/en/contact">send us a short note</a>.'
  }
};

function insertBlogEnquiry(html, deSlug, lang) {
  const source = String(html || '');
  const line = BLOG_ENQUIRY_LINES[String(deSlug || '').trim()];
  const sentence = line && (line[lang] || line.de);
  if (!sentence || source.includes('class="blog-enquiry"')) return source;
  const block = `<p class="blog-enquiry">${sentence}</p>`;
  const h2End = source.search(/<\/h2>/i);
  if (h2End >= 0) {
    const paragraphEnd = source.slice(h2End).search(/<\/p>/i);
    if (paragraphEnd >= 0) {
      const at = h2End + paragraphEnd + 4;
      return source.slice(0, at) + block + source.slice(at);
    }
  }
  return source + block;
}

function headerLabels(table) {
  const head = table.match(/<thead\b[^>]*>[\s\S]*?<\/thead>/i);
  if (!head) return [];
  return [...head[0].matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/gi)].map((match) => (
    match[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
  ));
}

function labelTableCells(table) {
  const headers = headerLabels(table);
  if (!headers.length) return table;
  return table.replace(/<tbody\b[^>]*>[\s\S]*?<\/tbody>/gi, (body) => (
    body.replace(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi, (row) => {
      let index = 0;
      return row.replace(/<td\b([^>]*)>/gi, (open, attrs) => {
        const label = headers[index] || '';
        index += 1;
        if (!label || /\sdata-label\s*=/i.test(attrs)) return open;
        return `<td${attrs} data-label="${label.replace(/"/g, '&quot;')}">`;
      });
    })
  ));
}

function wrapArticleTables(html) {
  const source = String(html || '');
  if (!/<table\b/i.test(source)) return source;
  return source.replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi, (table) => (
    `<div class="article-table" tabindex="0">${labelTableCells(table)}</div>`
  ));
}

function prefixCoverListingHref(href, lang) {
  const path = String(href || '');
  if (!path || lang !== 'en') return path;
  if (path.startsWith('/en/') || path.startsWith('http')) return path;
  return `/en${path.startsWith('/') ? path : `/${path}`}`;
}

// Public
exports.listPublic = async (req, res, next) => {
  try {
    // 301 normalize pagination duplicates: any URL with page=1 should redirect without page.
    if (String(req.query.page || '') === '1') {
      const queryEntries = Object.entries(req.query || {}).filter(([key]) => key !== 'page');
      const queryString = queryEntries.length
        ? `?${queryEntries.map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value ?? ''))}`).join('&')}`
        : '';
      return res.redirect(301, `${req.baseUrl || '/blog'}${queryString}`);
    }

    const page = Math.max(parseInt(req.query.page || '1', 10), 1);
    const pageSize = 9; // 3 per row looks cleaner
    const offset = (page - 1) * pageSize;
    const requestedTopic = String(req.query.topic || '').trim().toLowerCase();
    const topicFilter = BLOG_TOPIC_DEFS[requestedTopic] ? requestedTopic : '';
    const topicSql = topicFilter ? buildTopicSql(topicFilter, 1) : null;
    const whereSql = topicSql ? `bp.status = 'published' AND ${topicSql.sql}` : `bp.status = 'published'`;
    const params = topicSql
      ? [...topicSql.values, pageSize, offset]
      : [pageSize, offset];
    const listSql = `
      SELECT bp.*, u.name AS author_name
        FROM blog_posts bp
        LEFT JOIN users u ON u.id = bp.author_id
       WHERE ${whereSql}
       ORDER BY COALESCE(bp.published_at, bp.created_at) DESC
       LIMIT $${topicSql ? topicSql.values.length + 1 : 1}
      OFFSET $${topicSql ? topicSql.values.length + 2 : 2}
    `;
    const listRows = await query(listSql, params);
    const posts = listRows.rows || [];
    const lang = res.locals.lang || 'en';
    const localizedPosts = (posts || []).map((p) => withPublicBlogSlug({
      ...p,
      title: (p.title_i18n && p.title_i18n[lang]) || p.title,
      excerpt: (p.excerpt_i18n && p.excerpt_i18n[lang]) || p.excerpt,
      topicIds: inferTopicIds([
        (p.title_i18n && p.title_i18n[lang]) || p.title || '',
        (p.excerpt_i18n && p.excerpt_i18n[lang]) || p.excerpt || ''
      ].join(' '))
    }, lang));
    const countSql = topicSql
      ? `SELECT COUNT(*)::int AS count FROM blog_posts bp WHERE ${whereSql}`
      : `SELECT COUNT(*)::int AS count FROM blog_posts bp WHERE bp.status = 'published'`;
    const { rows: countRows } = await query(countSql, topicSql ? topicSql.values : []);
    const total = (countRows && countRows[0] && countRows[0].count) || 0;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const blogTitle = (res.locals.t && typeof res.locals.t === 'function')
      ? res.locals.t('nav.blog', 'Blog')
      : 'Blog';
    const topicLabel = topicFilter && res.locals.t && typeof res.locals.t === 'function'
      ? res.locals.t(`blog.topics.${topicFilter}`, topicFilter)
      : '';
    const pageTitle = `${blogTitle}${topicLabel ? `: ${topicLabel}` : ''}${page > 1 ? ` - Page ${page}` : ''}`;
    res.locals.ownsRobots = true;
    res.render('blog/blog-list', {
      title: pageTitle,
      posts: localizedPosts,
      page,
      hasNext: page < totalPages,
      totalPages,
      activeTopic: topicFilter,
      availableTopics: Object.keys(BLOG_TOPIC_DEFS),
      stickyFooter: true,
      baseUrl: res.locals.baseUrl
    });
  } catch (err) { next(err); }
};

exports.showPublic = async (req, res, next) => {
  try {
    const post = await BlogPost.findByPublicSlug(req.params.slug);
    const allowDraftPreview = process.env.ALLOW_DRAFT_PREVIEW === '1' && process.env.NODE_ENV !== 'production';
    if (!post || (post.status !== 'published' && !(allowDraftPreview && post.status === 'draft'))) {
      return res.status(410).render('errors/404');
    }
    const lang = res.locals.lang || 'en';
    const canonicalSlug = getBlogSlugForLang(post, lang);
    if (canonicalSlug && req.params.slug !== canonicalSlug) {
      const prefix = lang === 'en' ? '/en' : '';
      const query = req.originalUrl.includes('?') ? `?${req.originalUrl.split('?')[1]}` : '';
      return res.redirect(301, `${prefix}/blog/${canonicalSlug}${query}`);
    }
    const postTitle = (post.title_i18n && post.title_i18n[lang]) || post.title;
    const storedContent = (post.content_i18n && post.content_i18n[lang]) || post.content;
    const postContent = lang === 'en' ? rewriteEnBlogInternalLinks(storedContent) : storedContent;
    const localizedLinksContent = renderInternalLandingTokens(postContent, lang);
    // Process content: add ALT attributes and convert H1 tags to H2 to avoid multiple H1s
    let processedContent = addAltToImages(localizedLinksContent, `Image from ${postTitle}`);
    processedContent = convertH1ToH2(processedContent);
    
    const localizedPost = withPublicBlogSlug({
      ...post,
      title: postTitle,
      excerpt: (post.excerpt_i18n && post.excerpt_i18n[lang]) || post.excerpt,
      content: processedContent
    }, lang);
    const relatedLandingSet = buildRelatedLandingLinks({
      title: localizedPost.title,
      excerpt: localizedPost.excerpt,
      content: (post.content_i18n && post.content_i18n[lang]) || post.content,
      lang
    });
    // Copy slugs end in -2, -3. A year such as -2026 is part of the title, not a duplicate suffix.
    let pageTitle = localizedPost.title;
    const slug = (localizedPost.slug || '').trim();
    const slugSuffix = slug.match(/-(\d{1,2})$/);
    if (slugSuffix && slugSuffix[1]) {
      pageTitle = `${localizedPost.title} (${slugSuffix[1]})`;
    }
    // Full title for <title> (Adi N2): do not truncate with ellipsis
    const inferredTopicIds = inferTopicIds([
      localizedPost.title || '',
      localizedPost.excerpt || '',
      localizedPost.content || ''
    ].join(' '));
    let recommendedPosts = [];
    const currentGeoTopics = getGeoTopics(inferredTopicIds);
    const recommendedSelect = `bp.title, bp.title_i18n, bp.excerpt, bp.excerpt_i18n, bp.slug, bp.cover_image, COALESCE(bp.published_at, bp.created_at) AS published_at, u.name AS author_name`;
    if (inferredTopicIds.length > 0) {
      const primaryTopic = inferredTopicIds[0];
      const topicClause = buildTopicSql(primaryTopic, 2);
      if (topicClause) {
        const { rows } = await query(
          `SELECT ${recommendedSelect}
             FROM blog_posts bp
             LEFT JOIN users u ON u.id = bp.author_id
            WHERE bp.status = 'published' AND bp.id <> $1 AND ${topicClause.sql}
            ORDER BY COALESCE(bp.published_at, bp.created_at) DESC
            LIMIT 8`,
          [post.id, ...topicClause.values]
        );
        for (const row of (rows || [])) {
          if (!isCompatibleRecommendedPost(row, currentGeoTopics, lang)) continue;
          recommendedPosts.push(row);
          if (recommendedPosts.length >= 4) break;
        }
      }
    }
    // Fill with recent same-market posts if topic-related list is short
    if (recommendedPosts.length < 4) {
      const { rows: recentRows } = await query(
        `SELECT ${recommendedSelect}
         FROM blog_posts bp
         LEFT JOIN users u ON u.id = bp.author_id
        WHERE bp.status = 'published' AND bp.id <> $1
        ORDER BY COALESCE(bp.published_at, bp.created_at) DESC
        LIMIT 24`,
      [post.id]
      );
      const seen = new Set(recommendedPosts.map((p) => p.slug));
      for (const row of (recentRows || [])) {
        if (seen.has(row.slug)) continue;
        if (!isCompatibleRecommendedPost(row, currentGeoTopics, lang)) continue;
        recommendedPosts.push(row);
        seen.add(row.slug);
        if (recommendedPosts.length >= 4) break;
      }
    }
    const pinnedSlug = PINNED_RELATED_POSTS[localizedPost.slugDe || post.slug];
    if (pinnedSlug) {
      const { rows: pinnedRows } = await query(
        `SELECT ${recommendedSelect}
           FROM blog_posts bp
           LEFT JOIN users u ON u.id = bp.author_id
          WHERE bp.status = 'published' AND bp.slug = $1
          LIMIT 1`,
        [pinnedSlug]
      );
      if (pinnedRows && pinnedRows[0]) {
        recommendedPosts = [pinnedRows[0], ...recommendedPosts.filter((p) => p.slug !== pinnedSlug)];
      }
    }
    // Localize titles for the active language (fixes DE pages showing EN titles)
    recommendedPosts = recommendedPosts.slice(0, 4).map((p) => withPublicBlogSlug({
      ...p,
      title: localizedBlogField(p, 'title', lang) || p.title
    }, lang));
    const enquirySlug = localizedPost.slugDe || post.slug;
    localizedPost.content = wrapArticleTables(
      insertBlogEnquiry(localizedPost.content, enquirySlug, lang)
    );
    const listingCards = await loadBlogListingCards(enquirySlug, lang);
    const languagePaths = blogLanguagePaths(localizedPost);
    const siteBase = String(res.locals.baseUrl || '').replace(/\/$/, '');
    res.locals.localeAlternatePaths = languagePaths;
    res.locals.localeAlternateUrls = {
      de: siteBase + languagePaths.de,
      en: siteBase + languagePaths.en
    };
    const w1Seo = w1DocumentSeo(canonicalSlug);
    res.render('blog/blog-detail', {
      title: (w1Seo && w1Seo.title) || pageTitle,
      seoDescription: (w1Seo && w1Seo.description) || '',
      coverAlt: w2CoverAlt(canonicalSlug),
      post: localizedPost,
      coverListingHref: prefixCoverListingHref(getBlogCoverListingHref(post.slug), lang),
      recommendedPosts: recommendedPosts || [],
      postListings: listingCards.cards,
      postListingsDistrict: listingCards.district,
      postListingsIntro: listingCards.citywide
        ? (res.locals.t && res.locals.t('blog.detail.currentListingsIntroBerlin', 'Three apartments currently offered in Berlin.'))
        : '',
      relatedLandingLinks: relatedLandingSet.links || [],
      relatedLandingMarket: relatedLandingSet.market || '',
      postTopicIds: inferredTopicIds,
      stickyFooter: true,
      baseUrl: res.locals.baseUrl
    });
  } catch (err) { next(err); }
};

// Admin (author)
exports.listMine = async (req, res, next) => {
  try {
    const posts = await BlogPost.findAllForAdmin({ authorId: req.session.user.id });
    res.render('admin/blog/list', { posts });
  } catch (err) { next(err); }
};

exports.newForm = async (req, res, next) => {
  try {
    const authorOptions = await getBlogAuthorOptions();
    res.render('admin/blog/new', {
      error: null,
      currentUser: req.session.user,
      formData: { author_id: req.session.user?.id || '' },
      authorOptions,
      internalLinkPresets: getInternalLandingPresetOptions()
    });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  let authorOptions = [];
  try {
    const { title, excerpt, content, status } = req.body;
    authorOptions = await getBlogAuthorOptions();
    const selectedAuthorId = resolveSelectedAuthorId(req.body.author_id, authorOptions, req.session.user.id);
    
    // Validate required fields
    if (!title || !title.trim()) {
      return res.render('admin/blog/new', {
        error: 'Title is required. Please enter a title for your blog post.',
        currentUser: req.session.user,
        formData: {
          title: req.body.title || '',
          excerpt: req.body.excerpt || '',
          content: req.body.content || '',
          status: req.body.status || 'draft',
          author_id: String(selectedAuthorId)
        },
        authorOptions,
        internalLinkPresets: getInternalLandingPresetOptions()
      });
    }
    
    const cover_image = req.file ? (req.file.url || '/uploads/blog/' + req.file.filename) : null;
    const published_at = status === 'published' ? new Date() : null;
    const safeContent = (typeof content === 'string') ? content : '';
    const protectedTokens = protectInternalLandingTokens(safeContent);
    const post = await BlogPost.create({
      title, excerpt, content: safeContent, cover_image, status, author_id: selectedAuthorId, published_at
    });
    // If using Spaces and we uploaded under a provisional slug, reconcile to final slug
    try {
      if (process.env.DO_SPACES_BUCKET && req.file && req.file.key) {
        const s3 = require('../config/spaces');
        const bucket = process.env.DO_SPACES_BUCKET;
        const cdn = process.env.DO_SPACES_CDN_ENDPOINT;
        const cdnBase = cdn ? (cdn.startsWith('http') ? cdn : `https://${cdn}`) : '';
        // resolve slug from DB (BlogPost.create likely set it)
        const { rows: slugRow } = await query('SELECT slug FROM blog_posts WHERE id = $1', [post.id]);
        const slug = slugRow[0]?.slug || String(post.id);
        const name = req.file.filename;
        const currentKey = req.file.key;
        const desiredKey = `blog/${slug}/cover/${name}`;
        if (currentKey !== desiredKey) {
          await new Promise((resolve, reject) => s3.copyObject({ Bucket: bucket, CopySource: `/${bucket}/${currentKey}`, Key: desiredKey, ACL: 'public-read' }, (e)=>e?reject(e):resolve()));
          await new Promise((resolve) => s3.deleteObject({ Bucket: bucket, Key: currentKey }, ()=>resolve()));
        }
        const finalUrl = `${cdnBase}/${desiredKey}`;
        await query('UPDATE blog_posts SET cover_image = $1 WHERE id = $2', [finalUrl, post.id]);
      }
    } catch (_) { /* non-fatal */ }

    // Move inline images from provisional slug folder to final slug and rewrite content URLs
    try {
      if (process.env.DO_SPACES_BUCKET) {
        const s3 = require('../config/spaces');
        const bucket = process.env.DO_SPACES_BUCKET;
        const cdn = process.env.DO_SPACES_CDN_ENDPOINT;
        const cdnBase = cdn ? (cdn.startsWith('http') ? cdn : `https://${cdn}`) : '';
        // final slug
        const { rows: slugRow2 } = await query('SELECT slug, content FROM blog_posts WHERE id = $1', [post.id]);
        const finalSlug = slugRow2[0]?.slug || String(post.id);
        const currentContent = slugRow2[0]?.content || safeContent || '';
        // provisional slug from title at submit time
        const provisionalSlug = String((req.body && req.body.title) || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || finalSlug;
        if (provisionalSlug !== finalSlug) {
          const candidateFromPrefixes = [
            `blog/${provisionalSlug}/inline/`,
            `blog/post-${req.session?.user?.id || 'anon'}/inline/`,
            `blog/post/inline/`
          ];
          const toPrefix   = `blog/${finalSlug}/inline/`;
          // move objects under inline/
          for (const fromPrefix of candidateFromPrefixes) {
            let token;
            do {
              const page = await new Promise((resolve, reject) => s3.listObjectsV2({ Bucket: bucket, Prefix: fromPrefix, ContinuationToken: token }, (e,d)=>e?reject(e):resolve(d||{})));
              const items = page.Contents || [];
              for (const obj of items) {
                const fileName = obj.Key.substring(fromPrefix.length);
                const newKey = `${toPrefix}${fileName}`;
                await new Promise((resolve, reject) => s3.copyObject({ Bucket: bucket, CopySource: `/${bucket}/${obj.Key}`, Key: newKey, ACL: 'public-read' }, (e)=>e?reject(e):resolve()));
              }
              if (items.length) {
                await new Promise((resolve, reject) => s3.deleteObjects({ Bucket: bucket, Delete: { Objects: items.map(o=>({ Key:o.Key })) } }, (e)=>e?reject(e):resolve()));
              }
              token = page.IsTruncated ? page.NextContinuationToken : undefined;
            } while (token);
          }
          // rewrite content URLs
          const fromBase = `${cdnBase}/blog/${provisionalSlug}/`;
          const toBase   = `${cdnBase}/blog/${finalSlug}/`;
          const rewritten = currentContent.split(fromBase).join(toBase);
          if (rewritten !== currentContent) {
            await query('UPDATE blog_posts SET content = $1 WHERE id = $2', [rewritten, post.id]);
          }
        }
      }
    } catch (_) { /* non-fatal */ }
    try {
      const sourceLang = detectLanguageFromFields({ title, excerpt, content: safeContent }) || 'en';
      const targetLangs = getTargetLanguages(sourceLang);
      const i18n = await ensureLocalizedFields({
        fields: { title: title || '', excerpt: excerpt || '', content: protectedTokens.protectedContent || '' },
        existing: {},
        sourceLang,
        targetLangs,
        htmlFields: ['content']
      });
      const contentI18n = finalizeInternalLandingI18n(
        i18n.content_i18n,
        protectedTokens.tokens,
        sourceLang,
        safeContent || ''
      );
      await query(
        `UPDATE blog_posts SET title_i18n = $1, excerpt_i18n = $2, content_i18n = $3 WHERE id = $4`,
        [i18n.title_i18n || { en: title || '' }, i18n.excerpt_i18n || { en: excerpt || '' }, contentI18n || { en: safeContent || '' }, post.id]
      );
    } catch (_) { /* non-fatal */ }
    // Redirect based on user role
    const role = req.session.user?.role;
    if (role === 'SuperAdmin') {
      return res.redirect('/superadmin/dashboard/blog');
    }
    return res.redirect('/admin/dashboard/blog');
  } catch (err) {
    // Handle all types of errors and display user-friendly messages
    let errorMessage = 'An error occurred while creating the blog post. Please try again.';
    
    if (err.message) {
      // Upload-related errors
      if (err.message.includes('File too large') || err.message.includes('LIMIT_FILE_SIZE')) {
        errorMessage = 'File too large. Maximum file size is 20 MB. Please compress or resize your image before uploading. You can use an online compressor like https://www.iloveimg.com/compress-image';
      } else if (err.message.includes('Invalid file type') || err.message.includes('Invalid file')) {
        errorMessage = 'Invalid file type. Only JPEG, PNG, WebP, HEIC, and HEIF images are supported for cover images.';
      } else if (err.message.includes('Unexpected field')) {
        errorMessage = err.message;
      } else if (err.message.includes('Failed to convert HEIC')) {
        errorMessage = 'Failed to process HEIC image. Please try converting it to JPEG first.';
      } else if (err.message.includes('upload') || err.message.includes('S3') || err.message.includes('Spaces')) {
        errorMessage = 'Failed to upload image. Please check your file and try again. If the problem persists, try a different image.';
      } else if (err.message.includes('duplicate key') || err.message.includes('unique constraint')) {
        errorMessage = 'A blog post with this title already exists. Please use a different title.';
      } else if (err.message.includes('database') || err.message.includes('connection')) {
        errorMessage = 'Database error. Please try again in a moment.';
      } else {
        // Use the error message if it's user-friendly, otherwise use generic message
        errorMessage = err.message.length < 200 ? err.message : errorMessage;
      }
    }
    
    // Render the form with error message and preserve form data
    return res.render('admin/blog/new', {
      error: errorMessage,
      currentUser: req.session.user,
      formData: {
        title: req.body.title || '',
        excerpt: req.body.excerpt || '',
        content: req.body.content || '',
        status: req.body.status || 'draft',
        author_id: req.body.author_id || req.session.user?.id || ''
      },
      authorOptions,
      internalLinkPresets: getInternalLandingPresetOptions()
    });
  }
};

exports.editForm = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const rows = await query('SELECT * FROM blog_posts WHERE id = $1', [id]);
    const post = rows.rows[0];
    if (!post) return res.status(404).render('errors/404');
    if (req.session.user.role !== 'SuperAdmin' && post.author_id !== req.session.user.id) {
      return res.status(403).send('Forbidden');
    }
    const authorOptions = await getBlogAuthorOptions();
    res.render('admin/blog/edit', {
      post,
      error: null,
      currentUser: req.session.user,
      authorOptions,
      internalLinkPresets: getInternalLandingPresetOptions()
    });
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  let authorOptions = [];
  try {
    const id = parseInt(req.params.id, 10);
    const rows = await query('SELECT * FROM blog_posts WHERE id = $1', [id]);
    const existing = rows.rows[0];
    if (!existing) return res.status(404).render('errors/404');
    if (req.session.user.role !== 'SuperAdmin' && existing.author_id !== req.session.user.id) {
      return res.status(403).send('Forbidden');
    }
    authorOptions = await getBlogAuthorOptions();
    const selectedAuthorId = resolveSelectedAuthorId(req.body.author_id, authorOptions, existing.author_id);

    let cover_image = req.file ? (req.file.url || '/uploads/blog/' + req.file.filename) : existing.cover_image;
    const { title, excerpt, content, status } = req.body;
    const published_at = status === 'published' && !existing.published_at ? new Date() : existing.published_at;

    const safeContent = (typeof content === 'string') ? content : existing.content || '';
    const protectedTokens = protectInternalLandingTokens(safeContent);

    const updated = await BlogPost.update(id, {
      title,
      excerpt,
      content: safeContent,
      cover_image,
      status,
      published_at,
      author_id: selectedAuthorId
    });
    // If Spaces and cover uploaded under a different provisional slug, reconcile to final slug
    try {
      if (process.env.DO_SPACES_BUCKET && req.file && req.file.key) {
        const s3 = require('../config/spaces');
        const bucket = process.env.DO_SPACES_BUCKET;
        const cdn = process.env.DO_SPACES_CDN_ENDPOINT;
        const cdnBase = cdn ? (cdn.startsWith('http') ? cdn : `https://${cdn}`) : '';
        const slugRow = await query('SELECT slug FROM blog_posts WHERE id = $1', [id]);
        const slug = slugRow.rows[0]?.slug || String(id);
        const name = req.file.filename;
        const currentKey = req.file.key;
        const desiredKey = `blog/${slug}/cover/${name}`;
        if (currentKey !== desiredKey) {
          await new Promise((resolve, reject) => s3.copyObject({ Bucket: bucket, CopySource: `/${bucket}/${currentKey}`, Key: desiredKey, ACL: 'public-read' }, (e)=>e?reject(e):resolve()));
          await new Promise((resolve) => s3.deleteObject({ Bucket: bucket, Key: currentKey }, ()=>resolve()));
          cover_image = `${cdnBase}/${desiredKey}`;
          await query('UPDATE blog_posts SET cover_image = $1 WHERE id = $2', [cover_image, id]);
        }
      }
    } catch (_) { /* non-fatal */ }

    // Move inline images from provisional slug to final slug and rewrite URLs on update as well
    try {
      if (process.env.DO_SPACES_BUCKET) {
        const s3 = require('../config/spaces');
        const bucket = process.env.DO_SPACES_BUCKET;
        const cdn = process.env.DO_SPACES_CDN_ENDPOINT;
        const cdnBase = cdn ? (cdn.startsWith('http') ? cdn : `https://${cdn}`) : '';
        const slugRow = await query('SELECT slug, content FROM blog_posts WHERE id = $1', [id]);
        const finalSlug = slugRow.rows[0]?.slug || String(id);
        const currentContent = slugRow.rows[0]?.content || safeContent || '';
        const provisionalSlug = String((req.body && req.body.title) || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || finalSlug;
        if (provisionalSlug !== finalSlug) {
          const fromPrefix = `blog/${provisionalSlug}/inline/`;
          const toPrefix   = `blog/${finalSlug}/inline/`;
          let token;
          do {
            const page = await new Promise((resolve, reject) => s3.listObjectsV2({ Bucket: bucket, Prefix: fromPrefix, ContinuationToken: token }, (e,d)=>e?reject(e):resolve(d||{})));
            const items = page.Contents || [];
            for (const obj of items) {
              const fileName = obj.Key.substring(fromPrefix.length);
              const newKey = `${toPrefix}${fileName}`;
              await new Promise((resolve, reject) => s3.copyObject({ Bucket: bucket, CopySource: `/${bucket}/${obj.Key}`, Key: newKey, ACL: 'public-read' }, (e)=>e?reject(e):resolve()));
            }
            if (items.length) {
              await new Promise((resolve, reject) => s3.deleteObjects({ Bucket: bucket, Delete: { Objects: items.map(o=>({ Key:o.Key })) } }, (e)=>e?reject(e):resolve()));
            }
            token = page.IsTruncated ? page.NextContinuationToken : undefined;
          } while (token);
          const fromBase = `${cdnBase}/blog/${provisionalSlug}/`;
          const toBase   = `${cdnBase}/blog/${finalSlug}/`;
          const rewritten = currentContent.split(fromBase).join(toBase);
          if (rewritten !== currentContent) {
            await query('UPDATE blog_posts SET content = $1 WHERE id = $2', [rewritten, id]);
          }
        }
      }
    } catch (_) { /* non-fatal */ }
    try {
      const currentTitle = updated.title || title || existing.title || '';
      const currentExcerpt = (excerpt !== undefined ? excerpt : updated.excerpt || existing.excerpt || '') || '';
      const currentContent = updated.content || safeContent || existing.content || '';
      const sourceLang = detectLanguageFromFields({
        title: currentTitle,
        excerpt: currentExcerpt,
        content: currentContent
      }) || 'en';
      const targetLangs = getTargetLanguages(sourceLang);
      const i18n = await ensureLocalizedFields({
        fields: { title: currentTitle, excerpt: currentExcerpt, content: protectedTokens.protectedContent || '' },
        // Force refresh target translations on edit by keeping only source language.
        existing: buildSourceOnlyI18n(
          { title: currentTitle, excerpt: currentExcerpt, content: protectedTokens.protectedContent || '' },
          sourceLang
        ),
        sourceLang,
        targetLangs,
        htmlFields: ['content']
      });
      const contentI18n = finalizeInternalLandingI18n(
        i18n.content_i18n,
        protectedTokens.tokens,
        sourceLang,
        currentContent || ''
      );
      await query(
        `UPDATE blog_posts SET title_i18n = $1, excerpt_i18n = $2, content_i18n = $3, updated_at = NOW() WHERE id = $4`,
        [i18n.title_i18n, i18n.excerpt_i18n, contentI18n, id]
      );
    } catch (_) { /* non-fatal */ }
    // Redirect based on user role
    const role = req.session.user?.role;
    if (role === 'SuperAdmin') {
      return res.redirect('/superadmin/dashboard/blog');
    }
    return res.redirect('/admin/dashboard/blog');
  } catch (err) {
    // Handle errors during update with user-friendly messages
    let errorMessage = 'An error occurred while updating the blog post. Please try again.';
    
    if (err.message) {
      if (err.message.includes('File too large') || err.message.includes('LIMIT_FILE_SIZE')) {
        errorMessage = 'File too large. Maximum file size is 20 MB. Please compress or resize your image before uploading.';
      } else if (err.message.includes('Invalid file type') || err.message.includes('Invalid file')) {
        errorMessage = 'Invalid file type. Only JPEG, PNG, WebP, HEIC, and HEIF images are supported for cover images.';
      } else if (err.message.includes('upload') || err.message.includes('S3') || err.message.includes('Spaces')) {
        errorMessage = 'Failed to upload image. Please check your file and try again.';
      } else if (err.message.length < 200) {
        errorMessage = err.message;
      }
    }
    
    // Re-fetch the post to render edit form with error
    try {
      const id = parseInt(req.params.id, 10);
      const rows = await query('SELECT * FROM blog_posts WHERE id = $1', [id]);
      const post = rows.rows[0];
      if (post) {
        return res.render('admin/blog/edit', {
          post,
          error: errorMessage,
          currentUser: req.session.user,
          authorOptions,
          internalLinkPresets: getInternalLandingPresetOptions()
        });
      }
    } catch (_) {}
    
    next(err);
  }
};

exports.delete = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const rows = await query('SELECT author_id, cover_image, slug, content, content_i18n FROM blog_posts WHERE id = $1', [id]);
    const post = rows.rows[0];
    if (!post) return res.status(404).render('errors/404');
    if (req.session.user.role !== 'SuperAdmin' && post.author_id !== req.session.user.id) {
      return res.status(403).send('Forbidden');
    }
    // Delete cover image and any inline images if using Spaces
    try {
      if (process.env.DO_SPACES_BUCKET) {
        const s3 = require('../config/spaces');
        const bucket = process.env.DO_SPACES_BUCKET;
        const prefixes = [];
        const keys = [];
        if (post.cover_image && /^https?:\/\//.test(post.cover_image)) {
          const key = String(post.cover_image).replace(/^https?:\/\/[^/]+\//, '');
          prefixes.push(key.split('/').slice(0, -1).join('/') + '/');
          keys.push(key);
        }
        if (post.slug) {
          prefixes.push(`blog/${post.slug}/`);
        }
        // Also attempt deleting common provisional prefixes used by inline uploads
        prefixes.push(`blog/post/`);
        prefixes.push(`blog/post-${req.session?.user?.id || 'anon'}/`);
        // Extract inline image keys referenced in content (including any provisional slug like "post")
        try {
          const cdn = process.env.DO_SPACES_CDN_ENDPOINT;
          const cdnBase = cdn ? (cdn.startsWith('http') ? cdn : `https://${cdn}`) : '';
          const htmls = [];
          if (post.content) htmls.push(String(post.content));
          try {
            const i18n = post.content_i18n && (typeof post.content_i18n === 'object' ? post.content_i18n : JSON.parse(post.content_i18n));
            if (i18n && typeof i18n === 'object') {
              Object.values(i18n).forEach(v => { if (v) htmls.push(String(v)); });
            }
          } catch (_) {}
          const regex = new RegExp(`${cdnBase.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')}/(blog/[^"'\)\s>]+)`, 'g');
          for (const html of htmls) {
            let m; while ((m = regex.exec(html)) !== null) { keys.push(m[1]); }
          }
        } catch (_) {}

        // Delete individual keys collected from content and cover
        if (keys.length) {
          // unique keys
          const uniq = Array.from(new Set(keys)).map(k => ({ Key: k }));
          // delete in chunks of 1000
          for (let i = 0; i < uniq.length; i += 1000) {
            const chunk = uniq.slice(i, i + 1000);
            await new Promise((resolve, reject) => s3.deleteObjects({ Bucket: bucket, Delete: { Objects: chunk } }, (e)=>e?reject(e):resolve()));
          }
        }
        // Delete all objects under collected prefixes (paginated)
        for (const pfx of prefixes) {
          if (!pfx) continue;
          let token;
          do {
            const page = await new Promise((resolve, reject) => s3.listObjectsV2({ Bucket: bucket, Prefix: pfx, ContinuationToken: token }, (e,d)=>e?reject(e):resolve(d||{})));
            const objs = (page.Contents || []).map(o => ({ Key: o.Key }));
            if (objs.length) await new Promise((resolve,reject)=> s3.deleteObjects({ Bucket: bucket, Delete: { Objects: objs } }, (e)=>e?reject(e):resolve()));
            token = page.IsTruncated ? page.NextContinuationToken : undefined;
          } while (token);
        }
      }
    } catch (_) { /* best-effort */ }

    await BlogPost.delete(id);
    
    // Redirect based on user role
    const role = req.session.user?.role;
    if (role === 'SuperAdmin') {
      return res.redirect('/superadmin/dashboard/blog');
    }
    return res.redirect('/admin/dashboard/blog');
  } catch (err) { next(err); }
};

// SuperAdmin
exports.listAll = async (req, res, next) => {
  try {
    const posts = await BlogPost.findAllForAdmin();
    res.render('superadmin/blog/manage-blog', { posts, pendingCount: 0, currentUser: req.session.user, activePage: 'blog' });
  } catch (err) { next(err); }
};

// Inline image upload for rich text editor
exports.uploadInlineImage = async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file' });
  const url = req.file.url || '/uploads/blog/inline/' + req.file.filename;
  return res.json({ url });
};


