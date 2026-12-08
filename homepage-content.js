import { aiPrice, quickPrice, quickServices } from './backend/shared/service-catalog.js';

const icons = {
  website: 'M3 5h18v14H3z M3 9h18',
  audit: 'M14 14l5 5 M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0z',
  'landing-page': 'M4 4h16v16H4z M8 8h8 M8 12h8 M8 16h4',
  chatbot: 'M3 5h18v12H9l-4 3v-3H3z M8 11h1 M12 11h1 M16 11h1',
  'social-scheduling': 'M4 6h16v14H4z M8 3v6 M16 3v6 M4 11h16',
  'business-email': 'M3 5h18v14H3z M3 6l9 7 9-7',
  'lead-form': 'M5 3h14v18H5z M8 8h8 M8 12h8 M8 16h4',
  workflow: 'M3 4h7v6H3z M14 14h7v6h-7z M6 10v7h8 M14 7h7',
};

export function renderCatalog(html) {
  return html.replace(/%%AI_PRICE:([A-Za-z]+)%%/g, (_, id) => aiPrice(id))
    .replace('%%QUICK_MIN%%', quickPrice(quickServices.reduce((min, service) => service.price < min.price ? service : min)))
    .replace('%%QUICK_SERVICES%%', () => quickServices.map(service => `
      <article class="home-card quick-card">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="${icons[service.id]}"/></svg>
        <h3>${service.name}</h3>
        <p class="home-price">From <strong>${quickPrice(service)}</strong></p>
        <details><summary>Scope and limits</summary><p>${service.includes}</p><p>${service.excludes}</p></details>
        <a href="/#service-enquiry" data-enquiry="${service.id}">Enquire <span aria-hidden="true">↗</span></a>
      </article>`).join(''));
}
