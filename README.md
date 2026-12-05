# BuildX AI

BuildX AI is an AI-powered Discord assistant for planning, configuring, explaining, and troubleshooting server systems, as well as generating custom code.

BuildX is designed as its own product and AI platform. The first runtime connects to a locally hosted open-weight model through Ollama. It does **not** call the ChatGPT or OpenAI API.

## Current foundation

- Discord slash commands: /ask and /about
- BuildX-specific system instructions and product boundaries
- Local AI inference through Ollama
- Configurable model, runtime URL, and timeout
- Discord message-length handling

## Requirements

- Node.js 20+
- A Discord application and bot token
- Ollama running on the machine hosting the bot
- A compatible model installed in Ollama

## Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and fill in DISCORD_TOKEN and DISCORD_CLIENT_ID. Optionally set DISCORD_GUILD_ID for a test server.
3. Install and start a local model:

   ```bash
   ollama pull qwen2.5-coder:7b
   ollama serve
   ```

4. Start BuildX AI with `npm run dev`.

For a production build, run `npm run build` followed by `npm start`.

## Environment variables

| Variable | Purpose | Default |
|---|---|---|
| DISCORD_TOKEN | Discord bot token | Required |
| DISCORD_CLIENT_ID | Discord application ID | Required |
| DISCORD_GUILD_ID | Optional test server ID | Global commands if omitted |
| OLLAMA_BASE_URL | Local model server URL | http://127.0.0.1:11434 |
| OLLAMA_MODEL | Installed Ollama model name | qwen2.5-coder:7b |
| AI_TIMEOUT_MS | AI request timeout | 90000 |

## Architecture direction

BuildX's application logic is separate from its model runtime. This lets the project grow its own conversation management, server-system knowledge, retrieval, code-generation workflows, evaluations, and eventually a custom-trained model.

The initial release is a foundation, not the finished product. Ticket-system setup flows, moderation and verification guidance, persistent conversations, permission-aware server context, and a web dashboard are planned next.

## Security

- Never commit .env or share bot tokens.
- Keep the Ollama endpoint private; do not expose it publicly without authentication and network controls.
- Review generated code before running it.
- BuildX AI does not execute generated code or make server changes in this initial version.
