/**
 * Streamable HTTP & stdio MCP Server for StoreKit & ASC Config x402.
 */

import { PRICING, SERVICE_ID, SERVICE_NAME, SERVICE_VERSION } from "./config.js";
import { PRESET_CATALOGS, validateAndCompileCatalog } from "./ascEngine.js";
import { buildPaymentRequiredBody, extractPaymentHeader, verifyAndSettleX402 } from "./x402.js";

const TOOL_LIST = [
  {
    name: "validate_asc_csv",
    description:
      "Validate raw CSV or JSON App Store Connect IAP/Subscription catalog against 10 Apple rules (2-30 char displayName, <=55 char description, group levels, Family Sharing conflicts) and compile Xcode .storekit v4 JSON.",
    annotations: {
      title: "Validate App Store Connect CSV & Compile .storekit v4",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        csv: { type: "string", maxLength: 100000, description: "CSV product catalog text" },
        bundleId: { type: "string", maxLength: 120, description: "Reverse-DNS bundle ID (e.g. com.acme.app)" },
        appName: { type: "string", maxLength: 120, description: "App display name" },
      },
      required: ["csv"],
    },
  },
  {
    name: "compile_storekit_preset",
    description:
      "Compile a production-ready Xcode .storekit v4 JSON and App Store Connect validation report from a built-in preset (ai-saas, indie-utility, game-gems) with optional custom bundleId.",
    annotations: {
      title: "Compile StoreKit v4 Preset Catalog",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        preset: {
          type: "string",
          enum: ["ai-saas", "indie-utility", "game-gems"],
          description: "Preset catalog template",
        },
        bundleId: { type: "string", maxLength: 120, description: "Optional custom reverse-DNS bundle ID" },
      },
      required: ["preset"],
    },
  },
  {
    name: "list_asc_rules",
    description:
      "List supported App Store Connect presets, localized store codes, and Apple IAP/Subscription validation constraints.",
    annotations: {
      title: "List App Store Connect Presets & Rules",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
  },
  {
    name: "generate_asc_bundle_x402",
    description:
      "Generate full App Store Connect OpenAPI v1/v2 8-locale batch payloads, Xcode .storekit v4 JSON, and Fastlane Spaceship Ruby script ($0.005 Base USDC via x402).",
    annotations: {
      title: "Generate Full ASC OpenAPI + StoreKit + Fastlane Bundle (x402)",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        preset: { type: "string", maxLength: 40, description: "Preset key (ai-saas, indie-utility, game-gems)" },
        csv: { type: "string", maxLength: 100000, description: "Optional CSV catalog" },
        bundleId: { type: "string", maxLength: 120, description: "Optional reverse-DNS bundle ID" },
      },
    },
  },
];

function jsonRpcResult(id, result) {
  return { jsonrpc: "2.0", id: id ?? null, result };
}

function jsonRpcError(id, code, message, data = undefined) {
  const error = { code, message };
  if (data !== undefined) error.data = data;
  return { jsonrpc: "2.0", id: id ?? null, error };
}

export async function handleMcpRequest({ body, headers = {}, baseUrl }) {
  if (!body || typeof body !== "object") {
    return { status: 400, body: jsonRpcError(null, -32600, "Invalid JSON-RPC request") };
  }

  const { id, method, params = {} } = body;

  if (method === "initialize") {
    return {
      status: 200,
      body: jsonRpcResult(id, {
        protocolVersion: "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: { name: SERVICE_ID, title: SERVICE_NAME, version: SERVICE_VERSION },
      }),
    };
  }

  if (method === "notifications/initialized" || method === "ping") {
    return { status: 200, body: jsonRpcResult(id, {}) };
  }

  if (method === "tools/list") {
    return { status: 200, body: jsonRpcResult(id, { tools: TOOL_LIST }) };
  }

  if (method === "tools/call") {
    const toolName = params.name;
    const args = params.arguments || {};

    if (toolName === "validate_asc_csv" || toolName === "compile_storekit_preset") {
      try {
        const result = validateAndCompileCatalog({
          preset: args.preset || "",
          csv: args.csv || "",
          bundleId: args.bundleId || "",
          appName: args.appName || "",
        });
        return {
          status: 200,
          body: jsonRpcResult(id, {
            content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
            structuredContent: result,
          }),
        };
      } catch (err) {
        return {
          status: 200,
          body: jsonRpcResult(id, {
            isError: true,
            content: [{ type: "text", text: err.message }],
          }),
        };
      }
    }

    if (toolName === "list_asc_rules") {
      const payload = {
        presets: Object.keys(PRESET_CATALOGS),
        rulesChecked: 14,
        highlights: [
          "displayName length: 2..30 chars",
          "description length: 1..55 chars",
          "referenceName length: 1..64 chars",
          "CONSUMABLE cannot enable familyShareable",
          "AUTO_RENEWABLE requires valid period & distinct groupLevel",
        ],
      };
      return {
        status: 200,
        body: jsonRpcResult(id, {
          content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
          structuredContent: payload,
        }),
      };
    }

    if (toolName === "generate_asc_bundle_x402") {
      const resourceUrl = `${baseUrl}/api/generate-asc`;
      const paymentPayload = extractPaymentHeader(headers, params._meta);
      if (!paymentPayload) {
        return {
          status: 200,
          body: jsonRpcResult(id, {
            isError: true,
            content: [
              {
                type: "text",
                text: JSON.stringify(
                  buildPaymentRequiredBody({
                    amountAtomic: PRICING.generateBundleAtomic,
                    resourceUrl,
                    description:
                      "Full App Store Connect OpenAPI + .storekit v4 + Fastlane Ruby automation bundle ($0.005 Base USDC)",
                  }),
                  null,
                  2
                ),
              },
            ],
          }),
        };
      }

      let compiled = null;
      const settled = await verifyAndSettleX402({
        paymentPayload,
        amountAtomic: PRICING.generateBundleAtomic,
        resourceUrl,
        description:
          "Full App Store Connect OpenAPI + .storekit v4 + Fastlane Ruby automation bundle ($0.005 Base USDC)",
        preVerifyFn: async () => {
          compiled = validateAndCompileCatalog({
            preset: args.preset || (args.csv ? "" : "ai-saas"),
            csv: args.csv || "",
            bundleId: args.bundleId || "",
          });
        },
      });
      if (!settled.ok) {
        return {
          status: 200,
          body: jsonRpcResult(id, {
            isError: true,
            content: [{ type: "text", text: settled.reason }],
          }),
        };
      }

      return {
        status: 200,
        body: jsonRpcResult(id, {
          content: [{ type: "text", text: JSON.stringify({ ...compiled, paidBy: settled.payer }, null, 2) }],
          structuredContent: { ...compiled, paidBy: settled.payer },
        }),
      };
    }

    return { status: 404, body: jsonRpcError(id, -32601, `Unknown tool: ${toolName}`) };
  }

  return { status: 404, body: jsonRpcError(id, -32601, `Method not found: ${method}`) };
}
