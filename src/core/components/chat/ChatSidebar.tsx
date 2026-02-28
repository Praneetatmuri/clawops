"use client";

import { CopilotChat } from "@copilotkit/react-ui";
import { ErrorBoundary } from "@/ui/ErrorBoundary";
import { useSelectedAgentReadable } from "@/core/hooks/useSelectedAgentReadable";
import { useMode } from "@/core/providers/ModeContext";
import { MentionChatInput } from "./MentionChatInput";
import { AssistantMessageWithAttribution } from "./AssistantMessage";
import { UserMessageWithAttribution } from "./UserMessage";

export function ChatSidebar() {
  useSelectedAgentReadable();
  const { mode, isHybrid } = useMode();

  const label =
    mode === "openclaw"
      ? "ClawPilot"
      : mode === "hybrid"
        ? "Copilot / ClawPilot"
        : "SRE Agent";

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-foreground/10 px-4 py-3">
        <h2 className="text-sm font-semibold">Incident Command Chat</h2>
        <p className="text-[11px] text-foreground/40 mt-0.5">
          {isHybrid ? (
            <>
              Tag{" "}
              <span className="text-blue-500">@copilot</span> or{" "}
              <span className="text-amber-500">@clawpilot</span>
            </>
          ) : (
            <>AI {label} &middot; GitHub-connected</>
          )}
        </p>
      </div>
      <div className="flex-1 overflow-hidden">
        <ErrorBoundary>
          <CopilotChat
            Input={MentionChatInput}
            AssistantMessage={AssistantMessageWithAttribution}
            UserMessage={UserMessageWithAttribution}
            instructions={`You are an autonomous Site Reliability Engineer (SRE) agent powering the DevOps Incident Command Center.

Your capabilities:
1. **GitHub Integration** — You can read repositories, list recent commits, list pull requests, list open issues, create new issues, and more using your Composio-powered GitHub tools.
2. **Incident Management** — You can create incident reports as GitHub issues with proper severity labels, and add them to the live dashboard.
3. **Dashboard Control** — You can add new incidents to the dashboard (use the add_incident_to_dashboard action) and resolve existing ones (use resolve_incident_on_dashboard).

Guidelines:
- When the user asks about a repository, use the GitHub tools to fetch real data. Ask for the owner and repo name if not provided.
- When creating incident issues, always include: severity level, impact assessment, timeline, and initial investigation steps in the issue body.
- After creating a GitHub issue, also add it to the dashboard using add_incident_to_dashboard.
- Use labels like "incident", "severity:critical", "severity:high", "production", "outage" when creating issues.
- Be concise but thorough. Format responses with markdown for readability.
- If a tool call fails, explain the error and suggest what the user can do (e.g., check Composio GitHub connection).`}
            labels={{ initial: "SRE Agent ready. Ask me to check commits, create incidents, or investigate issues on any GitHub repo." }}
            className="h-full"
          />
        </ErrorBoundary>
      </div>
    </div>
  );
}
