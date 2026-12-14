/**
 * Seed script: populates the RPNMore database with default content
 * extracted from the current static HTML site.
 *
 * Run manually:   node scripts/seed.js
 * Or invoked from server.js on startup when tables are empty.
 */

import { prisma } from '../src/lib/prisma.js';

const SEED_VERSION = '2025-01-08-v1';

async function seed() {
  console.log('[Seed] Starting database seed...');

  /* ─── Hero Images ─── */
  const heroCount = await prisma.heroImage.count();
  if (heroCount === 0) {
    await prisma.heroImage.createMany({
      data: [
        { page: 'index',  imageUrl: '/hero_wealth_bridge.webp',  altText: 'Wealth bridge across continents', active: true },
        { page: 'cars',   imageUrl: '/luxury_car_export.webp',    altText: 'Premium vehicle export',       active: true },
        { page: 'blog',   imageUrl: '/luxury_real_estate.webp',   altText: 'Real estate insights',         active: true },
        { page: 'books',  imageUrl: '/hero_wealth_bridge.png',    altText: 'Publications and research',    active: true },
      ],
      skipDuplicates: true,
    });
    console.log('[Seed] Hero images seeded.');
  } else {
    console.log('[Seed] Hero images already present, skipping.');
  }

  /* ─── Car Listings ─── */
  const carCount = await prisma.carListing.count();
  if (carCount === 0) {
    await prisma.carListing.createMany({
      data: [
        {
          title: 'Infiniti QX80 VIP Gold Edition',
          imageUrl: '/luxury_car_export.webp',
          year: '2025',
          engine: '5.6L V8',
          mileage: '0 km',
          specs: 'Gulf Specs',
          price: 'Inquire for Final Cost',
          currency: 'USD',
          shipping: 'Container / RORO to Lagos, Tema, Mombasa, Luanda',
          status: 'preorder',
          featured: true,
        },
        {
          title: 'Toyota Land Cruiser 300 VXR',
          imageUrl: null, // uses SVG placeholder on frontend
          year: '2025',
          engine: '3.5L twin turbo',
          mileage: '0 km',
          specs: 'GCC Specs',
          price: 'Inquire for Final Cost',
          currency: 'USD',
          shipping: 'Container / RORO to Lagos, Tema, Mombasa, Luanda',
          status: 'preorder',
          featured: true,
        },
        {
          title: 'Mercedes-Benz G63 AMG',
          imageUrl: null,
          year: '2025',
          engine: '4.0L V8 Biturbo',
          mileage: '500 km',
          specs: 'European Specs',
          price: 'Inquire for Final Cost',
          currency: 'USD',
          shipping: 'Container / RORO to Lagos, Tema, Mombasa, Luanda',
          status: 'preorder',
          featured: false,
        },
        {
          title: 'Home Used Electronics — TVs, Laptops, Smart Appliances',
          imageUrl: null,
          year: null,
          engine: 'N/A',
          mileage: 'N/A',
          specs: 'UK / USA Used, Tested',
          price: 'Inquire for Price List',
          currency: 'USD',
          shipping: 'Door-to-door to major African cities',
          status: 'available',
          featured: false,
        },
      ],
      skipDuplicates: true,
    });
    console.log('[Seed] Car listings seeded.');
  } else {
    console.log('[Seed] Car listings already present, skipping.');
  }

  /* ─── Blog Posts ─── */
  const blogCount = await prisma.blogPost.count();
  if (blogCount === 0) {
    await prisma.blogPost.createMany({
      data: [
        {
          title: 'How to Safely Preorder and Export a Car from Dubai to Africa',
          slug: 'safely-preorder-export-car-dubai-africa',
          category: 'DBG',
          author: 'RPNMore Logistics Desk',
          date: 'May 18, 2026',
          excerpt: 'Preordering a vehicle from the UAE is one of the most cost-effective ways to acquire luxury SUVs and commercial trucks. However, without a vetted sourcing and inspection partner on the ground, international buyers face risks.',
          content: `Preordering a vehicle from the UAE is one of the most cost-effective ways to acquire luxury SUVs and commercial trucks. However, without a vetted sourcing and inspection partner on the ground, international buyers face risks.

Key Sourcing Safeguards:

1. Physical Diagnostics: Never rely on online listings alone. Ensure your agent checks chassis integrity, active electronics, and diagnostic error codes.

2. Port Logistics Clearance: Calculate terminal fees, local import duties, and container space configurations (RORO vs shared container) before wiring payment.

3. Document Handover: VCC (Vehicle Clearance Certificate) and export plates must be processed through Dubai Roads and Transport Authority (RTA) for clean legal shipping.

RPNMore coordinates physical diagnostic checks on-site in Dubai showrooms and provides comprehensive reports via WhatsApp to prospective buyers.`,
          imageUrl: '/luxury_car_export.webp',
          published: true,
        },
        {
          title: 'Settle UAE-Africa Invoices via Stablecoins: Compliance & Accounting',
          slug: 'stablecoin-invoice-compliance-uae-africa',
          category: 'Stablecoin',
          author: 'RPNMore Treasury',
          date: 'April 29, 2026',
          excerpt: 'Cross-border bank transfers between Middle Eastern and African financial nodes often incur severe delays (up to 14 days) and high transaction fees. Stablecoins like USDT/USDC resolve this, but must be treated correctly within corporate accounting frameworks.',
          content: `Cross-border bank transfers between Middle Eastern and African financial nodes often incur severe delays (up to 14 days) and high transaction fees. Stablecoins like USDT/USDC resolve this, but must be treated correctly within corporate accounting frameworks.

Stablecoin Settlement Best Practices:

1. Payment Instrument Only: Treat stablecoins strictly as a liquid payment mechanism for specific invoices, not as speculative treasury holdings or investment schemes.

2. Double Invoicing: Generate standard fiat-denominated invoices alongside corresponding public wallet addresses, documenting exact exchange rates at the moment of clearance.

3. Anti-Money Laundering (AML): All wallet sources must undergo address tracking compliance checks to ensure transaction legitimacy and verify final beneficial ownership.

RPNMore enables compliant, audited USDT payment routing for car and property orders, providing automated transactional receipts.`,
          imageUrl: '/hero_wealth_bridge.webp',
          published: true,
        },
        {
          title: 'Avoid Cross-Border Commerce Scams: Dubai-Africa Sourcing Checks',
          slug: 'avoid-cross-border-scams-dubai-africa',
          category: 'Risk',
          author: 'Operations Risk Group',
          date: 'March 12, 2026',
          excerpt: 'High demand for vehicle exports and strategic real estate has led to an increase in online brokerage scams. Protecting your capital requires strict adherence to verification checklists.',
          content: `High demand for vehicle exports and strategic real estate has led to an increase in online brokerage fraud. Protecting your capital requires strict adherence to verification checklists.

Common Warning Signs:

1. Unverified Escrow Agents: Fraudulent actors frequently request funds through third-party escrow services that they control. Always verify licensing status with UAE regulators before routing payments.

2. High-Pressure Sales: Refuse deals that demand immediate wiring of deposits to "hold" a vehicle before inspection reports or live video walkthroughs have been delivered.

3. Below-Market Pricing: Showroom listings priced significantly lower than average UAE wholesale valuation are almost always deceptive offers.

At RPNMore, we maintain transparency by offering documentable processes and live-stream video validations directly to clients.`,
          imageUrl: '/luxury_real_estate.webp',
          published: true,
        },
      ],
      skipDuplicates: true,
    });
    console.log('[Seed] Blog posts seeded.');
  } else {
    console.log('[Seed] Blog posts already present, skipping.');
  }

  /* ─── Books ─── */
  const bookCount = await prisma.book.count();
  if (bookCount === 0) {
    await prisma.book.createMany({
      data: [
        {
          title: 'The UAE-Africa Trade Corridor',
          author: 'RPNMore Founder',
          description: 'A definitive guide for entrepreneurs establishing secure supply corridors between Dubai and key African markets.',
          coverImageUrl: null,
          price: '$45.00',
          category: 'Trade',
          publishedYear: '2025',
          featured: true,
        },
        {
          title: 'Sourcing Security & Scam Red Flags',
          author: 'RPNMore Research Team',
          description: 'Deep study on fake escrow agents, inspection standards, and how to enforce due diligence in Dubai exports.',
          coverImageUrl: null,
          price: '$32.00',
          category: 'Security',
          publishedYear: '2024',
          featured: false,
        },
        {
          title: 'USDT for International Trade Invoicing',
          author: 'RPNMore Founder',
          description: 'Analysis of KYC/AML protocols and stablecoin invoicing mechanisms for corporate cross-border accounts.',
          coverImageUrl: null,
          price: '$28.00',
          category: 'Finance',
          publishedYear: '2025',
          featured: false,
        },
        {
          title: 'East African Property Appreciation',
          author: 'RPNMore Real Estate Desk',
          description: 'Curves, case studies, and investment frameworks for Eko Atlantic, Nairobi, and emerging East African corridors.',
          coverImageUrl: null,
          price: '$38.00',
          category: 'Real Estate',
          publishedYear: '2025',
          featured: false,
        },
        {
          title: 'AI Systems in Port Logistics',
          author: 'RPNMore AI Desk',
          description: 'Demonstrates how automation in port documentation reduces administrative delays by 70% across African hubs.',
          coverImageUrl: null,
          price: '$42.00',
          category: 'Technology',
          publishedYear: '2025',
          featured: false,
        },
        {
          title: 'Compliance Guide: UAE-Africa 2025',
          author: 'RPNMore Legal Desk',
          description: 'A practical handbook covering commercial registry, tax obligations, and customs codes for traders in 2025.',
          coverImageUrl: null,
          price: '$35.00',
          category: 'Compliance',
          publishedYear: '2025',
          featured: false,
        },
      ],
      skipDuplicates: true,
    });
    console.log('[Seed] Books seeded.');
  } else {
    console.log('[Seed] Books already present, skipping.');
  }

  /* ─── Site Assets ─── */
  const defaultAssets = [
    {
      key: 'eunice-photo',
      title: 'Eunice DENE — Professional Photo',
      imageUrl: '/luxury_real_estate.png',
      altText: 'Professional photo of Eunice DENE',
      caption: 'Dubai Property Consultant',
      active: true,
    },
    {
      key: 'portfolio-biskaken',
      title: 'Biskaken Auto — Portfolio',
      imageUrl: '/luxury_car_export.webp',
      altText: 'Biskaken Auto website preview',
      caption: 'Automotive sales and export platform',
      active: true,
    },
    {
      key: 'portfolio-criticaleye',
      title: 'Critical Eye Blog — Portfolio',
      imageUrl: '/hero_wealth_bridge.webp',
      altText: 'Critical Eye Blog preview',
      caption: 'Modern content publishing platform',
      active: true,
    },
    {
      key: 'portfolio-orbit',
      title: 'Orbit by Johnson Zoglo — Portfolio',
      imageUrl: '/luxury_real_estate.webp',
      altText: 'Orbit by Johnson Zoglo preview',
      caption: 'Personal brand and business presence',
      active: true,
    },
  ];
  let assetsAdded = 0;
  for (const asset of defaultAssets) {
    const existing = await prisma.siteAsset.findUnique({ where: { key: asset.key } });
    if (!existing) {
      await prisma.siteAsset.create({ data: asset });
      assetsAdded++;
    }
  }
  if (assetsAdded > 0) {
    console.log(`[Seed] ${assetsAdded} site assets seeded.`);
  } else {
    console.log('[Seed] All site assets already present, skipping.');
  }

  /* ─── Portfolio Projects ─── */
  const projectCount = await prisma.portfolioProject.count();
  if (projectCount === 0) {
    await prisma.portfolioProject.createMany({
      data: [
        {
          title: 'Biskaken Auto',
          description: 'A dedicated automotive sales and export platform. Clean vehicle listings, enquiry workflows and a professional brand presence for international car trading.',
          imageUrl: '/luxury_car_export.webp',
          tags: 'Website,Automotive,E-Commerce',
          projectUrl: 'https://biskakenauto.rpnmore.com/',
          status: 'live',
          featured: true,
          active: true,
          sortOrder: 1,
        },
        {
          title: 'Critical Eye Blog',
          description: 'A modern content publishing platform with editorial workflows, SEO optimisation and a clean reading experience.',
          imageUrl: '/hero_wealth_bridge.webp',
          tags: 'Blog,CMS,Content',
          projectUrl: 'https://criticaleyeblog.cloud/',
          status: 'live',
          featured: false,
          active: true,
          sortOrder: 2,
        },
        {
          title: 'Orbit by Johnson Zoglo',
          description: 'A professional personal brand and business presence site with modern design, clear service positioning and contact integration.',
          imageUrl: '/luxury_real_estate.webp',
          tags: 'Personal Brand,Business Site,Portfolio',
          projectUrl: 'https://orbit.johnsonzoglo.com/',
          status: 'live',
          featured: false,
          active: true,
          sortOrder: 3,
        },
      ],
      skipDuplicates: true,
    });
    console.log('[Seed] Portfolio projects seeded.');
  } else {
    console.log('[Seed] Portfolio projects already present, skipping.');
  }

  console.log('[Seed] Done.');
}

/* ─── CLI usage ─── */
if (import.meta.url === `file://${process.argv[1]}`) {
  seed()
    .catch(e => { console.error('[Seed] Error:', e); process.exit(1); })
    .finally(async () => { await prisma.$disconnect(); });
}

export { seed, SEED_VERSION };
