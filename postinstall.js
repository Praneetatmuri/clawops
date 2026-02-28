/**
 * postinstall.js
 * Patches @copilotkitnext/agent to use Chat Completions API
 * instead of the Responses API (which OpenRouter doesn't support).
 */
const fs = require("fs");
const path = require("path");

const agentFile = path.join(
  __dirname,
  "node_modules",
  "@copilotkitnext",
  "agent",
  "dist",
  "index.mjs"
);

if (fs.existsSync(agentFile)) {
  let code = fs.readFileSync(agentFile, "utf8");
  const old = "createOpenAI({ apiKey: apiKey || process.env.OPENAI_API_KEY })(model)";
  const fix = "createOpenAI({ apiKey: apiKey || process.env.OPENAI_API_KEY }).chat(model)";

  if (code.includes(old)) {
    code = code.replace(old, fix);
    fs.writeFileSync(agentFile, code);
    console.log("[postinstall] Patched @copilotkitnext/agent to use Chat Completions API");
  } else if (code.includes(fix)) {
    console.log("[postinstall] @copilotkitnext/agent already patched");
  } else {
    console.warn("[postinstall] Could not find expected code in agent module — skipping patch");
  }
} else {
  console.warn("[postinstall] Agent module not found at", agentFile);
}
