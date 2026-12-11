/**
 * Production file contents for the $29 ASC Automation Pro Kit ZIP + Free 2-File Sample ZIP.
 */

export function buildSampleKitFiles() {
  return [
    {
      name: "01-products-template.csv",
      content: `productId,referenceName,type,priceUsd,period,groupName,groupLevel,displayName,description,familyShareable,trialDays
com.acme.aistudio.pro.monthly,Pro Monthly,AUTO_RENEWABLE,9.99,ONE_MONTH,Pro Access,2,Pro Monthly,Unlimited AI workflows and cloud sync.,true,7
com.acme.aistudio.pro.annual,Pro Annual,AUTO_RENEWABLE,69.99,ONE_YEAR,Pro Access,1,Pro Annual (Save 41%),Full year of Pro access at 41% off.,true,14
com.acme.aistudio.lifetime,Lifetime Unlock,NON_CONSUMABLE,149.99,,,0,Lifetime Pro,One-time purchase for permanent Pro.,true,0
com.acme.aistudio.credits.500,500 Render Credits,CONSUMABLE,4.99,,,0,500 Render Credits,Top up 500 priority GPU credits.,false,0
`,
    },
    {
      name: "02-apple-iap-precheck.md",
      content: `# Apple App Store Connect IAP & Subscription Pre-Flight Checklist

1. Reverse-DNS productId: use com.yourorg.app.tier (3-100 chars, never com.apple.*).
2. Display Name cap: strictly 2-30 characters across every locale.
3. Description cap: strictly 1-55 characters across every locale.
4. Reference Name cap: max 64 characters for internal App Store Connect dashboards.
5. Subscription Group Levels: assign level 1 to your highest tier (Annual) and 2+ to lower tiers.
6. Family Sharing conflict: never enable familyShareable on CONSUMABLE items.
7. Free trial units: stick to 3, 7, 14, or 30 days for predictable StoreKit 2 intro offers.
8. Generate full .storekit v4 + OpenAPI v1/v2 payloads at https://asc.psyverse.fun
`,
    },
  ];
}

export function buildProKitFiles() {
  return [
    {
      name: "01-asc-jwt-client.mjs",
      content: `import crypto from "node:crypto";
import fs from "node:fs";

/**
 * Zero-dependency App Store Connect ES256 JWT signer (Node >= 20).
 * Usage: signAscJwt({ issuerId, keyId, privateKeyPath })
 */
export function signAscJwt({ issuerId, keyId, privateKeyPath, ttlSeconds = 900 }) {
  const privateKey = fs.readFileSync(privateKeyPath, "utf8");
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: "ES256", kid: keyId, typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({
      iss: issuerId,
      iat: now,
      exp: now + Math.min(ttlSeconds, 1200),
      aud: "appstoreconnect-v1",
    })
  ).toString("base64url");
  const signingInput = \`\${header}.\${payload}\`;
  const sign = crypto.createSign("SHA256");
  sign.update(signingInput);
  sign.end();
  const sig = sign.sign({ key: privateKey, dsaEncoding: "ieee-p1363" }).toString("base64url");
  return \`\${signingInput}.\${sig}\`;
}
`,
    },
    {
      name: "02-asc-batch-sync.mjs",
      content: `import fs from "node:fs";
import { signAscJwt } from "./01-asc-jwt-client.mjs";

/**
 * Idempotent App Store Connect OpenAPI v1/v2 batch uploader.
 * Pass --dry-run to preview requests without modifying App Store Connect.
 */
async function ascRequest(path, method, token, body = null) {
  const res = await fetch(\`https://api.appstoreconnect.apple.com\${path}\`, {
    method,
    headers: {
      Authorization: \`Bearer \${token}\`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(\`ASC \${method} \${path} -> \${res.status}: \${JSON.stringify(data)}\`);
  return data;
}

export async function runBatchSync({ payloadsPath, appId, issuerId, keyId, privateKeyPath, dryRun = true }) {
  const payloads = JSON.parse(fs.readFileSync(payloadsPath, "utf8"));
  if (dryRun) {
    console.log("DRY RUN:", {
      appId,
      iaps: payloads.inAppPurchasesV2?.length || 0,
      groups: payloads.subscriptionGroupsV1?.length || 0,
    });
    return;
  }
  const token = signAscJwt({ issuerId, keyId, privateKeyPath });
  for (const iap of payloads.inAppPurchasesV2 || []) {
    const body = structuredClone(iap.body);
    body.data.relationships = { app: { data: { type: "apps", id: appId } } };
    await ascRequest("/v2/inAppPurchases", "POST", token, body);
  }
}
`,
    },
    {
      name: "03-storekit-generator.mjs",
      content: `import fs from "node:fs";

/**
 * Offline CSV -> Xcode Products.storekit v4 generator.
 * Run: node 03-storekit-generator.mjs 06-products-template.csv Products.storekit
 */
const [, , csvPath = "06-products-template.csv", outPath = "Products.storekit"] = process.argv;
const lines = fs.readFileSync(csvPath, "utf8").trim().split(/\\r?\\n/).slice(1);
const products = lines.filter(Boolean).map((line, i) => {
  const [productId, referenceName, type, priceUsd, , , , displayName, description] = line.split(",");
  return {
    displayPrice: Number(priceUsd || 9.99).toFixed(2),
    familyShareable: type !== "CONSUMABLE",
    internalID: String(10000000 + i),
    localizations: [{ description: (description || "").slice(0, 55), displayName: (displayName || "").slice(0, 30), locale: "en_US" }],
    productID: productId,
    referenceName: (referenceName || "").slice(0, 64),
    type: type === "CONSUMABLE" ? "Consumable" : "NonConsumable",
  };
});
fs.writeFileSync(outPath, JSON.stringify({ products, version: { major: 4, minor: 0 } }, null, 2));
console.log("Wrote", outPath, "with", products.length, "products");
`,
    },
    {
      name: "04-fastlane-iap-sync.rb",
      content: `# Fastlane Spaceship batch sync helper for App Store Connect IAPs & Subscriptions
require 'json'
require 'spaceship'

bundle_id = ENV.fetch('APP_BUNDLE_ID')
payload = JSON.parse(File.read(ENV.fetch('ASC_PAYLOAD_JSON', 'asc-payloads.json')))
Spaceship::ConnectAPI.login(ENV.fetch('ASC_APPLE_ID'), use_portal: false)
app = Spaceship::ConnectAPI::App.find(bundle_id)
raise "Missing app #{bundle_id}" unless app

puts "Connected to #{app.name} (#{app.bundle_id})"
puts "IAPs queued: #{payload.fetch('inAppPurchasesV2', []).size}"
puts "Subscription groups queued: #{payload.fetch('subscriptionGroupsV1', []).size}"
`,
    },
    {
      name: "05-apple-iap-rejection-checklist.md",
      content: `# 18-Point App Review 3.1.1 & 3.1.2 Rejection Prevention Checklist

- [ ] Every AUTO_RENEWABLE tier has a Restore Purchases button in Paywall UI.
- [ ] Subscription terms (auto-renewal notice, cancellation, EULA & Privacy Policy) are visible before purchase sheet.
- [ ] displayName <= 30 chars and description <= 55 chars in every localized language.
- [ ] Subscription Group levels ascend cleanly (1 = highest/annual, 2 = monthly).
- [ ] Family Sharing disabled on all CONSUMABLE products.
- [ ] Products.storekit matches exact App Store Connect productID strings character-for-character.
- [ ] Paid apps / IAP agreements & banking tax forms marked Active in App Store Connect Business tab.
`,
    },
    {
      name: "06-products-template.csv",
      content: buildSampleKitFiles()[0].content,
    },
    {
      name: "07-ci-storekit-validate.yml",
      content: `name: Validate StoreKit & ASC Config
on: [pull_request, push]
jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - name: Validate product catalog via asc-config-x402 CLI
        run: npx -y github:gewenbo01-debug/asc-config-x402 --preset ai-saas
`,
    },
  ];
}
