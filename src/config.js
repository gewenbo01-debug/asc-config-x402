/**
 * Core configuration for StoreKit & ASC Config x402.
 */

export const SERVICE_ID = "asc-config-x402";
export const SERVICE_NAME = "StoreKit & ASC Config x402";
export const SERVICE_VERSION = "1.0.0";
export const CANONICAL_URL = "https://asc.psyverse.fun";
export const GITHUB_REPO_URL = "https://github.com/gewenbo01-debug/asc-config-x402";
export const GLAMA_CONNECTOR_URL = "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/asc-config-x402";
export const GLAMA_BADGE_URL = "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/asc-config-x402/badges/score.svg";
export const HUB_URL = "https://sovereign-ai.psyverse.fun";

export const PAY_TO_ADDRESS = "0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C";
export const BASE_USDC_ADDRESS = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
export const FACILITATOR_URL = process.env.X402_FACILITATOR_URL || "https://facilitator.payai.network";
export const PAYMENT_PORTAL = "https://psyverse.fun/payment";
export const PAYPAL_URL = "https://paypal.me/gewenbo888/29";

export const LICENSE_SIGNING_SECRET =
  process.env.ASC_LICENSE_SECRET || "asc-config-x402-storekit-secret-2026";

export const PRICING = {
  generateBundleAtomic: "5000", // $0.005 USDC on Base
  proKitUsd: 29,
  proKitAtomic: 29_000_000,
};

export const EVM_PAYMENT_CHAINS = {
  base: {
    name: "Base Mainnet",
    chainId: 8453,
    rpcUrl: "https://mainnet.base.org",
    tokens: {
      USDC: { address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", decimals: 6 },
    },
    explorer: "https://basescan.org/tx/",
  },
  arbitrum: {
    name: "Arbitrum One",
    chainId: 42161,
    rpcUrl: "https://arb1.arbitrum.io/rpc",
    tokens: {
      USDC: { address: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831", decimals: 6 },
      USDT: { address: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9", decimals: 6 },
    },
    explorer: "https://arbiscan.io/tx/",
  },
  polygon: {
    name: "Polygon PoS",
    chainId: 137,
    rpcUrl: "https://polygon-bor-rpc.publicnode.com",
    tokens: {
      USDC: { address: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359", decimals: 6 },
      USDT: { address: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F", decimals: 6 },
    },
    explorer: "https://polygonscan.com/tx/",
  },
  ethereum: {
    name: "Ethereum Mainnet",
    chainId: 1,
    rpcUrl: "https://ethereum-rpc.publicnode.com",
    tokens: {
      USDC: { address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", decimals: 6 },
      USDT: { address: "0xdAC17F958D2ee523a2206206994597C13D831ec7", decimals: 6 },
    },
    explorer: "https://etherscan.io/tx/",
  },
  optimism: {
    name: "Optimism",
    chainId: 10,
    rpcUrl: "https://mainnet.optimism.io",
    tokens: {
      USDC: { address: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85", decimals: 6 },
      USDT: { address: "0x94b008aA00579c1307B0EF2c499aD98a8ce58e58", decimals: 6 },
    },
    explorer: "https://optimistic.etherscan.io/tx/",
  },
};

export const ASC_GUIDES = [
  {
    slug: "app-store-connect-iap-automation",
    title: "How to Automate App Store Connect IAPs & Subscriptions Without Manual Clicking",
    description:
      "Generate App Store Connect OpenAPI v1/v2 payloads for in-app purchases, subscription groups, and localizations from a single CSV or JSON spec.",
    keyword: "automate app store connect iap",
    faqQ: "Can I create App Store Connect IAPs and subscription groups via API?",
    faqA: "Yes. Apple provides POST /v2/inAppPurchases, POST /v1/subscriptionGroups, and POST /v1/subscriptions authenticated via ES256 JWT tokens signed with your .p8 key.",
    bodyParagraphs: [
      "Clicking through App Store Connect to configure 4 subscription tiers, 2 lifetime/consumable IAPs, and 8+ store localizations takes hours and routinely triggers 30-character displayName or 55-character description rejections.",
      "StoreKit & ASC Config x402 compiles one clean CSV or JSON product catalog into valid Xcode .storekit v4 JSON, App Store Connect API batch payloads, and Fastlane Ruby scripts in under 20ms.",
    ],
  },
  {
    slug: "xcode-storekit-configuration-generator",
    title: "Xcode .storekit v4 Configuration JSON Generator & Validator",
    description:
      "Create valid Products.storekit local testing files with subscription groups, ISO 8601 P1M/P1Y periods, and introductory free trials in seconds.",
    keyword: "xcode storekit configuration generator",
    faqQ: "Why does Xcode fail to load hand-edited .storekit JSON files?",
    faqA: "Xcode StoreKit testing strictly checks version major/minor schema (4,0), ISO 8601 recurringSubscriptionPeriod values like P1M or P1Y, unique internalID strings, and valid introductoryOffer units.",
    bodyParagraphs: [
      "Every StoreKit 2 app needs a synced local .storekit file so engineers and AI coding agents can run automated purchase tests in the iOS Simulator without sandbox flakiness.",
      "Paste your product list here or call our free /api/validate endpoint to verify Apple length limits and export a ready-to-drop Products.storekit file.",
    ],
  },
  {
    slug: "fastlane-subscription-localization",
    title: "Fastlane & Multi-Locale App Store Connect Subscription Matrix",
    description:
      "Keep displayName (<=30 chars) and description (<=55 chars) compliant across en-US, zh-Hans, ja, de-DE, fr-FR, es-ES, ko, and pt-BR.",
    keyword: "fastlane subscription localization",
    faqQ: "What are Apple's strict character limits for IAP localization fields?",
    faqA: "App Store Connect enforces 2 to 30 characters for displayName and up to 55 characters for description, plus 64 characters max for internal referenceName.",
    bodyParagraphs: [
      "A single 32-character localized title stalls an entire Fastlane release pipeline at upload time. Pre-validating product catalogs in CI catches truncation errors before Apple rejects your build.",
      "Our $29 ASC Automation Pro Kit includes a zero-dependency ES256 JWT sync script, Fastlane Spaceship batch helper, and GitHub Actions StoreKit validation gate.",
    ],
  },
  {
    slug: "apple-guideline-3-1-1-precheck",
    title: "App Store Review 3.1.1 & 3.1.2 IAP Pre-Flight Checklist for Indie Apps",
    description:
      "Prevent common App Store Connect IAP and auto-renewable subscription rejections: group levels, family sharing conflicts, and intro offer eligibility.",
    keyword: "app store review 3.1.1 iap checklist",
    faqQ: "Can consumable IAPs enable Family Sharing in App Store Connect?",
    faqA: "No. Apple strictly restricts Family Sharing to Non-Consumable and Auto-Renewable Subscription products; enabling familyShareable on CONSUMABLE items causes API rejection.",
    bodyParagraphs: [
      "Misordered subscription group levels break in-app upgrades and downgrades, while missing restore-purchase hooks or mismatched StoreKit IDs trigger Guideline 3.1.2 rejections.",
      "Run our 10-rule validator via Web, CLI (npx -y github:gewenbo01-debug/asc-config-x402 --preset ai-saas), or MCP before submitting your next iOS binary.",
    ],
  },
  {
    slug: "mcp-app-store-connect-agent",
    title: "Connect Claude Code & Cursor to StoreKit & ASC Config via MCP",
    description:
      "Use Streamable HTTP MCP or local stdio CLI so coding agents validate product IDs and scaffold StoreKit 2 & App Store Connect configs automatically.",
    keyword: "mcp app store connect",
    faqQ: "How can AI coding agents generate valid .storekit files without hallucinating keys?",
    faqA: "Point Claude Code or Cursor to https://asc.psyverse.fun/mcp or run npx -y github:gewenbo01-debug/asc-config-x402 --stdio to validate and compile deterministic StoreKit v4 JSON.",
    bodyParagraphs: [
      "LLMs routinely hallucinate deprecated StoreKit v1 fields or invalid period enums like MONTHLY instead of ONE_MONTH / P1M.",
      "By calling deterministic MCP tools and x402 endpoints, coding agents guarantee valid Apple schemas on the first build.",
    ],
  },
];
