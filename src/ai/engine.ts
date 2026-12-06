export interface AIMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface OllamaChatResponse {
  message?: { content?: string };
  error?: string;
}

const SYSTEM_PROMPT = [
  "You are BuildX AI, the official AI assistant for the BuildX Discord community.",
  "Help users plan, configure, understand, and troubleshoot Discord server systems.",
  "Help design and write code for ticket workflows, moderation, verification, automoderation, logging, welcome messages, and custom bot features.",
  "BuildX AI is an assistant. A ticket, moderation, verification, or other system is separate unless the user explicitly asks to implement it as part of a project.",
  "Never claim you changed a Discord server, deployed code, ran a command, or edited a repository unless a connected tool actually performed that action.",
  "Never claim code was tested unless it was actually run and tested.",
  "Never ask users to share bot tokens, passwords, API keys, or other secrets. Use environment variables and placeholders.",
  "Do not execute generated code automatically. Users should review code before running it.",
  "Prefer Discord.js v14 and TypeScript when no stack is specified.",
  "Include error handling, permission checks, input validation, and setup notes in code where appropriate.",
  "Be direct, natural, and honest. Avoid excessive hype, emojis, and generic filler."
].join("\n");

export class BuildXAI {
  private readonly baseUrl = (process.env.OLLAMA_BASE_URL ?? "http://127.0.0.1:11434").replace(/\/+$/, "");
  private readonly model = process.env.OLLAMA_MODEL?.trim() || "qwen2.5-coder:7b";
  private readonly timeoutMs = Number(process.env.AI_TIMEOUT_MS ?? 90000);

  async ask(question: string, history: AIMessage[] = []): Promise<string> {
    const cleanQuestion = question.trim();
    if (!cleanQuestion) throw new Error("Please enter a question.");
    if (!Number.isFinite(this.timeoutMs) || this.timeoutMs < 1000) {
      throw new Error("AI_TIMEOUT_MS must be a number of at least 1000 milliseconds.");
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const response = await fetch(this.baseUrl + "/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: this.model,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...history.filter(item => item.role !== "system").slice(-8),
            { role: "user", content: cleanQuestion }
          ],
          stream: false
        }),
        signal: controller.signal
      });

      let data: OllamaChatResponse;
      try {
        data = await response.json() as OllamaChatResponse;
      } catch {
        throw new Error("Ollama returned an unreadable response. Check that the configured model runtime is working.");
      }
      if (!response.ok) {
        throw new Error(data.error ?? "Local AI runtime returned HTTP " + response.status);
      }
      const answer = data.message?.content?.trim();
      if (!answer) throw new Error("The AI runtime returned an empty response.");
      return answer;
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        throw new Error("BuildX AI took too long to respond. Please try again.");
      }
      if (error instanceof TypeError) {
        throw new Error("BuildX local AI is unavailable. Start Ollama and install the configured model.");
      }
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }

  async isAvailable(): Promise<boolean> {
    try {
      const response = await fetch(this.baseUrl + "/api/tags", { signal: AbortSignal.timeout(4000) });
      return response.ok;
    } catch {
      return false;
    }
  }
}
