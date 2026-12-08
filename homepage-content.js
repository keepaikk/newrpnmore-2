import { aiPrice, quickPrice, quickServices } from './backend/shared/service-catalog.js';

const icons = {
  'automation-starter': 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z',
  'business-growth': 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6 M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  'enterprise-ai': 'M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z',
  'private-ai': 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z',
};

export function renderCatalog(html) {
  const minService = quickServices.reduce((min, service) => {
    if (!service.setup) return min;
    return (!min.setup || service.setup < min.setup) ? service : min;
  });

  return html.replace(/%%AI_PRICE:([A-Za-z]+)%%/g, (_, id) => aiPrice(id))
    .replace('%%QUICK_MIN%%', quickPrice(minService))
    .replace('%%QUICK_SERVICES%%', () => quickServices.map(service => `
      <article class="home-card quick-card">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="${icons[service.id] || icons['automation-starter']}"/></svg>
        <h3>${service.name}</h3>
        <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 0.75rem;">${service.description}</p>
        <p class="home-price">${service.setup ? `<strong>${'$' + service.setup.toLocaleString('en-US')} setup</strong> + <strong>${'$' + service.monthly.toLocaleString('en-US')}/month</strong>` : '<strong>Custom pricing</strong>'}</p>
        <details><summary>What's included</summary><p>${service.features}</p></details>
        <a href="/#service-enquiry" data-enquiry="${service.id}">Enquire <span aria-hidden="true">↗</span></a>
      </article>`).join(''));
}
