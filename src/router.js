/**
 * Unified HTTP router for local Node server and Vercel serverless deployment.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateAndCompileCatalog } from "./ascEngine.js";
import { ASC_GUIDES, PRICING, SERVICE_ID, SERVICE_VERSION } from "./config.js";
import {
  buildLlmsTxt,
  buildMcpDiscovery,
  buildOpenApiSpec,
  buildRobotsTxt,
  buildSitemapXml,
  buildX402Discovery,
} from "./discovery.js";
import { handleMcpRequest } from "./mcp.js";
import { renderBadgeSvg, renderGuidePage, renderHomePage, renderReportPage } from "./pages.js";
import {
  buildSampleZipBuffer,
  buildZipBuffer,
  getKitManifest,
  verifyKitToken,
  verifyOnChainStablecoinOrder,
} from "./txVerifier.js";
import {
  buildPaymentRequiredBody,
  encodeBase64Json,
  extractPaymentHeader,
  verifyAndSettleX402,
} from "./x402.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ICON_PATH = path.resolve(__dirname, "../public/icon.svg");
const OG_IMAGE_PATH = path.resolve(__dirname, "../public/og.png");

function getBaseUrl(req) {
  const proto = req.headers["x-forwarded-proto"] || "https";
  const host = req.headers["x-forwarded-host"] || req.headers.host || "asc.psyverse.fun";
  return `${proto}://${host}`;
}

function send(res, status, contentType, body, extraHeaders = {}, isHead = false) {
  res.writeHead(status, {
    "Content-Type": contentType,
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS, HEAD",
    "Access-Control-Allow-Headers": "Content-Type, PAYMENT-SIGNATURE, X-PAYMENT, Authorization",
    "Access-Control-Expose-Headers": "PAYMENT-REQUIRED, PAYMENT-RESPONSE, X-PAYMENT-RESPONSE",
    ...extraHeaders,
  });
  res.end(isHead ? "" : body);
}

function sendJson(res, status, data, extraHeaders = {}, isHead = false) {
  send(res, status, "application/json; charset=utf-8", JSON.stringify(data, null, 2), extraHeaders, isHead);
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

export async function routeRequest(req, res) {
  const rawMethod = (req.method || "GET").toUpperCase();
  const isHead = rawMethod === "HEAD";
  const method = isHead ? "GET" : rawMethod;

  if (rawMethod === "OPTIONS") {
    return send(res, 204, "text/plain", "");
  }

  const baseUrl = getBaseUrl(req);
  const parsedUrl = new URL(req.url || "/", baseUrl);
  const pathname = parsedUrl.pathname;
  const query = Object.fromEntries(parsedUrl.searchParams.entries());

  if (pathname === "/" && method === "GET") {
    return send(res, 200, "text/html; charset=utf-8", renderHomePage(baseUrl), {}, isHead);
  }

  if (pathname === "/icon.svg" && method === "GET") {
    const svg = fs.existsSync(ICON_PATH)
      ? fs.readFileSync(ICON_PATH, "utf8")
      : '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#38bdf8"/></svg>';
    return send(res, 200, "image/svg+xml; charset=utf-8", svg, {}, isHead);
  }

  if (pathname === "/og.png" && method === "GET" && fs.existsSync(OG_IMAGE_PATH)) {
    return send(res, 200, "image/png", fs.readFileSync(OG_IMAGE_PATH), {}, isHead);
  }

  if (pathname.startsWith("/guides/") && method === "GET") {
    const slug = pathname.replace("/guides/", "").replace(/\/+$/, "");
    const guide = ASC_GUIDES.find((g) => g.slug === slug);
    if (!guide) {
      return sendJson(res, 404, { error: "Guide not found" }, {}, isHead);
    }
    return send(res, 200, "text/html; charset=utf-8", renderGuidePage(guide), {}, isHead);
  }

  if (pathname === "/api/health" && method === "GET") {
    return sendJson(
      res,
      200,
      { ok: true, service: SERVICE_ID, version: SERVICE_VERSION, timestamp: new Date().toISOString() },
      {},
      isHead
    );
  }

  if ((pathname === "/.well-known/x402.json" || pathname === "/.well-known/x402") && method === "GET") {
    return sendJson(res, 200, buildX402Discovery(baseUrl), {}, isHead);
  }

  if (pathname === "/.well-known/mcp.json" && method === "GET") {
    return sendJson(res, 200, buildMcpDiscovery(baseUrl), {}, isHead);
  }

  if (pathname === "/openapi.json" && method === "GET") {
    return sendJson(res, 200, buildOpenApiSpec(baseUrl), {}, isHead);
  }

  if (pathname === "/llms.txt" && method === "GET") {
    return send(res, 200, "text/plain; charset=utf-8", buildLlmsTxt(baseUrl), {}, isHead);
  }

  if (pathname === "/sitemap.xml" && method === "GET") {
    return send(res, 200, "application/xml; charset=utf-8", buildSitemapXml(baseUrl), {}, isHead);
  }

  if (pathname === "/robots.txt" && method === "GET") {
    return send(res, 200, "text/plain; charset=utf-8", buildRobotsTxt(baseUrl), {}, isHead);
  }

  if (pathname === "/badge.svg" && method === "GET") {
    const preset = query.preset || "ai-saas";
    try {
      const report = validateAndCompileCatalog({ preset, bundleId: query.bundleId || "" });
      return send(
        res,
        200,
        "image/svg+xml; charset=utf-8",
        renderBadgeSvg({ grade: report.grade, score: report.score, label: "asc-config" }),
        { "Cache-Control": "public, max-age=300" },
        isHead
      );
    } catch {
      return send(res, 200, "image/svg+xml; charset=utf-8", renderBadgeSvg({ grade: "ERR", score: 0 }), {}, isHead);
    }
  }

  if (pathname === "/report" && method === "GET") {
    const preset = query.preset || "ai-saas";
    try {
      const report = validateAndCompileCatalog({ preset, bundleId: query.bundleId || "" });
      return send(res, 200, "text/html; charset=utf-8", renderReportPage(report, preset), {}, isHead);
    } catch (err) {
      return sendJson(res, 400, { error: err.message }, {}, isHead);
    }
  }

  if (pathname === "/api/kit-manifest" && method === "GET") {
    return sendJson(res, 200, getKitManifest(), {}, isHead);
  }

  if (pathname === "/api/sample" && method === "GET") {
    const sample = validateAndCompileCatalog({ preset: query.preset || "ai-saas", bundleId: query.bundleId || "" });
    return sendJson(res, 200, sample, {}, isHead);
  }

  if (pathname === "/api/sample-kit" && method === "GET") {
    const zip = buildSampleZipBuffer();
    return send(
      res,
      200,
      "application/zip",
      zip,
      { "Content-Disposition": 'attachment; filename="asc-config-sample-kit-v1.0.zip"' },
      isHead
    );
  }

  if (pathname === "/api/validate" && method === "GET") {
    try {
      const result = validateAndCompileCatalog({
        preset: query.preset || "ai-saas",
        bundleId: query.bundleId || "",
        appName: query.appName || "",
      });
      return sendJson(res, 200, result, {}, isHead);
    } catch (err) {
      return sendJson(res, 400, { error: err.message }, {}, isHead);
    }
  }

  if (pathname === "/api/validate" && rawMethod === "POST") {
    try {
      const body = await readJsonBody(req);
      const result = validateAndCompileCatalog(body);
      return sendJson(res, 200, result, {}, isHead);
    } catch (err) {
      return sendJson(res, 400, { error: err.message }, {}, isHead);
    }
  }

  if (pathname === "/api/generate-asc" && (method === "GET" || rawMethod === "POST")) {
    const resourceUrl = `${baseUrl}/api/generate-asc`;
    const description =
      "Full App Store Connect OpenAPI v1/v2 + Xcode .storekit v4 + Fastlane Ruby automation bundle ($0.005 Base USDC)";
    let paymentPayload = null;
    try {
      paymentPayload = extractPaymentHeader(req.headers);
    } catch (err) {
      return sendJson(res, 400, { error: `Invalid payment header: ${err.message}` }, {}, isHead);
    }

    if (!paymentPayload) {
      const reqBody = buildPaymentRequiredBody({
        amountAtomic: PRICING.generateBundleAtomic,
        resourceUrl,
        description,
      });
      return sendJson(res, 402, reqBody, { "PAYMENT-REQUIRED": encodeBase64Json(reqBody) }, isHead);
    }

    const bodyParams = rawMethod === "POST" ? await readJsonBody(req).catch(() => ({})) : {};
    const params = { ...query, ...bodyParams };
    let compiled = null;

    const settled = await verifyAndSettleX402({
      paymentPayload,
      amountAtomic: PRICING.generateBundleAtomic,
      resourceUrl,
      description,
      preVerifyFn: async () => {
        compiled = validateAndCompileCatalog({
          preset: params.preset || (!params.csv && !params.products ? "ai-saas" : ""),
          csv: params.csv || "",
          products: params.products || null,
          bundleId: params.bundleId || "",
          appName: params.appName || "",
        });
      },
    });
    if (!settled.ok) {
      return sendJson(res, settled.status, { error: settled.reason }, {}, isHead);
    }

    const receipt = encodeBase64Json({
      settled: true,
      payer: settled.payer,
      tx: settled.settlement?.transaction || null,
    });
    return sendJson(
      res,
      200,
      { ...compiled, paidBy: settled.payer, settlement: settled.settlement },
      { "PAYMENT-RESPONSE": receipt, "X-PAYMENT-RESPONSE": receipt },
      isHead
    );
  }

  if (pathname === "/api/verify-tx" && rawMethod === "POST") {
    try {
      const body = await readJsonBody(req);
      const result = await verifyOnChainStablecoinOrder({
        chain: body.chain || "base",
        txHash: body.txHash,
      });
      return sendJson(res, result.status || 200, result, {}, isHead);
    } catch (err) {
      return sendJson(res, 400, { error: err.message }, {}, isHead);
    }
  }

  if (pathname === "/api/download-kit" && method === "GET") {
    const check = verifyKitToken(query.token || "");
    if (!check.valid) {
      return sendJson(res, 403, { error: `Invalid or missing kit token: ${check.reason}` }, {}, isHead);
    }
    const zip = buildZipBuffer();
    return send(
      res,
      200,
      "application/zip",
      zip,
      { "Content-Disposition": 'attachment; filename="asc-automation-pro-kit-v1.0.zip"' },
      isHead
    );
  }

  if (pathname === "/mcp" && rawMethod === "POST") {
    try {
      const body = await readJsonBody(req);
      const out = await handleMcpRequest({ body, headers: req.headers, baseUrl });
      return sendJson(res, out.status, out.body, {}, isHead);
    } catch (err) {
      return sendJson(res, 400, { jsonrpc: "2.0", id: null, error: { code: -32700, message: err.message } }, {}, isHead);
    }
  }

  return sendJson(res, 404, { error: "Not found", path: pathname }, {}, isHead);
}
