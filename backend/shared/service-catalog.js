export const quickServices = [
  ['automation-starter', 'Automation Starter', 350, 199, 'For businesses beginning their automation journey.', 'Business workflow automation, lead capture and follow-up automation, basic system integrations, automation monitoring.'],
  ['business-growth', 'Business AI Growth', 1250, 799, 'For businesses ready to introduce AI into daily operations.', 'AI customer support assistant, lead qualification and management, advanced workflow automation, CRM integration, reporting.'],
  ['enterprise-ai', 'Enterprise AI', 3000, 1200, 'For businesses requiring advanced automation and intelligent systems.', 'Advanced AI agents, multiple workflow automations, enterprise system integrations, custom dashboards, advanced support.'],
  ['private-ai', 'Private AI Production', null, null, 'For organisations requiring custom private AI infrastructure.', 'Private AI infrastructure, custom AI agents and systems, business-specific integrations, custom deployment and support.'],
].map(([id, name, setup, monthly, description, features]) => ({id, name, setup, monthly, description, features}));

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
export const quickPrice = ({setup, monthly}) => setup ? `${usd(setup)} setup + ${usd(monthly)}/month` : 'Custom pricing';
export function aiPrice(id) {
  const { setup, monthly } = aiPackages[id];
  return setup ? `${usd(setup)} setup + ${usd(monthly)}/month` : 'Custom quote';
}
