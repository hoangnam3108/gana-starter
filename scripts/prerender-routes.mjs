#!/usr/bin/env node
/* ==========================================================================
   Gana Design — Static SEO Prerenderer for Multi-Page Routes
   Runs right after `vite build` to emit dedicated, Googlebot-ready HTML
   files for every SEO route with unique <title>, <meta description>,
   <link rel="canonical">, OG/Twitter tags, unique <h1>, visible route
   breadcrumb banner, and route-specific JSON-LD.
   ========================================================================== */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SEO_ROUTES, SITE_ORIGIN } from '../src/data/routesData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '../dist');
const BASE_HTML_PATH = path.join(DIST_DIR, 'index.html');

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildRouteBannerHtml(route) {
  const crumbItems = (route.breadcrumb || [])
    .map((c, idx, arr) => {
      const isLast = idx === arr.length - 1;
      if (isLast) {
        return `<li aria-current="page">${escapeHtml(c.label)}</li>`;
      }
      return `<li><a href="${escapeHtml(c.path)}" data-route-link>${escapeHtml(c.label)}</a></li>`;
    })
    .join('<li aria-hidden="true">/</li>');

  const quickLinks = [
    { path: '/kho-do-hoa-2tb', label: 'Kho Đồ Hoạ 2TB · 199K' },
    { path: '/dich-vu/thiet-ke-logo', label: 'Thiết kế Logo' },
    { path: '/dich-vu/thiet-ke-bao-bi', label: 'Thiết kế Bao bì' },
    { path: '/dich-vu/catalogue-profile', label: 'Catalogue & Profile' },
    { path: '/du-an', label: 'Kho Dự án' },
    { path: '/blog', label: 'Blog kiến thức' },
  ]
    .map(
      (link) =>
        `<a class="route-pill${link.path === route.path ? ' is-active' : ''}" href="${link.path}" data-route-link>${link.label}</a>`
    )
    .join('');

  return `<section class="route-hero" id="route-banner" data-active-route="${escapeHtml(route.path)}">
        <div class="container">
          <nav class="route-breadcrumb" aria-label="Breadcrumb">
            <ol>${crumbItems}</ol>
          </nav>
          <p class="section-eyebrow">${escapeHtml(route.eyebrow)}</p>
          <h1 class="route-hero__title">${escapeHtml(route.h1)}</h1>
          <p class="route-hero__lead">${escapeHtml(route.lead)}</p>
          <div class="route-hero__actions">
            ${
              route.path === '/kho-do-hoa-2tb'
                ? '<button type="button" class="btn btn--primary" data-open-vault-modal>Mua ngay 199.000đ · Mở Drive ngay</button><a class="btn btn--secondary" href="#kho-do-hoa-2tb">Xem chi tiết 31 thư mục 2TB</a>'
                : '<a class="btn btn--primary" href="#uoc-tinh-chi-phi">Ước tính chi phí nhanh</a><a class="btn btn--secondary" href="#lien-he">Nhận báo giá trong 15 phút</a>'
            }
          </div>
          <nav class="route-switcher" aria-label="Chuyển nhanh trang dịch vụ">${quickLinks}</nav>
        </div>
      </section>`;
}

function buildRouteJsonLd(route) {
  const breadcrumbItems = (route.breadcrumb || []).map((c, idx) => ({
    '@type': 'ListItem',
    position: idx + 1,
    name: c.label,
    item: `${SITE_ORIGIN}${c.path}`,
  }));

  const primaryNode =
    route.schemaType === 'Product'
      ? {
          '@type': 'Product',
          '@id': `${route.canonical}#product`,
          name: route.serviceName || route.h1,
          description: route.description,
          image: `${SITE_ORIGIN}/images/og-image.jpg`,
          sku: 'GANA-VIP-2TB',
          brand: {
            '@type': 'Brand',
            name: 'Gana Design',
          },
          offers: {
            '@type': 'Offer',
            url: route.canonical,
            priceCurrency: route.productCurrency || 'VND',
            price: route.productPrice || '199000',
            priceValidUntil: '2026-12-31',
            availability: 'https://schema.org/InStock',
            itemCondition: 'https://schema.org/NewCondition',
            seller: { '@id': `${SITE_ORIGIN}/#organization` },
          },
        }
      : {
          '@type': route.schemaType || 'WebPage',
          '@id': `${route.canonical}#main`,
          name: route.h1,
          description: route.description,
          url: route.canonical,
          provider: { '@id': `${SITE_ORIGIN}/#organization` },
          areaServed: { '@type': 'Country', name: 'Vietnam' },
        };

  const graph = [
    primaryNode,
    {
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbItems,
    },
  ];

  return `<script type="application/ld+json" id="route-jsonld">${JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graph,
  })}</script>`;
}

function prerender() {
  if (!fs.existsSync(BASE_HTML_PATH)) {
    throw new Error('dist/index.html not found. Run vite build first.');
  }

  const baseHtml = fs.readFileSync(BASE_HTML_PATH, 'utf-8');
  let count = 0;

  for (const route of Object.values(SEO_ROUTES)) {
    if (route.isHome) continue;

    let html = baseHtml;

    // 1. Replace <title>, <meta description>, canonical, OG, Twitter
    html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(route.title)}</title>`);
    html = html.replace(
      /<meta\s+name="description"[\s\S]*?\/>/,
      `<meta name="description" content="${escapeHtml(route.description)}" />`
    );
    html = html.replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
      `<link rel="canonical" href="${escapeHtml(route.canonical)}" />`
    );
    html = html.replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:url" content="${escapeHtml(route.canonical)}" />`
    );
    html = html.replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:title" content="${escapeHtml(route.title)}" />`
    );
    html = html.replace(
      /<meta\s+property="og:description"[\s\S]*?\/>/,
      `<meta property="og:description" content="${escapeHtml(route.description)}" />`
    );
    html = html.replace(
      /<meta\s+name="twitter:url"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:url" content="${escapeHtml(route.canonical)}" />`
    );
    html = html.replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:title" content="${escapeHtml(route.title)}" />`
    );
    html = html.replace(
      /<meta\s+name="twitter:description"[\s\S]*?\/>/,
      `<meta name="twitter:description" content="${escapeHtml(route.description)}" />`
    );

    // 2. Inject route-specific JSON-LD before </head>
    html = html.replace('</head>', `    ${buildRouteJsonLd(route)}\n  </head>`);

    // 3. Downgrade homepage hero <h1> to <h2> so each prerendered route has strictly ONE <h1>
    html = html.replace('<h1 class="hero-title">', '<h2 class="hero-title">');
    html = html.replace(
      'nâng tầm vị thế doanh nghiệp\n            </h1>',
      'nâng tầm vị thế doanh nghiệp\n            </h2>'
    );

    // 4. Mark <body> as dedicated subroute & populate visible route SEO banner
    html = html.replace(
      '<body>',
      `<body class="is-subroute" data-route="${escapeHtml(route.path)}">`
    );
    html = html.replace(
      '<div id="route-banner-slot"></div>',
      `<div id="route-banner-slot">${buildRouteBannerHtml(route)}</div>`
    );

    const outDir = path.join(DIST_DIR, route.path.replace(/^\/+/, ''));
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf-8');
    count += 1;
    console.log(`[PRERENDER] ${route.path} -> dist${route.path}/index.html`);
  }

  console.log(`Prerendered ${count} SEO static HTML routes cleanly!`);
}

prerender();
