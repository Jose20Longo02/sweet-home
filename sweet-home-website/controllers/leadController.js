// controllers/leadController.js
const { query } = require('../config/db');
const Lead = require('../models/Lead');
const sendMail = require('../config/mailer');
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
const { logEvent } = require('../utils/analytics');
const XLSX = require('xlsx');
const crypto = require('crypto');
const {
  DEFAULT_LEAD_NOTIFICATION_SETTINGS,
  getLeadNotificationSetting,
  getLeadNotificationSettings,
  getZapierDefaultAgentForSource,
  normalizeEmailList,
  updateLeadNotificationSettings
} = require('../utils/leadNotificationSettings');
const { extractAttributionFromRequest, deriveTrafficSource } = require('../utils/leadAttribution');
const { scheduleLeadEnrichment, enrichLeadById, enrichPendingLeads, isConfigured: isGa4AcquisitionConfigured } = require('../utils/ga4Acquisition');
const { setLeadThankYou } = require('../utils/leadThankYou');
const { applyRentalToZapierPayload, rentalThankYouEmail, rentalStaffEmail } = require('../utils/rentalLeadDelivery');
const { applyBmbyText } = require('../utils/bmbyText');

const { validationResult } = require('express-validator');

const DEFAULT_SITE_ORIGIN = (process.env.APP_URL || process.env.CANONICAL_DOMAIN || 'https://sweethome-immobilien.de').replace(/\/$/, '');
const META_PIXEL_ID_INVESTOR_STRATEGY_DE = String(process.env.META_PIXEL_ID_INVESTOR_STRATEGY_DE || '1659758728554816').trim();
const META_CAPI_TOKEN = String(process.env.META_CAPI_ACCESS_TOKEN || '').trim();
const META_CAPI_API_VERSION = String(process.env.META_CAPI_API_VERSION || 'v22.0').trim();
const META_CAPI_TEST_EVENT_CODE = String(process.env.META_CAPI_TEST_EVENT_CODE || '').trim();
const BERLIN_STRATEGY_COMPLEMENTARY_ZAPIER_WEBHOOK = 'https://hooks.zapier.com/hooks/catch/1268907/ujdoa57/';

// Helper: case-insensitive email comparison
function equalsIgnoreCase(a, b) {
  return String(a || '').toLowerCase() === String(b || '').toLowerCase();
}

function mergeUniqueEmails(primaryList = [], extraList = []) {
  const merged = [];
  const seen = new Set();
  [...primaryList, ...extraList].forEach((email) => {
    const normalized = String(email || '').trim();
    if (!normalized) return;
    const key = normalized.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    merged.push(normalized);
  });
  return merged;
}

async function getLeadRecipientTeamMembers() {
  const { rows } = await query(
    `SELECT id, name, email, bmby_id
       FROM users
      WHERE approved = true
        AND role IN ('Admin', 'SuperAdmin')
        AND email IS NOT NULL
        AND TRIM(email) <> ''
      ORDER BY name ASC`
  );
  return rows.map((member) => ({
    id: member.id,
    name: member.name || member.email,
    email: String(member.email || '').trim(),
    bmby_id: member.bmby_id ? String(member.bmby_id).trim() : null
  }));
}

function buildEventMeta(data = {}) {
  return Object.fromEntries(
    Object.entries(data || {}).filter(([, value]) => value !== undefined && value !== null && value !== '')
  );
}

async function recordFormSubmission({ entityType, entityId = null, meta = {}, req }) {
  try {
    await logEvent({
      eventType: 'contact_form_submit',
      entityType,
      entityId,
      meta: buildEventMeta(meta),
      req
    });
  } catch (_) {}
}

function resolveOriginBase() {
  const raw = String(process.env.PUBLIC_BASE_URL || process.env.SITE_URL || process.env.APP_ORIGIN || '').trim();
  if (raw) {
    return raw.replace(/\/$/, '');
  }
  return DEFAULT_SITE_ORIGIN;
}

function sha256(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

function normalizeEmail(value) {
  const email = String(value || '').trim().toLowerCase();
  return email || null;
}

function normalizePhone(value) {
  const digits = String(value || '').replace(/[^\d]/g, '');
  return digits || null;
}

function normalizeExternalId(value) {
  const normalized = String(value || '').trim();
  return normalized || null;
}

function getCookieValue(req, key) {
  if (!req || !key) return null;
  if (req.cookies && req.cookies[key]) return String(req.cookies[key]);
  const rawCookie = String((req.headers && req.headers.cookie) || '');
  if (!rawCookie) return null;
  const parts = rawCookie.split(';').map((part) => part.trim());
  for (const part of parts) {
    if (!part.startsWith(`${key}=`)) continue;
    return decodeURIComponent(part.slice(key.length + 1));
  }
  return null;
}

function buildAbsoluteEventSourceUrl(pathOrUrl) {
  const raw = String(pathOrUrl || '').trim();
  const base = resolveOriginBase();
  if (!raw) return `${base}/berlin-mieter-belegte-einstiegsstrategie`;
  if (/^https?:\/\//i.test(raw)) return raw;
  const path = raw.startsWith('/') ? raw : `/${raw}`;
  return `${base}${path}`;
}

function isGermanInvestorStrategyPath(pathOrUrl) {
  const raw = String(pathOrUrl || '').trim().toLowerCase();
  return raw.includes('/berlin-mieter-belegte-einstiegsstrategie');
}

async function sendMetaLeadCapiEvent({ req, lead, eventId, eventSourcePath }) {
  if (!META_CAPI_TOKEN || !META_PIXEL_ID_INVESTOR_STRATEGY_DE) return;
  const sourcePath = eventSourcePath || (lead && lead.page_path) || '';
  if (!isGermanInvestorStrategyPath(sourcePath)) return;

  try {
    const endpoint = `https://graph.facebook.com/${META_CAPI_API_VERSION}/${META_PIXEL_ID_INVESTOR_STRATEGY_DE}/events?access_token=${encodeURIComponent(META_CAPI_TOKEN)}`;

    const normalizedEmail = normalizeEmail(lead && lead.email);
    const normalizedPhone = normalizePhone(lead && lead.phone);
    const externalId = normalizeExternalId(lead && lead.id);
    const fbp = String((req && req.body && req.body.meta_fbp) || getCookieValue(req, '_fbp') || '').trim() || null;
    const fbc = String((req && req.body && req.body.meta_fbc) || getCookieValue(req, '_fbc') || '').trim() || null;

    const user_data = {
      client_ip_address: req.ip || undefined,
      client_user_agent: req.get('user-agent') || undefined
    };

    if (normalizedEmail) user_data.em = sha256(normalizedEmail);
    if (normalizedPhone) user_data.ph = sha256(normalizedPhone);
    if (externalId) user_data.external_id = sha256(externalId);
    if (fbp) user_data.fbp = fbp;
    if (fbc) user_data.fbc = fbc;

    const payload = {
      data: [
        {
          event_name: 'Lead',
          event_time: Math.floor(Date.now() / 1000),
          action_source: 'website',
          event_source_url: buildAbsoluteEventSourceUrl(sourcePath),
          event_id: eventId || undefined,
          user_data
        }
      ]
    };

    if (META_CAPI_TEST_EVENT_CODE) {
      payload.test_event_code = META_CAPI_TEST_EVENT_CODE;
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      console.error('Meta CAPI lead event failed:', response.status, errText || response.statusText);
    }
  } catch (error) {
    console.error('Meta CAPI lead event error:', error.message);
  }
}

// Webhook utility function
const sendToZapier = async (leadData) => {
  try {
    const primaryWebhookUrl = process.env.ZAPIER_WEBHOOK_URL;
    if (!primaryWebhookUrl) {
      console.log('Zapier webhook URL not configured');
      return;
    }

    // Enrich payload with property/project title, slug and URL if available
    let property_title = null, property_slug = null, project_title = null, project_slug = null;
    try {
      if (leadData.property_id) {
        const { rows } = await query('SELECT title, slug FROM properties WHERE id = $1 LIMIT 1', [leadData.property_id]);
        if (rows && rows[0]) { property_title = rows[0].title || null; property_slug = rows[0].slug || null; }
      }
      if (leadData.project_id) {
        const { rows } = await query('SELECT title, slug FROM projects WHERE id = $1 LIMIT 1', [leadData.project_id]);
        if (rows && rows[0]) { project_title = rows[0].title || null; project_slug = rows[0].slug || null; }
      }
    } catch (_) {}
    const originBase = String(process.env.PUBLIC_BASE_URL || process.env.SITE_URL || process.env.APP_ORIGIN || '').replace(/\/$/, '');
    const property_url = property_slug ? `${originBase}/properties/${property_slug}` : null;
    const project_url  = project_slug  ? `${originBase}/projects/${project_slug}`   : null;

    // Fetch agent details if agent_id is present
    let agent_name = null, agent_email = null, agent_bmby_id = null;
    try {
      if (leadData.agent_id) {
        const { rows } = await query('SELECT name, email, bmby_id FROM users WHERE id = $1 LIMIT 1', [leadData.agent_id]);
        if (rows && rows[0]) {
          agent_bmby_id = rows[0].bmby_id ? String(rows[0].bmby_id).trim() : null;
          const rawName = rows[0].name || agent_bmby_id;
          agent_name = rawName ? String(rawName).toLowerCase() : null;
          agent_email = rows[0].email || null;
        }
      } else if (!leadData.property_id && !leadData.project_id) {
        // For non-property/project leads, allow superadmin-selected BMBy assignment per source.
        const selectedZapierAgent = await getZapierDefaultAgentForSource(leadData.source);
        if (selectedZapierAgent) {
          agent_bmby_id = selectedZapierAgent.bmby_id ? String(selectedZapierAgent.bmby_id).trim() : null;
          const rawName = selectedZapierAgent.name || agent_bmby_id || selectedZapierAgent.email;
          agent_name = rawName ? String(rawName).toLowerCase() : null;
          agent_email = selectedZapierAgent.email || null;
        } else {
          // Backward-compatible fallback
          agent_name = 'israel zeevi';
          agent_bmby_id = 'israel zeevi';
        }
      }
    } catch (_) {}

    const payload = {
      lead_id: leadData.id,
      name: leadData.name,
      email: leadData.email,
      phone: leadData.phone,
      message: leadData.message,
      source: leadData.source,
      preferred_language: leadData.preferred_language,
      property_id: leadData.property_id,
      property_title,
      property_slug,
      property_url,
      project_id: leadData.project_id,
      project_title,
      project_slug,
      project_url,
      agent_id: leadData.agent_id,
      agent_name,
      agent_bmby_id,
      agent_email,
      created_at: leadData.created_at,
      timestamp: new Date().toISOString()
    };
    const zapierPayload = applyBmbyText(applyRentalToZapierPayload(payload, leadData, resolveOriginBase()));

    const webhookTargets = [primaryWebhookUrl];
    if (String(leadData && leadData.source || '') === 'berlin_investor_strategy_form') {
      webhookTargets.push(BERLIN_STRATEGY_COMPLEMENTARY_ZAPIER_WEBHOOK);
    }

    for (const webhookUrl of webhookTargets) {
      try {
        const response = await fetch(webhookUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(zapierPayload)
        });

        if (response.ok) {
          console.log(`Lead sent to Zapier successfully (${webhookUrl})`);
        } else {
          console.error(`Failed to send lead to Zapier (${webhookUrl}):`, response.status, response.statusText);
        }
      } catch (targetErr) {
        console.error(`Error sending lead to Zapier (${webhookUrl}):`, targetErr.message);
      }
    }
  } catch (error) {
    console.error('Error sending lead to Zapier:', error.message);
  }
};

// Public API: create a lead from property detail form
exports.createFromProperty = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Invalid input', errors: errors.array() });
    }
    const { name, email, message, propertyId, language } = req.body;
    // Robustly combine country code + phone if sent separately
    const phone = `${(req.body.countryCode || '').trim()} ${(req.body.phone || '').trim()}`.trim();
    if (!name || !email || !phone || !propertyId) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    // Determine agent from property
    const { rows } = await query('SELECT p.id, p.title, p.slug, p.agent_id, u.email AS agent_email, u.name AS agent_name FROM properties p LEFT JOIN users u ON u.id = p.agent_id WHERE p.id = $1', [propertyId]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Property not found' });
    const property = rows[0];
    
    // Build property URL
    const originBase = resolveOriginBase();
    const propertyUrl = property.slug ? `${originBase}/properties/${property.slug}` : null;

    // Prevent quick duplicates (same email, same property within 5 minutes)
    const dupCheck = await query(
      `SELECT id FROM leads
        WHERE email = $1 AND property_id = $2 AND created_at >= NOW() - INTERVAL '5 minutes'
        ORDER BY created_at DESC
        LIMIT 1`,
      [email, property.id]
    );

    const attribution = extractAttributionFromRequest(req);
    const lead = dupCheck.rows[0] ? await Lead.findById(dupCheck.rows[0].id) : await Lead.create({
      property_id: property.id,
      agent_id: property.agent_id || null,
      name,
      email,
      phone,
      message,
      preferred_language: language || null,
      source: 'property_form',
      ...attribution
    });

    setLeadThankYou(req, { name, language });

    // Respond quickly, then send emails asynchronously
    res.json({ success: true, lead, thank_you_url: '/thank-you' });

    if (!dupCheck.rows[0] && lead && lead.id) {
      scheduleLeadEnrichment(lead.id);
    }

    // Send to Zapier webhook (async)
    setImmediate(() => {
      sendToZapier(lead);
    });

    setImmediate(async () => {
      // Increment inquiry count in property_stats
      try {
        const upd = await query(`UPDATE property_stats SET email_clicks = email_clicks + 1, last_updated = NOW() WHERE property_id = $1`, [property.id]);
        if (upd.rowCount === 0) {
          await query(`INSERT INTO property_stats(property_id, views, email_clicks, last_updated) VALUES ($1, 0, 1, NOW()) ON CONFLICT DO NOTHING`, [property.id]);
        }
      } catch (_) {}
      await recordFormSubmission({
        entityType: 'property',
        entityId: property.id,
        meta: {
          form: 'property_detail',
          property_slug: property.slug || null,
          property_title: property.title || null
        },
        req
      });
      // Email to lead (thank you) — localized by preferred language
      try {
        const lang = String(language || '').slice(0,2).toLowerCase();
        const L = ['en','de'].includes(lang) ? lang : 'en';
        const subjects = {
          en: `Thank you for your interest in ${property.title}`,
          es: `Gracias por tu interés en ${property.title}`,
          de: `Vielen Dank für Ihr Interesse an ${property.title}`
        };
        const htmlBodies = {
          en: `
            <p>Hi ${name},</p>
            <p>Thank you for reaching out about <strong>${property.title}</strong>. Our team will be in touch soon.</p>
            <p>Best regards,<br/>Sweet Home Real Estate Investments' team</p>
          `,
          es: `
            <p>Hola ${name},</p>
            <p>Gracias por tu interés en <strong>${property.title}</strong>. Nuestro equipo se pondrá en contacto contigo pronto.</p>
            <p>Un saludo,<br/>Sweet Home Real Estate Investments</p>
          `,
          de: `
            <p>Hallo ${name},</p>
            <p>Vielen Dank für Ihr Interesse an <strong>${property.title}</strong>. Unser Team wird sich in Kürze bei Ihnen melden.</p>
            <p>Mit freundlichen Grüßen,<br/>Sweet Home Real Estate Investments</p>
          `
        };
        const textBodies = {
          en: `Hi ${name},\n\nThank you for reaching out about ${property.title}. Our team will be in touch soon.\n\nBest regards,\nSweet Home Real Estate Investments' team`,
          es: `Hola ${name},\n\nGracias por tu interés en ${property.title}. Nuestro equipo se pondrá en contacto contigo pronto.\n\nUn saludo,\nSweet Home Real Estate Investments`,
          de: `Hallo ${name},\n\nVielen Dank für Ihr Interesse an ${property.title}. Unser Team wird sich in Kürze bei Ihnen melden.\n\nMit freundlichen Grüßen,\nSweet Home Real Estate Investments`
        };
        const info = await sendMail({
          to: email,
          subject: subjects[L],
          html: htmlBodies[L],
          text: textBodies[L]
        });
        if (process.env.SMTP_DEBUG === 'true') {
          console.log('Lead thank-you email dispatched:', info && info.messageId);
        }
      } catch (_) {}

      // Email notifications routed by superadmin-configurable lead recipients
      try {
        const notificationSettings = await getLeadNotificationSetting('property_form');
        const additionalRecipients = normalizeEmailList(notificationSettings.recipientEmails || []);
        const shouldNotifyAgent = Boolean(notificationSettings.notifyAssignedAgent);
        const shouldSendToAssignedAgent = shouldNotifyAgent && property.agent_email;

        const toRecipients = shouldSendToAssignedAgent ? [property.agent_email] : additionalRecipients;
        const bccRecipients = shouldSendToAssignedAgent
          ? additionalRecipients.filter((emailItem) => !equalsIgnoreCase(emailItem, property.agent_email))
          : [];

        const toLine = mergeUniqueEmails(toRecipients).join(',');
        const bccLine = mergeUniqueEmails(bccRecipients).join(',');
        if (toLine) {
          const info = await sendMail({
            to: toLine,
            ...(bccLine ? { bcc: bccLine } : {}),
            subject: `New lead for ${property.title}`,
            html: `
              <p>You have a new lead for <strong>${property.title}</strong>.</p>
              ${propertyUrl ? `<p><strong>Property:</strong> <a href="${propertyUrl}">${propertyUrl}</a></p>` : ''}
              <ul>
                <li><strong>Name:</strong> ${name}</li>
                <li><strong>Email:</strong> ${email}</li>
                ${phone ? `<li><strong>Phone:</strong> ${phone}</li>` : ''}
                ${language ? `<li><strong>Preferred language:</strong> ${language}</li>` : ''}
              </ul>
              ${message ? `<p><strong>Message:</strong><br/>${message.replace(/\n/g, '<br/>')}</p>` : ''}
              <p>You can view this lead in the CRM from your dashboard.</p>
              <p style="margin-top:16px;">Best regards,<br/>Sweet Home Real Estate Investments' team</p>
            `,
            text: `New lead for ${property.title}${propertyUrl ? `\nProperty: ${propertyUrl}` : ''}\nName: ${name}\nEmail: ${email}${phone ? `\nPhone: ${phone}` : ''}${language ? `\nPreferred language: ${language}` : ''}${message ? `\nMessage: ${message}` : ''}`
          });
          if (process.env.SMTP_DEBUG === 'true') {
            console.log('Lead notification email dispatched:', info && info.messageId);
          }
        }
      } catch (_) {}
    });

    return; // response already sent
  } catch (err) {
    next(err);
  }
};

// Public API: create a lead from project contact form
exports.createFromProject = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Invalid input', errors: errors.array() });
    }
    const { name, email, message, projectId, language } = req.body;
    // Robustly combine country code + phone if sent separately
    const phone = `${(req.body.countryCode || '').trim()} ${(req.body.phone || '').trim()}`.trim();
    if (!name || !email || !phone || !projectId) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    // Determine agent from project
    const { rows } = await query(
      `SELECT p.id, p.title, p.slug, p.agent_id, u.email AS agent_email, u.name AS agent_name
         FROM projects p
         LEFT JOIN users u ON u.id = p.agent_id
        WHERE p.id = $1`,
      [projectId]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'Project not found' });
    const project = rows[0];
    
    // Build project URL
    const originBase = resolveOriginBase();
    const projectUrl = project.slug ? `${originBase}/projects/${project.slug}` : null;

    // Prevent quick duplicates (same email, same project within 5 minutes)
    const dupCheck = await query(
      `SELECT id FROM leads
         WHERE email = $1 AND project_id = $2 AND created_at >= NOW() - INTERVAL '5 minutes'
         ORDER BY created_at DESC
         LIMIT 1`,
      [email, project.id]
    );

    const attribution = extractAttributionFromRequest(req);
    const lead = dupCheck.rows[0] ? await Lead.findById(dupCheck.rows[0].id) : await Lead.create({
      project_id: project.id,
      agent_id: project.agent_id || null,
      name,
      email,
      phone,
      message,
      preferred_language: language || null,
      source: 'project_form',
      ...attribution
    });

    setLeadThankYou(req, { name, language });

    // Respond quickly
    res.json({ success: true, lead, thank_you_url: '/thank-you' });

    if (!dupCheck.rows[0] && lead && lead.id) {
      scheduleLeadEnrichment(lead.id);
    }

    // Send to Zapier webhook (async)
    setImmediate(() => {
      sendToZapier(lead);
    });

    // Emails (async)
    setImmediate(async () => {
      await recordFormSubmission({
        entityType: 'project',
        entityId: project.id,
        meta: {
          form: 'project_detail',
          project_slug: project.slug || null,
          project_title: project.title || null
        },
        req
      });
      try {
        const lang = String(language || '').slice(0,2).toLowerCase();
        const L = ['en','de'].includes(lang) ? lang : 'en';
        const subjects = {
          en: `Thank you for your interest in ${project.title}`,
          es: `Gracias por tu interés en ${project.title}`,
          de: `Vielen Dank für Ihr Interesse an ${project.title}`
        };
        const htmlBodies = {
          en: `
            <p>Hi ${name},</p>
            <p>Thank you for your interest in <strong>${project.title}</strong>. Our team will be in touch soon.</p>
            <p>Best regards,<br/>Sweet Home Real Estate Investments' team</p>
          `,
          es: `
            <p>Hola ${name},</p>
            <p>Gracias por tu interés en <strong>${project.title}</strong>. Nuestro equipo se pondrá en contacto contigo pronto.</p>
            <p>Un saludo,<br/>Sweet Home Real Estate Investments</p>
          `,
          de: `
            <p>Hallo ${name},</p>
            <p>Vielen Dank für Ihr Interesse an <strong>${project.title}</strong>. Unser Team wird sich in Kürze bei Ihnen melden.</p>
            <p>Mit freundlichen Grüßen,<br/>Sweet Home Real Estate Investments</p>
          `
        };
        const textBodies = {
          en: `Hi ${name},\n\nThank you for your interest in ${project.title}. Our team will be in touch soon.\n\nBest regards,\nSweet Home Real Estate Investments' team`,
          es: `Hola ${name},\n\nGracias por tu interés en ${project.title}. Nuestro equipo se pondrá en contacto contigo pronto.\n\nUn saludo,\nSweet Home Real Estate Investments`,
          de: `Hallo ${name},\n\nVielen Dank für Ihr Interesse an ${project.title}. Unser Team wird sich in Kürze bei Ihnen melden.\n\nMit freundlichen Grüßen,\nSweet Home Real Estate Investments`
        };
        const info = await sendMail({
          to: email,
          subject: subjects[L],
          html: htmlBodies[L],
          text: textBodies[L]
        });
        if (process.env.SMTP_DEBUG === 'true') {
          console.log('Project lead thank-you email dispatched:', info && info.messageId);
        }
      } catch (_) {}

      try {
        const notificationSettings = await getLeadNotificationSetting('project_form');
        const additionalRecipients = normalizeEmailList(notificationSettings.recipientEmails || []);
        const shouldNotifyAgent = Boolean(notificationSettings.notifyAssignedAgent);
        const shouldSendToAssignedAgent = shouldNotifyAgent && project.agent_email;

        const toRecipients = shouldSendToAssignedAgent ? [project.agent_email] : additionalRecipients;
        const bccRecipients = shouldSendToAssignedAgent
          ? additionalRecipients.filter((emailItem) => !equalsIgnoreCase(emailItem, project.agent_email))
          : [];

        const toLine = mergeUniqueEmails(toRecipients).join(',');
        const bccLine = mergeUniqueEmails(bccRecipients).join(',');
        if (toLine) {
          const info = await sendMail({
            to: toLine,
            ...(bccLine ? { bcc: bccLine } : {}),
            subject: `New lead for project: ${project.title}`,
            html: `
              <p>You have a new project lead for <strong>${project.title}</strong>.</p>
              ${projectUrl ? `<p><strong>Project:</strong> <a href="${projectUrl}">${projectUrl}</a></p>` : ''}
              <ul>
                <li><strong>Name:</strong> ${name}</li>
                <li><strong>Email:</strong> ${email}</li>
                ${phone ? `<li><strong>Phone:</strong> ${phone}</li>` : ''}
                ${language ? `<li><strong>Preferred language:</strong> ${language}</li>` : ''}
              </ul>
              ${message ? `<p><strong>Message:</strong><br/>${message.replace(/\n/g, '<br/>')}</p>` : ''}
              <p>You can view this lead in the CRM from your dashboard.</p>
              <p style="margin-top:16px;">Best regards,<br/>Sweet Home Real Estate Investments' team</p>
            `,
            text: `New project lead for ${project.title}${projectUrl ? `\nProject: ${projectUrl}` : ''}\nName: ${name}\nEmail: ${email}${phone ? `\nPhone: ${phone}` : ''}${language ? `\nPreferred language: ${language}` : ''}${message ? `\nMessage: ${message}` : ''}`
          });
          if (process.env.SMTP_DEBUG === 'true') {
            console.log('Project lead notification email dispatched:', info && info.messageId);
          }
        }
      } catch (_) {}
    });

  } catch (err) { next(err); }
};

// Public API: create lead from Berlin investor strategy landing page form
exports.createFromBerlinInvestorStrategy = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Invalid input', errors: errors.array() });
    }

    const { name, email, message, language } = req.body;
    const metaEventId = String(req.body.meta_event_id || '').trim() || null;
    const attribution = extractAttributionFromRequest(req);
    const pagePath = attribution.page_path || null;
    const phone = `${(req.body.countryCode || '').trim()} ${(req.body.phone || '').trim()}`.trim();
    if (!name || !email || !phone) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    // Prevent quick duplicates for same campaign source (same email within 10 minutes)
    const dupCheck = await query(
      `SELECT id FROM leads
        WHERE email = $1
          AND source = 'berlin_investor_strategy_form'
          AND created_at >= NOW() - INTERVAL '10 minutes'
        ORDER BY created_at DESC
        LIMIT 1`,
      [email]
    );

    const isDuplicate = Boolean(dupCheck.rows[0]);
    const lead = isDuplicate ? await Lead.findById(dupCheck.rows[0].id) : await Lead.create({
      property_id: null,
      project_id: null,
      agent_id: null,
      name,
      email,
      phone,
      message: message || null,
      preferred_language: language || null,
      source: 'berlin_investor_strategy_form',
      ...attribution
    });

    setLeadThankYou(req, { name, language });
    res.json({ success: true, lead, thank_you_url: '/thank-you' });

    if (!isDuplicate && lead && lead.id) {
      scheduleLeadEnrichment(lead.id);
    }

    setImmediate(async () => {
      if (!isDuplicate) {
        await sendMetaLeadCapiEvent({
          req,
          lead,
          eventId: metaEventId,
          eventSourcePath: pagePath
        });
      }

      // CRM/Zapier flow
      sendToZapier(lead);

      await recordFormSubmission({
        entityType: 'campaign',
        entityId: null,
        meta: {
          form: 'berlin_investor_strategy_form',
          source: 'berlin_investor_strategy_form',
          page_path: req.body.page_path || '/en/berlin-tenant-occupied-entry-strategy'
        },
        req
      });

      // Thank-you email to user (localized)
      try {
        const lang = String(language || '').slice(0, 2).toLowerCase();
        const L = ['en', 'de'].includes(lang) ? lang : 'en';
        const firstName = (name || '').split(' ')[0] || name || '';
        const subjects = {
          en: 'Thank you — Sweet Home Real Estate Investments',
          es: 'Gracias — Sweet Home Real Estate Investments',
          de: 'Danke — Sweet Home Real Estate Investments'
        };
        const htmlBodies = {
          en: `<p>Hi ${firstName},</p><p>Thank you for your interest in our Berlin Tenant-Occupied Entry Strategy. Our team will contact you shortly.</p><p>Best regards,<br/>Sweet Home Real Estate Investments' team</p>`,
          es: `<p>Hola ${firstName},</p><p>Gracias por tu interés en nuestra estrategia de entrada con inmuebles alquilados en Berlín. Nuestro equipo se pondrá en contacto contigo en breve.</p><p>Un saludo,<br/>Sweet Home Real Estate Investments</p>`,
          de: `<p>Hallo ${firstName},</p><p>Vielen Dank für Ihr Interesse an unserer Berliner Strategie für vermietete Bestandswohnungen. Unser Team meldet sich in Kürze bei Ihnen.</p><p>Mit freundlichen Grüßen,<br/>Sweet Home Real Estate Investments</p>`
        };
        const textBodies = {
          en: `Hi ${firstName},\n\nThank you for your interest in our Berlin Tenant-Occupied Entry Strategy. Our team will contact you shortly.\n\nBest regards,\nSweet Home Real Estate Investments' team`,
          es: `Hola ${firstName},\n\nGracias por tu interés en nuestra estrategia de entrada con inmuebles alquilados en Berlín. Nuestro equipo se pondrá en contacto contigo en breve.\n\nUn saludo,\nSweet Home Real Estate Investments`,
          de: `Hallo ${firstName},\n\nVielen Dank für Ihr Interesse an unserer Berliner Strategie für vermietete Bestandswohnungen. Unser Team meldet sich in Kürze bei Ihnen.\n\nMit freundlichen Grüßen,\nSweet Home Real Estate Investments`
        };
        await sendMail({
          to: email,
          subject: subjects[L],
          html: htmlBodies[L],
          text: textBodies[L]
        });
      } catch (_) {}

      // Notify recipients configured for Berlin strategy campaign form
      try {
        const strategyNotificationSettings = await getLeadNotificationSetting('berlin_investor_strategy_form');
        const recipientList = mergeUniqueEmails(normalizeEmailList(strategyNotificationSettings.recipientEmails || []));
        if (!recipientList.length) return;
        await sendMail({
          to: recipientList.join(','),
          subject: 'Sweet Home — New Berlin Strategy Lead',
          html: `
            <p>New lead from the <strong>Berlin Tenant-Occupied Entry Strategy</strong> landing page.</p>
            <ul>
              <li><strong>Name:</strong> ${name}</li>
              <li><strong>Email:</strong> ${email}</li>
              ${phone ? `<li><strong>Phone:</strong> ${phone}</li>` : ''}
              ${language ? `<li><strong>Preferred language:</strong> ${language}</li>` : ''}
            </ul>
            ${message ? `<p><strong>Message:</strong><br/>${String(message).replace(/\n/g, '<br/>')}</p>` : ''}
            <p><strong>Source:</strong> berlin_investor_strategy_form</p>
            ${req.body.utm_source ? `<p><strong>UTM Source:</strong> ${req.body.utm_source}</p>` : ''}
            ${req.body.utm_medium ? `<p><strong>UTM Medium:</strong> ${req.body.utm_medium}</p>` : ''}
            ${req.body.utm_campaign ? `<p><strong>UTM Campaign:</strong> ${req.body.utm_campaign}</p>` : ''}
            <p style="margin-top:16px;">Best regards,<br/>Sweet Home Real Estate Investments' team</p>
          `,
          text: `New lead from Berlin Tenant-Occupied Entry Strategy\n\nName: ${name}\nEmail: ${email}${phone ? `\nPhone: ${phone}` : ''}${language ? `\nPreferred language: ${language}` : ''}${message ? `\nMessage: ${message}` : ''}\nSource: berlin_investor_strategy_form${req.body.utm_source ? `\nUTM Source: ${req.body.utm_source}` : ''}${req.body.utm_medium ? `\nUTM Medium: ${req.body.utm_medium}` : ''}${req.body.utm_campaign ? `\nUTM Campaign: ${req.body.utm_campaign}` : ''}`
        });
      } catch (_) {}
    });

  } catch (err) {
    next(err);
  }
};

exports.renderLeadRecipientSettings = async (req, res, next) => {
  try {
    const settings = await getLeadNotificationSettings();
    const teamMembers = await getLeadRecipientTeamMembers();
    const pendingCountRes = await query(
      "SELECT COUNT(*) AS count FROM users WHERE approved = false AND role IN ('Admin','SuperAdmin')"
    );
    const pendingCount = parseInt(pendingCountRes.rows[0].count, 10) || 0;
    res.render('superadmin/settings/lead-recipients', {
      title: 'Lead Recipient Settings',
      activePage: 'settings-leads',
      currentUser: req.session.user,
      pendingCount,
      settings,
      defaults: DEFAULT_LEAD_NOTIFICATION_SETTINGS,
      teamMembers,
      message: req.query.saved ? 'Lead recipient settings updated successfully.' : null,
      error: null
    });
  } catch (err) {
    next(err);
  }
};

exports.updateLeadRecipientSettings = async (req, res, next) => {
  try {
    const updates = {
      property_form: {
        notifyAssignedAgent: Boolean(req.body.property_notify_assigned_agent),
        recipientEmails: req.body.property_recipient_emails || []
      },
      project_form: {
        notifyAssignedAgent: Boolean(req.body.project_notify_assigned_agent),
        recipientEmails: req.body.project_recipient_emails || []
      },
      contact_form: {
        notifyAssignedAgent: false,
        recipientEmails: req.body.contact_recipient_emails || []
      },
      seller_form: {
        notifyAssignedAgent: false,
        recipientEmails: req.body.seller_recipient_emails || []
      },
      berlin_investor_strategy_form: {
        notifyAssignedAgent: false,
        recipientEmails: req.body.berlin_strategy_recipient_emails || []
      }
    };
    updates.contact_form.zapierDefaultAgentId = req.body.contact_zapier_agent_id || null;
    updates.seller_form.zapierDefaultAgentId = req.body.seller_zapier_agent_id || null;
    updates.berlin_investor_strategy_form.zapierDefaultAgentId = req.body.berlin_strategy_zapier_agent_id || null;

    await updateLeadNotificationSettings(updates, req.session.user && req.session.user.id);
    return res.redirect('/superadmin/dashboard/settings/lead-recipients?saved=1');
  } catch (err) {
    try {
      const settings = await getLeadNotificationSettings();
      const teamMembers = await getLeadRecipientTeamMembers();
      const pendingCountRes = await query(
        "SELECT COUNT(*) AS count FROM users WHERE approved = false AND role IN ('Admin','SuperAdmin')"
      );
      const pendingCount = parseInt(pendingCountRes.rows[0].count, 10) || 0;
      return res.status(500).render('superadmin/settings/lead-recipients', {
        title: 'Lead Recipient Settings',
        activePage: 'settings-leads',
        currentUser: req.session.user,
        pendingCount,
        settings,
        defaults: DEFAULT_LEAD_NOTIFICATION_SETTINGS,
        teamMembers,
        message: null,
        error: 'Could not save settings. Please try again.'
      });
    } catch (_) {
      return next(err);
    }
  }
};
// Admin: list leads for the logged-in agent
exports.listForAdmin = async (req, res, next) => {
  try {
    const agentId = req.session.user.id;
    const filters = {
      q: req.query.q || '',
      status: req.query.status || '',
      from: req.query.from || '',
      to: req.query.to || '',
      propertyId: req.query.propertyId || '',
      projectId: req.query.projectId || '',
      leadType: req.query.leadType || '',
      page: req.query.page || 1,
      pageSize: req.query.pageSize || 20
    };
    const { rows, total } = await Lead.listForAgent(agentId, filters);
    res.render('admin/leads/manage-leads', {
      leads: rows,
      total,
      filters,
      currentUser: req.session.user,
      activePage: 'leads',
      deriveTrafficSource
    });
  } catch (err) { next(err); }
};

// SuperAdmin: list all leads
exports.listAll = async (req, res, next) => {
  try {
    const filters = {
      q: req.query.q || '',
      status: req.query.status || '',
      from: req.query.from || '',
      to: req.query.to || '',
      agentId: req.query.agentId || '',
      propertyId: req.query.propertyId || '',
      projectId: req.query.projectId || '',
      leadType: req.query.leadType || '',
      leadKind: req.query.leadKind || '',
      page: req.query.page || 1,
      pageSize: req.query.pageSize || 20
    };
    const { rows, total } = await Lead.listAll(filters);
    // Fetch all agents for assignment dropdown
    const { rows: allAgents } = await query(`
      SELECT id, name
        FROM users
       WHERE role IN ('Admin','SuperAdmin')
         AND approved = true
       ORDER BY name
    `);
    // Pending requests count for sidebar badge
    const pendingCountRes = await query(
      "SELECT COUNT(*) AS count FROM users WHERE approved = false AND role IN ('Admin','SuperAdmin')"
    );
    const pendingCount = parseInt(pendingCountRes.rows[0].count, 10) || 0;
    res.render('superadmin/leads/manage-leads', {
      leads: rows,
      total,
      filters,
      currentUser: req.session.user,
      activePage: 'leads',
      pendingCount,
      allAgents,
      deriveTrafficSource
    });
  } catch (err) { next(err); }
};

// SuperAdmin: Export all leads (respects filters, no pagination)
exports.exportAll = async (req, res, next) => {
  try {
    const format = req.query.format || 'csv'; // 'csv' or 'excel'
    if (!['csv', 'excel'].includes(format)) {
      return res.status(400).json({ success: false, message: 'Invalid format. Use "csv" or "excel"' });
    }

    // Use the same filters as listAll, but without pagination
    const filters = {
      q: req.query.q || '',
      status: req.query.status || '',
      from: req.query.from || '',
      to: req.query.to || '',
      agentId: req.query.agentId || '',
      propertyId: req.query.propertyId || '',
      projectId: req.query.projectId || '',
      leadType: req.query.leadType || '',
      leadKind: req.query.leadKind || ''
    };

    // Get all leads matching filters (no pagination)
    const where = ['TRUE'];
    const params = [];
    let idx = 1;
    if (filters.q) { where.push(`(LOWER(l.name) LIKE LOWER($${idx}) OR LOWER(l.email) LIKE LOWER($${idx}) OR LOWER(l.phone) LIKE LOWER($${idx}) OR LOWER(l.message) LIKE LOWER($${idx}))`); params.push(`%${filters.q}%`); idx++; }
    if (filters.status) { where.push(`l.status = $${idx}`); params.push(filters.status); idx++; }
    if (filters.from) { where.push(`l.created_at >= $${idx}`); params.push(filters.from); idx++; }
    if (filters.to) { where.push(`l.created_at <= $${idx}`); params.push(filters.to); idx++; }
    if (filters.agentId) {
      if (filters.agentId === 'unassigned') {
        where.push(`l.agent_id IS NULL`);
      } else {
        where.push(`l.agent_id = $${idx}`);
        params.push(parseInt(filters.agentId, 10));
        idx++;
      }
    }
    if (filters.propertyId) { where.push(`l.property_id = $${idx}`); params.push(filters.propertyId); idx++; }
    if (filters.projectId) { where.push(`l.project_id = $${idx}`); params.push(filters.projectId); idx++; }
    if (filters.leadType === 'property') { where.push(`l.property_id IS NOT NULL`); }
    if (filters.leadType === 'project')  { where.push(`l.project_id IS NOT NULL`); }
    if (filters.leadKind === 'buyer')    { where.push(`(l.source = 'property_form' OR l.source = 'project_form')`); }
    if (filters.leadKind === 'seller')   { where.push(`l.source = 'seller_form'`); }
    if (filters.leadKind === 'rental')   { where.push(`l.source = 'rental_inquiry'`); }
    if (filters.leadKind === 'unknown')  { where.push(`(l.source IS NULL OR l.source NOT IN ('property_form','project_form','seller_form','rental_inquiry'))`); }

    const exportSql = `
      SELECT l.*, 
             p.title AS property_title, p.slug AS property_slug, p.neighborhood AS property_neighborhood, p.city AS property_city, p.country AS property_country, p.full_address AS property_address,
             pr.title AS project_title, pr.slug AS project_slug, pr.neighborhood AS project_neighborhood, pr.city AS project_city, pr.country AS project_country,
             u.name AS agent_name
        FROM leads l
        LEFT JOIN properties p ON p.id = l.property_id
        LEFT JOIN projects pr ON pr.id = l.project_id
        LEFT JOIN users u ON u.id = l.agent_id
       WHERE ${where.join(' AND ')}
       ORDER BY l.created_at DESC
    `;
    const { rows: leads } = await query(exportSql, params);

    // Prepare data for export
    const exportData = leads.map(lead => {
      // Determine source text
      let sourceText = '';
      switch(lead.source) {
        case 'seller_form': sourceText = 'Sellers Form'; break;
        case 'contact_form': sourceText = 'General Contact Form'; break;
        case 'property_form': sourceText = 'Property Form'; break;
        case 'project_form': sourceText = 'Project Form'; break;
        case 'rental_inquiry': sourceText = 'Rental inquiry'; break;
        default: sourceText = lead.source || 'Unknown';
      }

      // Determine location for property
      let propertyLocation = '';
      if (lead.property_id && (lead.property_neighborhood || lead.property_city)) {
        propertyLocation = `${lead.property_neighborhood || lead.property_city}, ${lead.property_city || lead.property_country}`;
      }

      // Determine location for project
      let projectLocation = '';
      if (lead.project_id && (lead.project_neighborhood || lead.project_city)) {
        projectLocation = `${lead.project_neighborhood || lead.project_city}, ${lead.project_city || lead.project_country}`;
      }

      // Format dates
      const createdDate = lead.created_at ? new Date(lead.created_at).toLocaleString() : '';
      const lastContactDate = lead.last_contact_at ? new Date(lead.last_contact_at).toLocaleString() : '';

      // Parse internal notes count
      const notesCount = lead.internal_notes ? String(lead.internal_notes).split(/\n\n+/).filter(Boolean).length : 0;

      return {
        'ID': lead.id,
        'Created Date': createdDate,
        'Name': lead.name || '',
        'Email': lead.email || '',
        'Phone': lead.phone || '',
        'Message': lead.message || '',
        'Status': lead.status || 'New',
        'Source': sourceText,
        'Traffic Source': deriveTrafficSource(lead),
        'Preferred Language': lead.preferred_language ? String(lead.preferred_language).toUpperCase() : '',
        'Property ID': lead.property_id || '',
        'Property Title': lead.property_title || '',
        'Property Location': propertyLocation,
        'Property Address': lead.property_address || '',
        'Project ID': lead.project_id || '',
        'Project Title': lead.project_title || '',
        'Project Location': projectLocation,
        'Agent Name': lead.agent_name || 'Unassigned',
        'Agent ID': lead.agent_id || '',
        'Last Contact Date': lastContactDate,
        'Internal Notes Count': notesCount,
        'Internal Notes': lead.internal_notes || '',
        'Seller Neighborhood': lead.seller_neighborhood || '',
        'Seller Size (sqm)': lead.seller_size || '',
        'Seller Rooms': lead.seller_rooms || '',
        'Seller Occupancy Status': lead.seller_occupancy_status || '',
        'UTM Source': lead.utm_source || '',
        'UTM Medium': lead.utm_medium || '',
        'UTM Campaign': lead.utm_campaign || '',
        'UTM Term': lead.utm_term || '',
        'UTM Content': lead.utm_content || '',
        'Referrer': lead.referrer || '',
        'Page Path': lead.page_path || '',
        'GA4 Client ID': lead.ga_client_id || '',
        'GA4 Source': lead.ga_session_source || '',
        'GA4 Medium': lead.ga_session_medium || '',
        'GA4 Channel': lead.ga_channel_group || ''
      };
    });

    if (format === 'csv') {
      // Generate CSV
      if (exportData.length === 0) {
        return res.status(404).json({ success: false, message: 'No leads found matching the filters' });
      }

      // Get headers from first row
      const headers = Object.keys(exportData[0]);
      const csvRows = [headers.join(',')];

      // Add data rows
      exportData.forEach(row => {
        const values = headers.map(header => {
          const value = row[header] || '';
          // Escape commas and quotes in CSV
          const stringValue = String(value).replace(/"/g, '""');
          return `"${stringValue}"`;
        });
        csvRows.push(values.join(','));
      });

      const csvContent = csvRows.join('\n');
      const filename = `leads_export_${new Date().toISOString().split('T')[0]}.csv`;

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.send('\ufeff' + csvContent); // BOM for Excel UTF-8 compatibility
    } else {
      // Generate Excel
      if (exportData.length === 0) {
        return res.status(404).json({ success: false, message: 'No leads found matching the filters' });
      }

      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Leads');

      // Set column widths for better readability
      const colWidths = [
        { wch: 8 },  // ID
        { wch: 20 }, // Created Date
        { wch: 20 }, // Name
        { wch: 30 }, // Email
        { wch: 20 }, // Phone
        { wch: 40 }, // Message
        { wch: 15 }, // Status
        { wch: 20 }, // Source
        { wch: 18 }, // Preferred Language
        { wch: 12 }, // Property ID
        { wch: 30 }, // Property Title
        { wch: 30 }, // Property Location
        { wch: 40 }, // Property Address
        { wch: 12 }, // Project ID
        { wch: 30 }, // Project Title
        { wch: 30 }, // Project Location
        { wch: 20 }, // Agent Name
        { wch: 10 }, // Agent ID
        { wch: 20 }, // Last Contact Date
        { wch: 18 }, // Internal Notes Count
        { wch: 50 }, // Internal Notes
        { wch: 20 }, // Seller Neighborhood
        { wch: 15 }, // Seller Size
        { wch: 12 }, // Seller Rooms
        { wch: 20 }, // Seller Occupancy Status
        { wch: 15 }, // UTM Source
        { wch: 15 }, // UTM Medium
        { wch: 20 }, // UTM Campaign
        { wch: 15 }, // UTM Term
        { wch: 15 }, // UTM Content
        { wch: 40 }, // Referrer
        { wch: 40 }  // Page Path
      ];
      worksheet['!cols'] = colWidths;

      const filename = `leads_export_${new Date().toISOString().split('T')[0]}.xlsx`;
      const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.send(buffer);
    }
  } catch (err) { next(err); }
};

// Update lead (status, notes, last_contact_at)
exports.updateLead = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { status, internal_notes, last_contact_at, agent_id, append_note } = req.body;

    // Security: ensure admin can only update their leads; SuperAdmin can update any
    const { rows } = await query('SELECT agent_id, internal_notes FROM leads WHERE id = $1', [id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Lead not found' });
    const ownerId = rows[0].agent_id;
    const role = req.session.user?.role;
    const currentId = req.session.user?.id;
    if (!(role === 'SuperAdmin' || ownerId === currentId)) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    let updateFields = {
      ...(status ? { status } : {}),
      ...(typeof internal_notes === 'string' ? { internal_notes } : {}),
      ...(last_contact_at ? { last_contact_at } : {})
    };
    // If append_note is provided, append a new line with author and timestamp
    if (typeof append_note === 'string' && append_note.trim()) {
      const author = req.session.user?.name || 'Unknown';
      const ts = new Date().toISOString().replace('T',' ').slice(0,19);
      const existing = rows[0].internal_notes || '';
      const entry = `${append_note.trim()} (by ${author} on ${ts})`;
      const combined = existing ? `${existing}\n\n${entry}` : entry;
      updateFields.internal_notes = combined;
    }
    // Only SuperAdmin can reassign agent_id
    if (role === 'SuperAdmin' && (agent_id === null || agent_id === '' || Number.isFinite(Number(agent_id)))) {
      updateFields.agent_id = agent_id === '' ? null : (agent_id === null ? null : Number(agent_id));
    }

    const updated = await Lead.update(id, updateFields);
    res.json({ success: true, lead: updated });
  } catch (err) { next(err); }
};

// Enrich one lead from GA4 Data API (Admin: own leads; SuperAdmin: any)
exports.enrichLeadFromGa4 = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) return res.status(400).json({ success: false, message: 'Invalid id' });
    if (!isGa4AcquisitionConfigured()) {
      return res.status(503).json({
        success: false,
        message: 'GA4 acquisition lookup is not configured (set GA4_PROPERTY_ID + service account).'
      });
    }

    const { rows } = await query('SELECT agent_id FROM leads WHERE id = $1', [id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Lead not found' });
    const ownerId = rows[0].agent_id;
    const role = req.session.user?.role;
    const currentId = req.session.user?.id;
    if (!(role === 'SuperAdmin' || ownerId === currentId)) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const force = String(req.body?.force || req.query?.force || '') === '1';
    const result = await enrichLeadById(id, { force });
    return res.json({
      success: Boolean(result.ok),
      ...result,
      traffic_source: result.lead ? deriveTrafficSource(result.lead) : null
    });
  } catch (err) { next(err); }
};

// SuperAdmin batch enrich
exports.enrichLeadsFromGa4Batch = async (req, res, next) => {
  try {
    if (!isGa4AcquisitionConfigured()) {
      return res.status(503).json({
        success: false,
        message: 'GA4 acquisition lookup is not configured (set GA4_PROPERTY_ID + service account).'
      });
    }
    const limit = parseInt(req.body?.limit || req.query?.limit || '40', 10);
    const result = await enrichPendingLeads({ limit });
    return res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

// Delete lead (Admin can delete own leads; SuperAdmin can delete any)
exports.deleteLead = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) return res.status(400).json({ success: false, message: 'Invalid id' });

    const role = req.session.user?.role;
    const currentId = req.session.user?.id;

    // Fetch lead owner
    const { rows } = await query('SELECT agent_id FROM leads WHERE id = $1', [id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Lead not found' });
    const ownerId = rows[0].agent_id;

    if (!(role === 'SuperAdmin' || ownerId === currentId)) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    await require('../models/Lead').remove(id);
    return res.json({ success: true });
  } catch (err) { next(err); }
};

exports.acceptRentalInquiry = async (req, {
  rental,
  name,
  email,
  phone,
  message,
  language,
  visitorMessage,
  apartmentTitle,
  apartmentSlug,
  apartmentPath,
  neighborhood,
  moveIn,
  stay,
  people
}) => {
  const pagePath = apartmentPath || req.path;
  const dup = await query(
    `SELECT id FROM leads
      WHERE email = $1
        AND source = 'rental_inquiry'
        AND page_path = $2
        AND created_at >= NOW() - INTERVAL '5 minutes'
      ORDER BY created_at DESC
      LIMIT 1`,
    [email, pagePath]
  );
  setLeadThankYou(req, { name, language });
  if (dup.rows[0]) return { duplicate: true };

  const attribution = extractAttributionFromRequest(req);
  if (!attribution.page_path) attribution.page_path = pagePath;
  const lead = await Lead.create({
    property_id: null,
    agent_id: rental.agent_id || null,
    name,
    email,
    phone,
    message,
    source: 'rental_inquiry',
    preferred_language: language || null,
    ...attribution
  });
  if (lead && lead.id) {
    const apartmentUrl = `${resolveOriginBase()}${pagePath.startsWith('/') ? pagePath : `/${pagePath}`}`;
    lead.rentalLead = {
      title: apartmentTitle || '',
      slug: apartmentSlug || '',
      path: pagePath,
      url: apartmentUrl,
      neighborhood: neighborhood || '',
      moveIn: moveIn || '',
      stay: stay || '',
      people: people || ''
    };
    setImmediate(() => { sendToZapier(lead); });
    setImmediate(() => { scheduleLeadEnrichment(lead.id); });
    setImmediate(() => {
      sendRentalInquiryEmails({
        rental,
        name,
        email,
        phone,
        language,
        visitorMessage,
        apartmentTitle,
        apartmentUrl,
        neighborhood,
        moveIn,
        stay,
        people,
        req
      }).catch(() => {});
    });
  }
  return { lead };
};

async function sendRentalInquiryEmails({
  rental,
  name,
  email,
  phone,
  language,
  visitorMessage,
  apartmentTitle,
  apartmentUrl,
  neighborhood,
  moveIn,
  stay,
  people,
  req
}) {
  const title = apartmentTitle || 'Furnished apartment';
  try {
    await recordFormSubmission({
      entityType: 'rental',
      entityId: rental && rental.id ? rental.id : null,
      meta: {
        form: 'rental_inquiry',
        apartment_title: title,
        apartment_url: apartmentUrl || null
      },
      req
    });
  } catch (_) {}

  try {
    const thankYou = rentalThankYouEmail({ name, apartmentTitle: title, language });
    await sendMail({
      to: email,
      subject: thankYou.subject,
      html: thankYou.html,
      text: thankYou.text
    });
  } catch (_) {}

  try {
    let agentEmail = null;
    if (rental && rental.agent_id) {
      const { rows } = await query('SELECT email FROM users WHERE id = $1 LIMIT 1', [rental.agent_id]);
      agentEmail = rows[0] && rows[0].email ? rows[0].email : null;
    }
    const notificationSettings = await getLeadNotificationSetting('property_form');
    const additionalRecipients = normalizeEmailList(notificationSettings.recipientEmails || []);
    const shouldNotifyAgent = Boolean(notificationSettings.notifyAssignedAgent);
    const shouldSendToAssignedAgent = shouldNotifyAgent && agentEmail;
    const toRecipients = shouldSendToAssignedAgent ? [agentEmail] : additionalRecipients;
    const bccRecipients = shouldSendToAssignedAgent
      ? additionalRecipients.filter((emailItem) => !equalsIgnoreCase(emailItem, agentEmail))
      : [];
    const toLine = mergeUniqueEmails(toRecipients).join(',');
    const bccLine = mergeUniqueEmails(bccRecipients).join(',');
    if (!toLine) return;
    const staff = rentalStaffEmail({
      name,
      email,
      phone,
      language,
      visitorMessage,
      apartmentTitle: title,
      apartmentUrl,
      neighborhood,
      moveIn,
      stay,
      people
    });
    await sendMail({
      to: toLine,
      ...(bccLine ? { bcc: bccLine } : {}),
      subject: staff.subject,
      html: staff.html,
      text: staff.text
    });
  } catch (_) {}
}


