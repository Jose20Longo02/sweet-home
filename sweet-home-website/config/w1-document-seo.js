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
  }
};

function w1DocumentSeo(slug) {
  return W1_DOCUMENT_SEO[String(slug || '')] || null;
}

module.exports = { w1DocumentSeo };
