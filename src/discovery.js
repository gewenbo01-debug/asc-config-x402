/**
 * Machine-readable discovery documents for StoreKit & ASC Config x402.
 */

import { ASC_GUIDES, PAY_TO_ADDRESS, PRICING, SERVICE_ID, SERVICE_NAME, SERVICE_VERSION } from "./config.js";

export function buildX402Discovery(baseUrl) {
  return {
    version: 2,
    service: SERVICE_ID,
    name: SERVICE_NAME,
    network: "eip155:8453",
    payTo: PAY_TO_ADDRESS,
    resources: [`${baseUrl}/api/generate-asc`],
    endpoints: [
      {
        path: "/api/generate-asc",
        method: "GET",
        priceUsd: "0.005",
        amountAtomic: PRICING.generateBundleAtomic,
        description:
          "Validate Apple App Store Connect IAP/Subscription catalog and compile Xcode .storekit v4 JSON + OpenAPI v1/v2 batch payloads + Fastlane Ruby script.",
      },
    ],
    freeEndpoints: [
      "/api/health",
      "/api/sample",
      "/api/sample-kit",
      "/api/validate",
      "/api/kit-manifest",
      "/mcp",
    ],
  };
}

export function buildOpenApiSpec(baseUrl) {
  return {
    openapi: "3.1.0",
    info: {
      title: SERVICE_NAME,
      version: SERVICE_VERSION,
      description:
        "App Store Connect & Xcode .storekit v4 Config Automation Generator and 10-Rule Apple Rejection Validator.",
      "x-guidance":
        "Use FREE GET /api/sample or GET /api/validate?preset=ai-saas for instant StoreKit validation. Use PAID GET /api/generate-asc?preset=ai-saas ($0.005 Base USDC via x402) for complete multi-locale App Store Connect OpenAPI payloads + Fastlane script.",
      contact: {
        name: "GeWenbo (gewenbo.eth)",
        url: "https://psyverse.fun/payment",
      },
    },
    servers: [{ url: baseUrl }],
    paths: {
      "/api/health": {
        get: { operationId: "healthCheck", summary: "Service health", security: [], responses: { 200: { description: "OK" } } },
      },
      "/api/sample": {
        get: {
          operationId: "sampleAscValidation",
          summary: "Free deterministic sample StoreKit & App Store Connect bundle",
          security: [],
          responses: { 200: { description: "Sample bundle" } },
        },
      },
      "/api/validate": {
        get: {
          operationId: "validateAscPreset",
          summary: "Free 10-rule App Store Connect & .storekit v4 validator",
          security: [],
          parameters: [{ name: "preset", in: "query", required: false, schema: { type: "string" } }],
          responses: { 200: { description: "Validation report & .storekit JSON" } },
        },
        post: {
          operationId: "validateAscCatalog",
          summary: "Validate custom CSV or JSON product catalog and compile .storekit v4 JSON",
          security: [],
          responses: { 200: { description: "Validation report & .storekit JSON" } },
        },
      },
      "/api/generate-asc": {
        get: {
          operationId: "generateAscBundle",
          summary: "Full App Store Connect OpenAPI + .storekit + Fastlane automation bundle ($0.005 Base USDC via x402)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.005", currency: "USD" },
          },
          parameters: [
            { name: "preset", in: "query", required: false, schema: { type: "string" } },
            { name: "bundleId", in: "query", required: false, schema: { type: "string" } },
          ],
          responses: {
            200: { description: "Compiled StoreKit + App Store Connect OpenAPI v1/v2 + Fastlane bundle" },
            402: { description: "x402 Payment Required" },
          },
        },
      },
      "/api/verify-tx": {
        post: {
          operationId: "verifyProKitOrder",
          summary: "Verify 5-chain USDC/USDT txHash ($29+) and issue ZIP download token",
          security: [],
          responses: { 200: { description: "Kit token issued" } },
        },
      },
    },
  };
}

export function buildMcpDiscovery(baseUrl) {
  return {
    mcpVersion: "2024-11-05",
    name: SERVICE_NAME,
    serverId: SERVICE_ID,
    version: SERVICE_VERSION,
    transport: "streamable-http",
    endpoint: `${baseUrl}/mcp`,
    openapi: `${baseUrl}/openapi.json`,
    x402: `${baseUrl}/.well-known/x402.json`,
    tools: [
      "validate_asc_csv",
      "compile_storekit_preset",
      "list_asc_rules",
      "generate_asc_bundle_x402",
    ],
  };
}

export function buildLlmsTxt(baseUrl) {
  return [
    `# ${SERVICE_NAME}`,
    "",
    "> Validate and compile App Store Connect IAPs, subscription groups, Xcode .storekit v4 JSON, OpenAPI v1/v2 batch payloads, and Fastlane Ruby scripts.",
    "",
    "## Free Endpoints",
    `- Web Studio UI: ${baseUrl}/`,
    `- Sample Output: ${baseUrl}/api/sample`,
    `- Free Sample ZIP: ${baseUrl}/api/sample-kit`,
    `- Preset Validator: ${baseUrl}/api/validate?preset=ai-saas`,
    `- Shareable Report: ${baseUrl}/report?preset=ai-saas`,
    `- Embeddable Badge (SVG): ${baseUrl}/badge.svg?preset=ai-saas`,
    `- Remote MCP (Streamable HTTP): ${baseUrl}/mcp`,
    `- MCP Discovery: ${baseUrl}/.well-known/mcp.json`,
    `- OpenAPI Spec: ${baseUrl}/openapi.json`,
    "",
    "## Paid Endpoints (x402 Base USDC)",
    `- Full ASC + StoreKit + Fastlane Bundle ($0.005 USDC): ${baseUrl}/api/generate-asc?preset=ai-saas`,
    "",
    "## ASC Automation Pro Kit ($29 USDC/USDT on 5 chains or PayPal)",
    `- Bundle Manifest: ${baseUrl}/api/kit-manifest`,
    `- On-Chain Verify: POST ${baseUrl}/api/verify-tx`,
    `- Sovereign Payment Portal: https://psyverse.fun/payment`,
    "",
    "## Guides",
    ...ASC_GUIDES.map((g) => `- ${g.title}: ${baseUrl}/guides/${g.slug}`),
    "",
  ].join("\n");
}

export function buildSitemapXml(baseUrl) {
  const urls = [`${baseUrl}/`, `${baseUrl}/report`, ...ASC_GUIDES.map((g) => `${baseUrl}/guides/${g.slug}`)];
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => `  <url><loc>${u}</loc><changefreq>weekly</changefreq></url>`),
    "</urlset>",
  ].join("\n");
}

export function buildRobotsTxt(baseUrl) {
  return [
    "User-agent: *",
    "Allow: /",
    "User-agent: GPTBot",
    "Allow: /",
    "User-agent: ClaudeBot",
    "Allow: /",
    "User-agent: PerplexityBot",
    "Allow: /",
    `Sitemap: ${baseUrl}/sitemap.xml`,
    "",
  ].join("\n");
}
