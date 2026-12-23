// app.js
require('dotenv').config();

const express        = require('express');
const session        = require('express-session');
const path           = require('path');
const expressLayouts = require('express-ejs-layouts');
const helmet         = require('helmet');
const cookieParser   = require('cookie-parser');
const csrf           = require('csurf');
const rateLimit      = require('express-rate-limit');
const { pool }       = require('./config/db');
const PgSession      = require('connect-pg-simple')(session);
const compression    = require('compression');
const morgan         = require('morgan');
const os             = require('os');
const fs             = require('fs');
const authRoutes     = require('./routes/authRoutes');
const projectRoutes  = require('./routes/projectRoutes');
const publicProjectRoutes = require('./routes/publicProjectRoutes');
const adminUserRoutes    = require('./routes/adminUserRoutes');
const superAdminRoutes   = require('./routes/superAdminRoutes');
const { publicRouter: propertyRoutes, adminRouter: adminPropertyRoutes } = require('./routes/propertyRoutes');
const propertyController = require('./controllers/propertyController');
const { publicRouter: blogPublicRoutes, adminRouter: blogAdminRoutes, superAdminRouter: blogSuperAdminRoutes } = require('./routes/blogRoutes');
const leadRoutes     = require('./routes/leadRoutes');
const rentalRoutes   = require('./routes/rentalRoutes');
const rentalController = require('./controllers/rentalController');
const { createLocaleRouter } = require('./routes/localeRoutes');
const { connectDB }  = require('./config/db');
const sendMail       = require('./config/mailer');
const locations      = require('./config/locations');
const { query }      = require('./config/db');
const { seo404ClassificationMiddleware } = require('./middleware/seo404Classification');
const { legacyBareSlugRedirectMiddleware } = require('./middleware/legacyBareSlugRedirect');
const { domainRedirectMiddleware } = require('./middleware/domainRedirect');
const BlogPost       = require('./models/BlogPost');
const i18nMiddleware = require('./config/i18n');
const { logEvent }   = require('./utils/analytics');
const iconThemes     = require('./config/iconThemes');
const { initializeGeolocation } = require('./utils/geolocation');
const { getNeighborhoodCountMap } = require('./utils/neighborhoodCounts');

// Sentry removed per request

const app = express();
connectDB();

// Initialize geolocation database (non-blocking)
initializeGeolocation().catch(err => {
  console.warn('[app] Failed to initialize geolocation:', err.message);
});

// Sentry integration removed

// Enforce SESSION_SECRET in production
if (process.env.NODE_ENV === 'production' && !process.env.SESSION_SECRET) {
  // eslint-disable-next-line no-console
  console.error('FATAL: SESSION_SECRET is not set in production. Set process.env.SESSION_SECRET');
  process.exit(1);
}

// Optional: verify SMTP on startup (logs only)
try {
  sendMail.summary && console.log('SMTP runtime summary:', sendMail.summary());
} catch (_) {}
sendMail.verify && sendMail.verify()
  .then(() => console.log('SMTP verified'))
  .catch(err => console.warn('SMTP verify failed:', err && (err.stack || err.message || err)));

// Security headers + CSP
const isProd = process.env.NODE_ENV === 'production';
app.use(helmet({
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
}));
// Apply the same CSP in all envs (no reportOnly) to avoid mixed behavior
// script-src and script-src-elem allow 'unsafe-inline' so GA and Meta Pixel inline scripts run (helmet does not support function directives for nonce in this version)
app.use(
  helmet.contentSecurityPolicy({
    useDefaults: true,
    directives: {
      "default-src": ["'self'"],
      "base-uri": ["'self'"],
      "form-action": ["'self'"],
      // permit CDN images broadly; Spaces CDN is HTTPS
      "img-src": ["'self'", 'data:', 'blob:', 'https:', 'https://*.tile.openstreetmap.org', 'https://unpkg.com', 'https://www.google-analytics.com', 'https://*.google-analytics.com', 'https://backoffice.contact.org.il'],
      "media-src": ["'self'", 'blob:', 'https:'],
      "script-src": ["'self'", "'unsafe-inline'", 'https://www.google.com', 'https://www.gstatic.com', 'https://www.recaptcha.net', 'https://unpkg.com', 'https://www.googletagmanager.com', 'https://www.youtube.com', 'https://connect.facebook.net', 'https://backoffice.contact.org.il'],
      "script-src-elem": ["'self'", "'unsafe-inline'", 'https://www.google.com', 'https://www.gstatic.com', 'https://www.recaptcha.net', 'https://unpkg.com', 'https://www.googletagmanager.com', 'https://www.youtube.com', 'https://connect.facebook.net', 'https://backoffice.contact.org.il'],
      "script-src-attr": ["'none'"],
      "style-src": ["'self'", "'unsafe-inline'", 'https://unpkg.com', 'https://fonts.googleapis.com'],
      "style-src-elem": ["'self'", "'unsafe-inline'", 'https://unpkg.com', 'https://fonts.googleapis.com'],
      "style-src-attr": ["'unsafe-inline'"],
      "font-src": ["'self'", 'data:', 'https://fonts.gstatic.com'],
      "connect-src": ["'self'", 'https://nominatim.openstreetmap.org', 'https://www.google.com', 'https://www.gstatic.com', 'https://www.recaptcha.net', 'https://www.google-analytics.com', 'https://region1.google-analytics.com', 'https://*.google-analytics.com', 'https://www.googletagmanager.com', 'https://backoffice.contact.org.il', 'https://ipapi.co'],
      "frame-src": ['https://www.google.com', 'https://www.youtube.com', 'https://player.vimeo.com']
    }
  })
);

// Logging & compression
if (process.env.NODE_ENV === 'production') {
  // JSON structured logs
  morgan.token('pid', () => process.pid);
  morgan.token('hostname', () => os.hostname());
  const jsonFormat = (tokens, req, res) => JSON.stringify({
    time: new Date().toISOString(),
    level: 'info',
    pid: tokens.pid(req, res),
    hostname: tokens.hostname(req, res),
    method: tokens.method(req, res),
    url: tokens.url(req, res),
    status: Number(tokens.status(req, res)),
    content_length: Number(tokens.res(req, res, 'content-length') || 0),
    referrer: tokens.referrer(req, res) || undefined,
    user_agent: tokens['user-agent'](req, res),
    response_time_ms: Number(tokens['response-time'](req, res))
  });
  app.use(morgan(jsonFormat));
  // Optional file rotation via LOG_FILE env
  if (process.env.LOG_FILE) {
    const rfs = (() => { try { return require('rotating-file-stream'); } catch (_) { return null; } })();
    if (rfs) {
      const stream = rfs.createStream(process.env.LOG_FILE, {
        size: process.env.LOG_ROTATE_SIZE || '10M',
        interval: process.env.LOG_ROTATE_INTERVAL || '1d',
        compress: 'gzip'
      });
      app.use(morgan(jsonFormat, { stream }));
    }
  }
} else {
  app.use(morgan('dev'));
}
app.use(compression());

// Built-in middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Minify assets middleware: serve .min.js/.min.css when available
const minifyAssets = require('./middleware/minify-assets');
app.use(minifyAssets);
// Static assets: long caching for hashed assets, shorter for others
app.use(express.static(path.join(__dirname, 'public'), {
  setHeaders: (res, filePath) => {
    // If filename contains a hash-like pattern (e.g., .min.[hash].css or -123abc.), cache longer
    const hashed = /\.[0-9a-f]{6,}\./i.test(filePath) || /-[0-9a-f]{6,}\./i.test(filePath);
    if (hashed) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    } else {
      res.setHeader('Cache-Control', 'public, max-age=3600');
    }
  }
}));

// Local uploads (e.g. profile pictures when DO_SPACES_BUCKET is not set)
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), { maxAge: '1d' }));

// Vendor bundles served locally to avoid CSP/network issues (e.g., Chart.js for analytics dashboard)
app.use(
  '/vendor/chartjs',
  express.static(path.join(__dirname, 'node_modules', 'chart.js', 'dist'), {
    maxAge: '7d'
  })
);
app.use(cookieParser());
// Internationalization: must come immediately after cookies so it can read lang.
// Language is path-first (/en/*, /es/*, or non-prefixed public routes) and cookie-backed for persistence.
app.use(i18nMiddleware);
// Expose current lang for diagnostics
app.use((req, res, next) => { try { res.set('X-App-Lang', res.locals.lang || ''); } catch (_) {} next(); });
// Expose GA Measurement ID to views
app.use((req, res, next) => { res.locals.GA_MEASUREMENT_ID = process.env.GA_MEASUREMENT_ID || ''; next(); });
app.use((req, res, next) => { res.locals.CARTO_BASEMAP_API_KEY = process.env.CARTO_BASEMAP_API_KEY || ''; next(); });
// Expose default consent
// Default to 'granted' for analytics_storage to enable proper user tracking
// Set GA_CONSENT_DEFAULT=denied in .env if you need to implement a consent banner
app.use((req, res, next) => { 
  res.locals.GA_CONSENT_DEFAULT = process.env.GA_CONSENT_DEFAULT || 'granted'; 
  next(); 
});
// Expose a simple asset version for cache busting of non-hashed files (e.g., CSS)
app.use((req, res, next) => { res.locals.assetVersion = process.env.ASSET_VERSION || (process.env.NODE_ENV === 'production' ? '1' : String(Date.now())); next(); });

// Icon theme helper - make getIconPath available to all views
app.use((req, res, next) => {
  res.locals.getIconPath = iconThemes.getIconPath;
  res.locals.getActiveTheme = iconThemes.getActiveTheme;
  res.locals.getAvailableThemes = iconThemes.getAvailableThemes;
  // Helper to minify JSON for data attributes (removes unnecessary whitespace and undefined/null values)
  res.locals.minifyJSON = function(obj) {
    // Remove undefined and null values recursively
    const clean = function(o) {
      if (Array.isArray(o)) {
        return o.map(clean).filter(v => v !== undefined && v !== null);
      } else if (o && typeof o === 'object') {
        const cleaned = {};
        for (const key in o) {
          if (o.hasOwnProperty(key)) {
            const value = clean(o[key]);
            if (value !== undefined && value !== null) {
              cleaned[key] = value;
            }
          }
        }
        return cleaned;
      }
      return o;
    };
    const cleaned = clean(obj);
    return JSON.stringify(cleaned).replace(/\s+/g, ' ').trim();
  };
  next();
});
app.use(session({
  store: new PgSession({
    pool,
    tableName: 'session'
  }),
  secret: process.env.SESSION_SECRET || (process.env.NODE_ENV === 'production' ? 'unset' : 'dev-only-secret'),
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: 'auto',
    maxAge: 1000 * 60 * 60 * 24 * 7
  }
}));

// Trust proxy (for secure cookies/Heroku/Nginx)
if (process.env.TRUST_PROXY === 'true') {
  app.set('trust proxy', 1);
}

// Domain migration (.co.il → .de): enable on go-live via DOMAIN_REDIRECT_ENABLED=true.
// 1:1 path+query preserve — see docs/DOMAIN_MIGRATION_1TO1_REDIRECT_MAP.md
app.use(domainRedirectMiddleware);

// Render staging hosts are not the public site. Keep them out of Google.
app.use((req, res, next) => {
  const host = String((req.get && (req.get('x-forwarded-host') || req.get('host'))) || '');
  if (host.includes('onrender.com')) {
    res.set('X-Robots-Tag', 'noindex, nofollow');
    res.locals.noindexHost = true;
  }
  next();
});

// List pages beyond page 1 stay reachable, but they are not indexable.
app.use((req, res, next) => {
  const page = Number.parseInt(req.query && req.query.page, 10);
  if (Number.isFinite(page) && page > 1) res.locals.noindexPagination = true;
  next();
});

// Canonical base URL: primary domain is sweethome-immobilien.de (go-live 2026-07-27).
// Prefer APP_URL / CANONICAL_DOMAIN env; never emit the Render hostname in public links.
const CANONICAL_DOMAIN = (
  process.env.CANONICAL_DOMAIN
  || process.env.APP_URL
  || 'https://sweethome-immobilien.de'
).replace(/\/$/, '');
function getCanonicalBaseUrl(req) {
  const appUrl = (process.env.APP_URL || process.env.CANONICAL_DOMAIN || '').replace(/\/$/, '');
  if (appUrl && !appUrl.includes('onrender.com') && !appUrl.includes('localhost')) {
    return appUrl;
  }
  const host = (req.get && req.get('x-forwarded-host')) || (req.get && req.get('host')) || '';
  if (host.includes('onrender.com')) {
    return CANONICAL_DOMAIN;
  }
  // Prefer primary .de when request somehow hits legacy host without redirect enabled yet
  if (host.includes('sweet-home.co.il')) {
    return CANONICAL_DOMAIN;
  }
  const proto = (req.get && req.get('x-forwarded-proto')) || req.protocol || 'https';
  if (host) return `${proto}://${host}`.replace(/\/$/, '');
  return CANONICAL_DOMAIN;
}

// 1) Set up EJS **first**
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
const { getDistrictRatgeberLinks } = require('./config/districtRatgeberLinks');
const { BERLIN_DISTRICT_LANDINGS, buildDistrictAlternateMap, buildHomeDistrictPaths } = require('./config/berlinDistrictLandings');
app.locals.getDistrictRatgeberLinks = getDistrictRatgeberLinks;
app.locals.BERLIN_DISTRICT_LANDINGS = BERLIN_DISTRICT_LANDINGS;
app.locals.energyCertificate = require('./config/energyCertificate');

// 2) Then register the layouts middleware
app.use(expressLayouts);
app.set('layout', 'layouts/main');   // this is your default layout

// (i18n is already mounted above)


// CSRF protection (cookie-based tokens)
const csrfProtection = csrf({ cookie: true });
// Exempt test endpoints from CSRF for easier testing
let csrfSkipped = false;
app.use((req, res, next) => {
  if (req.path === '/api/leads/test-seller-webhook' && (req.method === 'GET' || req.method === 'POST')) {
    csrfSkipped = true;
    return next();
  }
  csrfSkipped = false;
  return csrfProtection(req, res, next);
});

// Make csrfToken available to all views and expose for JS (only if CSRF was applied)
app.use((req, res, next) => {
  if (req.csrfToken && typeof req.csrfToken === 'function') {
    res.locals.csrfToken = req.csrfToken();
  } else {
    res.locals.csrfToken = null;
  }
  // Expose user to all views
  res.locals.user = req.session.user || null;
  next();
});

// Passive analytics: log page views for HTML responses (non-API)
app.use((req, res, next) => {
  const isGet = req.method === 'GET';
  const isApi = req.path.startsWith('/api/');
  const hasExtension = /\.[a-z0-9]{2,8}$/i.test(req.path);
  // Explicitly exclude admin/superadmin pages from analytics
  const isAdminPage = req.path && /^\/(admin|superadmin)/.test(req.path);
  
  if (isGet && !isApi && !hasExtension && !isAdminPage) {
    // Ensure session is initialized for tracking (needed when saveUninitialized: false)
    // Setting a property forces session creation and ensures sessionID exists
    if (req.session) {
      if (!req.session.analyticsInitialized) {
        req.session.analyticsInitialized = true;
      }
    }
    res.on('finish', () => {
      const contentType = res.get('Content-Type') || '';
      if (res.statusCode < 400 && contentType.includes('text/html')) {
        // Use setImmediate to ensure session is saved before logging
        setImmediate(() => {
          logEvent({
            eventType: 'page_view',
            entityType: 'page',
            meta: {
              path: req.path,
              query: Object.keys(req.query || {}).length ? req.query : undefined
            },
            req
          });
        });
      }
    });
  }
  next();
});

// (i18n already mounted above)

// Basic rate limiter for public APIs
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false
});
app.use(['/api', '/auth', '/properties/api', '/projects/api'], apiLimiter);

// German is default on non-prefixed URLs.
// Redirect details to /en when user language context requires it (Spanish removed).
app.use((req, res, next) => {
  if (req.method !== 'GET') return next();
  const { isEnOnlyBlogSlug } = require('./config/en-only-blog-slugs');
  const enOnlyMatch = String(req.path || '').match(/^\/(?:de\/)?blog\/([^/]+)\/?$/);
  if (enOnlyMatch && isEnOnlyBlogSlug(enOnlyMatch[1])) {
    const query = req.originalUrl.includes('?') ? `?${req.originalUrl.split('?')[1]}` : '';
    return res.redirect(301, `/en/blog/${enOnlyMatch[1]}${query}`);
  }
  if (req.path.startsWith('/en/') || req.path.startsWith('/es/')) return next();
  if (/^\/(admin|superadmin|auth|api)/.test(req.path)) return next();
  const isPropertyDetail = /^\/properties\/[^/]+$/.test(req.path) && req.path !== '/properties/new';
  const isProjectDetail = /^\/projects\/[^/]+$/.test(req.path) && req.path !== '/projects/regions';
  const isBlogDetail = /^\/blog\/[^/]+$/.test(req.path);
  const isDetailPage = isPropertyDetail || isProjectDetail || isBlogDetail;
  if (isDetailPage) {
    const referer = String(req.get('referer') || '');
    const host = req.get('host');
    let explicitSwitchToDe = false;
    let refererLang = '';
    try {
      const refUrl = referer ? new URL(referer) : null;
      const sameHost = !!(refUrl && host && refUrl.host === host);
      if (sameHost) {
        const refPath = String(refUrl.pathname || '/');
        if (refPath === '/en' || refPath.startsWith('/en/')) refererLang = 'en';
        const refPathWithoutLocale = refPath.replace(/^\/(en|es)(?=\/|$)/, '') || '/';
        // Explicit switch to DE (prefix removed) must not bounce back to /en.
        if (refererLang && refPathWithoutLocale === req.path) explicitSwitchToDe = true;
        // Blog pairs use different slugs, so stripping /en does not match the German path.
        if (!explicitSwitchToDe && isBlogDetail && refererLang === 'en') {
          const destSlug = req.path.replace(/^\/blog\//, '').split('/')[0];
          const refBlog = refPath.match(/^\/en\/blog\/([^/]+)\/?$/);
          if (refBlog) {
            const { EN_TO_DE_SLUG } = require('./config/n10-berlin-post-slugs');
            const pairedDe = EN_TO_DE_SLUG[refBlog[1]] || refBlog[1];
            if (pairedDe === destSlug) explicitSwitchToDe = true;
          }
        }
      }
    } catch (_) { /* ignore malformed referer */ }
    if (explicitSwitchToDe) return next();

    const cLang = (req.cookies && req.cookies.lang) ? String(req.cookies.lang).toLowerCase().slice(0, 2) : '';
    // Only English gets a locale-prefixed detail URL; legacy `es` cookie stays on DE root.
    let chosenLang = (cLang === 'en') ? 'en' : '';
    if (!chosenLang) {
      try {
        const refUrl = referer ? new URL(referer) : null;
        const sameHost = !!(refUrl && host && refUrl.host === host);
        if (sameHost) {
          if (refUrl.pathname === '/en' || refUrl.pathname.startsWith('/en/')) chosenLang = 'en';
        }
      } catch (_) { /* ignore malformed referer */ }
    }
    if (chosenLang === 'en') {
      let localePath;
      if (isPropertyDetail) localePath = `/en/properties${req.path.slice('/properties'.length)}`;
      else if (isProjectDetail) localePath = `/en/projects${req.path.slice('/projects'.length)}`;
      else if (isBlogDetail) {
        const slugPart = req.path.slice('/blog'.length).replace(/^\//, '').split('/')[0];
        const { DE_TO_EN_SLUG } = require('./config/n10-berlin-post-slugs');
        const enSlug = DE_TO_EN_SLUG[slugPart] || slugPart;
        localePath = `/en/blog/${enSlug}${req.path.slice('/blog'.length + slugPart.length + 1) || ''}`;
      }
      if (localePath) return res.redirect(302, localePath + (req.originalUrl.includes('?') ? '?' + req.originalUrl.split('?')[1] : ''));
    }
  }
  next();
});

// Expose current path to views so layout can pick header variant
app.use((req, res, next) => {
  res.locals.currentPath = req.path;
  res.locals.currentSearch = req.originalUrl.includes('?')
    ? req.originalUrl.slice(req.originalUrl.indexOf('?'))
    : '';
  // Flag: use path-based locale links when we have a locale prefix (/, /en, /es or any /en/*, /es/*)
  res.locals.homeLangPaths = (req.path === '/' || req.path === '/en' || req.path.startsWith('/en/'));
  // Helper: prepend locale prefix to a path. e.g. localePath('/properties') -> '/en/properties' when on /en/* pages
  const prefix = res.locals.localePrefix || '';
  res.locals.localePath = (p) => {
    if (!p || p === '/') return prefix || '/';
    const clean = String(p).replace(/^\//, '');
    return prefix + (clean ? '/' + clean : '');
  };
  // Property landing pages have different URLs per language (DE default non-prefixed, EN /en, ES /es)
  const PROPERTY_PAGE_ALTERNATES = {
    '/wohnungen-berlin-kaufen': { de: '/wohnungen-berlin-kaufen', en: '/en/properties-for-sale-berlin' },
    '/de/wohnungen-berlin-kaufen': { de: '/wohnungen-berlin-kaufen', en: '/en/properties-for-sale-berlin' },
    '/en/properties-for-sale-berlin': { de: '/wohnungen-berlin-kaufen', en: '/en/properties-for-sale-berlin' },
    ...buildDistrictAlternateMap(),
    '/immobilien-dubai-kaufen': { de: '/immobilien-dubai-kaufen', en: '/en/properties-for-sale-dubai' },
    '/de/immobilien-dubai-kaufen': { de: '/immobilien-dubai-kaufen', en: '/en/properties-for-sale-dubai' },
    '/en/properties-for-sale-dubai': { de: '/immobilien-dubai-kaufen', en: '/en/properties-for-sale-dubai' },
    '/villa-kaufen-dubai': { de: '/villa-kaufen-dubai', en: '/en/properties-for-sale-dubai' },
    '/de/villa-kaufen-dubai': { de: '/villa-kaufen-dubai', en: '/en/properties-for-sale-dubai' },
    '/immobilien-zypern-kaufen': { de: '/immobilien-zypern-kaufen', en: '/en/properties-for-sale-cyprus' },
    '/de/immobilien-zypern-kaufen': { de: '/immobilien-zypern-kaufen', en: '/en/properties-for-sale-cyprus' },
    '/en/properties-for-sale-cyprus': { de: '/immobilien-zypern-kaufen', en: '/en/properties-for-sale-cyprus' },
    '/en/villas-for-sale-cyprus': { de: '/immobilien-zypern-kaufen', en: '/en/villas-for-sale-cyprus' },
    '/villas-for-sale-cyprus': { de: '/immobilien-zypern-kaufen', en: '/en/villas-for-sale-cyprus' },
    '/en/berlin-tenant-occupied-entry-strategy': { de: '/berlin-mieter-belegte-einstiegsstrategie', en: '/en/berlin-tenant-occupied-entry-strategy' },
    '/berlin-mieter-belegte-einstiegsstrategie': { de: '/berlin-mieter-belegte-einstiegsstrategie', en: '/en/berlin-tenant-occupied-entry-strategy' },
    '/berlin-tenant-occupied-entry-strategy': { de: '/berlin-mieter-belegte-einstiegsstrategie', en: '/en/berlin-tenant-occupied-entry-strategy' },
    '/en/berlin-investment-strategy': { de: '/berlin-mieter-belegte-einstiegsstrategie', en: '/en/berlin-tenant-occupied-entry-strategy' },
    '/berlin-investment-strategy': { de: '/berlin-mieter-belegte-einstiegsstrategie', en: '/en/berlin-tenant-occupied-entry-strategy' },
    '/moeblierte-wohnungen-berlin': { de: '/moeblierte-wohnungen-berlin', en: '/en/furnished-apartments-berlin' },
    '/en/furnished-apartments-berlin': { de: '/moeblierte-wohnungen-berlin', en: '/en/furnished-apartments-berlin' },
    '/hypothekenrechner': { de: '/hypothekenrechner', en: '/en/mortgage-calculator-germany' },
    '/en/mortgage-calculator-germany': { de: '/hypothekenrechner', en: '/en/mortgage-calculator-germany' },
    '/kaufnebenkosten-rechner': { de: '/kaufnebenkosten-rechner', en: '/en/property-purchase-costs-calculator-germany' },
    '/en/property-purchase-costs-calculator-germany': { de: '/kaufnebenkosten-rechner', en: '/en/property-purchase-costs-calculator-germany' },
    '/mietrendite-rechner': { de: '/mietrendite-rechner', en: '/en/rental-yield-calculator-germany' },
    '/en/rental-yield-calculator-germany': { de: '/mietrendite-rechner', en: '/en/rental-yield-calculator-germany' }
  };
  const propertyAlternates = PROPERTY_PAGE_ALTERNATES[req.path];
  const enOnlyBlogMatch = String(req.path || '').match(/^(?:\/en)?\/blog\/([^/]+)\/?$/);
  const { isEnOnlyBlogSlug } = require('./config/en-only-blog-slugs');
  if (enOnlyBlogMatch && isEnOnlyBlogSlug(enOnlyBlogMatch[1])) {
    const enPath = `/en/blog/${enOnlyBlogMatch[1]}`;
    res.locals.localeAlternatePaths = { de: enPath, en: enPath };
  } else if (propertyAlternates) {
    res.locals.localeAlternatePaths = propertyAlternates;
  } else if (prefix) {
    const rawRest = req.path.slice(prefix.length) || '/';
    const pathWithoutLocale = (rawRest !== '/' && rawRest.endsWith('/'))
      ? rawRest.replace(/\/+$/, '')
      : (rawRest || '/');
    // /en and /en/ must alternate to /en. '/en' + '/' would be /en/, which does not self-reference.
    const enPath = (pathWithoutLocale === '/' || pathWithoutLocale === '')
      ? '/en'
      : ('/en' + (pathWithoutLocale.startsWith('/') ? pathWithoutLocale : `/${pathWithoutLocale}`));
    res.locals.localeAlternatePaths = {
      de: (pathWithoutLocale === '/' || pathWithoutLocale === '') ? '/' : pathWithoutLocale,
      en: enPath
    };
  } else {
    // Non-prefixed URL: DE default + /en and /es alternates
    const isPublic = !/^\/(admin|superadmin|auth|api)/.test(req.path);
    if (isPublic) {
      res.locals.localeAlternatePaths = {
        de: req.path === '/' ? '/' : req.path,
        en: req.path === '/' ? '/en' : '/en' + req.path
      };
    } else {
      res.locals.localeAlternatePaths = null;
    }
  }
  // Canonical base URL for all absolute links (canonical, hreflang, sitemap, etc.) - prefers real domain over Render URL
  res.locals.baseUrl = getCanonicalBaseUrl(req);
  const localeToOg = { en: 'en_US', de: 'de_DE' };
  res.locals.ogLocale = localeToOg[res.locals.lang] || 'en_US';
  if (res.locals.localeAlternatePaths && typeof res.locals.localeAlternatePaths === 'object') {
    const base = res.locals.baseUrl;
    res.locals.localeAlternateUrls = {
      'de': base + (res.locals.localeAlternatePaths.de || '/'),
      'en': base + (res.locals.localeAlternatePaths.en || '/en')
    };
  } else {
    res.locals.localeAlternateUrls = null;
  }
  // Translate location (country/city) for display - e.g. Cyprus -> Zypern (de), Chipre (es)
  res.locals.translateLocation = (kind, value) => {
    if (!value || typeof value !== 'string') return value || '';
    const key = 'locations.' + (kind === 'city' ? 'cities' : 'countries') + '.' + value;
    return (res.locals.t && res.locals.t(key, value)) || value;
  };
  next();
});

// Language setter (CSP-safe): sets cookie and redirects back
// For crawlers: return 200 with minimal noindex page (no 301/302 so no redirect reports, no 403 so no broken links)
app.get('/lang/:code', (req, res) => {
  const code = String(req.params.code || '').slice(0,2).toLowerCase();
  const supported = ['en','de'];
  const referer = req.get('referer') || '';
  const origin = req.protocol + '://' + req.get('host');
  const back = (referer && referer.startsWith(origin)) ? referer : '/';
  if (code === 'es') return res.redirect(301, '/'); // Spanish removed
  if (!supported.includes(code)) return res.redirect(302, back);

  const userAgent = (req.get('user-agent') || '').toLowerCase();
  const knownBots = [
    'googlebot', 'bingbot', 'slurp', 'duckduckbot', 'baiduspider', 'yandexbot',
    'sogou', 'exabot', 'facebot', 'ia_archiver', 'semrushbot', 'ahrefsbot',
    'mj12bot', 'dotbot', 'petalbot', 'applebot', 'facebookexternalhit',
    'twitterbot', 'linkedinbot', 'whatsapp', 'telegrambot', 'discordbot',
    'slackbot', 'pinterest', 'redditbot', 'msnbot', 'adsbot', 'mediapartners',
    'adsbot-google', 'feedfetcher', 'semrush', 'ahrefs', 'screaming frog'
  ];
  const isBot = knownBots.some(bot => userAgent.includes(bot));
  if (isBot) {
    res.status(200).contentType('text/html').send('<!DOCTYPE html><html lang="' + code + '"><head><meta charset="utf-8"><title>Sweet Home</title><link rel="canonical" href="' + origin + '/"><meta name="robots" content="noindex, follow"></head><body><p><a href="' + origin + '/">Sweet Home</a></p></body></html>');
    return;
  }

  const currentLang = (req.cookies && req.cookies.lang) ? String(req.cookies.lang).toLowerCase() : 'de';
  if (currentLang === code) return res.redirect(302, back);
  try { res.cookie('lang', code, { httpOnly: false, sameSite: 'lax', maxAge: 30 * 24 * 60 * 60 * 1000 }); } catch (_) {}
  return res.redirect(302, back);
});

// Legacy URL cleanup: recover value from old site while removing crawl waste.
app.use((req, res, next) => {
  const requestPath = String(req.path || '/');
  const lowerPath = requestPath.toLowerCase();

  const localeFromPath = () => {
    if (lowerPath === '/en' || lowerPath.startsWith('/en/')) return 'en';
    return 'de';
  };
  const localePath = (basePath, locale) => {
    const normalized = basePath.startsWith('/') ? basePath : `/${basePath}`;
    if (locale === 'en') return `/en${normalized === '/' ? '' : normalized}`;
    return normalized; // de (default) and legacy es → German root paths
  };
  const locale = localeFromPath();
  const host = String(req.get('host') || '');
  const forwardedProto = String(req.get('x-forwarded-proto') || req.protocol || 'https');

  // Canonical host/protocol to consolidate duplicate host variants from legacy URLs.
  if (/^www\./i.test(host)) {
    const cleanHost = host.replace(/^www\./i, '');
    return res.redirect(301, `https://${cleanHost}${req.originalUrl || requestPath}`);
  }
  if (host && forwardedProto && forwardedProto.toLowerCase() === 'http') {
    const localHost = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host);
    if (!localHost) {
      return res.redirect(301, `https://${host}${req.originalUrl || requestPath}`);
    }
  }

  // Old lang query variant (?lang=de|en|es) -> clean URL (es maps to DE).
  const langQueryRaw = String((req.query && req.query.lang) || '').toLowerCase();
  const langQuery = langQueryRaw === 'es' ? 'de' : langQueryRaw;
  if (langQuery === 'en' || langQuery === 'de') {
    const queryPairs = Object.keys(req.query || {})
      .filter((k) => k !== 'lang')
      .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(String(req.query[k] ?? ''))}`);
    let cleanedPath = lowerPath;
    if (cleanedPath === '/es' || cleanedPath.startsWith('/es/')) cleanedPath = cleanedPath.slice(3) || '/';
    else if (cleanedPath.startsWith('/en/')) cleanedPath = cleanedPath.slice(3) || '/';
    const targetPath = (cleanedPath === '/en' || cleanedPath.startsWith('/en/'))
      ? cleanedPath
      : localePath(cleanedPath, langQuery);
    const querySuffix = queryPairs.length ? `?${queryPairs.join('&')}` : '';
    return res.redirect(301, `${targetPath}${querySuffix}`);
  }

  // Old language setter endpoints in coverage reports.
  if (lowerPath === '/lang/de') return res.redirect(301, '/');
  if (lowerPath === '/lang/es') return res.redirect(301, '/'); // Spanish removed
  if (lowerPath === '/lang/en') return res.redirect(301, '/en');

  // Old German prefix routes from previous setup.
  if (lowerPath === '/de' || lowerPath === '/de/') return res.redirect(301, '/');
  // /en/ is the same route as /en, but its hreflang points at /en, so it is not self-referencing.
  if (lowerPath === '/en/') {
    const query = req.originalUrl.includes('?') ? `?${req.originalUrl.split('?')[1]}` : '';
    return res.redirect(301, `/en${query}`);
  }

  // Broken language combo URLs (old hreflang emitted /de/en/... and /es/en/...).
  // Always 301 to the correct English (or root) path — never return 200.
  const brokenLangComboMatch = lowerPath.match(/^\/(de|es)\/en(\/.*)?$/);
  if (brokenLangComboMatch) {
    const rest = brokenLangComboMatch[2] || '';
    const query = req.originalUrl.includes('?') ? `?${req.originalUrl.split('?')[1]}` : '';
    const target = rest ? `/en${rest}` : '/en';
    return res.redirect(301, `${target}${query}`);
  }

  // Fix #7 — GSC 404 classification (exact path → 301 or 410) + Spanish /es → DE.
  // Runs before generic /de/* collapses so Adi's list wins for sold listings / removed posts.
  return seo404ClassificationMiddleware(req, res, () => {
  // N3 — bare legacy paths missing /properties|/projects|/blog (high analytics 404 traffic)
  return legacyBareSlugRedirectMiddleware(req, res, () => {
  // Collapse legacy /de/* top-level pages to default-language canonical paths.
  const legacyDeTopLevelMatch = lowerPath.match(/^\/de\/(projects|properties|blog|about|contact|services|owners|terms|privacy|cookies)\/?$/);
  if (legacyDeTopLevelMatch) {
    const query = req.originalUrl.includes('?') ? `?${req.originalUrl.split('?')[1]}` : '';
    return res.redirect(301, `/${legacyDeTopLevelMatch[1]}${query}`);
  }
  if (lowerPath === '/de/uber-uns-2' || lowerPath === '/de/uber-uns-2/') return res.redirect(301, '/about');
  if (lowerPath === '/de/kontakt' || lowerPath === '/de/kontakt/') return res.redirect(301, '/contact');
  if (lowerPath === '/de/personal' || lowerPath === '/de/personal/') return res.redirect(301, '/about');
  if (lowerPath === '/en/about-us-2' || lowerPath === '/en/about-us-2/') return res.redirect(301, '/en/about');
  if (lowerPath === '/en/staff' || lowerPath === '/en/staff/') return res.redirect(301, '/en/about');
  if (lowerPath === '/default' || lowerPath === '/default.asp') return res.redirect(301, '/');
  if (lowerPath === '/ru' || lowerPath === '/ru/' || lowerPath === '/he' || lowerPath === '/he/') return res.redirect(301, '/');

  const districtRedirects = {
    '/de/charlottenburg': '/wohnung-kaufen-charlottenburg',
    '/de/moabit': '/wohnung-kaufen-moabit',
    '/de/friedrichshain-kreuzberg': '/wohnung-kaufen-friedrichshain-kreuzberg',
    '/de/schoeneberg': '/wohnung-kaufen-schoeneberg',
    '/de/schoneberg': '/wohnung-kaufen-schoeneberg',
    '/de/prenzlauer-berg': '/wohnung-kaufen-prenzlauer-berg',
    '/de/wedding': '/wohnung-kaufen-wedding',
    '/de/tempelhof': '/wohnung-kaufen-tempelhof',
    '/de/neukoelln': '/wohnung-kaufen-neukoelln',
    '/de/neukolln': '/wohnung-kaufen-neukoelln',
    '/de/reinickendorf': '/wohnung-kaufen-reinickendorf',
    '/de/kreuzberg': '/wohnung-kaufen-kreuzberg',
    '/de/spandau': '/wohnung-kaufen-spandau'
  };
  if (districtRedirects[lowerPath]) return res.redirect(301, districtRedirects[lowerPath]);
  const districtAreaMatch = lowerPath.match(/^\/de\/area\/([a-z-]+)-de\/?$/);
  if (districtAreaMatch && districtRedirects[`/de/${districtAreaMatch[1]}`]) {
    return res.redirect(301, districtRedirects[`/de/${districtAreaMatch[1]}`]);
  }

  // Obvious legacy junk/spam paths: return 410 (faster deindex than persistent 404).
  if (lowerPath.startsWith('/content-hub/index.php')) return res.status(410).type('text/plain').send('Gone');
  if (/^\/item\/[^/]+\.html$/.test(lowerPath)) return res.status(410).type('text/plain').send('Gone');
  if (/^\/\d+(\.htm)?$/.test(lowerPath)) return res.status(410).type('text/plain').send('Gone');

  // Old CMS search/taxonomy endpoints -> current property results page.
  if (/^\/(?:(en|de|es)\/)?advanced-search(?:\/page\/\d+\/?)?$/.test(lowerPath)) {
    return res.redirect(301, localePath('/properties', locale));
  }
  if (/^\/(?:(en|de|es)\/)?(?:area|city|state|listings)(?:\/|$)/.test(lowerPath)) {
    return res.redirect(301, localePath('/properties', locale));
  }
  if (/^\/(?:(en|de|es)\/)?properties-feed(?:\/|$)/.test(lowerPath)) {
    return res.redirect(301, localePath('/properties', locale));
  }
  const deImmobilienSlugMatch = lowerPath.match(/^\/de\/immobilien\/([^/]+)\/?$/);
  if (deImmobilienSlugMatch) {
    return res.redirect(301, `/properties/${deImmobilienSlugMatch[1]}`);
  }
  if (/^\/de\/immobilien\/.+/.test(lowerPath)) return res.redirect(301, '/properties');
  if (/^\/(?:(en|de|es)\/)?(?:category|tag)(?:\/|$)/.test(lowerPath)) return res.redirect(301, localePath('/blog', locale));
  if (/^\/(?:(en|de|es)\/)?comments\/feed\/?$/.test(lowerPath)) return res.redirect(301, localePath('/blog', locale));

  // Keep /de/* legacy detail URLs redirected to canonical non-prefixed URLs.
  // IMPORTANT: keep /en/* and /es/* detail URLs reachable so language switching
  // is URL-based across all public pages.
  const legacyDePropertyDetailMatch = lowerPath.match(/^\/de\/properties\/([^/]+)\/?$/);
  if (legacyDePropertyDetailMatch) return res.redirect(301, `/properties/${legacyDePropertyDetailMatch[1]}`);
  const legacyDeProjectDetailMatch = lowerPath.match(/^\/de\/projects\/([^/]+)\/?$/);
  if (legacyDeProjectDetailMatch) return res.redirect(301, `/projects/${legacyDeProjectDetailMatch[1]}`);
  const legacyDeBlogDetailMatch = lowerPath.match(/^\/de\/blog\/([^/]+)\/?$/);
  if (legacyDeBlogDetailMatch) return res.redirect(301, `/blog/${legacyDeBlogDetailMatch[1]}`);
  const legacyDeNestedSectionsMatch = lowerPath.match(/^\/de\/(properties|projects|blog)\/(.+)$/);
  if (legacyDeNestedSectionsMatch) {
    const query = req.originalUrl.includes('?') ? `?${req.originalUrl.split('?')[1]}` : '';
    return res.redirect(301, `/${legacyDeNestedSectionsMatch[1]}/${legacyDeNestedSectionsMatch[2]}${query}`);
  }

  // High-value legacy slug redirects observed in GSC exports.
  const normalizedPath = lowerPath.replace(/\/+$/, '') || '/';
  const highValueLegacyRedirects = {
    '/en/properties/3-room-apartment-by-dandh-eckert-carre': '/en/properties/3-room-apartment-eckert-carre-by-dandh',
    '/en/properties/4-room-apartment-by-dandh-the-franz': '/en/properties/4-room-apartment-the-franz-by-dandh',
    '/en/properties/3-room-apartment-by-dandh-the-franz': '/en/properties/3-room-apartment-the-franz-by-dandh',
    // The live slugs keep the original spelling. The corrected spellings 301 back to them.
    '/en/properties/2-bedroom-apartment-grigio-court-by-aristo-developers': '/en/properties/2-bedroon-apartment-grigio-court-by-aristo-developers',
    '/properties/2-bedroom-apartment-grigio-court-by-aristo-developers': '/properties/2-bedroon-apartment-grigio-court-by-aristo-developers',
    '/en/properties/1-bedroom-apartment-grigio-court-by-aristo-developers': '/en/properties/1-bedroon-apartment-grigio-court-by-aristo-developers',
    '/properties/1-bedroom-apartment-grigio-court-by-aristo-developers': '/properties/1-bedroon-apartment-grigio-court-by-aristo-developers',
    '/en/properties/3-bedroom-apartment-onero-residences-by-aristos': '/en/properties/3-bedrooom-apartment-onero-residences-by-aristos',
    '/properties/3-bedroom-apartment-onero-residences-by-aristos': '/properties/3-bedrooom-apartment-onero-residences-by-aristos',
    '/en/properties/3-bedroom-villa-premier-residences-by-aristo-developers': '/en/properties/3-bedroon-villa-premier-residences-by-aristo-developers',
    '/properties/3-bedroom-villa-premier-residences-by-aristo-developers': '/properties/3-bedroon-villa-premier-residences-by-aristo-developers',
    '/properties/3-room-apartment-for-sale-suitable-for-owner-occupation-or-as-an-investment': '/properties/for-sale/germany/berlin',
    '/en/properties/3-room-apartment-for-sale-suitable-for-owner-occupation-or-as-an-investment': '/en/properties/for-sale/germany/berlin',
    '/properties/3-room-apartment-in-the-center-of-schoneberg-available-for-owner-occupancy-from-2028': '/properties/for-sale/germany/berlin',
    '/en/properties/3-room-apartment-in-the-center-of-schoneberg-available-for-owner-occupancy-from-2028': '/en/properties/for-sale/germany/berlin',
    '/en/properties/wilmersdorf-hubertusallee-6-8': '/properties/wilmersdorf-hubertusallee-6-8',
    '/en/properties/steglitz-steglitzer-damm-24-8': '/properties/steglitz-steglitzer-damm-24-8',
    '/en/properties/moabit-stephanstr-52-3': '/properties/moabit-stephanstr-52-3',
    // N7 — Erasmusstraße 6, Moabit. The kept listing (id 87) is gone.
    // Id 229 is the same apartment and is still active, so the old slug points there.
    '/properties/helle-wohnung-im-3-og-mit-aufzug-in-moabit-ideal-zur-eigennutzung':
      '/properties/geraumige-3-zimmer-wohnung-im-herzen-von-moabit-kapitalanlage-mit-stabiler-rendite',
    '/en/properties/helle-wohnung-im-3-og-mit-aufzug-in-moabit-ideal-zur-eigennutzung':
      '/en/properties/geraumige-3-zimmer-wohnung-im-herzen-von-moabit-kapitalanlage-mit-stabiler-rendite',
    // Removed Moabit listing. No remaining row, so both languages go to the Moabit sale page.
    '/properties/charmante-4-zimmer-altbauwohnung-mit-loggia-in-moabit-bezugsfreie':
      '/wohnung-kaufen-moabit',
    '/en/properties/charmante-4-zimmer-altbauwohnung-mit-loggia-in-moabit-bezugsfreie':
      '/en/properties-for-sale-moabit'
  };
  if (highValueLegacyRedirects[normalizedPath]) {
    const query = req.originalUrl.includes('?') ? `?${req.originalUrl.split('?')[1]}` : '';
    return res.redirect(301, `${highValueLegacyRedirects[normalizedPath]}${query}`);
  }

  // Old query-style property feed links.
  const postType = String((req.query && req.query.post_type) || '').toLowerCase();
  if (postType === 'estate_property_feed') {
    return res.redirect(301, localePath('/properties', locale));
  }

  // Legacy project listing pages.
  if (/^\/(?:en|de)?\/?project-template(?:-[a-z0-9]+)?\/?$/.test(lowerPath)) {
    return res.redirect(301, localePath('/projects', locale));
  }

  next();
  }); // end legacyBareSlugRedirectMiddleware
  }); // end seo404ClassificationMiddleware fallback
});

// Icon theme test page (for debugging)
app.get('/test-icons', (req, res) => {
  res.render('test-icons', {
    title: 'Icon Theme Test'
  });
});

// Routes
app.use('/auth', authRoutes);
app.use('/superadmin/dashboard/projects', projectRoutes);
app.use('/projects', publicProjectRoutes);
// Static pages top-level shortcuts
app.get('/about', async (req, res, next) => {
  try {
    const { rows } = await query(`
      SELECT id, name, email, role, area, position, profile_picture
        FROM users
       WHERE approved = true
       ORDER BY
         CASE LOWER(COALESCE(area,'unknown'))
           WHEN 'administrative' THEN 1
           WHEN 'management' THEN 2
           WHEN 'sales' THEN 3
           ELSE 4
         END,
         COALESCE(position,'zzzz'),
         name
    `);
    // Filter out developer accounts (by email)
    const DEV_EMAILS = (process.env.DEVELOPER_EMAILS || '')
      .split(',')
      .map(e => e.trim().toLowerCase())
      .filter(Boolean);
    const filtered = rows.filter(u => !DEV_EMAILS.includes(String(u.email || '').toLowerCase()));

    let areaOrder = [];
    try {
      areaOrder = Object.keys(require('./config/roles')) || [];
    } catch (_) { areaOrder = []; }
    res.render('about', {
      title: (res.locals.t && typeof res.locals.t === 'function') ? res.locals.t('nav.about', 'About') : 'About',
      team: filtered,
      useMainContainer: false,
      areaOrder,
      canonicalUrl: `${res.locals.baseUrl}/about`
    });
  } catch (err) { next(err); }
});
app.get('/contact', (req, res) => {
  const title = (res.locals.t && typeof res.locals.t === 'function') ? res.locals.t('nav.contact', 'Contact') : 'Contact';
  res.render('contact', { title, canonicalUrl: `${res.locals.baseUrl}/contact` });
});
app.get('/terms', (req, res) => {
  const baseUrl = res.locals.baseUrl;
  const title = (res.locals.t && typeof res.locals.t === 'function') ? res.locals.t('legal.terms.title', 'Terms & Conditions') : 'Terms & Conditions';
  res.render('terms', { 
    title,
    headPartial: '../partials/seo/terms-head',
    canonicalUrl: `${baseUrl}/terms`
  });
});
app.get('/privacy', (req, res) => {
  const baseUrl = res.locals.baseUrl;
  const title = (res.locals.t && typeof res.locals.t === 'function') ? res.locals.t('legal.privacy.title', 'Privacy Policy') : 'Privacy Policy';
  res.render('privacy', { 
    title, 
    headPartial: '../partials/seo/privacy-head',
    canonicalUrl: `${baseUrl}/privacy`
  });
});
app.get('/cookies', (req, res) => {
  const t = (res.locals.t && typeof res.locals.t === 'function') ? res.locals.t.bind(res.locals) : ((k, fb) => fb);
  res.render('cookies', {
    title: t('legal.cookies.title', 'Cookies Policy'),
    pageMetaDescription: t('legal.cookies.metaDescription', 'Learn how Sweet Home uses essential, analytics, and marketing cookies, and how you can manage cookie preferences in your browser.')
  });
});
app.use('/admin/dashboard/rentals', rentalRoutes);
app.use('/superadmin/dashboard/rentals', rentalRoutes);
app.use('/admin/dashboard', adminUserRoutes);
app.use('/superadmin/dashboard', superAdminRoutes); // SuperAdmin landing
app.use('/', leadRoutes); // mount lead routes (public API + pages)
// Blog routes
app.use('/blog', blogPublicRoutes);
app.use('/admin/dashboard/blog', blogAdminRoutes);
app.use('/superadmin/dashboard/blog', blogSuperAdminRoutes);

// Berlin landing page (before /properties so path is explicit)
app.get('/wohnungen-berlin-kaufen', propertyController.berlinPropertiesPage);
app.get('/en/properties-for-sale-berlin', propertyController.berlinPropertiesPage);
app.get('/de/immobilien-berlin-kaufen', (req, res) => {
  const query = req.originalUrl.includes('?') ? `?${req.originalUrl.split('?')[1]}` : '';
  return res.redirect(301, `/wohnungen-berlin-kaufen${query}`);
});
app.get('/wohnung-kaufen-charlottenburg', propertyController.charlottenburgPropertiesPageDe);
app.get('/wohnung-kaufen-moabit', propertyController.moabitPropertiesPageDe);
app.get('/wohnung-kaufen-friedrichshain-kreuzberg', propertyController.friedrichshainKreuzbergPropertiesPageDe);
app.get('/wohnung-kaufen-schoeneberg', propertyController.schoenebergPropertiesPageDe);
app.get('/wohnung-kaufen-prenzlauer-berg', propertyController.prenzlauerBergPropertiesPageDe);
app.get('/wohnung-kaufen-wedding', propertyController.weddingPropertiesPageDe);
app.get('/wohnung-kaufen-tempelhof', propertyController.tempelhofPropertiesPageDe);
app.get('/wohnung-kaufen-neukoelln', propertyController.neukoellnPropertiesPageDe);
app.get('/wohnung-kaufen-reinickendorf', propertyController.reinickendorfPropertiesPageDe);
app.get('/wohnung-kaufen-kreuzberg', propertyController.kreuzbergPropertiesPageDe);
app.get('/wohnung-kaufen-spandau', propertyController.spandauPropertiesPageDe);
app.get('/wohnung-kaufen-berlin-mitte', propertyController.mittePropertiesPageDe);
app.get('/wohnung-kaufen-pankow', propertyController.pankowPropertiesPageDe);

BERLIN_DISTRICT_LANDINGS.forEach((landing) => {
  const exportName = `${landing.key.replace(/-([a-z])/g, (_, c) => c.toUpperCase())}PropertiesPageEn`;
  const handler = propertyController[exportName];
  if (typeof handler === 'function') {
    app.get(landing.enPath, handler);
  }
});

app.get('/en/berlin-tenant-occupied-entry-strategy', propertyController.berlinInvestorStrategyPageEn);
app.get('/berlin-mieter-belegte-einstiegsstrategie', propertyController.berlinInvestorStrategyPageDe);
app.get('/berlin-tenant-occupied-entry-strategy', (req, res) => {
  const query = req.originalUrl.includes('?') ? `?${req.originalUrl.split('?')[1]}` : '';
  return res.redirect(301, `/berlin-mieter-belegte-einstiegsstrategie${query}`);
});
app.get('/en/berlin-investment-strategy', (req, res) => {
  const query = req.originalUrl.includes('?') ? `?${req.originalUrl.split('?')[1]}` : '';
  return res.redirect(301, `/en/berlin-tenant-occupied-entry-strategy${query}`);
});
app.get('/berlin-investment-strategy', (req, res) => {
  const query = req.originalUrl.includes('?') ? `?${req.originalUrl.split('?')[1]}` : '';
  return res.redirect(301, `/berlin-mieter-belegte-einstiegsstrategie${query}`);
});
app.get('/properties-for-sale-berlin', (req, res) => {
  const query = req.originalUrl.includes('?') ? `?${req.originalUrl.split('?')[1]}` : '';
  return res.redirect(301, `/en/properties-for-sale-berlin${query}`);
});
app.get('/de/wohnungen-berlin-kaufen', (req, res) => {
  const query = req.originalUrl.includes('?') ? `?${req.originalUrl.split('?')[1]}` : '';
  return res.redirect(301, `/wohnungen-berlin-kaufen${query}`);
});
app.get('/de/wohnung-kaufen-charlottenburg', (req, res) => res.redirect(301, '/wohnung-kaufen-charlottenburg'));
app.get('/de/wohnung-kaufen-moabit', (req, res) => res.redirect(301, '/wohnung-kaufen-moabit'));
app.get('/de/wohnung-kaufen-friedrichshain-kreuzberg', (req, res) => res.redirect(301, '/wohnung-kaufen-friedrichshain-kreuzberg'));
app.get('/de/wohnung-kaufen-schoeneberg', (req, res) => res.redirect(301, '/wohnung-kaufen-schoeneberg'));
app.get('/de/wohnung-kaufen-prenzlauer-berg', (req, res) => res.redirect(301, '/wohnung-kaufen-prenzlauer-berg'));
app.get('/de/wohnung-kaufen-wedding', (req, res) => res.redirect(301, '/wohnung-kaufen-wedding'));
app.get('/de/wohnung-kaufen-tempelhof', (req, res) => res.redirect(301, '/wohnung-kaufen-tempelhof'));
app.get('/de/wohnung-kaufen-neukoelln', (req, res) => res.redirect(301, '/wohnung-kaufen-neukoelln'));
app.get('/de/wohnung-kaufen-reinickendorf', (req, res) => res.redirect(301, '/wohnung-kaufen-reinickendorf'));
app.get('/de/wohnung-kaufen-kreuzberg', (req, res) => res.redirect(301, '/wohnung-kaufen-kreuzberg'));
app.get('/de/wohnung-kaufen-spandau', (req, res) => res.redirect(301, '/wohnung-kaufen-spandau'));
app.get('/de/wohnung-kaufen-berlin-mitte', (req, res) => res.redirect(301, '/wohnung-kaufen-berlin-mitte'));
app.get('/de/wohnung-kaufen-pankow', (req, res) => res.redirect(301, '/wohnung-kaufen-pankow'));

// Dubai landing page
app.get('/immobilien-dubai-kaufen', propertyController.dubaiPropertiesPage);
app.get('/en/properties-for-sale-dubai', propertyController.dubaiPropertiesPage);
app.get('/villa-kaufen-dubai', propertyController.villaKaufenDubaiPageDe);
app.get('/properties-for-sale-dubai', (req, res) => res.redirect(301, '/en/properties-for-sale-dubai'));
app.get('/de/immobilien-dubai-kaufen', (req, res) => res.redirect(301, '/immobilien-dubai-kaufen'));
app.get('/de/villa-kaufen-dubai', (req, res) => res.redirect(301, '/villa-kaufen-dubai'));

// Cyprus landing page
app.get('/immobilien-zypern-kaufen', propertyController.cyprusPropertiesPage);
app.get('/en/properties-for-sale-cyprus', propertyController.cyprusPropertiesPage);
app.get('/en/villas-for-sale-cyprus', propertyController.villasForSaleCyprusPage);
app.get('/properties-for-sale-cyprus', (req, res) => res.redirect(301, '/en/properties-for-sale-cyprus'));
app.get('/de/immobilien-zypern-kaufen', (req, res) => res.redirect(301, '/immobilien-zypern-kaufen'));
app.get('/villas-for-sale-cyprus', (req, res) => res.redirect(301, '/en/villas-for-sale-cyprus'));

// Public & agent routes
app.use('/properties', propertyRoutes);

// SuperAdmin-only routes
app.use('/superadmin/dashboard/properties', adminPropertyRoutes);

// Alias admin create route so buttons like "/admin/properties/new" work
app.use('/admin/properties', propertyRoutes);

// In-memory cache for home page data (reduces HTML generation time for crawlers and repeat visits)
const HOME_PAGE_CACHE_TTL_MS = 60 * 1000; // 60 seconds
let homePageCache = { data: null, expires: 0 };
const HOME_BERLIN_NEIGHBORHOOD_CONTENT = {
  en: {
    'Mitte': {
      summary: 'Berlin\'s historic and business core with institutions, culture, and premium central addresses.',
      realEstate: 'Prime mix of renovated Altbau and high-spec new condominiums; high liquidity and persistent rental demand.'
    },
    'Friedrichshain-Kreuzberg': {
      summary: 'Creative, dense inner-city district known for riverside locations, gastronomy, and strong urban lifestyle appeal.',
      realEstate: 'Mix of classic stock and modern projects; tenant demand remains strong for well-connected micro-locations.'
    },
    'Neukolln': {
      summary: 'Diverse, fast-evolving south-central area with established local neighborhoods and active retail corridors.',
      realEstate: 'Wide price range with strong absorption in rental stock; selected pockets continue to upgrade in quality.'
    },
    'Charlottenburg-Wilmersdorf': {
      summary: 'Established West Berlin district with major shopping streets, parks, and long-term residential prestige.',
      realEstate: 'Large period apartments and quality post-war buildings support stable owner-occupier and premium rental demand.'
    },
    'Prenzlauer Berg': {
      summary: 'Family-oriented central neighborhood with cafes, schools, and highly walkable streets.',
      realEstate: 'Highly sought-after renovated period buildings; low vacancy and limited available inventory.'
    },
    'Pankow': {
      summary: 'Leafier northern area combining urban access with calmer residential pockets.',
      realEstate: 'Attractive for families and long-term owners, with a balance of existing stock and new developments.'
    },
    'Tempelhof': {
      summary: 'South-central district anchored by Tempelhofer Feld and strong transit links.',
      realEstate: 'Mostly mid-market apartments with practical layouts; valued for space, connectivity, and neighborhood services.'
    },
    'Reinickendorf': {
      summary: 'Northern district with green areas, lakes, and quieter residential streets.',
      realEstate: 'Generally more accessible entry points than central districts, with solid family-oriented demand.'
    },
    'Wedding (Gesundbrunnen)': {
      summary: 'Inner-north area with excellent rail access and a broad social and cultural mix.',
      realEstate: 'Diverse stock from classic buildings to newer infill projects; investors monitor ongoing neighborhood improvements.'
    },
    'Kreuzberg': {
      summary: 'Internationally known urban quarter with strong identity, nightlife, and canal-side micro-locations.',
      realEstate: 'High demand for compact units and renovated apartments keeps central submarkets highly competitive.'
    },
    'Moabit': {
      summary: 'Central district near government and waterfront areas, with mixed-use streets and active local commerce.',
      realEstate: 'Mixed building ages and gradual upgrades make it a target for buyers seeking central value potential.'
    },
    'Reinickendorf (Am Schafersee)': {
      summary: 'Residential pocket around Schafersee known for local calm and everyday amenities.',
      realEstate: 'Neighborhood apartments with strong end-user appeal for buyers prioritizing quiet living and transit access.'
    },
    'Schoneberg': {
      summary: 'Classic west-central area with elegant boulevards, cafes, and strong neighborhood identity.',
      realEstate: 'Altbau streets and established rental demand create resilient long-term residential performance.'
    },
    'Spandau': {
      summary: 'Western district with historic core, Havel waterfronts, and substantial newer residential quarters.',
      realEstate: 'Family-friendly pricing and ongoing development pipeline support both owner-occupier and investment demand.'
    }
  },
  de: {
    'Mitte': {
      summary: 'Historisches und wirtschaftliches Zentrum Berlins mit Institutionen, Kultur und zentralen Premiumlagen.',
      realEstate: 'Gefragter Mix aus sanierten Altbauten und hochwertigen Neubauwohnungen; hohe Marktliquiditaet und stabile Mietnachfrage.'
    },
    'Friedrichshain-Kreuzberg': {
      summary: 'Kreativer, dichter Innenstadtbezirk mit Spreelagen, Gastronomie und starkem urbanem Lifestyle.',
      realEstate: 'Mischung aus klassischem Bestand und modernen Projekten; in gut angebundenen Mikrolagen bleibt die Nachfrage hoch.'
    },
    'Neukolln': {
      summary: 'Vielfaeltiger, dynamischer Bezirk im Sueden der Innenstadt mit gewachsenen Kiezen und aktiven Einkaufsachsen.',
      realEstate: 'Breites Preisniveau mit starker Aufnahmefaehigkeit im Mietmarkt; ausgewaehlte Teilmaerkte werten sich weiter auf.'
    },
    'Charlottenburg-Wilmersdorf': {
      summary: 'Etablierter West-Berliner Bezirk mit grossen Einkaufsstrassen, Parks und langfristiger Wohnqualitaet.',
      realEstate: 'Grosszuegige Altbauwohnungen und solide Nachkriegsbestaende tragen eine stabile Eigennutzer- und Premium-Mietnachfrage.'
    },
    'Prenzlauer Berg': {
      summary: 'Familienorientierter Innenstadtteil mit Cafes, Schulen und hoher Aufenthaltsqualitaet.',
      realEstate: 'Sehr gefragte sanierte Altbauten; niedriger Leerstand und begrenztes verfuegbares Angebot.'
    },
    'Pankow': {
      summary: 'Gruener Norden mit guter Innenstadtanbindung und ruhigen Wohnlagen.',
      realEstate: 'Attraktiv fuer Familien und langfristige Eigennutzer, mit ausgewogener Kombination aus Bestand und Neubau.'
    },
    'Tempelhof': {
      summary: 'Sued-zentraler Bezirk rund um das Tempelhofer Feld mit guter Verkehrsanbindung.',
      realEstate: 'Ueberwiegend mittleres Preissegment mit funktionalen Grundrissen; gefragt wegen Platz, Infrastruktur und Alltagstauglichkeit.'
    },
    'Reinickendorf': {
      summary: 'Noerdlicher Bezirk mit viel Gruen, Seen und ruhigeren Wohnstrassen.',
      realEstate: 'Im Vergleich zu zentralen Lagen oft guenstigere Einstiege bei solider, familienorientierter Nachfrage.'
    },
    'Wedding (Gesundbrunnen)': {
      summary: 'Innerstaedtischer Nordbereich mit sehr guter Bahn-Anbindung und breiter sozialer Mischung.',
      realEstate: 'Vielfaeltiger Bestand von Altbau bis Nachverdichtung; Investoren beobachten die fortlaufende Quartiersentwicklung.'
    },
    'Kreuzberg': {
      summary: 'International bekanntes urbanes Viertel mit starker Identitaet, Ausgehkultur und Kanallagen.',
      realEstate: 'Hohe Nachfrage nach kompakten Einheiten und sanierten Wohnungen haelt zentrale Teillagen wettbewerbsintensiv.'
    },
    'Moabit': {
      summary: 'Zentraler Stadtteil nahe Regierungsviertel und Wasserlagen mit gemischter Nutzungsstruktur.',
      realEstate: 'Unterschiedliche Baualtersklassen und schrittweise Aufwertung machen den Teilmarkt fuer wertorientierte Kaeufer interessant.'
    },
    'Reinickendorf (Am Schafersee)': {
      summary: 'Wohngepraegte Lage rund um den Schafersee mit ruhigem Umfeld und guter Nahversorgung.',
      realEstate: 'Wohnungen mit starker Eigennutzer-Nachfrage bei Fokus auf ruhiges Wohnen und OePNV-Naehe.'
    },
    'Schoneberg': {
      summary: 'Klassischer west-zentraler Stadtteil mit eleganten Boulevards, Cafes und klarer Kiezidentitaet.',
      realEstate: 'Altbaustrassen und etablierte Mietnachfrage sorgen fuer robuste, langfristige Wohnmarktqualitaet.'
    },
    'Spandau': {
      summary: 'Westlicher Bezirk mit historischer Altstadt, Havel-Lagen und groesseren neuen Wohnquartieren.',
      realEstate: 'Familienfreundliche Preise und laufende Projektpipeline unterstuetzen Eigennutzer- und Investmentnachfrage.'
    }
  },
  es: {
    'Mitte': {
      summary: 'Centro historico y de negocios de Berlin, con instituciones, cultura y direcciones prime.',
      realEstate: 'Combinacion premium de Altbau renovado y obra nueva de alta calidad; gran liquidez y demanda de alquiler constante.'
    },
    'Friedrichshain-Kreuzberg': {
      summary: 'Distrito centrico, creativo y denso, con zonas junto al rio y fuerte atractivo de estilo de vida urbano.',
      realEstate: 'Mezcla de parque residencial clasico y proyectos modernos; la demanda de inquilinos sigue siendo muy solida.'
    },
    'Neukolln': {
      summary: 'Zona diversa y en rapida evolucion al sur del centro, con barrios consolidados y ejes comerciales activos.',
      realEstate: 'Amplio rango de precios y alta absorcion en alquiler; algunas microzonas continuan mejorando su calidad.'
    },
    'Charlottenburg-Wilmersdorf': {
      summary: 'Distrito consolidado del oeste con avenidas comerciales, parques y prestigio residencial sostenido.',
      realEstate: 'Apartamentos amplios de epoca y edificios de posguerra de calidad sostienen demanda estable de compra y alquiler premium.'
    },
    'Prenzlauer Berg': {
      summary: 'Barrio centrico orientado a familias, con cafes, colegios y calles muy caminables.',
      realEstate: 'Edificios de epoca renovados muy demandados; baja vacancia y oferta disponible limitada.'
    },
    'Pankow': {
      summary: 'Area norte mas verde que combina acceso urbano con zonas residenciales tranquilas.',
      realEstate: 'Atractiva para familias y compradores de largo plazo, con equilibrio entre stock existente y nuevos desarrollos.'
    },
    'Tempelhof': {
      summary: 'Distrito centro-sur articulado por Tempelhofer Feld y buenas conexiones de transporte.',
      realEstate: 'Principalmente apartamentos de segmento medio con distribuciones funcionales; valorado por espacio y conectividad.'
    },
    'Reinickendorf': {
      summary: 'Distrito del norte con zonas verdes, lagos y calles residenciales mas calmadas.',
      realEstate: 'Suele ofrecer puntos de entrada mas accesibles que areas centricas, con demanda solida de perfil familiar.'
    },
    'Wedding (Gesundbrunnen)': {
      summary: 'Area interior del norte con excelente conexion ferroviaria y mezcla social y cultural amplia.',
      realEstate: 'Parque inmobiliario diverso, desde edificios clasicos hasta proyectos de relleno; se sigue de cerca su mejora urbana.'
    },
    'Kreuzberg': {
      summary: 'Barrio urbano de fama internacional, con identidad fuerte, vida nocturna y microzonas junto al canal.',
      realEstate: 'La alta demanda de unidades compactas y pisos renovados mantiene estos submercados muy competitivos.'
    },
    'Moabit': {
      summary: 'Distrito central cerca del gobierno y del agua, con calles de uso mixto y comercio local activo.',
      realEstate: 'Edificios de distintas epocas y mejora gradual lo vuelven atractivo para compradores que buscan valor en zona central.'
    },
    'Reinickendorf (Am Schafersee)': {
      summary: 'Microzona residencial alrededor de Schafersee, conocida por su ambiente tranquilo y servicios cotidianos.',
      realEstate: 'Apartamentos con fuerte atractivo para usuario final que prioriza tranquilidad y buen acceso al transporte publico.'
    },
    'Schoneberg': {
      summary: 'Zona clasica del oeste-centro con bulevares elegantes, cafes y fuerte identidad de barrio.',
      realEstate: 'Calles de Altbau y demanda consolidada de alquiler ofrecen un desempeno residencial resiliente a largo plazo.'
    },
    'Spandau': {
      summary: 'Distrito occidental con casco historico, frentes de agua en el Havel y nuevos barrios residenciales.',
      realEstate: 'Precios mas familiares y pipeline de desarrollo activo respaldan demanda tanto de vivienda propia como de inversion.'
    }
  }
};

const BERLIN_DISTRICT_LANDING_PATHS_DE = buildHomeDistrictPaths('de');
const BERLIN_DISTRICT_LANDING_PATHS_EN = buildHomeDistrictPaths('en');

const HOME_DUBAI_NEIGHBORHOOD_CONTENT = {
  en: {
    'Dubai Marina': {
      summary: 'High-density waterfront district with strong lifestyle appeal, walkability, and year-round rental demand.',
      realEstate: 'Apartment-led submarket with high transaction turnover and strong demand from both owner-occupiers and investors.'
    },
    'Downtown Dubai': {
      summary: 'Prime central district around Burj Khalifa and Dubai Mall, with strong connectivity and premium positioning.',
      realEstate: 'Premium pricing, deep end-user demand, and resilient liquidity in both resale and rental segments.'
    },
    'Business Bay': {
      summary: 'Mixed-use extension of Downtown with fast-growing residential stock and proximity to major employment hubs.',
      realEstate: 'Active apartment market with broad demand and consistent rental absorption.'
    },
    'Palm Jumeirah': {
      summary: 'Iconic waterfront enclave with beach access and strong international buyer profile.',
      realEstate: 'Ultra-prime villas and premium apartments with limited coastal supply dynamics.'
    },
    'Jumeirah Village Circle': {
      summary: 'Large master-planned residential area with family-oriented amenities and improving connectivity.',
      realEstate: 'Mid-market apartment focus with strong off-plan activity and attractive yield-oriented demand.'
    },
    'JVC': {
      summary: 'Large master-planned residential area with family-oriented amenities and improving connectivity.',
      realEstate: 'Mid-market apartment focus with strong off-plan activity and attractive yield-oriented demand.'
    },
    'Jumeirah Lake Towers': {
      summary: 'Clustered towers around lakes opposite Marina, with mixed residential and office demand.',
      realEstate: 'Broad apartment stock at competitive price points relative to adjacent prime waterfront districts.'
    },
    'JLT': {
      summary: 'Clustered towers around lakes opposite Marina, with mixed residential and office demand.',
      realEstate: 'Broad apartment stock at competitive price points relative to adjacent prime waterfront districts.'
    },
    'Dubai Hills Estate': {
      summary: 'Master community centered on parks and golf, between Downtown and Marina corridors.',
      realEstate: 'Growing supply of villas and apartments with strong end-user demand.'
    }
  },
  de: {
    'Dubai Marina': {
      summary: 'Dichter Waterfront-Stadtteil mit hoher Lebensqualitaet und ganzjaehriger Mietnachfrage.',
      realEstate: 'Apartmentgepraegter Teilmarkt mit hoher Umschlaghaeufigkeit und stabiler Nachfrage.'
    },
    'Downtown Dubai': {
      summary: 'Prime-Citylage rund um Burj Khalifa und Dubai Mall mit starker urbaner Anbindung.',
      realEstate: 'Premiumpreise und tiefe Eigennutzer-Nachfrage stuetzen langfristig die Werte.'
    },
    'Business Bay': {
      summary: 'Mixed-Use-Erweiterung von Downtown mit dynamischer Wohnentwicklung.',
      realEstate: 'Aktiver Apartmentmarkt mit konstanter Nachfrage in Kauf und Miete.'
    },
    'Palm Jumeirah': {
      summary: 'Ikonische Kuestenlage mit Strandzugang und internationalem Luxusprofil.',
      realEstate: 'Ultra-Prime-Villen und hochwertige Apartments mit begrenztem Waterfront-Angebot.'
    },
    'Jumeirah Village Circle': {
      summary: 'Grosse Master-Community mit familienorientierter Infrastruktur und guter Erreichbarkeit.',
      realEstate: 'Mid-Market-Apartments mit hoher Off-Plan-Aktivitaet und attraktiven Renditeprofilen.'
    },
    'JVC': {
      summary: 'Grosse Master-Community mit familienorientierter Infrastruktur und guter Erreichbarkeit.',
      realEstate: 'Mid-Market-Apartments mit hoher Off-Plan-Aktivitaet und attraktiven Renditeprofilen.'
    },
    'Jumeirah Lake Towers': {
      summary: 'Turmcluster rund um Seen gegenueber der Marina mit gemischter Nutzung.',
      realEstate: 'Breiter Apartmentbestand mit wettbewerbsfaehigen Preisen gegenueber Prime-Wasserlagen.'
    },
    'JLT': {
      summary: 'Turmcluster rund um Seen gegenueber der Marina mit gemischter Nutzung.',
      realEstate: 'Breiter Apartmentbestand mit wettbewerbsfaehigen Preisen gegenueber Prime-Wasserlagen.'
    },
    'Dubai Hills Estate': {
      summary: 'Master-Community mit Parks und Golf zwischen Downtown und Marina.',
      realEstate: 'Wachsende Angebotsbasis bei Villen und Apartments mit starker Endnutzer-Nachfrage.'
    }
  },
  es: {
    'Dubai Marina': {
      summary: 'Distrito frente al mar con alta densidad, estilo de vida urbano y demanda de alquiler todo el ano.',
      realEstate: 'Submercado dominado por apartamentos, con alta liquidez y rotacion transaccional.'
    },
    'Downtown Dubai': {
      summary: 'Zona prime central alrededor del Burj Khalifa y Dubai Mall, con maxima conectividad.',
      realEstate: 'Precios premium y demanda profunda de compradores finales e inversores.'
    },
    'Business Bay': {
      summary: 'Extension mixta de Downtown con crecimiento residencial acelerado.',
      realEstate: 'Mercado de apartamentos muy activo, con absorcion estable en venta y renta.'
    },
    'Palm Jumeirah': {
      summary: 'Enclave costero iconico con acceso a playa y fuerte traccion internacional.',
      realEstate: 'Villas ultra-prime y apartamentos premium con oferta waterfront limitada.'
    },
    'Jumeirah Village Circle': {
      summary: 'Gran comunidad planificada orientada a familias, con servicios y conectividad en mejora.',
      realEstate: 'Foco mid-market en apartamentos, con fuerte actividad off-plan y demanda por rendimiento.'
    },
    'JVC': {
      summary: 'Gran comunidad planificada orientada a familias, con servicios y conectividad en mejora.',
      realEstate: 'Foco mid-market en apartamentos, con fuerte actividad off-plan y demanda por rendimiento.'
    },
    'Jumeirah Lake Towers': {
      summary: 'Conjunto de torres alrededor de lagos frente a Marina, con uso mixto residencial y oficinas.',
      realEstate: 'Amplio stock de apartamentos con precios competitivos frente a zonas mas prime.'
    },
    'JLT': {
      summary: 'Conjunto de torres alrededor de lagos frente a Marina, con uso mixto residencial y oficinas.',
      realEstate: 'Amplio stock de apartamentos con precios competitivos frente a zonas mas prime.'
    },
    'Dubai Hills Estate': {
      summary: 'Comunidad maestra con parques y golf, entre los corredores de Downtown y Marina.',
      realEstate: 'Oferta creciente de villas y apartamentos con fuerte demanda de usuario final.'
    }
  }
};

const HOME_PAPHOS_NEIGHBORHOOD_CONTENT = {
  en: {
    'Kato Paphos': {
      summary: 'Coastal core of Paphos with promenade access, hospitality infrastructure, and year-round international demand.',
      realEstate: 'Strong apartment concentration and stable holiday-rental profile, with resilient buyer interest.'
    },
    'Tombs of the Kings': {
      summary: 'Popular west-coast zone near beach corridors and daily amenities, favored by international residents.',
      realEstate: 'Apartment-led stock with active resale market and broad international buyer base.'
    },
    'Universal': {
      summary: 'Established residential quarter close to central Paphos and seafront areas.',
      realEstate: 'Mix of apartments and townhouse-style communities with balanced price-location dynamics.'
    },
    'Chloraka': {
      summary: 'Coastal suburban belt between central Paphos and Coral Bay.',
      realEstate: 'Diverse inventory from low-rise apartments to villas, with steady owner-occupier and second-home demand.'
    },
    'Geroskipou': {
      summary: 'Municipality east of central Paphos with growing residential footprint and local services.',
      realEstate: 'Balanced market of apartments and detached homes, attractive for long-term residents and relocation buyers.'
    },
    'Yeroskipou': {
      summary: 'Municipality east of central Paphos with growing residential footprint and local services.',
      realEstate: 'Balanced market of apartments and detached homes, attractive for long-term residents and relocation buyers.'
    },
    'Peyia': {
      summary: 'Hillside municipality north-west of Paphos with sea-view housing and Coral Bay proximity.',
      realEstate: 'Villa-led segment with strong second-home demand in view-oriented micro-locations.'
    },
    'Coral Bay': {
      summary: 'Prime beachfront leisure area with strong tourism profile.',
      realEstate: 'Coastal villas and holiday apartments with premium seasonal demand and stable international interest.'
    }
  },
  de: {
    'Kato Paphos': {
      summary: 'Kuestennaher Kernbereich von Paphos mit Promenade und touristischer Infrastruktur.',
      realEstate: 'Hoher Apartmentanteil mit robuster Nachfrage im Ferien- und Langzeitvermietungssegment.'
    },
    'Tombs of the Kings': {
      summary: 'Beliebte Kuestenlage nahe Strand und Nahversorgung, gefragt bei internationalen Kaeufern.',
      realEstate: 'Apartmentlastiger Bestand mit aktivem Wiederverkaufsmarkt.'
    },
    'Universal': {
      summary: 'Etabliertes Wohnquartier nahe Zentrum und Kueste von Paphos.',
      realEstate: 'Mischung aus Apartments und Townhouse-Anlagen mit gutem Preis-Lage-Verhaeltnis.'
    },
    'Chloraka': {
      summary: 'Kuestennahe Vorstadt zwischen Paphos Zentrum und Coral Bay.',
      realEstate: 'Diverses Angebot von Apartments bis Villen, mit stabiler Eigennutzer- und Zweitwohnsitznachfrage.'
    },
    'Geroskipou': {
      summary: 'Gemeinde oestlich von Paphos mit wachsender Wohnstruktur und lokaler Infrastruktur.',
      realEstate: 'Ausgewogener Markt aus Apartments und Einfamilienhaeusern.'
    },
    'Yeroskipou': {
      summary: 'Gemeinde oestlich von Paphos mit wachsender Wohnstruktur und lokaler Infrastruktur.',
      realEstate: 'Ausgewogener Markt aus Apartments und Einfamilienhaeusern.'
    },
    'Peyia': {
      summary: 'Huegellage nordwestlich von Paphos mit Meerblick und Naehe zu Coral Bay.',
      realEstate: 'Villenorientierter Teilmarkt mit starker Zweitwohnsitznachfrage.'
    },
    'Coral Bay': {
      summary: 'Strandnahe Prime-Lage mit ausgepraegtem Tourismusprofil.',
      realEstate: 'Kuestenvillen und Ferienapartments mit stabiler internationaler Nachfrage.'
    }
  },
  es: {
    'Kato Paphos': {
      summary: 'Nucleo costero de Pafos con paseo maritimo e infraestructura turistica consolidada.',
      realEstate: 'Alta concentracion de apartamentos y demanda estable en alquiler vacacional y residencial.'
    },
    'Tombs of the Kings': {
      summary: 'Zona costera popular cerca de playa y servicios cotidianos, muy demandada por compradores internacionales.',
      realEstate: 'Stock mayoritario de apartamentos con mercado de reventa activo.'
    },
    'Universal': {
      summary: 'Barrio residencial consolidado cerca del centro de Pafos y la costa.',
      realEstate: 'Mezcla de apartamentos y complejos tipo townhouse con equilibrio precio-ubicacion.'
    },
    'Chloraka': {
      summary: 'Franja suburbana costera entre el centro de Pafos y Coral Bay.',
      realEstate: 'Oferta diversa de apartamentos y villas con demanda estable de residencia habitual y segunda vivienda.'
    },
    'Geroskipou': {
      summary: 'Municipio al este de Pafos con crecimiento residencial y servicios locales.',
      realEstate: 'Mercado equilibrado de apartamentos y viviendas unifamiliares.'
    },
    'Yeroskipou': {
      summary: 'Municipio al este de Pafos con crecimiento residencial y servicios locales.',
      realEstate: 'Mercado equilibrado de apartamentos y viviendas unifamiliares.'
    },
    'Peyia': {
      summary: 'Municipio en ladera al noroeste de Pafos, con vistas al mar y cercania a Coral Bay.',
      realEstate: 'Segmento orientado a villas con fuerte traccion en segunda residencia internacional.'
    },
    'Coral Bay': {
      summary: 'Zona prime de playa con fuerte componente turistico y de ocio.',
      realEstate: 'Villas costeras y apartamentos vacacionales con demanda internacional sostenida.'
    }
  }
};

function normalizeNeighborhoodKey(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '');
}

function getHomePageData() {
  if (homePageCache.data && Date.now() < homePageCache.expires) {
    return homePageCache.data;
  }
  return null;
}

function setHomePageData(data) {
  homePageCache = { data, expires: Date.now() + HOME_PAGE_CACHE_TTL_MS };
}

// Shared home page render logic (optimized: cached development rows + featured query)
async function renderHomePage(req, res, langPath, next) {
  try {
    const lang = (res.locals && res.locals.lang) ? res.locals.lang : (req.cookies && req.cookies.lang) ? req.cookies.lang : 'en';
    const neighborhoodCounts = await getNeighborhoodCountMap(locations);

    let newDevelopmentRows = null;
    let featuredProperties = null;

    const cached = getHomePageData();
    if (cached) {
      newDevelopmentRows = cached.newDevelopmentRows;
    } else {
      const regionDefs = [
        { key: 'germany', country: 'Germany', city: 'Berlin' }
      ];
      const regionQueries = regionDefs.map(r => query(`
        SELECT id, title, title_i18n, slug, country, city, neighborhood, photos,
               min_price, min_unit_size, max_unit_size, total_units, unit_types, completion_date
          FROM projects
         WHERE status = 'active'
           AND country = $1
           AND ($2::text IS NULL OR city = $2)
         ORDER BY (
           SELECT COUNT(*)
             FROM analytics_events ae
            WHERE ae.event_type = 'project_view'
              AND ae.entity_type = 'project'
              AND ae.entity_id = projects.id
         ) DESC,
         created_at DESC, id DESC
         LIMIT 3
      `, [r.country, r.city]));
      const regionResults = await Promise.all(regionQueries);
      const translateLocation = res.locals.translateLocation;
      newDevelopmentRows = regionDefs.map((region, idx) => {
        const rows = (regionResults[idx] && regionResults[idx].rows) ? regionResults[idx].rows : [];
        const cards = rows.map(p => {
          const titleI18n = p.title_i18n && typeof p.title_i18n === 'object' ? p.title_i18n : null;
          const title = (titleI18n && (titleI18n[lang] || titleI18n.en)) || p.title || '';
          const arr = Array.isArray(p.photos) ? p.photos : (p.photos ? [p.photos] : []);
          const photos = arr.map(ph => {
            if (!ph) return ph;
            const s = String(ph);
            if (s.startsWith('/uploads/') || s.startsWith('http')) return s;
            return `/uploads/projects/${p.id}/${s}`;
          });
          const cityTr = translateLocation && typeof translateLocation === 'function' ? translateLocation('city', p.city || '') : (p.city || '');
          const countryTr = translateLocation && typeof translateLocation === 'function' ? translateLocation('country', p.country || '') : (p.country || '');
          let completionDisplay = '';
          try {
            if (p.completion_date) {
              const dt = new Date(p.completion_date);
              if (!Number.isNaN(dt.getTime())) {
                const locale = lang === 'de' ? 'de-DE' : (lang === 'es' ? 'es-ES' : 'en-US');
                completionDisplay = new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric' }).format(dt);
              } else {
                completionDisplay = String(p.completion_date);
              }
            }
          } catch (_) { completionDisplay = p.completion_date ? String(p.completion_date) : ''; }
          return {
            id: p.id,
            slug: p.slug,
            title,
            city: p.city,
            country: p.country,
            locationDisplay: [cityTr, countryTr].filter(Boolean).join(', '),
            photo: photos[0] || '/img/property-placeholder.jpg',
            min_price: p.min_price,
            min_unit_size: p.min_unit_size,
            max_unit_size: p.max_unit_size,
            total_units: p.total_units,
            unit_types: Array.isArray(p.unit_types) ? p.unit_types : (p.unit_types ? [p.unit_types] : []),
            completion_date: p.completion_date,
            completionDisplay
          };
        });
        return { key: region.key, cards };
      });

      setHomePageData({ newDevelopmentRows });
    }

    // Featured properties (server-rendered for correct i18n of location and CTA)
    try {
      const featSql = `
        SELECT p.id, p.title, p.title_i18n, p.slug, p.country, p.city, p.neighborhood,
               p.price, p.photos, p.type, p.rooms, p.bathrooms,
               CASE WHEN p.type = 'Apartment' THEN p.apartment_size
                    WHEN p.type IN ('House', 'Villa') THEN p.living_space
                    WHEN p.type = 'Land' THEN p.land_size ELSE NULL END as size,
               COALESCE(ps.views, 0) AS views
          FROM properties p
          LEFT JOIN property_stats ps ON ps.property_id = p.id
         WHERE p.slug IS NOT NULL
           AND p.country = 'Germany'
           AND p.city = 'Berlin'
           AND p.type = 'Apartment'
         ORDER BY COALESCE(ps.views, 0) DESC, p.created_at DESC
         LIMIT 9
      `;
      const { rows: featRows } = await query(featSql);
      if (featRows && featRows.length >= 1) {
        const translateLocation = res.locals.translateLocation;
        featuredProperties = featRows.map(p => {
          const titleI18n = p.title_i18n && typeof p.title_i18n === 'object' ? p.title_i18n : null;
          const title = (titleI18n && (titleI18n[lang] || titleI18n.en)) || p.title || '';
          const photos = Array.isArray(p.photos) ? p.photos : (p.photos ? [p.photos] : []);
          const cityTr = translateLocation && typeof translateLocation === 'function' ? translateLocation('city', p.city || '') : (p.city || '');
          const countryTr = translateLocation && typeof translateLocation === 'function' ? translateLocation('country', p.country || '') : (p.country || '');
          const locationDisplay = [cityTr, countryTr].filter(Boolean).join(', ') || ((p.city || '') + ', ' + (p.country || ''));
          return {
            id: p.id,
            title,
            slug: p.slug,
            country: p.country,
            city: p.city,
            locationDisplay,
            neighborhood: p.neighborhood,
            price: p.price,
            photos,
            type: p.type,
            rooms: p.rooms,
            bathrooms: p.bathrooms,
            size: p.size
          };
        });
      }
    } catch (_) { /* non-fatal */ }

    let featuredRentals = [];
    try {
      const FurnishedRental = require('./models/FurnishedRental');
      const rentRows = await FurnishedRental.publishedForHome(9);
      featuredRentals = (rentRows || []).map((rental) => {
        const titleI18n = rental.title_i18n && typeof rental.title_i18n === 'object' ? rental.title_i18n : null;
        const title = (titleI18n && (titleI18n[lang] || titleI18n.en)) || rental.title || '';
        const photos = Array.isArray(rental.photos) ? rental.photos : (rental.photos ? [rental.photos] : []);
        const slugI18n = rental.slug_i18n && typeof rental.slug_i18n === 'object' ? rental.slug_i18n : {};
        const enSlug = slugI18n.en || '';
        const href = lang === 'en'
          ? (enSlug ? `/en/furnished-apartment/${enSlug}` : '')
          : (rental.slug ? `/moeblierte-wohnung/${rental.slug}` : '');
        const rent = Number(rental.monthly_rent);
        const size = rental.size_sqm == null || rental.size_sqm === '' ? null : Number(rental.size_sqm);
        const rooms = rental.rooms == null || rental.rooms === '' ? null : Number(rental.rooms);
        const minStay = rental.min_stay_months == null ? null : Number(rental.min_stay_months);
        const maxStay = rental.max_stay_months == null ? null : Number(rental.max_stay_months);
        let stayLabel = '';
        if (lang === 'en') {
          if (minStay && maxStay) stayLabel = `${minStay}–${maxStay} months`;
          else if (minStay) stayLabel = minStay === 1 ? 'From 1 month' : `From ${minStay} months`;
          else if (maxStay) stayLabel = maxStay === 1 ? 'Up to 1 month' : `Up to ${maxStay} months`;
        } else if (minStay && maxStay) stayLabel = `${minStay}–${maxStay} Monate`;
        else if (minStay) stayLabel = minStay === 1 ? 'Ab 1 Monat' : `Ab ${minStay} Monaten`;
        else if (maxStay) stayLabel = maxStay === 1 ? 'Bis 1 Monat' : `Bis ${maxStay} Monate`;
        const place = rental.neighborhood || (lang === 'en' ? 'Berlin' : 'Berlin');
        return {
          id: rental.id,
          title,
          href,
          photo: photos[0] || '/img/property-placeholder.jpg',
          priceText: Number.isFinite(rent) && rent > 0 ? `€${rent.toLocaleString('en-US')}` : '',
          location: rental.neighborhood ? `${rental.neighborhood}, Berlin` : place,
          size: size == null || Number.isNaN(size) ? '' : String(size),
          rooms: rooms == null || Number.isNaN(rooms) ? null : rooms,
          stayLabel
        };
      }).filter((rental) => rental.href);
    } catch (_) { /* non-fatal */ }

    const baseUrl = res.locals.baseUrl;
    const canonicalUrl = `${baseUrl}${langPath}`;
    const hreflangAlternates = {
      'en': `${baseUrl}/en`,
      'de': `${baseUrl}/`
    };
    const homeTitles = {
      en: 'Sweet Home Berlin | Properties and New Developments in Berlin',
      de: 'Sweet Home Berlin | Immobilien und Neubauprojekte in Berlin',
      es: 'Sweet Home Berlin | Inmuebles y nuevos desarrollos en Berlín'
    };
    const pageTitle = homeTitles[lang] || homeTitles.en;
    const t = res.locals.t;
    const learnMoreText = t && typeof t === 'function' ? t('common.learnMore', 'Learn more') : 'Learn more';
    const translateLocation = res.locals.translateLocation;
    const locationLabel = (type, value) => (
      translateLocation && typeof translateLocation === 'function'
        ? translateLocation(type, value || '')
        : (value || '')
    );
    const defaultSummary = (
      lang === 'de'
        ? 'Etablierte Wohnlage mit guter Anbindung und lokaler Infrastruktur.'
        : lang === 'es'
          ? 'Zona residencial consolidada con buena conectividad y servicios locales.'
          : 'Established residential area with strong connectivity and local amenities.'
    );
    const defaultRealEstate = (
      lang === 'de'
        ? 'Ausgewogener Wohnungsmarkt mit stabiler Nachfrage von Eigennutzern und Investoren.'
        : lang === 'es'
          ? 'Mercado residencial equilibrado con demanda estable de compradores finales e inversores.'
          : 'Balanced residential market with stable demand from both owner-occupiers and investors.'
    );
    const mapGuideNeighborhoods = (country, city, contentByLang) => {
      const names = ((((locations || {})[country] || {})[city]) && Array.isArray((locations || {})[country][city]))
        ? (locations || {})[country][city]
        : [];
      const filteredNames = (country === 'Germany' && city === 'Berlin')
        ? names.filter((name) => normalizeNeighborhoodKey(name) !== 'reinickendorfamschafersee')
        : names;
      const selected = contentByLang[lang] || contentByLang.en || {};
      const fallback = contentByLang.en || {};
      const selectedNormalized = Object.entries(selected).reduce((acc, [key, val]) => {
        acc[normalizeNeighborhoodKey(key)] = val;
        return acc;
      }, {});
      const fallbackNormalized = Object.entries(fallback).reduce((acc, [key, val]) => {
        acc[normalizeNeighborhoodKey(key)] = val;
        return acc;
      }, {});
      const berlinHubPath = lang === 'de'
        ? '/wohnungen-berlin-kaufen'
        : '/en/properties-for-sale-berlin';
      return filteredNames.map((name) => {
        const normalized = normalizeNeighborhoodKey(name);
        const item = selected[name]
          || selectedNormalized[normalized]
          || fallback[name]
          || fallbackNormalized[normalized]
          || {};
        return {
          name,
          summary: item.summary || defaultSummary,
          realEstate: item.realEstate || defaultRealEstate,
          href: country === 'Germany' && city === 'Berlin'
            ? ((lang === 'en' ? BERLIN_DISTRICT_LANDING_PATHS_EN : BERLIN_DISTRICT_LANDING_PATHS_DE)[normalized] || berlinHubPath)
            : null
        };
      });
    };
    const homeNeighborhoodGuides = [
      {
        id: 'berlin',
        country: 'Germany',
        city: 'Berlin',
        cityLabel: locationLabel('city', 'Berlin'),
        countryLabel: locationLabel('country', 'Germany'),
        neighborhoods: mapGuideNeighborhoods('Germany', 'Berlin', HOME_BERLIN_NEIGHBORHOOD_CONTENT)
      }
    ].filter((guide) => Array.isArray(guide.neighborhoods) && guide.neighborhoods.length > 0);

    res.render('home', {
      title: pageTitle,
      user: req.session.user || null,
      locations,
      neighborhoodCounts,
      newDevelopmentRows,
      homeNeighborhoodGuides,
      featuredProperties,
      featuredRentals,
      learnMoreText,
      berlinLandingPath: lang === 'de'
        ? '/wohnungen-berlin-kaufen'
        : '/en/properties-for-sale-berlin',
      rentalCataloguePath: lang === 'de'
        ? '/moeblierte-wohnungen-berlin'
        : '/en/furnished-apartments-berlin',
      canonicalUrl,
      hreflangAlternates,
      headPartial: '../partials/seo/home-head',
      pageMetaDescription: (t && typeof t === 'function')
        ? t('home.metaDescription', 'Sweet Home Berlin: selected apartments and new developments in Berlin, with personal guidance for owner-occupiers and international investors.')
        : 'Sweet Home Berlin: selected apartments and new developments in Berlin, with personal guidance for owner-occupiers and international investors.'
    });
  } catch (e) { next(e); }
}

// Home page: / (German default), /en, /es (i18n reads lang from path)
app.get('/', (req, res, next) => renderHomePage(req, res, '/', next));
app.get('/en', (req, res, next) => renderHomePage(req, res, '/en', next));
// Locale-prefixed public routes: /en/* (Spanish /es removed — 301 to DE)
app.use('/en', createLocaleRouter(renderHomePage));

// Staff convenience entry — bookmarkable
app.get('/admin', (req, res) => {
  const u = req.session.user;
  if (u && u.role === 'SuperAdmin') return res.redirect('/superadmin/dashboard');
  if (u && u.role === 'Admin') return res.redirect('/admin/dashboard');
  return res.redirect('/auth/login');
});

// German and English calculator pages. English slugs are the keyword URLs from Adi, October 2026.
const { TRANSFER_TAX_RATES } = require('./config/transferTaxRates');
const CALCULATOR_PAGES = {
  mortgage: {
    de: {
      path: '/hypothekenrechner',
      title: 'Hypothekenrechner: monatliche Rate',
      description: 'Im Beispiel: 350.000 Euro, 70.000 Euro Eigenkapital, 4,50 % und 30 Jahre, rund 1.419 Euro im Monat. Ohne Kaufnebenkosten.'
    },
    en: {
      path: '/en/mortgage-calculator-germany',
      title: 'Mortgage Calculator Germany: Monthly Payment and Costs',
      description: 'Sample: €350,000 price, €70,000 down, 4.50% and 30 years, about €1,419 a month. Purchase costs are not included.'
    }
  },
  costs: {
    de: {
      path: '/kaufnebenkosten-rechner',
      title: 'Kaufnebenkosten-Rechner',
      description: 'Berlin: 6 % Grunderwerbsteuer. Bei 400.000 Euro sind das 24.000 Euro, plus Notar und Grundbuch.'
    },
    en: {
      path: '/en/property-purchase-costs-calculator-germany',
      title: 'Property Purchase Costs Calculator for Germany',
      description: 'Berlin transfer tax is 6%. On €400,000 that is €24,000, before notary and land registry.'
    }
  },
  yield: {
    de: {
      path: '/mietrendite-rechner',
      title: 'Mietrendite-Rechner: brutto und netto',
      description: 'Im Beispiel werden aus 4,0 % brutto rund 2,9 % netto. Der Rechner nutzt Kaltmiete, Kaufpreis und Kaufnebenkosten.'
    },
    en: {
      path: '/en/rental-yield-calculator-germany',
      title: 'Rental Yield Calculator Germany: Gross and Net',
      description: 'The sample turns 4.0% gross into about 2.9% net. It uses cold rent, price, and purchase costs.'
    }
  }
};

function renderCalculator(res, spec, pair) {
  const base = res.locals.baseUrl;
  const deUrl = `${base}${pair.de.path}`;
  const enUrl = `${base}${pair.en.path}`;
  res.locals.localeAlternatePaths = { de: pair.de.path, en: pair.en.path };
  res.locals.localeAlternateUrls = { de: deUrl, en: enUrl };
  res.render('calculators/page', {
    title: spec.title,
    calculatorId: spec.id,
    calcLang: spec.lang,
    pageMetaDescription: spec.description,
    canonicalUrl: `${base}${spec.path}`,
    hreflangAlternates: { de: deUrl, en: enUrl },
    transferTaxRates: TRANSFER_TAX_RATES,
    useMainContainer: false,
    headPartial: '../partials/seo/calculator-head'
  });
}

Object.entries(CALCULATOR_PAGES).forEach(([id, pair]) => {
  ['de', 'en'].forEach((lang) => {
    const spec = Object.assign({ id, lang }, pair[lang]);
    app.get(spec.path, (req, res) => renderCalculator(res, spec, pair));
  });
});

function redirectWithQuery(req, res, target) {
  const query = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
  return res.redirect(301, target + query);
}

app.get('/furnished-apartments-berlin', (req, res) => redirectWithQuery(req, res, '/moeblierte-wohnungen-berlin'));
app.get('/en/moeblierte-wohnungen-berlin', (req, res) => redirectWithQuery(req, res, '/en/furnished-apartments-berlin'));
app.get('/moeblierte-wohnungen-berlin', rentalController.catalogue);
app.get('/en/furnished-apartments-berlin', rentalController.catalogue);

const { recaptchaRequired } = require('./middleware/recaptcha');
const rentalInquiryLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false
});
const rentalRecaptchaMinScore = (() => {
  const value = parseFloat(process.env.RECAPTCHA_MIN_SCORE || '0.5');
  return Number.isFinite(value) ? value : 0.5;
})();
function rentalInquiry(req, res, next) {
  return rentalInquiryLimiter(req, res, (limitErr) => {
    if (limitErr) return next(limitErr);
    return recaptchaRequired(rentalRecaptchaMinScore)(req, res, next);
  });
}
app.get('/furnished-apartment/:slug', (req, res, next) => {
  req.apartmentTargetLang = 'de';
  return rentalController.apartmentRedirect(req, res, next);
});
app.get('/en/moeblierte-wohnung/:slug', (req, res, next) => {
  req.apartmentTargetLang = 'en';
  return rentalController.apartmentRedirect(req, res, next);
});
app.get('/moeblierte-wohnung/:slug', rentalController.apartment);
app.get('/en/furnished-apartment/:slug', rentalController.apartment);
app.post('/moeblierte-wohnung/:slug', rentalInquiry, rentalController.inquire);
app.post('/en/furnished-apartment/:slug', rentalInquiry, rentalController.inquire);

// Services page
app.get('/services', (req, res) => {
  const baseUrl = res.locals.baseUrl;
  const canonicalUrl = `${baseUrl}/services`;
  const title = (res.locals.t && typeof res.locals.t === 'function') ? res.locals.t('nav.services', 'Services') : 'Services';
  res.render('services', {
    title,
    useMainContainer: false,
    canonicalUrl
  });
});

// Owners landing page (public)
app.get('/owners', async (req, res, next) => {
  try {
    const { rows } = await query(`
      SELECT id, title, slug, city, neighborhood, country, photos, sold_at
        FROM properties
       WHERE sold = true AND sold_at IS NOT NULL
       ORDER BY sold_at DESC
       LIMIT 5
    `);
    const properties = rows.map(p => ({
      ...p,
      photos: Array.isArray(p.photos) ? p.photos : (p.photos ? [p.photos] : [])
    }));
    const baseUrl = res.locals.baseUrl;
    res.render('owners', {
      title: (res.locals.t && typeof res.locals.t === 'function') ? res.locals.t('nav.owners', 'For Sellers') : 'For Sellers',
      useMainContainer: false,
      soldProperties: properties,
      canonicalUrl: `${baseUrl}/owners`
    });
  } catch (e) { next(e); }
});

// robots.txt
// Dynamic icon theme CSS endpoint - generates CSS based on active theme
app.get('/css/icon-theme.css', (req, res) => {
  try {
    const iconPathFunc = iconThemes.getIconPath;
    const bedPath = iconPathFunc('bed');
    const bathPath = iconPathFunc('bath');
    const sizePath = iconPathFunc('size');
    const locationPath = iconPathFunc('location');
    const propertyTypePath = iconPathFunc('propertyType');
    const occupancyPath = iconPathFunc('occupancy');
    const rentalPath = iconPathFunc('rental');
    
    const isPng = (path) => path && path.toLowerCase().indexOf('.png') !== -1;
    const bedIsPng = isPng(bedPath);
    const bathIsPng = isPng(bathPath);
    const sizeIsPng = isPng(sizePath);
    const locationIsPng = isPng(locationPath);
    const propertyTypeIsPng = isPng(propertyTypePath);
    const occupancyIsPng = isPng(occupancyPath);
    const rentalIsPng = isPng(rentalPath);
    
    let css = ':root{';
    css += `--icon-bed:url('${bedPath}');`;
    css += `--icon-bath:url('${bathPath}');`;
    css += `--icon-size:url('${sizePath}');`;
    css += `--icon-location:url('${locationPath}');`;
    if (propertyTypePath) css += `--icon-property-type:url('${propertyTypePath}');`;
    if (occupancyPath) css += `--icon-occupancy:url('${occupancyPath}');`;
    if (rentalPath) css += `--icon-rental:url('${rentalPath}');`;
    css += '}';
    
    const generateIconClass = (name, path, isPng) => {
      let result = `.icon-${name}{--icon:var(--icon-${name})!important;`;
      if (isPng) {
        result += `background-image:var(--icon-${name})!important;background-size:contain!important;background-repeat:no-repeat!important;background-position:center!important;-webkit-mask:none!important;mask:none!important;background-color:transparent!important;`;
      }
      result += '}';
      return result;
    };
    
    css += generateIconClass('bed', bedPath, bedIsPng);
    css += generateIconClass('bath', bathPath, bathIsPng);
    css += generateIconClass('size', sizePath, sizeIsPng);
    css += generateIconClass('location', locationPath, locationIsPng);
    if (propertyTypePath) css += generateIconClass('property-type', propertyTypePath, propertyTypeIsPng);
    if (occupancyPath) css += generateIconClass('occupancy', occupancyPath, occupancyIsPng);
    if (rentalPath) css += generateIconClass('rental', rentalPath, rentalIsPng);
    
    const activeTheme = iconThemes.getActiveTheme();
    if (activeTheme === 'christmas') {
      css += 'body[data-icon-theme="christmas"] .icon-bed,body[data-icon-theme="christmas"] .icon-bath,body[data-icon-theme="christmas"] .icon-size,body[data-icon-theme="christmas"] .icon-location,body[data-icon-theme="christmas"] .icon-property-type,body[data-icon-theme="christmas"] .icon-occupancy,body[data-icon-theme="christmas"] .icon-rental{transform:scale(1.5);transform-origin:center;}';
    }
    
    res.setHeader('Content-Type', 'text/css');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(css);
  } catch (err) {
    console.error('Error generating icon theme CSS:', err);
    res.status(500).send('/* Error generating CSS */');
  }
});

app.get('/robots.txt', (req, res) => {
  res.type('text/plain');
  const baseUrl = res.locals.baseUrl;
  const allowAll = process.env.ROBOTS_ALLOW !== 'false';
  const robotsContent = allowAll
    ? `User-agent: *
Disallow: /admin
Disallow: /superadmin
Disallow: /auth
Disallow: /api
Disallow: /lang
Allow: /

Sitemap: ${baseUrl}/sitemap.xml`
    : `User-agent: *
Disallow: /

Sitemap: ${baseUrl}/sitemap.xml`;
  res.send(robotsContent);
});

// llms.txt for AI search engines
app.get('/llms.txt', (req, res) => {
  res.type('text/plain');
  const baseUrl = res.locals.baseUrl;
  const llmsContent = `# Sweet Home Berlin

## About
Sweet Home Berlin helps people buy, sell, and let apartments in Berlin. German is the default language. English pages use the /en/ prefix.

## What the site covers
- Buying an apartment in Berlin: listings, district pages, and guides on purchase costs, financing, rental yield, landlord taxes, and where to buy
- Selling or letting a home in Berlin
- Services in Berlin: purchase and sale advice, management of a rented apartment, and introductions to financing partners. Sweet Home is not a bank and does not lend

## Languages
- German: unprefixed URLs, for example ${baseUrl}/wohnungen-berlin-kaufen
- English: /en/ prefix, for example ${baseUrl}/en/properties-for-sale-berlin

## Important pages
- Home: ${baseUrl}/
- English home: ${baseUrl}/en
- Apartments for sale in Berlin (German): ${baseUrl}/wohnungen-berlin-kaufen
- Apartments for sale in Berlin (English): ${baseUrl}/en/properties-for-sale-berlin
- Blog: ${baseUrl}/blog
- English blog: ${baseUrl}/en/blog
- Services: ${baseUrl}/services
- English services: ${baseUrl}/en/services
- For sellers: ${baseUrl}/owners
- English for sellers: ${baseUrl}/en/owners
- About: ${baseUrl}/about
- Contact: ${baseUrl}/contact
- Sitemap: ${baseUrl}/sitemap.xml
`;
  res.send(llmsContent);
});

// sitemap.xml (basic; can be expanded to pull from DB)
app.get('/sitemap.xml', async (req, res, next) => {
  try {
    const base = res.locals.baseUrl;
    const fileLastmod = (relPath) => {
      try {
        return fs.statSync(path.join(__dirname, relPath)).mtime.toISOString();
      } catch (_) {
        return fs.statSync(__filename).mtime.toISOString();
      }
    };
    const dateLastmod = (value, fallbackFile) => {
      if (value) {
        const parsed = new Date(value);
        if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
      }
      return fileLastmod(fallbackFile);
    };
    const staticFileByPath = {
      '': 'views/home.ejs',
      about: 'views/about.ejs',
      contact: 'views/contact.ejs',
      projects: 'views/projects/project-list.ejs',
      properties: 'views/properties/property-list.ejs',
      blog: 'views/blog/blog-list.ejs',
      privacy: 'views/privacy.ejs',
      terms: 'views/terms.ejs',
      cookies: 'views/cookies.ejs',
      services: 'views/services.ejs',
      owners: 'views/owners.ejs'
    };

    // Static pages (including locale-prefixed variants)
    const staticPaths = ['', 'about', 'contact', 'projects', 'properties', 'blog', 'privacy', 'terms', 'cookies', 'services', 'owners'];
    const staticUrls = staticPaths.map(p => ({ 
      loc: `${base}/${p}`.replace(/\/$/, '/'), 
      lastmod: fileLastmod(staticFileByPath[p] || 'app.js'),
      changefreq: p === '' ? 'daily' : 'weekly',
      priority: p === '' ? '1.0' : '0.8'
    }));
    // Locale-prefixed static pages
    staticUrls.push({ loc: `${base}/en`, lastmod: fileLastmod('views/home.ejs'), changefreq: 'daily', priority: '1.0' });
    staticPaths
      .filter((p) => p !== '')
      .forEach((p) => {
        staticUrls.push({ loc: `${base}/en/${p}`, lastmod: fileLastmod(staticFileByPath[p] || 'app.js'), changefreq: 'weekly', priority: '0.8' });
      });
    [
      'hypothekenrechner',
      'kaufnebenkosten-rechner',
      'mietrendite-rechner',
      'en/mortgage-calculator-germany',
      'en/property-purchase-costs-calculator-germany',
      'en/rental-yield-calculator-germany'
    ].forEach((p) => {
      staticUrls.push({ loc: `${base}/${p}`, lastmod: fileLastmod('views/calculators/page.ejs'), changefreq: 'monthly', priority: '0.8' });
    });
    // Core city landing pages (all languages)
    staticUrls.push({ loc: `${base}/moeblierte-wohnungen-berlin`, lastmod: fileLastmod('views/rentals/catalogue.ejs'), changefreq: 'weekly', priority: '0.8' });
    staticUrls.push({ loc: `${base}/en/furnished-apartments-berlin`, lastmod: fileLastmod('views/rentals/catalogue.ejs'), changefreq: 'weekly', priority: '0.8' });
    const FurnishedRental = require('./models/FurnishedRental');
    const rentalRows = await FurnishedRental.publishedForSitemap();
    rentalRows.forEach((rental) => {
      const lastmod = dateLastmod(rental.updated_at || rental.created_at, 'views/rentals/apartment.ejs');
      if (rental.slug) {
        staticUrls.push({ loc: `${base}/moeblierte-wohnung/${rental.slug}`, lastmod, changefreq: 'weekly', priority: '0.7' });
      }
      const enSlug = rental.slug_i18n && rental.slug_i18n.en;
      if (enSlug) {
        staticUrls.push({ loc: `${base}/en/furnished-apartment/${enSlug}`, lastmod, changefreq: 'weekly', priority: '0.7' });
      }
    });
    staticUrls.push({ loc: `${base}/wohnungen-berlin-kaufen`, lastmod: fileLastmod('views/properties-for-sale-berlin.ejs'), changefreq: 'weekly', priority: '0.9' });
    staticUrls.push({ loc: `${base}/en/properties-for-sale-berlin`, lastmod: fileLastmod('views/properties-for-sale-berlin.ejs'), changefreq: 'weekly', priority: '0.9' });
    // Keep one hub each for Cyprus / Dubai (N5); exclude bulk CY/DXB listings below
    staticUrls.push({ loc: `${base}/immobilien-dubai-kaufen`, lastmod: fileLastmod('views/properties-for-sale-dubai.ejs'), changefreq: 'weekly', priority: '0.7' });
    staticUrls.push({ loc: `${base}/en/properties-for-sale-dubai`, lastmod: fileLastmod('views/properties-for-sale-dubai.ejs'), changefreq: 'weekly', priority: '0.7' });
    staticUrls.push({ loc: `${base}/immobilien-zypern-kaufen`, lastmod: fileLastmod('views/properties-for-sale-cyprus.ejs'), changefreq: 'weekly', priority: '0.7' });
    staticUrls.push({ loc: `${base}/en/properties-for-sale-cyprus`, lastmod: fileLastmod('views/properties-for-sale-cyprus.ejs'), changefreq: 'weekly', priority: '0.7' });
    // Strategy pages are ad landings (S5). Keep them reachable; do not list them in the sitemap.
    // Clean SEO property search URLs (Berlin / Germany only)
    const propertyListLastmod = fileLastmod('views/properties/property-list.ejs');
    staticUrls.push({ loc: `${base}/properties/for-sale/germany`, lastmod: propertyListLastmod, changefreq: 'weekly', priority: '0.7' });
    staticUrls.push({ loc: `${base}/properties/for-sale/germany/berlin`, lastmod: propertyListLastmod, changefreq: 'weekly', priority: '0.7' });
    staticUrls.push({ loc: `${base}/en/properties/for-sale/germany`, lastmod: propertyListLastmod, changefreq: 'weekly', priority: '0.7' });
    staticUrls.push({ loc: `${base}/en/properties/for-sale/germany/berlin`, lastmod: propertyListLastmod, changefreq: 'weekly', priority: '0.7' });
    const districtDeFiles = {
      '/wohnung-kaufen-charlottenburg': 'views/properties-charlottenburg-de.ejs',
      '/wohnung-kaufen-moabit': 'views/properties-moabit-de.ejs',
      '/wohnung-kaufen-friedrichshain-kreuzberg': 'views/properties-friedrichshain-kreuzberg-de.ejs',
      '/wohnung-kaufen-schoeneberg': 'views/properties-schoeneberg-de.ejs',
      '/wohnung-kaufen-prenzlauer-berg': 'views/properties-prenzlauer-berg-de.ejs',
      '/wohnung-kaufen-wedding': 'views/properties-wedding-de.ejs',
      '/wohnung-kaufen-tempelhof': 'views/properties-tempelhof-de.ejs'
    };
    [
      '/wohnung-kaufen-charlottenburg',
      '/wohnung-kaufen-moabit',
      '/wohnung-kaufen-friedrichshain-kreuzberg',
      '/wohnung-kaufen-schoeneberg',
      '/wohnung-kaufen-prenzlauer-berg',
      '/wohnung-kaufen-wedding',
      '/wohnung-kaufen-tempelhof',
      '/wohnung-kaufen-neukoelln',
      '/wohnung-kaufen-reinickendorf',
      '/wohnung-kaufen-kreuzberg',
      '/wohnung-kaufen-spandau',
      '/wohnung-kaufen-berlin-mitte',
      '/wohnung-kaufen-pankow'
    ].forEach((districtPath) => {
      staticUrls.push({
        loc: `${base}${districtPath}`,
        lastmod: fileLastmod(districtDeFiles[districtPath] || 'views/properties-berlin-district-de.ejs'),
        changefreq: 'weekly',
        priority: '0.8'
      });
    });
    BERLIN_DISTRICT_LANDINGS.forEach((landing) => {
      staticUrls.push({ loc: `${base}${landing.enPath}`, lastmod: fileLastmod('views/properties-berlin-district-en.ejs'), changefreq: 'weekly', priority: '0.8' });
    });

    // Dynamic properties (Berlin / Germany focus — exclude Cyprus & UAE individual listings, N5)
    const props = await query(`
      SELECT slug, updated_at, created_at
      FROM properties
      WHERE slug IS NOT NULL
        AND COALESCE(country, '') NOT IN ('Cyprus', 'UAE')
        AND COALESCE(status, 'active') = 'active'
        AND COALESCE(sold, false) IS NOT TRUE
      ORDER BY updated_at DESC NULLS LAST, created_at DESC NULLS LAST
      LIMIT 5000
    `);
    const propUrls = (props.rows || [])
      .filter((r) => r.slug)
      .map(r => ({
      loc: `${base}/properties/${r.slug}`,
      lastmod: dateLastmod(r.updated_at || r.created_at, 'views/properties/property-detail.ejs'),
      changefreq: 'weekly',
      priority: '0.9'
    }));

    // Dynamic projects (exclude Cyprus & UAE, N5)
    const projs = await query(`
      SELECT slug, updated_at, created_at
      FROM projects
      WHERE slug IS NOT NULL
        AND COALESCE(country, '') NOT IN ('Cyprus', 'UAE')
      ORDER BY updated_at DESC NULLS LAST, created_at DESC NULLS LAST
      LIMIT 5000
    `);
    const projUrls = (projs.rows || []).map(r => ({
      loc: `${base}/projects/${r.slug}`,
      lastmod: dateLastmod(r.updated_at || r.created_at, 'views/projects/project-detail.ejs'),
      changefreq: 'monthly',
      priority: '0.8'
    }));

    // Dynamic blog posts
    const posts = await query(`
      SELECT slug, slug_i18n, updated_at, created_at, status, published_at
      FROM blog_posts
      WHERE slug IS NOT NULL
        AND status = 'published'
        AND slug NOT LIKE 'zz-archived%'
        AND slug NOT LIKE '%-draft-review%'
        AND slug NOT LIKE '%-draft-review'
      ORDER BY COALESCE(updated_at, created_at) DESC NULLS LAST
      LIMIT 5000
    `);
    const { getBlogSlugForLang } = require('./utils/blogSlugI18n');
    const { isEnOnlyBlogSlug } = require('./config/en-only-blog-slugs');
    const blogUrls = (posts.rows || [])
      .filter((r) => !isEnOnlyBlogSlug(r.slug))
      .map(r => ({
      loc: `${base}/blog/${r.slug}`,
      lastmod: dateLastmod(r.updated_at || r.published_at || r.created_at, 'views/blog/blog-detail.ejs'),
      changefreq: 'monthly',
      priority: '0.7'
    }));
    const localizedBlogUrls = (posts.rows || []).flatMap(r => {
      const lastmod = dateLastmod(r.updated_at || r.published_at || r.created_at, 'views/blog/blog-detail.ejs');
      const enSlug = getBlogSlugForLang(r, 'en');
      return ([
        { loc: `${base}/en/blog/${enSlug}`, lastmod, changefreq: 'monthly', priority: '0.7' },
      ]);
    });

    const all = [...staticUrls, ...propUrls, ...projUrls, ...blogUrls, ...localizedBlogUrls];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n` +
      `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">` +
      all.map(u => `\n  <url>` +
        `<loc>${u.loc}</loc>` +
        (u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : '') +
        (u.changefreq ? `<changefreq>${u.changefreq}</changefreq>` : '') +
        (u.priority ? `<priority>${u.priority}</priority>` : '') +
      `</url>`).join('') +
      `\n</urlset>`;
    res.type('application/xml').send(xml);
  } catch (e) { next(e); }
});

// Basic health check endpoint
app.get('/health', async (req, res) => {
  try {
    const dbOk = await pool.query('SELECT 1');
    res.json({ status: 'ok', db: dbOk ? 'up' : 'down', time: new Date().toISOString() });
  } catch (e) {
    res.status(503).json({ status: 'degraded', db: 'down', time: new Date().toISOString() });
  }
});

// 404 handler (last non-error middleware)
// Ensure error views always have t() (in case they're rendered before i18n ran)
const fallbackT = (key, fallback) => (typeof fallback !== 'undefined' ? fallback : '');
app.use((req, res, next) => {
  if (res.headersSent) return next();
  return res.status(404).render('errors/404', { t: res.locals.t || fallbackT });
});

// Global error handler (must have 4 args)
app.use((err, req, res, next) => {
  if (err && err.code === 'EBADCSRFTOKEN') {
    return res.status(403).render('errors/500', { error: new Error('Invalid CSRF token'), t: res.locals.t || fallbackT });
  }
  const status = err && err.status ? err.status : 500;
  const error = err || new Error('Internal Server Error');
  if (process.env.NODE_ENV !== 'production') {
    try { console.error(error.stack || error); } catch (_) {}
  }
  return res.status(status).render('errors/500', { error, t: res.locals.t || fallbackT });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
