/**
 * Deterministic App Store Connect & Xcode .storekit v4 Config Engine + 10-Rule Validator.
 */

import crypto from "node:crypto";

export const VALID_TYPES = new Set([
  "NON_CONSUMABLE",
  "CONSUMABLE",
  "NON_RENEWING_SUBSCRIPTION",
  "AUTO_RENEWABLE",
]);

export const PERIOD_TO_ISO = {
  ONE_WEEK: "P1W",
  ONE_MONTH: "P1M",
  TWO_MONTHS: "P2M",
  THREE_MONTHS: "P3M",
  SIX_MONTHS: "P6M",
  ONE_YEAR: "P1Y",
};

export const TRIAL_UNITS = {
  3: { unit: "DAY", numberOfUnits: 3, ascDuration: "THREE_DAYS" },
  7: { unit: "WEEK", numberOfUnits: 1, ascDuration: "ONE_WEEK" },
  14: { unit: "WEEK", numberOfUnits: 2, ascDuration: "TWO_WEEKS" },
  30: { unit: "MONTH", numberOfUnits: 1, ascDuration: "ONE_MONTH" },
};

export const SUPPORTED_LOCALES = [
  "en-US",
  "zh-Hans",
  "ja",
  "de-DE",
  "fr-FR",
  "es-ES",
  "ko",
  "pt-BR",
];

export const PRESET_CATALOGS = {
  "ai-saas": {
    bundleId: "com.psyverse.aistudio",
    appName: "AI Studio Pro",
    teamId: "TEAM123456",
    products: [
      {
        productId: "com.psyverse.aistudio.pro.monthly",
        referenceName: "Pro Monthly",
        type: "AUTO_RENEWABLE",
        priceUsd: 9.99,
        period: "ONE_MONTH",
        groupName: "Pro Access",
        groupLevel: 2,
        displayName: "Pro Monthly",
        description: "Unlimited AI workflows and cloud sync.",
        familyShareable: true,
        trialDays: 7,
      },
      {
        productId: "com.psyverse.aistudio.pro.annual",
        referenceName: "Pro Annual",
        type: "AUTO_RENEWABLE",
        priceUsd: 69.99,
        period: "ONE_YEAR",
        groupName: "Pro Access",
        groupLevel: 1,
        displayName: "Pro Annual (Save 41%)",
        description: "Full year of Pro access at 41% off.",
        familyShareable: true,
        trialDays: 14,
      },
      {
        productId: "com.psyverse.aistudio.lifetime",
        referenceName: "Lifetime Unlock",
        type: "NON_CONSUMABLE",
        priceUsd: 149.99,
        period: "",
        groupName: "",
        groupLevel: 0,
        displayName: "Lifetime Pro",
        description: "One-time purchase for permanent Pro.",
        familyShareable: true,
        trialDays: 0,
      },
      {
        productId: "com.psyverse.aistudio.credits.500",
        referenceName: "500 Render Credits",
        type: "CONSUMABLE",
        priceUsd: 4.99,
        period: "",
        groupName: "",
        groupLevel: 0,
        displayName: "500 Render Credits",
        description: "Top up 500 priority GPU credits.",
        familyShareable: false,
        trialDays: 0,
      },
    ],
  },
  "indie-utility": {
    bundleId: "com.indie.focusbar",
    appName: "FocusBar Mac",
    teamId: "INDIE98765",
    products: [
      {
        productId: "com.indie.focusbar.plus.monthly",
        referenceName: "Plus Monthly",
        type: "AUTO_RENEWABLE",
        priceUsd: 3.99,
        period: "ONE_MONTH",
        groupName: "FocusBar Plus",
        groupLevel: 2,
        displayName: "FocusBar Plus Monthly",
        description: "Calendar sync and focus timers.",
        familyShareable: true,
        trialDays: 7,
      },
      {
        productId: "com.indie.focusbar.plus.yearly",
        referenceName: "Plus Yearly",
        type: "AUTO_RENEWABLE",
        priceUsd: 24.99,
        period: "ONE_YEAR",
        groupName: "FocusBar Plus",
        groupLevel: 1,
        displayName: "FocusBar Plus Yearly",
        description: "Best value annual Mac license.",
        familyShareable: true,
        trialDays: 14,
      },
      {
        productId: "com.indie.focusbar.lifetime",
        referenceName: "FocusBar Lifetime",
        type: "NON_CONSUMABLE",
        priceUsd: 49.99,
        period: "",
        groupName: "",
        groupLevel: 0,
        displayName: "Lifetime License",
        description: "Unlock all FocusBar features forever.",
        familyShareable: true,
        trialDays: 0,
      },
    ],
  },
  "game-gems": {
    bundleId: "com.arcade.skyquest",
    appName: "SkyQuest RPG",
    teamId: "GAME554433",
    products: [
      {
        productId: "com.arcade.skyquest.gems.100",
        referenceName: "Pouch of 100 Gems",
        type: "CONSUMABLE",
        priceUsd: 0.99,
        period: "",
        groupName: "",
        groupLevel: 0,
        displayName: "100 Sky Gems",
        description: "Instant pack of 100 Sky Gems.",
        familyShareable: false,
        trialDays: 0,
      },
      {
        productId: "com.arcade.skyquest.gems.1200",
        referenceName: "Chest of 1200 Gems",
        type: "CONSUMABLE",
        priceUsd: 9.99,
        period: "",
        groupName: "",
        groupLevel: 0,
        displayName: "1,200 Sky Gems",
        description: "Bonus 20% gem chest for upgrades.",
        familyShareable: false,
        trialDays: 0,
      },
      {
        productId: "com.arcade.skyquest.vip.monthly",
        referenceName: "VIP Explorer Pass",
        type: "AUTO_RENEWABLE",
        priceUsd: 4.99,
        period: "ONE_MONTH",
        groupName: "VIP Pass",
        groupLevel: 1,
        displayName: "VIP Explorer Pass",
        description: "Daily bonus gems and zero ads.",
        familyShareable: false,
        trialDays: 3,
      },
    ],
  },
};

function deterministicId(seed) {
  return crypto.createHash("sha256").update(seed).digest("hex").slice(0, 8).toUpperCase();
}

function parseBool(v) {
  if (typeof v === "boolean") return v;
  const s = String(v || "").trim().toLowerCase();
  return s === "true" || s === "1" || s === "yes";
}

function splitCsvLine(line) {
  const out = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      out.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

export function parseCatalogInput({ preset = "", csv = "", bundleId = "", appName = "", products = null } = {}) {
  if (preset && PRESET_CATALOGS[preset]) {
    const base = structuredClone(PRESET_CATALOGS[preset]);
    if (bundleId) {
      const oldPrefix = base.bundleId;
      base.bundleId = String(bundleId).trim();
      base.products = base.products.map((p) => ({
        ...p,
        productId: p.productId.startsWith(oldPrefix)
          ? base.bundleId + p.productId.slice(oldPrefix.length)
          : p.productId,
      }));
    }
    if (appName) base.appName = String(appName).trim();
    return base;
  }

  if (Array.isArray(products) && products.length > 0) {
    return {
      bundleId: String(bundleId || "com.example.app").trim(),
      appName: String(appName || "My iOS App").trim(),
      teamId: "TEAM000001",
      products: products.map((p) => ({
        productId: String(p.productId || "").trim(),
        referenceName: String(p.referenceName || p.displayName || "").trim(),
        type: String(p.type || "NON_CONSUMABLE").trim().toUpperCase(),
        priceUsd: Number(p.priceUsd ?? p.price ?? 0),
        period: String(p.period || "").trim().toUpperCase(),
        groupName: String(p.groupName || "").trim(),
        groupLevel: Number(p.groupLevel || 1),
        displayName: String(p.displayName || p.referenceName || "").trim(),
        description: String(p.description || "").trim(),
        familyShareable: parseBool(p.familyShareable),
        trialDays: Number(p.trialDays || 0),
      })),
    };
  }

  if (csv && typeof csv === "string" && csv.trim()) {
    const lines = csv
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("#"));
    if (lines.length < 2) {
      throw new Error("CSV must include a header row and at least 1 product row.");
    }
    const headers = splitCsvLine(lines[0]).map((h) => h.trim());
    const rows = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = splitCsvLine(lines[i]);
      const obj = {};
      headers.forEach((h, idx) => {
        obj[h] = cols[idx] ?? "";
      });
      rows.push({
        productId: String(obj.productId || obj.product_id || "").trim(),
        referenceName: String(obj.referenceName || obj.reference_name || obj.displayName || "").trim(),
        type: String(obj.type || "NON_CONSUMABLE").trim().toUpperCase(),
        priceUsd: Number(obj.priceUsd ?? obj.price_usd ?? obj.price ?? 0),
        period: String(obj.period || "").trim().toUpperCase(),
        groupName: String(obj.groupName || obj.group_name || "").trim(),
        groupLevel: Number(obj.groupLevel || obj.group_level || 1),
        displayName: String(obj.displayName || obj.display_name || obj.referenceName || "").trim(),
        description: String(obj.description || "").trim(),
        familyShareable: parseBool(obj.familyShareable ?? obj.family_shareable),
        trialDays: Number(obj.trialDays ?? obj.trial_days ?? 0),
      });
    }
    return {
      bundleId: String(bundleId || "com.example.app").trim(),
      appName: String(appName || "CSV App Catalog").trim(),
      teamId: "TEAM000001",
      products: rows,
    };
  }

  throw new Error("Provide preset ('ai-saas'|'indie-utility'|'game-gems'), csv text, or products array.");
}

export function validateAndCompileCatalog(input) {
  const catalog = parseCatalogInput(input);
  const findings = [];
  let score = 100;

  const addFinding = (ruleId, severity, target, message, fix) => {
    const penalties = { CRITICAL: 22, HIGH: 14, MEDIUM: 7, LOW: 3 };
    score = Math.max(0, score - (penalties[severity] || 5));
    findings.push({ ruleId, severity, target, message, fix });
  };

  if (!/^[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/.test(catalog.bundleId)) {
    addFinding(
      "ASC-001",
      "CRITICAL",
      catalog.bundleId,
      "Invalid reverse-DNS bundleId format.",
      "Use a reverse-DNS identifier like com.company.appname."
    );
  }

  if (!catalog.products.length) {
    addFinding("ASC-002", "CRITICAL", "products", "No products defined.", "Add at least one IAP or subscription.");
  }

  const seenIds = new Set();
  const groupLevels = new Map();

  for (const p of catalog.products) {
    if (!p.productId || !/^[A-Za-z0-9._]{3,100}$/.test(p.productId) || p.productId.startsWith("com.apple.")) {
      addFinding(
        "ASC-003",
        "CRITICAL",
        p.productId || "(empty)",
        "productId must be 3-100 chars [A-Za-z0-9._] and cannot use reserved com.apple.* prefix.",
        `Use ${catalog.bundleId}.pro.monthly`
      );
    } else if (seenIds.has(p.productId)) {
      addFinding("ASC-004", "CRITICAL", p.productId, "Duplicate productId detected.", "Make every productId unique.");
    }
    seenIds.add(p.productId);

    if (!VALID_TYPES.has(p.type)) {
      addFinding(
        "ASC-005",
        "CRITICAL",
        p.productId,
        `Invalid product type '${p.type}'.`,
        "Use AUTO_RENEWABLE, NON_CONSUMABLE, CONSUMABLE, or NON_RENEWING_SUBSCRIPTION."
      );
    }

    if (!p.referenceName || p.referenceName.length > 64) {
      addFinding(
        "ASC-006",
        "HIGH",
        p.productId,
        `referenceName length (${p.referenceName.length}) must be 1..64 characters.`,
        "Shorten internal referenceName to <= 64 characters."
      );
    }

    if (p.displayName.length < 2 || p.displayName.length > 30) {
      addFinding(
        "ASC-007",
        "HIGH",
        p.productId,
        `Localized displayName '${p.displayName}' (${p.displayName.length} chars) violates Apple's 2..30 char limit.`,
        "Trim displayName to <= 30 characters so App Store Connect API does not reject upload."
      );
    }

    if (!p.description || p.description.length > 55) {
      addFinding(
        "ASC-008",
        "HIGH",
        p.productId,
        `Localized description (${p.description.length} chars) must be 1..55 characters.`,
        "Trim description to <= 55 characters (App Store Connect strict cap)."
      );
    }

    if (!Number.isFinite(p.priceUsd) || p.priceUsd <= 0) {
      addFinding("ASC-009", "CRITICAL", p.productId, "Price must be a positive USD amount.", "Set priceUsd e.g. 9.99.");
    } else {
      const cents = Math.round(p.priceUsd * 100) % 100;
      if (cents !== 99 && cents !== 49 && cents !== 0) {
        addFinding(
          "ASC-010",
          "LOW",
          p.productId,
          `Non-standard USD ending ($${p.priceUsd.toFixed(2)}) may map unevenly across Apple regional tiers.`,
          "Prefer Apple standard .99 or .49 price points."
        );
      }
    }

    if (p.type === "CONSUMABLE" && p.familyShareable) {
      addFinding(
        "ASC-011",
        "HIGH",
        p.productId,
        "Apple forbids Family Sharing on CONSUMABLE products.",
        "Set familyShareable=false for consumables."
      );
    }

    if (p.type === "AUTO_RENEWABLE") {
      if (!PERIOD_TO_ISO[p.period]) {
        addFinding(
          "ASC-012",
          "CRITICAL",
          p.productId,
          `Invalid subscription period '${p.period}' for AUTO_RENEWABLE.`,
          "Use ONE_WEEK, ONE_MONTH, TWO_MONTHS, THREE_MONTHS, SIX_MONTHS, or ONE_YEAR."
        );
      }
      if (p.trialDays && !TRIAL_UNITS[p.trialDays]) {
        addFinding(
          "ASC-013",
          "MEDIUM",
          p.productId,
          `Trial duration ${p.trialDays}d is non-standard; Apple prefers 3, 7, 14, or 30 days.`,
          "Set trialDays to 0, 3, 7, 14, or 30."
        );
      }
      const gName = p.groupName || "Default Subscriptions";
      if (!groupLevels.has(gName)) groupLevels.set(gName, new Set());
      const lvl = Number(p.groupLevel || 1);
      if (groupLevels.get(gName).has(lvl)) {
        addFinding(
          "ASC-014",
          "MEDIUM",
          p.productId,
          `Duplicate groupLevel ${lvl} inside subscription group '${gName}'.`,
          "Assign distinct ascending levels (1=highest tier) for clean upgrade/downgrade paths."
        );
      }
      groupLevels.get(gName).add(lvl);
    }
  }

  // Compile Xcode .storekit v4 JSON
  const nonSubProducts = [];
  const groupsMap = new Map();

  for (const p of catalog.products) {
    const loc = [
      {
        description: p.description.slice(0, 55),
        displayName: p.displayName.slice(0, 30),
        locale: "en_US",
      },
    ];
    if (p.type === "AUTO_RENEWABLE") {
      const gName = p.groupName || "Default Subscriptions";
      if (!groupsMap.has(gName)) {
        groupsMap.set(gName, {
          id: deterministicId(`${catalog.bundleId}:${gName}`),
          localizations: [],
          name: gName,
          subscriptions: [],
        });
      }
      const introOffer =
        p.trialDays && TRIAL_UNITS[p.trialDays]
          ? {
              internalID: deterministicId(`intro:${p.productId}`),
              paymentMode: "free",
              subscriptionPeriod: TRIAL_UNITS[p.trialDays].unit === "DAY"
                ? `P${TRIAL_UNITS[p.trialDays].numberOfUnits}D`
                : TRIAL_UNITS[p.trialDays].unit === "WEEK"
                  ? `P${TRIAL_UNITS[p.trialDays].numberOfUnits}W`
                  : `P${TRIAL_UNITS[p.trialDays].numberOfUnits}M`,
            }
          : null;
      groupsMap.get(gName).subscriptions.push({
        adHocOffers: [],
        codeOffers: [],
        displayPrice: Number.isFinite(p.priceUsd) ? p.priceUsd.toFixed(2) : "9.99",
        familyShareable: Boolean(p.familyShareable),
        groupNumber: Number(p.groupLevel || 1),
        internalID: deterministicId(`sub:${p.productId}`),
        introductoryOffer: introOffer,
        localizations: loc,
        productID: p.productId,
        recurringSubscriptionPeriod: PERIOD_TO_ISO[p.period] || "P1M",
        referenceName: p.referenceName.slice(0, 64),
        subscriptionGroupID: deterministicId(`${catalog.bundleId}:${gName}`),
        type: "RecurringSubscription",
      });
    } else {
      nonSubProducts.push({
        displayPrice: Number.isFinite(p.priceUsd) ? p.priceUsd.toFixed(2) : "9.99",
        familyShareable: p.type === "CONSUMABLE" ? false : Boolean(p.familyShareable),
        internalID: deterministicId(`iap:${p.productId}`),
        localizations: loc,
        productID: p.productId,
        referenceName: p.referenceName.slice(0, 64),
        type:
          p.type === "CONSUMABLE"
            ? "Consumable"
            : p.type === "NON_RENEWING_SUBSCRIPTION"
              ? "NonRenewingSubscription"
              : "NonConsumable",
      });
    }
  }

  const storekitConfig = {
    identifier: deterministicId(`storekit:${catalog.bundleId}`),
    nonRenewingSubscriptions: [],
    products: nonSubProducts,
    settings: {
      _applicationInternalID: deterministicId(`app:${catalog.bundleId}`),
      _developerTeamID: catalog.teamId || "TEAM000001",
      _failTransactionsEnabled: false,
      _locale: "en_US",
      _storefront: "USA",
      _storeKitErrors: [],
    },
    subscriptionGroups: Array.from(groupsMap.values()),
    version: { major: 4, minor: 0 },
  };

  // Compile App Store Connect OpenAPI v1/v2 batch payloads
  const ascApiPayloads = {
    inAppPurchasesV2: catalog.products
      .filter((p) => p.type !== "AUTO_RENEWABLE")
      .map((p) => ({
        endpoint: "POST https://api.appstoreconnect.apple.com/v2/inAppPurchases",
        body: {
          data: {
            type: "inAppPurchases",
            attributes: {
              name: p.referenceName.slice(0, 64),
              productId: p.productId,
              inAppPurchaseType: p.type,
              familySharable: p.type === "CONSUMABLE" ? false : Boolean(p.familyShareable),
            },
          },
        },
        localizations: SUPPORTED_LOCALES.map((locale) => ({
          locale,
          name: p.displayName.slice(0, 30),
          description: p.description.slice(0, 55),
        })),
      })),
    subscriptionGroupsV1: Array.from(groupsMap.keys()).map((groupName) => ({
      endpoint: "POST https://api.appstoreconnect.apple.com/v1/subscriptionGroups",
      body: {
        data: {
          type: "subscriptionGroups",
          attributes: { referenceName: groupName },
        },
      },
      subscriptions: catalog.products
        .filter((p) => p.type === "AUTO_RENEWABLE" && (p.groupName || "Default Subscriptions") === groupName)
        .map((p) => ({
          endpoint: "POST https://api.appstoreconnect.apple.com/v1/subscriptions",
          body: {
            data: {
              type: "subscriptions",
              attributes: {
                name: p.referenceName.slice(0, 64),
                productId: p.productId,
                subscriptionPeriod: PERIOD_TO_ISO[p.period] ? p.period : "ONE_MONTH",
                groupLevel: Number(p.groupLevel || 1),
                familySharable: Boolean(p.familyShareable),
              },
            },
          },
          introOffer:
            p.trialDays && TRIAL_UNITS[p.trialDays]
              ? {
                  offerMode: "FREE_TRIAL",
                  duration: TRIAL_UNITS[p.trialDays].ascDuration,
                  numberOfPeriods: 1,
                }
              : null,
        })),
    })),
  };

  const fastlaneLines = [
    "# Auto-generated by StoreKit & ASC Config x402 (https://asc.psyverse.fun)",
    "require 'spaceship'",
    "",
    `Spaceship::ConnectAPI.login(ENV.fetch('ASC_APPLE_ID'), use_portal: false)`,
    `app = Spaceship::ConnectAPI::App.find('${catalog.bundleId}')`,
    `raise 'App not found for ${catalog.bundleId}' unless app`,
    "",
    ...catalog.products.map(
      (p) =>
        `# ${p.type} | ${p.productId} | $${Number(p.priceUsd || 0).toFixed(2)} | ${p.displayName}`
    ),
    `puts "Ready to sync ${catalog.products.length} products for #{app.bundle_id}"`,
  ];

  const grade = score >= 90 ? "A" : score >= 75 ? "B" : score >= 60 ? "C" : "F";
  const verdict = score >= 85 && !findings.some((f) => f.severity === "CRITICAL") ? "APPLE_READY" : "NEEDS_FIXES";
  const summary = {
    bundleId: catalog.bundleId,
    appName: catalog.appName,
    productCount: catalog.products.length,
    subscriptionGroupCount: groupsMap.size,
    supportedLocalesCount: SUPPORTED_LOCALES.length,
    score,
    grade,
    verdict,
    findingsCount: findings.length,
  };
  const receipt = crypto
    .createHash("sha256")
    .update(JSON.stringify({ summary, findings }))
    .digest("hex");

  return {
    ...summary,
    findings,
    storekitVersion: "4.0",
    storekitConfig,
    ascApiPayloads,
    fastlaneScript: fastlaneLines.join("\n"),
    audit_receipt: receipt,
    disclaimer: "Deterministic Apple App Store Connect & Xcode .storekit validation; verify final pricing tiers inside App Store Connect before App Review.",
  };
}
