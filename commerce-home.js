import { ghanaServices, quickServices } from './backend/shared/service-catalog.js';

const calculator = document.querySelector('#ghana-calculator');
const form = document.querySelector('#service-enquiry-form');
const serviceField = form.elements.service;
const ghs = new Intl.NumberFormat('en-GH', { style: 'currency', currency: 'GHS' });

for (const service of [
  ...quickServices,
  { id: 'enterprise-ai', name: 'AI & enterprise solutions' },
  ...Object.entries(ghanaServices).map(([id, { name }]) => ({ id: `ghana-${id}`, name: `Ghana · ${name}` })),
]) serviceField.add(new Option(service.name, service.id));

function track(event, service) {
  void fetch('/api/commerce/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event, service }),
    keepalive: true,
  }).catch(() => {});
}

document.addEventListener('click', (event) => {
  const link = event.target.closest('[data-enquiry], [data-service-click]');
  if (!link) return;
  if (link.dataset.enquiry) serviceField.value = link.dataset.enquiry;
  track('service_click', link.dataset.enquiry || link.dataset.serviceClick);
});

const mode = calculator.elements.mode;
const units = calculator.elements.units;
const search = calculator.elements.search;
const result = document.querySelector('#ghana-result');

function updateCalculator() {
  const selected = ghanaServices[mode.value];
  document.querySelector('#ghana-price-label').textContent = selected.price + ' (GHS)';
  document.querySelector('#ghana-units-label').hidden = !selected.units;
  document.querySelector('#ghana-units-label span').textContent = selected.units || '';
  units.disabled = !selected.units;
  units.required = !!selected.units;
  units.min = mode.value === 'rent' ? '1' : '0.01';
  units.step = mode.value === 'rent' ? '1' : '0.01';
  document.querySelector('#ghana-search-label').hidden = !['land', 'purchase'].includes(mode.value);
  search.disabled = document.querySelector('#ghana-search-label').hidden;
  document.querySelector('#ghana-checks').textContent = selected.checks;
  document.querySelector('#ghana-extras').textContent = selected.extras.toLowerCase();
  document.querySelector('#ghana-enquiry').dataset.enquiry = `ghana-${mode.value}`;
  result.hidden = true;
}

mode.addEventListener('change', () => {
  for (const name of ['price', 'units', 'extras']) calculator.elements[name].value = '';
  search.checked = false;
  updateCalculator();
});

calculator.addEventListener('input', () => { result.hidden = true; });
calculator.addEventListener('submit', (event) => {
  event.preventDefault();
  const base = calculator.elements.price.valueAsNumber * (units.disabled ? 1 : units.valueAsNumber);
  const extras = calculator.elements.extras.valueAsNumber || 0;
  const fee = search.checked && !search.disabled ? 237.50 : 0;
  result.textContent = `Estimated total: ${ghs.format(base + extras + fee)}. Quote: ${ghs.format(base)}. Other expenses: ${ghs.format(extras)}. Search fee: ${ghs.format(fee)}.`;
  result.hidden = false;
  track('calculator_usage', `ghana-${mode.value}`);
});

const submit = form.querySelector('button[type=submit]');
const feedback = document.querySelector('#service-enquiry-feedback');
let previousPayload;
let requestId;
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const payload = JSON.stringify({ ...Object.fromEntries(new FormData(form)), consent: form.elements.consent.checked });
  if (payload !== previousPayload) {
    previousPayload = payload;
    requestId = crypto.randomUUID();
  }
  submit.disabled = true;
  feedback.hidden = false;
  feedback.textContent = 'Sending…';
  try {
    const response = await fetch('/api/commerce/enquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...JSON.parse(payload), requestId }),
    });
    if (!response.ok) throw new Error('Enquiry unavailable');
    feedback.textContent = 'Enquiry received. Check your inbox for confirmation.';
    form.reset();
    previousPayload = undefined;
  } catch {
    feedback.textContent = 'We could not confirm receipt. Please retry or use the contact page.';
  } finally {
    submit.disabled = false;
  }
});

async function loadInsights() {
  const response = await fetch('/api/blog/posts');
  if (!response.ok) return;
  const posts = await response.json();
  if (!Array.isArray(posts) || !posts.length) return;
  document.querySelector('#commerce-insights').replaceChildren(...posts.slice(0, 3).map(post => {
    const link = document.createElement('a');
    link.className = 'home-card';
    link.href = `/blog.html#post-${encodeURIComponent(post.slug)}`;
    link.textContent = `${post.title} ↗`;
    return link;
  }));
}

if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.classList.add('is-entering');
      observer.unobserve(target);
    }
  }, { threshold: 0.15 });
  document.querySelectorAll('.quick-card').forEach(card => observer.observe(card));
}

updateCalculator();
void loadInsights().catch(() => {});
