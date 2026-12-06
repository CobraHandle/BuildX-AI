import {
  ChatInputCommandInteraction,
  Client,
  Events,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder
} from "discord.js";
import { BuildXAI } from "./ai/engine.js";

const commands = [
  new SlashCommandBuilder()
    .setName("ask")
    .setDescription("Ask BuildX AI about Discord systems, coding, or server setup.")
    .addStringOption(option =>
      option.setName("question")
        .setDescription("What would you like help with?")
        .setRequired(true)
        .setMaxLength(1800)
    ),
  new SlashCommandBuilder()
    .setName("about")
    .setDescription("Learn what BuildX AI can help you with.")
].map(command => command.toJSON());

export class BuildXBot {
  private readonly client = new Client({ intents: [GatewayIntentBits.Guilds] });
  private readonly ai = new BuildXAI();

  async start(): Promise<void> {
    const token = process.env.DISCORD_TOKEN;
    const clientId = process.env.DISCORD_CLIENT_ID;
    if (!token || !clientId) {
      throw new Error("Missing DISCORD_TOKEN or DISCORD_CLIENT_ID in your environment.");
    }

    this.client.once(Events.ClientReady, async ready => {
      console.log("BuildX AI is online as " + ready.user.tag);
      try {
        await this.registerCommands(token, clientId);
      } catch (error) {
        console.error("Slash-command registration failed:", error);
      }
    });

    this.client.on(Events.InteractionCreate, async interaction => {
      if (!interaction.isChatInputCommand()) return;
      try {
        if (interaction.commandName === "about") {
          await interaction.reply({
            ephemeral: true,
            allowedMentions: { parse: [] },
            content: [
              "**BuildX AI**",
              "An AI-powered assistant for Discord server development and management.",
              "",
              "I can help plan and troubleshoot ticket systems, moderation, verification, automod, logging, welcome systems, and custom bot code.",
              "",
              "Use /ask to get started. BuildX AI provides guidance and code; it does not silently change your server."
            ].join("\n")
          });
        } else if (interaction.commandName === "ask") {
          await this.handleAsk(interaction);
        }
      } catch (error) {
        console.error("Interaction handler failed:", error);
        const message = "Something went wrong while handling that command.";
        if (interaction.deferred || interaction.replied) {
          await interaction.followUp({ content: message, ephemeral: true, allowedMentions: { parse: [] } }).catch(() => undefined);
        } else {
          await interaction.reply({ content: message, ephemeral: true, allowedMentions: { parse: [] } }).catch(() => undefined);
        }
      }
    });

    await this.client.login(token);
  }

  private async registerCommands(token: string, clientId: string): Promise<void> {
    const rest = new REST({ version: "10" }).setToken(token);
    const guildId = process.env.DISCORD_GUILD_ID;
    if (guildId) {
      await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: commands });
      console.log("Registered slash commands in the configured test server.");
    } else {
      await rest.put(Routes.applicationCommands(clientId), { body: commands });
      console.log("Registered global slash commands. Global updates can take time to appear.");
    }
  }

  private async handleAsk(interaction: ChatInputCommandInteraction): Promise<void> {
    const question = interaction.options.getString("question", true).trim();
    if (!question) {
      await interaction.reply({
        content: "Please enter a question.",
        ephemeral: true,
        allowedMentions: { parse: [] }
      });
      return;
    }

    await interaction.deferReply();
    try {
      const answer = await this.ai.ask(question);
      const chunks = splitMessage(answer);
      await interaction.editReply({
        content: chunks[0] ?? "I could not create a response.",
        allowedMentions: { parse: [] }
      });
      for (const chunk of chunks.slice(1)) {
        await interaction.followUp({ content: chunk, allowedMentions: { parse: [] } });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "An unexpected error occurred.";
      await interaction.editReply({
        content: "I could not answer that right now: " + message,
        allowedMentions: { parse: [] }
      });
    }
  }
}

export function splitMessage(message: string, limit = 1900): string[] {
  if (!Number.isInteger(limit) || limit < 1) {
    throw new Error("Message limit must be a positive integer.");
  }
  const chunks: string[] = [];
  let remaining = message;
  while (remaining.length > limit) {
    let splitAt = remaining.lastIndexOf("\n", limit);
    if (splitAt < limit * 0.5) splitAt = limit;
    chunks.push(remaining.slice(0, splitAt));
    remaining = remaining.slice(splitAt).trimStart();
  }
  if (remaining.length > 0) chunks.push(remaining);
  return chunks;
}
