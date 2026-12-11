#!/usr/bin/env node
/**
 * Local stdio MCP server & zero-dependency CLI for StoreKit & ASC Config x402.
 */
import fs from "node:fs";
import readline from "node:readline";
import { validateAndCompileCatalog } from "../src/ascEngine.js";
import { handleMcpRequest } from "../src/mcp.js";

const DEFAULT_BASE_URL = "https://asc.psyverse.fun";

function runStdioMcp() {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let body;
    try {
      body = JSON.parse(trimmed);
    } catch {
      process.stdout.write(
        JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }) + "\n"
      );
      return;
    }
    if (body && typeof body.method === "string" && body.method.startsWith("notifications/") && body.id === undefined) {
      return;
    }
    const out = await handleMcpRequest({ body, headers: {}, baseUrl: DEFAULT_BASE_URL });
    if (body && body.id !== undefined) {
      process.stdout.write(JSON.stringify(out.body) + "\n");
    }
  });
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--stdio") || (args.length === 0 && !process.stdin.isTTY)) {
    runStdioMcp();
    return;
  }

  if (args.includes("--preset")) {
    const preset = args[args.indexOf("--preset") + 1] || "ai-saas";
    const bundleIdIdx = args.indexOf("--bundle-id");
    const bundleId = bundleIdIdx >= 0 ? args[bundleIdIdx + 1] : "";
    const out = validateAndCompileCatalog({ preset, bundleId });
    console.log(JSON.stringify(out, null, 2));
    return;
  }

  if (args.includes("--csv")) {
    const file = args[args.indexOf("--csv") + 1];
    if (!file || !fs.existsSync(file)) {
      console.error("Usage: asc-config-x402 --csv <products.csv>");
      process.exit(1);
    }
    const csv = fs.readFileSync(file, "utf8");
    const out = validateAndCompileCatalog({ csv });
    console.log(JSON.stringify(out, null, 2));
    return;
  }

  console.log(
    `StoreKit & ASC Config x402 CLI\n` +
      `Usage:\n` +
      `  npx -y github:gewenbo01-debug/asc-config-x402 --stdio\n` +
      `  npx -y github:gewenbo01-debug/asc-config-x402 --preset ai-saas\n` +
      `  npx -y github:gewenbo01-debug/asc-config-x402 --csv products.csv\n` +
      `Live Studio: ${DEFAULT_BASE_URL}\n`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
