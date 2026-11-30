# RPNMore homepage staging

Use a dedicated RPNMore staging deployment and staging database. Deploy the homepage staging branch without updating production. Set `RPNMORE_COMMERCE_ENV=staging` to send the noindex response header and identify staging events. Use access controls for any remotely hosted preview. The Git bundle backs up tracked source and history. A production infrastructure backup would also need the deployed environment, database and uploads.

## RPNMore workflow connection

Set `RPNMORE_COMMERCE_WEBHOOK_URL` and `RPNMORE_COMMERCE_WEBHOOK_SECRET` to the dedicated HTTPS n8n ingress and its bearer secret. Use different endpoints, secrets, data stores and sender settings per environment. The endpoint must use a dedicated RPNMore credential and reject mismatched project and environment values. Staging should use synthetic submissions and a test-only email recipient or sink.

- `enquiry_received` includes a request UUID, service ID, name, email, message, explicit consent and timestamp. Acknowledge with HTTP 2xx after durably storing or queuing the enquiry. Deduplicate by UUID. Use it as the correlation ID for RPNMore’s Hermes routing, the consenting lead record in the RPNMore Notion database, and a single confirmation from the RPNMore sender. Retry downstream failures independently and avoid storing payloads in workflow execution logs.
- `service_click` and `calculator_usage` contain the service ID and timestamp. Keep these analytics events out of the lead database. The site sends no calculator amounts or contact fields in these events.
- Count accepted enquiries from deduplicated `enquiry_received` events. Record closed conversions from a trusted downstream status change correlated by UUID. A submitted form alone does not establish a sale.

Production Hermes, Notion, n8n and confirmation delivery must be exercised against the actual RPNMore environment before launch. Use staging sender and data destinations during acceptance testing. Purchases are disabled pending scope approval.

## Ghana desk and case studies

The Ghana desk uses current local written quotes entered by visitors and the Lands Commission’s published Greater Accra consolidated search fee for qualifying plots. The Ghana Statistical Service building cost index measures changes in prices and does not supply a contractor’s quote. Portfolio projects are shown as portfolio work until client-approved, independently checkable case-study evidence is available.
