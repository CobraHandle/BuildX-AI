import "dotenv/config";
import { BuildXBot } from "./bot.js";

async function main(): Promise<void> {
  const bot = new BuildXBot();
  await bot.start();
}

main().catch(error => {
  console.error("Failed to start BuildX AI:", error);
  process.exitCode = 1;
});
