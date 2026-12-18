// Get the most money contributed — meta entry program.
// Reads BOUNTY.json (the fee-charging sponsor bounties launched by @gemsen
// inside this edition's window), validates the list, and copies BOUNTY.json
// into MAKEFUN_OUTPUT_DIR so the grader can read the same list back.
import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const botDir = process.env.MAKEFUN_BOT_DIR ?? here;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? join(here, "output");

const sourcePath = existsSync(join(botDir, "BOUNTY.json"))
  ? join(botDir, "BOUNTY.json")
  : join(here, "BOUNTY.json");

const parsed: unknown = JSON.parse(readFileSync(sourcePath, "utf8"));
const bounties =
  parsed && typeof parsed === "object" && "bounties" in parsed
    ? (parsed as { bounties: unknown }).bounties
    : null;

if (!Array.isArray(bounties) || bounties.length === 0) {
  throw new Error("BOUNTY.json must carry a non-empty bounties list");
}
for (const entry of bounties) {
  if (
    typeof entry !== "string" ||
    !/^https:\/\/make\.fun\/bounty\/[a-z0-9][a-z0-9-]*$/.test(entry)
  ) {
    throw new Error(`BOUNTY.json entry is not a make.fun bounty URL: ${String(entry)}`);
  }
}
if (new Set(bounties).size !== bounties.length) {
  throw new Error("BOUNTY.json carries a duplicate bounty URL");
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(sourcePath, join(outputDir, "BOUNTY.json"));
chmodSync(join(outputDir, "BOUNTY.json"), 0o644);

console.log(`counted sponsor bounties: ${bounties.length}`);
for (const entry of bounties) console.log(entry);
console.log(`BOUNTY.json copied to ${join(outputDir, "BOUNTY.json")}`);
