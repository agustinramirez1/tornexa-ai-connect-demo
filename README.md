# Tornexa — AI Connect demo

An independent demonstration of TensorPass AI Connect in a sports league. The web UI is inspired by the idea behind Tornexa, a sports-management SaaS. This repository intentionally contains **fictional data only** and no production source code, credentials, account integrations, or customer information.

The goal is to show a useful integration, not to reproduce the TensorPass app or claim affiliation with TensorPass.

**[Open the live demo](https://tornexa-ai-connect-demo.onrender.com/)** (Render Free; the initial request can be delayed after inactivity).

![Desktop preview of the standalone dashboard](docs/desktop.png)

[Mobile layout preview](docs/mobile.png) (Chromium viewport; not a real iOS device).

## Real iPhone validation

[<img src="docs/ios-demo-preview.jpg" alt="AI Connect response on a physical iPhone showing a completed get_standings MCP call" width="320">](docs/ios-demo.mp4)

**[Watch the 24-second iPhone screen recording](docs/ios-demo.mp4)** — captured at normal speed, with audio removed for publication.

On a physical iPhone using a mobile browser, the hosted demo displayed the league dashboard, accepted a suggested question ("Who is leading the league?"), executed the real read-only `get_standings` MCP tool and returned the correct answer: AC Norte, 6 points, two wins, five goals scored and one conceded. The response appeared approximately 11 seconds after submission in this recording. The free-answer flow then offered account connection options. This validates the responsive web integration, not a native iOS implementation or a Safari Web Extension.

## Run locally

Requirements: Node.js **24 or later** (Node 26 is also supported by this project's declared engine), npm, and an AI Wallet-compatible browser for live AI answers.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open http://127.0.0.1:5173. Vite forwards `/api` to the Express server at port 4606. Both services start with one command. The dashboard is usable without signing in.

### Connect a real AI account

1. Install TensorPass / AI Wallet using the official links in the [SDK repository](https://github.com/tensorpass/aiconnect).
2. Connect your own AI account in the wallet using its official flow. Use an account intended for development/testing; never paste provider credentials into this project's code or chat.
3. Obtain a public **site key** from TensorPass at https://plan.tensorpass.app/sites (or use the documented CLI: `npx @tensorpass/aiconnect site-key <your-deployed-domain>`). See the [official SDK README](https://github.com/tensorpass/aiconnect#the-site-key).
4. Put the key into `.env.local` as `VITE_TENSORPASS_SITE_KEY=tpk_...` and restart Vite. The site key is public; it is not a provider secret and does not authorize access to a wallet by itself.
5. Open the dashboard, connect/approve the site through AI Wallet if requested, and try the suggested questions.

The SDK determines connection options and account availability. Without a site key, some onboarding features/free answers are unavailable; live AI responses depend on the wallet and provider. No fake chat or fabricated AI response is presented.

Example questions and expected *facts* (the real model may phrase them differently):

| Question | Expected facts from MCP |
|---|---|
| Who is leading the league? | AC Norte, 6 points |
| Who is playing this weekend? | 23 Jan 2027: AC Norte vs Deportivo Sur, 18:00; Unión FC vs Atlético Central, 20:00, Paraguay time |
| How many points does Unión FC have? | 3 points |
| Show results from round 2. | AC Norte 3–0 Atlético Central; Unión FC 2–0 Deportivo Sur |
| Can you change a score? | No write tool is offered; the assistant should not claim to change the league |

The fictional reference date is 18 January 2027. It deliberately does not depend on the system clock.

## Architecture

```mermaid
flowchart LR
  UI[React dashboard] --> SDK[AI Connect React / core]
  SDK --> Wallet[Visitor AI Wallet]
  Wallet --> Provider[Selected AI provider]
  SDK --> MCP[Express / Streamable HTTP MCP]
  MCP --> Domain[League data & standings]
```

- React / TypeScript / Vite: responsive match centre and standings, plus the embedded **real** `AiChatInline` component.
- `AiConnectProvider` and `AiConnect`: use the SDK's real connection lifecycle.
- Express with the official TypeScript MCP SDK: stateless Streamable HTTP endpoint at `/api/mcp`.
- Shared league module: deterministic table calculation from completed match scores. The UI and MCP handlers use the same functions, avoiding divergent mock data.
- No server-side provider API keys, no database, no payment flows, no user accounts, no write tools.

### Tools exposed

| Tool | Inputs | Output |
|---|---|---|
| `get_standings` | none | ranked standings with W/D/L/points/goal difference |
| `get_upcoming_matches` | optional team ID | scheduled fixtures with local timestamps |
| `get_match_results` | optional round (1–3) | completed matches with scores |
| `get_team_details` | required team ID | team, standing, results, upcoming fixtures |

Team IDs: `nor`, `uni`, `sur`, `cen`. Inputs are validated with Zod; all tools carry read-only annotations. A fresh MCP server/transport handles each request. No persistent session or storage is needed for these small synchronous reads.

### Security and privacy

AI Wallet manages the account credentials. Prompts and tool data are sent to the visitor's selected provider by the SDK/wallet as part of answering. Do not assume that implies all information stays on-device. The site never asks for or stores provider keys or tokens. Data and tools here are read-only and fictitious. The MCP endpoint rejects unknown browser origins, uses a bounded JSON body, and does not expose administrative actions. The prompt guides the model but is **not** an authorization boundary. Production deployment with private league data would require actual authentication, server-side authorization, rate limiting, data minimization, and a separate security review.

## Verification

```sh
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The integration test starts a real local HTTP service and calls the four tools using TensorPass's actual `McpToolSource` class, not a simulated SDK. It exercises discovery, structured data, and rejection of an unrelated browser origin. Browser tests exercise rendering and interactions in desktop Chromium and an iPhone-sized Chromium viewport. These are **not Safari/iOS tests**. See [Apple device test plan](docs/APPLE-VALIDATION.md) for the next manual verification step.

### Initial verification results (28 Dec 2026)

- TypeScript typecheck: passed.
- Domain and HTTP integration tests: 5 passed.
- Desktop and mobile-viewport Chromium tests: 2 passed.
- Production build: passed; Vite reports large chunks from the SDK/dependencies.
- Live Chromium sign-in with TensorPass Quick: passed on the hosted demo.
- Live model queries: the model correctly identified AC Norte as leader (6 points) and returned the upcoming fixtures and round 2 scores using the actual `get_standings`, `get_upcoming_matches` and `get_match_results` MCP tools.
- After updating Zod to 4.6.7: typecheck, five domain/HTTP tests and production build passed; `npm audit --omit=dev` reported zero known vulnerabilities at test time.
- Physical iPhone (mobile browser): hosted demo, anonymous AI response and real MCP call passed; see [screen recording](docs/ios-demo.mp4).
- Native iOS app, Safari-specific behavior and AI Wallet extension: **not yet tested**.

## Deploy a standalone preview

Use a Node hosting service with Node 24+ and HTTPS. Build with `npm ci && npm run build`, start with `npm start`. Set `HOST=0.0.0.0`, `PUBLIC_ORIGIN=https://your-deployed-domain`, and `VITE_TENSORPASS_SITE_KEY` at build time. Hosting supplies `PORT` if required. Serve both the page and MCP from the same domain; the app's API and static build share one process. If you want TensorPass Explore listing, follow its official domain-verification instructions separately; this demo does not automatically publish anything.

## Project structure

```
src/           dashboard + real SDK UI
server/        fictional data + MCP tool server + HTTP app
tests/         domain and real SDK integration tests, browser tests
docs/          Apple device verification plan and interview notes
```

## Acknowledgements

Uses [TensorPass AI Connect](https://github.com/tensorpass/aiconnect), Apache-2.0, and the official MCP TypeScript SDK. TensorPass and AI Wallet are names of their respective products. Tornexa demo code is separate; no affiliation, approval or contribution merge is implied.

AI-assisted development: GPT-6.2 assisted with the initial implementation, testing code, and documentation. Review and understand the code before publishing or submitting work. Update this disclosure if more models are used.
