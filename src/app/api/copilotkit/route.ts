import {
  CopilotRuntime,
  OpenAIAdapter,
  copilotRuntimeNextJSAppRouterEndpoint,
} from "@copilotkit/runtime";
import { NextRequest } from "next/server";
import OpenAI from "openai";
import { OpenAIToolSet } from "composio-core";
// @ts-ignore – no type declarations for the next-gen agent package
import {
  BuiltInAgent,
  convertJsonSchemaToZodSchema,
} from "@copilotkitnext/agent";

/* ──────────────────────────────────────────────────────────────────
 * 1.  OpenRouter — used only so CopilotKit has a serviceAdapter.
 *     Actual LLM calls go through BuiltInAgent → Vercel AI SDK
 *     → @ai-sdk/openai → OPENAI_BASE_URL (OpenRouter).
 * ────────────────────────────────────────────────────────────────── */
const openai = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
  defaultHeaders: {
    "HTTP-Referer": "https://devops-incident-command-center.app",
    "X-Title": "DevOps Incident Command Center",
  },
});

const serviceAdapter = new OpenAIAdapter({
  openai: openai as any,
  model: process.env.OPENROUTER_MODEL || "anthropic/claude-3.5-sonnet",
});

/* ──────────────────────────────────────────────────────────────────
 * 2.  Composio — GitHub tool execution
 * ────────────────────────────────────────────────────────────────── */
const composioToolset = new OpenAIToolSet({
  apiKey: process.env.COMPOSIO_API_KEY,
});

/* ──────────────────────────────────────────────────────────────────
 * 3.  Build a BuiltInAgent with Composio tools wired for real
 *     execution.  CopilotRuntime.getToolsFromActions() hard-codes
 *     execute: () => Promise.resolve() — bypassing that entirely.
 * ────────────────────────────────────────────────────────────────── */
let cachedRuntime: CopilotRuntime | null = null;

async function getRuntime(): Promise<CopilotRuntime> {
  if (cachedRuntime) return cachedRuntime;

  console.log("[Route] Initializing runtime — loading Composio tools…");
  let agentTools: any[] = [];

  try {
    const composioTools = await composioToolset.getTools({
      actions: [
        "GITHUB_ISSUES_CREATE",
        "GITHUB_ISSUES_LIST",
        "GITHUB_GET_A_REPOSITORY",
        "GITHUB_LIST_COMMITS",
        "GITHUB_PULLS_LIST",
        "GITHUB_ISSUES_GET",
        "GITHUB_CREATE_AN_ISSUE_COMMENT",
        "GITHUB_LIST_REPO_ACTIVITIES",
      ],
    });

    console.log(
      `[Composio] Loaded ${composioTools.length} GitHub tools:`,
      composioTools.map((t: any) => t.function?.name).join(", "),
    );

    agentTools = composioTools.map((tool: any) => {
      const fn = tool.function ?? tool;
      return {
        name: fn.name,
        description: (fn.description || fn.name).slice(0, 1024),
        // Convert Composio JSON Schema → Zod (handles "integer" etc.)
        parameters: convertJsonSchemaToZodSchema(fn.parameters, true),
        execute: async (args: any) => {
          console.log(`[Composio] ▶ ${fn.name}`, JSON.stringify(args));
          try {
            const result = await composioToolset.executeToolCall(
              {
                id: `call_${Date.now()}`,
                type: "function" as const,
                function: {
                  name: fn.name,
                  arguments: JSON.stringify(args),
                },
              },
              "default",
            );
            const out =
              typeof result === "string"
                ? result
                : JSON.stringify(result, null, 2);
            console.log(
              `[Composio] ✓ ${fn.name} → ${out.length} chars`,
            );
            return out;
          } catch (err: any) {
            console.error(`[Composio] ✗ ${fn.name}:`, err.message);
            return JSON.stringify({ error: err.message, action: fn.name });
          }
        },
      };
    });
  } catch (err: any) {
    console.error("[Composio] Failed to load GitHub tools:", err.message);
  }

  // BuiltInAgent resolves "openai/<model>" via @ai-sdk/openai which
  // respects OPENAI_API_KEY + OPENAI_BASE_URL env vars → OpenRouter.
  const agent = new BuiltInAgent({
    model: "openai/anthropic/claude-3.5-sonnet",
    tools: agentTools,
    maxSteps: 5, // Allow tool call → result → text summary (and multi-step)
    prompt: [
      "You are an SRE (Site Reliability Engineer) agent for the DevOps Incident Command Center.",
      "You have access to GitHub tools powered by Composio.",
      "When the user asks about a repository's commits, issues, PRs, or wants to create an issue,",
      "ALWAYS use the appropriate GITHUB_ tool. Never just describe what you would do — actually call the tool.",
      "After receiving tool results, ALWAYS summarise the key information in a clear readable format for the user.",
    ].join(" "),
    forwardSystemMessages: true,
    forwardDeveloperMessages: true,
  });

  // Pass the agent directly — no CopilotRuntime actions pipeline.
  cachedRuntime = new CopilotRuntime({
    agents: { default: agent },
  });

  return cachedRuntime;
}

/* ──────────────────────────────────────────────────────────────────
 * 4.  Next.js App Router handler
 *     Cache the handleRequest so handleServiceAdapter runs only once.
 * ────────────────────────────────────────────────────────────────── */
let cachedHandler: ((req: NextRequest) => Promise<Response>) | null = null;

export const POST = async (req: NextRequest) => {
  if (!cachedHandler) {
    const runtime = await getRuntime();
    const { handleRequest } = copilotRuntimeNextJSAppRouterEndpoint({
      runtime,
      serviceAdapter: serviceAdapter as any,
      endpoint: "/api/copilotkit",
    });
    cachedHandler = handleRequest;
  }
  return cachedHandler(req);
};
