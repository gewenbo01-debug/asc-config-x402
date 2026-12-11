import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateAndCompileCatalog } from "../src/ascEngine.js";
import { routeRequest } from "../src/router.js";
import {
  buildSampleZipBuffer,
  buildZipBuffer,
  issueKitToken,
  matchStablecoinTransferFromReceipt,
  verifyKitToken,
} from "../src/txVerifier.js";
import { EVM_PAYMENT_CHAINS, PAY_TO_ADDRESS } from "../src/config.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function testEngine() {
  const ok = validateAndCompileCatalog({ preset: "ai-saas", bundleId: "com.test.myapp" });
  assert.equal(ok.score, 100);
  assert.equal(ok.grade, "A");
  assert.equal(ok.verdict, "APPLE_READY");
  assert.equal(ok.storekitVersion, "4.0");
  assert.equal(ok.storekitConfig.subscriptionGroups.length, 1);
  assert.equal(ok.storekitConfig.products.length, 2);
  assert.equal(ok.ascApiPayloads.inAppPurchasesV2.length, 2);
  assert.equal(ok.ascApiPayloads.subscriptionGroupsV1[0].subscriptions.length, 2);

  // Catch invalid Apple limits: >30 char displayName, >55 char description, consumable familyShareable, invalid bundleId
  const badCsv = [
    "productId,referenceName,type,priceUsd,period,groupName,groupLevel,displayName,description,familyShareable,trialDays",
    "com.apple.bad,Bad Product,CONSUMABLE,5.00,,,0,This Display Name Is Way Too Long For Apple StoreKit Review,This description exceeds the strict fifty five character App Store Connect cap easily,true,0",
  ].join("\n");
  const bad = validateAndCompileCatalog({ csv: badCsv, bundleId: "badbundle" });
  assert.equal(bad.verdict, "NEEDS_FIXES");
  assert.ok(bad.findings.some((f) => f.ruleId === "ASC-001"));
  assert.ok(bad.findings.some((f) => f.ruleId === "ASC-003"));
  assert.ok(bad.findings.some((f) => f.ruleId === "ASC-007"));
  assert.ok(bad.findings.some((f) => f.ruleId === "ASC-008"));
  assert.ok(bad.findings.some((f) => f.ruleId === "ASC-011"));
}

function testZipAndTokens() {
  const proZip = buildZipBuffer();
  const sampleZip = buildSampleZipBuffer();
  assert.equal(proZip.readUInt32LE(0), 0x04034b50);
  assert.equal(sampleZip.readUInt32LE(0), 0x04034b50);

  const token = issueKitToken({
    payer: "0x1111111111111111111111111111111111111111",
    chain: "base",
    tokenSymbol: "USDC",
    txHash: "0x" + "a".repeat(64),
    amountUsd: 29,
  });
  assert.equal(verifyKitToken(token).valid, true);
  assert.equal(verifyKitToken(token + "tamper").valid, false);

  const mockReceipt = {
    status: "0x1",
    logs: [
      {
        address: EVM_PAYMENT_CHAINS.base.tokens.USDC.address,
        topics: [
          "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef",
          "0x" + "0".repeat(24) + "1".repeat(40),
          "0x" + "0".repeat(24) + PAY_TO_ADDRESS.slice(2).toLowerCase(),
        ],
        data: "0x" + (29_000_000n).toString(16).padStart(64, "0"),
      },
    ],
  };
  const matched = matchStablecoinTransferFromReceipt(mockReceipt, EVM_PAYMENT_CHAINS.base, 29);
  assert.equal(matched?.amountUsd, 29);
}

async function testHttpAndMcp() {
  const server = http.createServer((req, res) => routeRequest(req, res));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}`;

  try {
    const home = await fetch(`${base}/`);
    assert.equal(home.status, 200);
    const html = await home.text();
    assert.ok(html.includes("dashboard.psyverse.fun/tracker.js"));

    const headHome = await fetch(`${base}/`, { method: "HEAD" });
    assert.equal(headHome.status, 200);

    const sampleKit = await fetch(`${base}/api/sample-kit`);
    assert.equal(sampleKit.status, 200);
    assert.equal(sampleKit.headers.get("content-type"), "application/zip");

    const paid402 = await fetch(`${base}/api/generate-asc?preset=ai-saas`);
    assert.equal(paid402.status, 402);
    assert.ok(paid402.headers.get("payment-required"));
    const body402 = await paid402.json();
    assert.equal(body402.accepts[0].amount, "5000");

    const mcpRes = await fetch(`${base}/mcp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
    });
    assert.equal(mcpRes.status, 200);
    const mcpJson = await mcpRes.json();
    assert.equal(mcpJson.result.tools.length, 4);
    assert.ok(mcpJson.result.tools.every((t) => t.annotations?.readOnlyHint === true));
  } finally {
    server.close();
  }
}

function testCliStdio() {
  const input = JSON.stringify({ jsonrpc: "2.0", id: 7, method: "tools/list" }) + "\n";
  const res = spawnSync("node", [path.join(ROOT, "bin/cli.mjs"), "--stdio"], {
    input,
    encoding: "utf8",
  });
  assert.equal(res.status, 0);
  const parsed = JSON.parse(res.stdout.trim());
  assert.equal(parsed.id, 7);
  assert.equal(parsed.result.tools.length, 4);
}

testEngine();
testZipAndTokens();
await testHttpAndMcp();
testCliStdio();
console.log("asc-config-x402: ALL TESTS PASSED");
