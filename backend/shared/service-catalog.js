export const quickServices = [
  ['website', 'Single-page website', 99, false, 'One responsive page with up to five sections and one revision.', 'Client supplies copy and images. Hosting, domain, ecommerce and custom integrations are separate.'],
  ['audit', 'Website audit', 19, false, 'One URL reviewed for usability, performance and basic SEO. Includes a prioritized checklist.', 'Implementation, security testing and sitewide crawling are separate.'],
  ['landing-page', 'Landing page', 79, false, 'One campaign page with one primary call to action and one revision.', 'Client supplies content. Hosting, paid ads and A/B testing are separate.'],
  ['chatbot', 'Basic AI chatbot', 49, true, 'One web widget using up to 20 approved FAQs and 250 conversations per month.', 'Custom integrations, live-agent handoff and extra usage require a separate quote.'],
  ['social-scheduling', 'Social media scheduling', 99, true, 'Schedule up to 12 client-approved posts per month across up to two eligible accounts.', 'Content creation, community management, ads and paid platform fees are separate.'],
  ['business-email', 'Business email setup', 29, false, 'Configure one mailbox on one existing domain and verify mail DNS records.', 'Domain registration, mailbox subscriptions and mail migration are separate.'],
  ['lead-form', 'Lead capture form', 39, false, 'One form with up to five fields and delivery to one inbox.', 'CRM integrations, hosting and paid form subscriptions are separate.'],
  ['workflow', 'Simple workflow setup', 99, false, 'One trigger and up to two actions across two supported apps, using client-owned accounts.', 'Custom code, ongoing monitoring and third-party subscription or usage fees are separate.'],
].map(([id, name, price, monthly, includes, excludes]) => ({id, name, price, monthly, includes, excludes}));

export const aiPackages = {
  automationStarter: { setup: 350, monthly: 199 },
  socialStarter: { setup: 500, monthly: 299 },
  socialGrowth: { setup: 900, monthly: 699 },
  businessGrowth: { setup: 1250, monthly: 799 },
  enterprise: { setup: 3000, monthly: 1200 },
  privatePilot: { setup: 4500, monthly: 500 },
  privateProduction: {},
};

export const ghanaServices = {
  land: { name: 'Land purchase', price: 'Quoted price for the plot', extras: 'Legal review, survey, registration and applicable taxes', checks: 'Verify the seller’s authority, site plan, boundaries, encumbrances and permitted use with an independent lawyer and licensed surveyor.' },
  build: { name: 'Construction', price: 'Contractor quote per m²', units: 'Floor area (m²)', extras: 'Design, permits, utilities and contingency', checks: 'Confirm the site, development permit, itemized bill of quantities and contract milestones. Review the Ghana Statistical Service building cost index before refreshing a dated quote.' },
  rent: { name: 'Rental', price: 'Quoted monthly rent', units: 'Months payable upfront', extras: 'Deposit, utilities, moving and agency fees', checks: 'Inspect the property, verify who can let it and confirm lawful payment terms with the Rent Control Department before paying.' },
  purchase: { name: 'Property purchase', price: 'Quoted purchase price', extras: 'Legal review, valuation, registration and applicable taxes', checks: 'Arrange an independent inspection, confirm title and encumbrances, and get written closing costs before signing or transferring funds.' },
  relocate: { name: 'Relocation', price: 'Travel and shipping quotes combined', extras: 'Temporary housing, documentation and local transport', checks: 'Verify residency requirements, shipping estimates, customs charges and accommodation before booking.' },
};

const usd = (amount) => '$' + amount.toLocaleString('en-US');
export const quickPrice = ({price, monthly}) => usd(price) + (monthly ? '/month' : '');
export function aiPrice(id) {
  const { setup, monthly } = aiPackages[id];
  return setup ? `${usd(setup)} setup + ${usd(monthly)}/month` : 'Custom quote';
}
