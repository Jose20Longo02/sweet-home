// Bmby cuts a field at the first character it does not accept.
// The website keeps the original German. Only the Zapier payload is converted.
const SKIP_FIELDS = new Set([
  'email',
  'agent_email',
  'phone',
  'property_url',
  'project_url',
  'property_slug',
  'project_slug',
  'source',
  'preferred_language',
  'lead_type',
  'created_at',
  'timestamp'
]);

function toBmbyText(value) {
  if (typeof value !== 'string' || !value) return value;
  const replaced = value
    .replace(/Ä/g, 'Ae')
    .replace(/Ö/g, 'Oe')
    .replace(/Ü/g, 'Ue')
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss');
  const folded = replaced.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return folded.replace(/[^\t\n\r\x20-\x7E]/g, '');
}

function applyBmbyText(payload) {
  if (!payload || typeof payload !== 'object') return payload;
  const out = { ...payload };
  for (const key of Object.keys(out)) {
    if (SKIP_FIELDS.has(key) || typeof out[key] !== 'string') continue;
    out[key] = toBmbyText(out[key]);
  }
  return out;
}

module.exports = { toBmbyText, applyBmbyText };
