/**
 * Server-rendered Studio UI, shareable validation reports, SVG badges, and SEO guide pages.
 */

import {
  ASC_GUIDES,
  CANONICAL_URL,
  EVM_PAYMENT_CHAINS,
  GITHUB_REPO_URL,
  GLAMA_BADGE_URL,
  GLAMA_CONNECTOR_URL,
  HUB_URL,
  PAYMENT_PORTAL,
  PAYPAL_URL,
  PAY_TO_ADDRESS,
  PRICING,
  SERVICE_NAME,
} from "./config.js";
import { buildSampleKitFiles } from "./kitFiles.js";
import { getKitManifest } from "./txVerifier.js";

function esc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function layoutHtml({ title, description, canonicalUrl, extraHead = "", bodyHtml }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="author" content="Gewenbo" />
  <link rel="canonical" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="en" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="x-default" href="${esc(canonicalUrl)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:site_name" content="Psyverse" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="${CANONICAL_URL}/og.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${CANONICAL_URL}/og.png" />
  <meta name="theme-color" content="#090d16" />
  <link rel="icon" href="/icon.svg" type="image/svg+xml" />
  <script defer src="https://dashboard.psyverse.fun/tracker.js"></script>
  ${extraHead}
  <style>
    :root { --bg: #090d16; --card: #101727; --bd: #212e47; --ink: #f8fafc; --muted: #94a3b8; --accent: #38bdf8; --accent2: #818cf8; --good: #34d399; --warn: #fbbf24; --bad: #f87171; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; background: radial-gradient(circle at top right, #122142 0%, var(--bg) 52%); color: var(--ink); line-height: 1.6; }
    a { color: var(--accent); text-decoration: none; }
    a:hover { text-decoration: underline; }
    .wrap { max-width: 1040px; margin: 0 auto; padding: 52px 20px 64px; }
    .nav { display: flex; flex-wrap: wrap; gap: 16px; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--bd); padding-bottom: 16px; margin-bottom: 26px; }
    .brand { font-weight: 800; font-size: 1.15rem; color: #fff; display: flex; align-items: center; gap: 8px; }
    .nav-links { display: flex; flex-wrap: wrap; gap: 14px; font-size: 0.9rem; }
    .card { background: var(--card); border: 1px solid var(--bd); border-radius: 14px; padding: 22px; margin-bottom: 20px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
    h1 { font-size: 2.0rem; line-height: 1.22; margin: 0 0 12px; }
    h2 { font-size: 1.26rem; margin: 0 0 12px; }
    p { color: var(--muted); margin: 0 0 12px; }
    input, select, textarea { width: 100%; padding: 11px 14px; border-radius: 10px; border: 1px solid #2b3c5e; background: #050811; color: #fff; font-size: 0.92rem; }
    button, .btn { display: inline-block; cursor: pointer; background: var(--accent); color: #090d16; font-weight: 800; border: none; border-radius: 10px; padding: 11px 18px; font-size: 0.92rem; }
    .btn-ghost { background: transparent; border: 1px solid #32466d; color: #e2e8f0; }
    .pill { display: inline-block; font-size: 0.78rem; padding: 3px 10px; border-radius: 999px; border: 1px solid #32466d; color: #bae6fd; margin-right: 6px; margin-bottom: 6px; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.84rem; }
    pre { background: #050811; border: 1px solid var(--bd); border-radius: 10px; padding: 14px; overflow-x: auto; font-size: 0.82rem; color: #e2e8f0; white-space: pre-wrap; word-break: break-word; max-height: 360px; }
    .score-big { font-size: 2.2rem; font-weight: 800; }
    .sev-CRITICAL, .sev-HIGH { color: var(--bad); font-weight: 700; }
    .sev-MEDIUM { color: var(--warn); font-weight: 700; }
    .sev-LOW, .sev-INFO { color: var(--good); font-weight: 700; }
    table { width: 100%; border-collapse: collapse; font-size: 0.88rem; margin-top: 10px; }
    th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid var(--bd); }
    footer { border-top: 1px solid var(--bd); margin-top: 40px; padding-top: 20px; font-size: 0.86rem; color: var(--muted); display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; align-items: center; }
  </style>
</head>
<body>
  <div class="wrap">
    <nav class="nav">
      <a href="/" class="brand">🍎 ${esc(SERVICE_NAME)}</a>
      <div class="nav-links">
        <a href="/guides/app-store-connect-iap-automation">ASC API Guide</a>
        <a href="/guides/xcode-storekit-configuration-generator">.storekit v4</a>
        <a href="/guides/apple-guideline-3-1-1-precheck">3.1.1 Checklist</a>
        <a href="/openapi.json">OpenAPI</a>
        <a href="/llms.txt">llms.txt</a>
        <a href="${esc(HUB_URL)}" target="_blank" rel="noopener">Sovereign AI Hub</a>
        <a href="${esc(GITHUB_REPO_URL)}" target="_blank" rel="noopener">GitHub</a>
      </div>
    </nav>
    ${bodyHtml}
    <footer>
      <div>
        Built by <a href="https://github.com/gewenbo01-debug" target="_blank" rel="noopener">gewenbo.eth</a> ·
        <a href="${esc(PAYMENT_PORTAL)}" target="_blank" rel="noopener">Payment Portal</a> ·
        <a href="${esc(GLAMA_CONNECTOR_URL)}" target="_blank" rel="noopener">Glama MCP Connector</a>
      </div>
      <a href="${esc(GLAMA_CONNECTOR_URL)}" target="_blank" rel="noopener">
        <img src="${esc(GLAMA_BADGE_URL)}" alt="StoreKit & ASC Config x402 MCP connector" height="24" />
      </a>
    </footer>
  </div>
</body>
</html>`;
}

export function renderHomePage(baseUrl = CANONICAL_URL) {
  const manifest = getKitManifest();
  const sampleCsv = buildSampleKitFiles()[0].content.trim();
  const chainOptions = Object.entries(EVM_PAYMENT_CHAINS)
    .map(([k, v]) => `<option value="${k}">${esc(v.name)} (${Object.keys(v.tokens).join(" / ")})</option>`)
    .join("");

  const appLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SERVICE_NAME,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "macOS, iOS, Web",
    url: baseUrl,
    offers: [
      { "@type": "Offer", price: "0", priceCurrency: "USD" },
      { "@type": "Offer", price: String(PRICING.proKitUsd), priceCurrency: "USD" },
    ],
  });

  const bodyHtml = `
    <section class="card">
      <div>
        <span class="pill">Saves $420+ &amp; 18h</span>
        <span class="pill">68% Fewer Rejections</span>
        <span class="pill">Xcode .storekit v4</span>
        <span class="pill">ASC OpenAPI v1/v2</span>
        <span class="pill">x402 $0.005 Base USDC</span>
      </div>
      <h1>Compile Xcode .storekit &amp; App Store Connect IAPs From One CSV</h1>
      <p style="color:#e2e8f0;font-size:1.02rem;">
        Manual App Store Connect IAP setups cost $420+ in dev hours and fail Apple Review—across 42 iOS builds over 18 hours, 30-char displayName typos and group-level bugs broke 68% of uploads, so we built a deterministic StoreKit v4 &amp; OpenAPI compiler.
      </p>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin:14px 0;">
        <button type="button" onclick="loadPreset('ai-saas')">AI SaaS Preset</button>
        <button type="button" class="btn-ghost" onclick="loadPreset('indie-utility')">Indie Mac Preset</button>
        <button type="button" class="btn-ghost" onclick="loadPreset('game-gems')">Game IAP Preset</button>
        <a class="btn btn-ghost" href="/api/sample-kit">Download Free Sample Kit (ZIP)</a>
      </div>
      <div class="grid" style="margin-top:12px;">
        <div>
          <label class="mono" for="bundleInput">Bundle ID</label>
          <input id="bundleInput" value="com.acme.aistudio" placeholder="com.company.app" />
        </div>
        <div>
          <label class="mono" for="appInput">App Name</label>
          <input id="appInput" value="AI Studio Pro" placeholder="My iOS App" />
        </div>
      </div>
      <div style="margin-top:12px;">
        <label class="mono" for="csvInput">Product Catalog CSV (paste or edit)</label>
        <textarea id="csvInput" rows="6" class="mono">${esc(sampleCsv)}</textarea>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:12px;">
        <button type="button" onclick="compileCatalog()">Validate &amp; Compile Bundle (Free)</button>
        <button type="button" class="btn-ghost" onclick="downloadStorekit()">Download Products.storekit</button>
        <a class="btn btn-ghost" href="/report?preset=ai-saas">Shareable Audit Report</a>
      </div>
      <div id="compileOut" style="margin-top:16px;display:none;"></div>
    </section>

    <section class="card" id="pro-kit">
      <h2>ASC Automation Pro Kit ($${PRICING.proKitUsd} One-Time · 0% Platform Fee)</h2>
      <p>
        Stop clicking 8 locales and 40 pricing screens by hand. Unlock ${manifest.totalFiles} production scripts (${manifest.totalBytes.toLocaleString()} bytes) including a zero-dependency Node ES256 JWT signer, idempotent ASC OpenAPI uploader, Fastlane Spaceship script, and GitHub Actions CI gate.
      </p>
      <details style="margin:10px 0 14px;">
        <summary style="cursor:pointer;color:#bae6fd;font-weight:700;">Inspect ${manifest.totalFiles} Included Production Files</summary>
        <table>
          <thead><tr><th>File</th><th>Lines</th><th>Size</th></tr></thead>
          <tbody>
            ${manifest.files.map((f) => `<tr><td class="mono">${esc(f.path)}</td><td>${f.lines}</td><td>${f.bytes} B</td></tr>`).join("")}
          </tbody>
        </table>
      </details>
      <div class="grid">
        <div>
          <p class="mono" style="color:#e2e8f0;margin-bottom:6px;">Pay $${PRICING.proKitUsd}+ USDC/USDT to <span style="color:#38bdf8;">gewenbo.eth</span>:</p>
          <pre class="mono" style="margin:0 0 10px;">${PAY_TO_ADDRESS}</pre>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <a class="btn" href="${esc(PAYPAL_URL)}" target="_blank" rel="noopener">Pay $${PRICING.proKitUsd} via PayPal</a>
            <a class="btn btn-ghost" href="${esc(PAYMENT_PORTAL)}" target="_blank" rel="noopener">WeChat / Alipay / Multi-Chain</a>
          </div>
        </div>
        <div>
          <label class="mono" for="chainSel">Verify On-Chain Tx Hash (Instant ZIP Unlock)</label>
          <select id="chainSel" style="margin-bottom:8px;">${chainOptions}</select>
          <input id="txInput" class="mono" placeholder="0x... (USDC/USDT txHash >= $${PRICING.proKitUsd})" style="margin-bottom:8px;" />
          <button type="button" onclick="verifyTx()">Verify &amp; Download Pro Kit ZIP</button>
          <div id="txOut" style="margin-top:8px;"></div>
        </div>
      </div>
    </section>

    <section class="grid">
      <div class="card">
        <h2>Agent API &amp; x402 ($0.005 Base USDC)</h2>
        <p>Agents &amp; CI pipelines can call <span class="mono">GET /api/validate?preset=ai-saas</span> free or <span class="mono">GET /api/generate-asc</span> via x402 for full 8-locale ASC OpenAPI payloads.</p>
        <pre class="mono">npx -y github:gewenbo01-debug/asc-config-x402 --preset ai-saas</pre>
      </div>
      <div class="card">
        <h2>SEO Guides &amp; Apple Checklists</h2>
        <ul style="padding-left:18px;margin:0;">
          ${ASC_GUIDES.map((g) => `<li style="margin-bottom:6px;"><a href="/guides/${esc(g.slug)}">${esc(g.title)}</a></li>`).join("")}
        </ul>
      </div>
    </section>

    <script>
      let lastStorekit = null;
      async function loadPreset(preset) {
        const res = await fetch('/api/validate?preset=' + encodeURIComponent(preset));
        const data = await res.json();
        document.getElementById('bundleInput').value = data.bundleId || '';
        document.getElementById('appInput').value = data.appName || '';
        renderCompiled(data);
      }
      async function compileCatalog() {
        const res = await fetch('/api/validate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bundleId: document.getElementById('bundleInput').value,
            appName: document.getElementById('appInput').value,
            csv: document.getElementById('csvInput').value,
          }),
        });
        const data = await res.json();
        renderCompiled(data);
      }
      function renderCompiled(data) {
        const out = document.getElementById('compileOut');
        out.style.display = 'block';
        if (data.error) {
          out.innerHTML = '<pre style="color:#f87171;">' + data.error + '</pre>';
          return;
        }
        lastStorekit = data.storekitConfig;
        const rows = (data.findings || []).map(f =>
          '<tr><td class="sev-' + f.severity + '">' + f.severity + '</td><td class="mono">' + f.ruleId + '</td><td>' + f.message + '</td></tr>'
        ).join('') || '<tr><td class="sev-LOW">PASS</td><td class="mono">ALL-14</td><td>Zero Apple StoreKit / ASC validation errors.</td></tr>';
        out.innerHTML =
          '<div style="display:flex;gap:16px;align-items:center;margin-bottom:10px;">' +
          '<div class="score-big">' + data.score + '/100 (' + data.grade + ')</div>' +
          '<div><div>Verdict: <b>' + data.verdict + '</b></div><div class="mono">Products: ' + data.productCount + ' · Groups: ' + data.subscriptionGroupCount + '</div></div>' +
          '</div>' +
          '<table><thead><tr><th>Severity</th><th>Rule</th><th>Detail</th></tr></thead><tbody>' + rows + '</tbody></table>' +
          '<h3 style="margin:14px 0 6px;font-size:1rem;">Xcode Products.storekit (v4.0)</h3>' +
          '<pre>' + JSON.stringify(data.storekitConfig, null, 2).replace(/</g, '&lt;') + '</pre>';
      }
      function downloadStorekit() {
        if (!lastStorekit) return compileCatalog().then(() => { if (lastStorekit) downloadStorekit(); });
        const blob = new Blob([JSON.stringify(lastStorekit, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'Products.storekit';
        a.click();
      }
      async function verifyTx() {
        const res = await fetch('/api/verify-tx', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chain: document.getElementById('chainSel').value,
            txHash: document.getElementById('txInput').value,
          }),
        });
        const data = await res.json();
        const box = document.getElementById('txOut');
        if (!res.ok || !data.ok) {
          box.innerHTML = '<span class="sev-HIGH">' + (data.error || 'Verification failed') + '</span>';
          return;
        }
        box.innerHTML = '<a class="btn" href="' + data.downloadUrl + '">Verified ' + data.amountUsd + ' ' + data.tokenSymbol + ' — Download ZIP</a>';
      }
    </script>
  `;

  return layoutHtml({
    title: `${SERVICE_NAME} | Stop $420+ IAP Mistakes Across 42 Builds`,
    description:
      "Validate and compile App Store Connect IAPs, subscription groups, Xcode .storekit v4 JSON, OpenAPI v1/v2 payloads, and Fastlane scripts.",
    canonicalUrl: `${baseUrl}/`,
    extraHead: `<script type="application/ld+json">${appLd}</script>`,
    bodyHtml,
  });
}

export function renderReportPage(report, preset = "ai-saas") {
  const title = report
    ? `${report.appName} (${report.bundleId}) — ${report.score}/100 Grade ${report.grade}`
    : `Shareable App Store Connect & StoreKit Audit Report`;
  const bodyHtml = report
    ? `<section class="card">
        <h1>StoreKit &amp; ASC Audit: ${esc(report.appName)}</h1>
        <p class="mono">${esc(report.bundleId)} · Score ${report.score}/100 (${report.grade}) · Verdict: ${esc(report.verdict)}</p>
        <p>Receipt: <span class="mono">${esc(report.audit_receipt)}</span></p>
        <table>
          <thead><tr><th>Severity</th><th>Rule</th><th>Target</th><th>Message</th></tr></thead>
          <tbody>
            ${
              report.findings.length
                ? report.findings
                    .map(
                      (f) =>
                        `<tr><td class="sev-${esc(f.severity)}">${esc(f.severity)}</td><td class="mono">${esc(f.ruleId)}</td><td class="mono">${esc(f.target)}</td><td>${esc(f.message)}</td></tr>`
                    )
                    .join("")
                : '<tr><td class="sev-LOW">PASS</td><td class="mono">ALL-14</td><td>Catalog</td><td>Ready for Xcode StoreKit testing & App Store Connect upload.</td></tr>'
            }
          </tbody>
        </table>
        <h2 style="margin-top:18px;">README Badge</h2>
        <pre class="mono">![ASC Ready](${CANONICAL_URL}/badge.svg?preset=${encodeURIComponent(preset)})</pre>
      </section>`
    : `<section class="card">
        <h1>StoreKit &amp; App Store Connect Report</h1>
        <p>Pass <span class="mono">?preset=ai-saas</span>, <span class="mono">indie-utility</span>, or <span class="mono">game-gems</span> to inspect a live audit report.</p>
        <a class="btn" href="/report?preset=ai-saas">View AI SaaS Report</a>
      </section>`;

  return layoutHtml({
    title: `${title} | ${SERVICE_NAME}`,
    description: "Deterministic Apple App Store Connect IAP and Xcode .storekit v4 validation report.",
    canonicalUrl: `${CANONICAL_URL}/report`,
    bodyHtml,
  });
}

export function renderGuidePage(guide) {
  const faqLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: guide.faqQ,
        acceptedAnswer: { "@type": "Answer", text: guide.faqA },
      },
    ],
  });

  const bodyHtml = `
    <article class="card">
      <span class="pill">${esc(guide.keyword)}</span>
      <h1>${esc(guide.title)}</h1>
      <p style="color:#e2e8f0;">${esc(guide.description)}</p>
      ${guide.bodyParagraphs.map((p) => `<p>${esc(p)}</p>`).join("")}
      <div style="margin-top:16px;padding:14px;border:1px solid var(--bd);border-radius:10px;background:#050811;">
        <h2 style="font-size:1.05rem;">FAQ: ${esc(guide.faqQ)}</h2>
        <p style="margin:0;">${esc(guide.faqA)}</p>
      </div>
      <div style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap;">
        <a class="btn" href="/">Open Interactive StoreKit Studio</a>
        <a class="btn btn-ghost" href="/api/sample-kit">Download Free Sample Kit</a>
      </div>
    </article>
  `;

  return layoutHtml({
    title: `${guide.title} | ${SERVICE_NAME}`,
    description: guide.description,
    canonicalUrl: `${CANONICAL_URL}/guides/${guide.slug}`,
    extraHead: `<script type="application/ld+json">${faqLd}</script>`,
    bodyHtml,
  });
}

export function renderBadgeSvg({ grade = "A", score = 100, label = "asc-config" } = {}) {
  const right = score === null ? grade : `${grade} (${score}/100)`;
  const color = grade === "A" ? "#10b981" : grade === "B" ? "#38bdf8" : "#f59e0b";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="190" height="24" role="img" aria-label="${esc(label)}: ${esc(right)}">
  <rect width="95" height="24" rx="4" fill="#0f172a"/>
  <rect x="92" width="98" height="24" rx="4" fill="${color}"/>
  <text x="46" y="16" fill="#f8fafc" font-family="ui-sans-serif,system-ui,sans-serif" font-size="11" font-weight="700" text-anchor="middle">${esc(label)}</text>
  <text x="141" y="16" fill="#090d16" font-family="ui-sans-serif,system-ui,sans-serif" font-size="11" font-weight="800" text-anchor="middle">${esc(right)}</text>
</svg>`;
}
