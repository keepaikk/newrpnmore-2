import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { ghanaServices, quickServices } from '../../shared/service-catalog.js';

export const commerceRouter = Router();
const ghanaIds = Object.keys(ghanaServices).map((id) => `ghana-${id}`);
const services = new Set([...quickServices.map(({ id }) => id), ...ghanaIds, 'enterprise-ai']);
const trackedServices = new Set([...services, 'dbg', 'international-property']);
const calculatorServices = new Set(ghanaIds);
const requestIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const text = (value, length) => typeof value === 'string' && value.trim().length <= length ? value.trim() : '';
const limit = (max) => rateLimit({ windowMs: 15 * 60 * 1000, max, standardHeaders: true, legacyHeaders: false });

commerceRouter.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (req.method === 'POST' && !req.is('application/json')) return res.sendStatus(415);
  next();
});

async function sendToWorkflow(type, payload) {
  const endpoint = process.env.RPNMORE_COMMERCE_WEBHOOK_URL;
  const secret = process.env.RPNMORE_COMMERCE_WEBHOOK_SECRET;
  const environment = process.env.RPNMORE_COMMERCE_ENV;
  if (!endpoint || !secret || !['staging', 'production'].includes(environment)) return false;
  const url = new URL(endpoint);
  if (url.protocol !== 'https:' || url.username || url.password) return false;

  const response = await fetch(url, {
    method: 'POST',
    redirect: 'error',
    headers: { 'Authorization': `Bearer ${secret}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ project: 'rpnmore', environment, type, ...payload }),
    signal: AbortSignal.timeout(5000),
  });
  await response.body?.cancel();
  return response.ok;
}

commerceRouter.post('/enquiries', limit(8), async (req, res) => {
  const { service, consent, requestId } = req.body ?? {};
  const name = text(req.body?.name, 100);
  const email = text(req.body?.email, 100);
  const message = text(req.body?.message, 2000);
  if (!services.has(service) || consent !== true || typeof requestId !== 'string' || !requestIdPattern.test(requestId)
      || !name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Complete all fields and confirm consent' });
  }

  const enquiry = { requestId, service, name, email, message, consent, receivedAt: new Date().toISOString() };
  try {
    if (await sendToWorkflow('enquiry_received', enquiry)) return res.status(202).json({ received: true });
  } catch {
    console.error('RPNMore enquiry workflow unavailable');
  }
  return res.status(503).json({ error: 'Enquiry delivery is temporarily unavailable' });
});

commerceRouter.post('/events', limit(75), async (req, res) => {
  const { event, service } = req.body ?? {};
  const valid = (event === 'service_click' && trackedServices.has(service))
    || (event === 'calculator_usage' && calculatorServices.has(service));
  if (!valid) return res.sendStatus(400);
  try {
    if (await sendToWorkflow(event, { service, receivedAt: new Date().toISOString() })) return res.sendStatus(204);
  } catch {
    console.error('RPNMore commerce event workflow unavailable');
  }
  return res.sendStatus(503);
});
