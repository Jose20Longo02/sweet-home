/**
 * Phase W1, December 2026.
 * Document title and meta description only. The visible H1 stays title_i18n.
 * The layout adds " | Sweet Home" because these titles do not contain the brand.
 *
 * The investment-guide meta uses €5,511/m² and 0.3% vacancy, the figures on the
 * page. Adi's draft said "around 5,000 EUR/m2", which the page does not say.
 */
const W1_DOCUMENT_SEO = {
  'berlin-rents-by-district-2026': {
    title: 'Berlin Rents by District 2026: What You Pay per m2',
    description: 'What rent costs across Berlin\'s districts in 2026, from the most affordable areas to the most expensive, compared side by side in a clear per-square-metre table.'
  },
  'berlin-real-estate-investment-guide-2026': {
    title: 'Berlin Real Estate Investment Guide 2026: Yields, Prices, Risks',
    description: 'Is Berlin property a good investment in 2026? Prices of €5,511/m² and vacancy of 0.3%, plus yields, costs and risks, explained for international investors.'
  },
  'capital-gains-tax-property-germany': {
    title: 'Capital Gains Tax on German Property: 0% After 10 Years',
    description: 'How capital gains tax works on German property: pay nothing after holding for 10 years (or if you live in it), plus how the speculation period is calculated.'
  },
  'is-buying-property-in-berlin-worth-it': {
    title: 'Is Buying Property in Berlin Worth It in 2026?',
    description: 'Is it worth buying an apartment in Berlin in 2026? The case for and against, prices, costs, financing and who it suits, for owner-occupiers and investors.'
  },
  'berlin-property-prices-2026': {
    title: 'Berlin Property Prices 2026, €5,511 per m² by District',
    description: 'Berlin condos sold for €5,511 per m² on average in 2025, up 5%. All 27 areas compared, from Spandau at €3,235 to Mitte at €9,374.'
  },
  'immobilienpreise-berlin': {
    title: 'Immobilienpreise Berlin 2026 nach Bezirk, 5.511 € pro m²',
    description: 'Eigentumswohnungen in Berlin kosteten 2025 im Schnitt 5.511 € pro m², 5 % mehr als 2024. Alle 27 Lagen von Spandau bis Mitte in einer Tabelle.'
  },
  'best-berlin-districts-for-families': {
    title: 'The 7 Best Berlin Neighborhoods for Families in 2026',
    description: 'Seven Berlin districts for families compared by price per m², parks, schools and commute, from Spandau at €3,235 to Prenzlauer Berg at €6,300.'
  },
  'berlin-stadtteile-familien': {
    title: 'Die 7 besten Berliner Bezirke für Familien 2026',
    description: 'Sieben Berliner Bezirke für Familien im Vergleich nach Preis pro m², Parks und Schulen, von Spandau mit 3.235 € bis Prenzlauer Berg mit 6.300 €.'
  },
  'buying-apartment-charlottenburg-guide': {
    title: 'Buying an Apartment in Charlottenburg at €5,201 per m²',
    description: 'Charlottenburg flats sold for €5,201 per m² on average in 2025. Five areas compared, with trains, protected zones and a worked example.'
  },
  'wohnung-kaufen-charlottenburg-ratgeber': {
    title: 'Wohnung kaufen Charlottenburg, Preise und Lagen 2026',
    description: 'In Charlottenburg kosteten Wohnungen 2025 im Schnitt 5.201 € pro m². Fünf Lagen im Vergleich, mit Milieuschutz, Anbindung und Rechenbeispiel.'
  },
  'selling-apartment-berlin': {
    title: 'How to Sell an Apartment in Berlin and What It Costs',
    description: 'Selling a flat in Berlin takes six steps and costs the seller about 3.57% in commission. Documents, taxes, tenant rules and a worked example.'
  },
  'wohnung-verkaufen-berlin': {
    title: 'Wohnung verkaufen in Berlin, Ablauf und Kosten im Überblick',
    description: 'Ein Wohnungsverkauf in Berlin läuft in sechs Schritten und kostet Verkäufer meist 3,57 % Provision. Unterlagen, Steuern, Mieter und Rechenbeispiel.'
  }
};

function w1DocumentSeo(slug) {
  return W1_DOCUMENT_SEO[String(slug || '')] || null;
}

const W2_COVER_ALT = {
  'berlin-property-prices-2026': 'Aerial view over the rooftops of Berlin Mitte with the TV tower',
  'immobilienpreise-berlin': 'Luftbild über die Dächer von Berlin-Mitte mit Fernsehturm',
  'best-berlin-districts-for-families': 'Kollwitzplatz in Prenzlauer Berg with trees and Altbau buildings',
  'berlin-stadtteile-familien': 'Kollwitzplatz in Prenzlauer Berg mit Bäumen und Altbauten',
  'buying-apartment-charlottenburg-guide': 'Savignyplatz in Berlin Charlottenburg',
  'wohnung-kaufen-charlottenburg-ratgeber': 'Savignyplatz in Berlin-Charlottenburg',
  'selling-apartment-berlin': 'Front of a listed Altbau apartment building in Berlin',
  'wohnung-verkaufen-berlin': 'Fassade eines denkmalgeschützten Berliner Altbaus'
};

function w2CoverAlt(slug) {
  return W2_COVER_ALT[String(slug || '')] || '';
}

module.exports = { w1DocumentSeo, w2CoverAlt };
