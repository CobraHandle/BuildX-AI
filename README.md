# BuildX AI

BuildX AI is an AI-powered Discord assistant for planning, configuring, explaining, and troubleshooting server systems, as well as generating custom code.

BuildX is designed as its own product and AI platform. The current runtime connects to a locally hosted open-weight model through Ollama. It does **not** call the ChatGPT or OpenAI API. The configured model is an existing model, not a foundation model trained by BuildX.

## Current features

- Discord slash commands: `/ask` and `/about`
- BuildX-specific assistant instructions and product boundaries
- Local AI inference through Ollama
- Configurable model, runtime URL, and request timeout
- Safe Discord message chunking and disabled automatic mentions
- TypeScript type-checking, automated unit tests, and GitHub Actions CI

## Requirements

- Node.js 20 or newer
- A Discord application with a bot user
- Ollama installed on the machine that will run BuildX AI
- Enough memory/compute to run the selected model

## Discord application setup

1. Create an application in the Discord Developer Portal.
2. Add a bot user and copy its token into your local `.env` file. Never commit or share this token.
3. Copy the Application ID into `DISCORD_CLIENT_ID`.
4. Under OAuth2 URL Generator, select the `bot` and `applications.commands` scopes. Invite the bot to your test server with only the permissions it needs; this initial bot only needs to view channels and send messages/use application commands where it is invited.
5. You do not need to enable privileged Gateway Intents for this version.

## Run locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and set `DISCORD_TOKEN` and `DISCORD_CLIENT_ID`. For quicker command updates while testing, set `DISCORD_GUILD_ID` to your test server ID.

3. Install and start the local model runtime:

   ```bash
   ollama pull qwen2.5-coder:7b
   ollama serve
   ```

   Keep Ollama running. BuildX's default Ollama URL is `http://127.0.0.1:11434`.

4. In another terminal, start the bot:

   ```bash
   npm run dev
   ```

5. In your Discord test server, try `/about` and then `/ask`.

For a production build:

```bash
npm run typecheck
npm test
npm start
```

Run `npm run build` before `npm start`; the start command runs the compiled `dist/index.js`.

## Environment variables

| Variable | Purpose | Default |
|---|---|---|
| `DISCORD_TOKEN` | Discord bot token | Required |
| `DISCORD_CLIENT_ID` | Discord application ID | Required |
| `DISCORD_GUILD_ID` | Test server ID; registers commands to one server | Global commands if omitted |
| `OLLAMA_BASE_URL` | Ollama server URL | `http://127.0.0.1:11434` |
| `OLLAMA_MODEL` | Model name installed in Ollama | `qwen2.5-coder:7b` |
| `AI_TIMEOUT_MS` | AI request timeout in milliseconds | `90000` |

## Development checks

- `npm run typecheck` checks TypeScript without emitting files.
- `npm test` builds the project and runs the Node.js test suite.
- GitHub Actions runs the type-check and tests for pull requests and pushes to `main`.

## Architecture direction

BuildX's application logic is separate from its model runtime. This allows the project to grow its own conversation management, server-system knowledge, retrieval, code-generation workflows, evaluations, and eventually a custom-trained model.

This is the first runnable bot foundation, not the finished product. Persistent conversations, structured server-system setup flows, permission-aware server context, deeper testing, and a web dashboard remain future milestones.

## Security

- Never commit `.env` or share bot tokens.
- Keep the Ollama endpoint private; do not expose it publicly without authentication and network controls.
- Review generated code before running it.
- BuildX AI does not execute generated code or make server changes in this version.
