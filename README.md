# StoreKit & ASC Config x402 · App Store Connect Automation

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-gewenbo01-debug-asc-config-x402-0876979d/badge.svg)](https://www.tensorblock.co/mcp/servers/github-gewenbo01-debug-asc-config-x402-0876979d)

Validate and compile **Apple App Store Connect** In-App Purchases, Subscription Groups, **Xcode `.storekit` v4 JSON**, **OpenAPI v1/v2 payloads**, and **Fastlane Spaceship Ruby scripts** from one CSV or JSON catalog.

## Links

- **Live Studio:** [asc.psyverse.fun](https://asc.psyverse.fun)
- **GitHub:** [github.com/gewenbo01-debug/asc-config-x402](https://github.com/gewenbo01-debug/asc-config-x402)
- **Glama MCP Connector:** [glama.ai/mcp/connectors/io.github.gewenbo01-debug/asc-config-x402](https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/asc-config-x402)
- **Sovereign AI Hub:** [sovereign-ai.psyverse.fun](https://sovereign-ai.psyverse.fun)

## Quick Start (Zero-Dependency CLI & stdio MCP)

```bash
npx -y github:gewenbo01-debug/asc-config-x402 --preset ai-saas
npx -y github:gewenbo01-debug/asc-config-x402 --stdio
```

## Endpoints

- `GET /api/sample` & `GET /api/validate?preset=ai-saas` — Free deterministic 14-rule validation & `.storekit` v4 compiler
- `GET /api/sample-kit` — Free 2-file sample ZIP (CSV template + pre-flight checklist)
- `GET /api/generate-asc` — Paid (`$0.005` Base USDC via x402) full 8-locale ASC OpenAPI v1/v2 + Fastlane + `.storekit` bundle
- `POST /mcp` — Streamable HTTP MCP server (`4` read-only annotated tools)
- `POST /api/verify-tx` + `GET /api/download-kit` — 5-chain USDC/USDT verification for the `$29` ASC Automation Pro Kit ZIP

## Stack

Zero-dependency Node.js >= 20 ESM, Vercel Serverless, x402 v1+v2 (PayAI Facilitator), Streamable HTTP & stdio MCP.

## About

Part of the [Psyverse](https://psyverse.fun) portfolio by [Gewenbo](https://psyverse.fun).
