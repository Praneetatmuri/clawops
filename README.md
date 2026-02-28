<p align="center">
  <h1 align="center">⚡ ClawOps</h1>
  <p align="center">
    <strong>AI-Powered DevOps Dashboard</strong>
    <br />
    Built with Next.js · CopilotKit · OpenClaw
  </p>
  <p align="center">
    <a href="#-quickstart"><strong>Quickstart »</strong></a>
    &nbsp;&nbsp;·&nbsp;&nbsp;
    <a href="#-features"><strong>Features »</strong></a>
    &nbsp;&nbsp;·&nbsp;&nbsp;
    <a href="#-architecture"><strong>Architecture »</strong></a>
    &nbsp;&nbsp;·&nbsp;&nbsp;
    <a href="./docs/troubleshooting.md"><strong>Troubleshooting »</strong></a>
  </p>
  <p align="center">
    <img src="https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs" alt="Next.js" />
    <img src="https://img.shields.io/badge/React-18-61dafb?logo=react" alt="React" />
    <img src="https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript" alt="TypeScript" />
    <img src="https://img.shields.io/badge/CopilotKit-1.52-6c47ff?logo=openai" alt="CopilotKit" />
    <img src="https://img.shields.io/badge/TailwindCSS-3.4-38bdf8?logo=tailwindcss" alt="TailwindCSS" />
    <img src="https://img.shields.io/badge/License-MIT-green" alt="MIT License" />
  </p>
</p>

---

## 🎯 What is ClawOps?

ClawOps is an **AI-first DevOps command center** that acts as your intelligent on-call copilot. It combines a real-time incident timeline, system health metrics, interactive Kanban playbooks, and a powerful AI chat assistant — all in one dashboard.

Whether you're triaging incidents at 3 AM or planning your next sprint, ClawOps gives you an AI companion that understands your infrastructure and can execute actions on your behalf.

### Why ClawOps?

| Problem | ClawOps Solution |
|---------|-----------------|
| Switching between 10 tabs during an incident | **Unified dashboard** with incidents, metrics, and chat in one view |
| Manually looking up runbooks | **AI assistant** that knows your playbooks and can walk you through steps |
| No context when on-call alerts fire | **Real-time incident timeline** with severity tracking and status updates |
| Tedious board management | **Drag-and-drop Kanban** with AI-powered task management |

---

## ✨ Features

- 🤖 **AI Chat Assistant** — Conversational interface for runbooks, incident triage, and infrastructure queries
- 📊 **System Metrics Overview** — Real-time health indicators and performance monitoring
- 🚨 **Incident Timeline** — Track incidents with severity levels and status progression
- 📋 **Kanban Board** — Drag-and-drop playbook management with AI tool integration
- 🔀 **Multi-Agent Support** — Switch between `@copilot` (local LLM) and `@clawpilot` (OpenClaw) with `@mention` routing
- 📱 **Multi-Channel Access** — Manage your dashboard via browser or WhatsApp through OpenClaw
- 🔧 **Tool Execution** — AI agents can register and execute tools with live status feedback
- 🎨 **Modern UI** — Beautiful, responsive interface with dark mode and smooth animations

---

## 🚀 Quickstart

### Prerequisites

- **Node.js** >= 18
- An **LLM API key** (OpenAI, Anthropic, Groq, or any OpenRouter-compatible provider)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/Praneetatmuri/clawops.git
cd clawops

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env and add your API keys

# 4. Start the dev server
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** to view the dashboard.

---

## ⚙️ Configuration

### Environment Variables

Copy `.env.example` to `.env` and configure:

```env
# LLM Provider
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o

# Bridge Mode (standalone | openclaw | hybrid)
CLAWPILOT_MODE=standalone
NEXT_PUBLIC_CLAWPILOT_MODE=standalone
```

### Operating Modes

ClawOps supports **three operating modes** controlled by a single environment variable:

| Mode | Description | Best For |
|:----:|-------------|----------|
| **`standalone`** | CopilotKit + your LLM only | Quick setup, no external dependencies |
| **`openclaw`** | OpenClaw gateway controls everything via AG-UI | Full gateway control, multi-channel access |
| **`hybrid`** | Both agents active with `@mention` routing | Maximum flexibility — choose per message |

<details>
<summary><strong>📡 OpenClaw Mode Setup</strong></summary>

```env
CLAWPILOT_MODE=openclaw
NEXT_PUBLIC_CLAWPILOT_MODE=openclaw
OPENCLAW_AGENT_URL=http://localhost:18789/v1/clawg-ui
OPENCLAW_AGENT_TOKEN=your-device-pairing-token
```

Requires the `clawg-ui` plugin on your OpenClaw gateway. See [`clawgui/SETUP.md`](./clawgui/SETUP.md).

Having auth issues (401/403)? Follow the [pairing guide](./pairing-clawg-ui.md).

</details>

<details>
<summary><strong>🔀 Hybrid Mode Setup</strong></summary>

```env
CLAWPILOT_MODE=hybrid
NEXT_PUBLIC_CLAWPILOT_MODE=hybrid
OPENAI_API_KEY=sk-...
OPENCLAW_AGENT_URL=http://localhost:18789/v1/clawg-ui
OPENCLAW_AGENT_TOKEN=your-device-pairing-token
```

In hybrid mode, use `@copilot` for local LLM tasks and `@clawpilot` for OpenClaw operations.

</details>

---

## 🏗️ Architecture

### Use Case Diagram

```mermaid
flowchart LR
    EU["👤 Browser User"]
    WAU["📱 WhatsApp User"]

    subgraph system["ClawOps Dashboard"]
        direction TB
        UC1(["Chat with @copilot"])
        UC2(["Chat with @clawpilot"])
        UC3(["Switch agents via @mention"])
        UC4(["Manage board via drag-and-drop"])
        UC5(["View tool execution live"])
        UC6(["Send commands remotely"])
        UC7(["Query app state remotely"])
    end

    LLM["🤖 LLM Provider"]
    OC["🔗 OpenClaw Gateway"]

    EU --- UC1 & UC2 & UC3 & UC4 & UC5
    WAU --- UC6 & UC7

    UC1 --- LLM
    UC2 --- OC
    UC6 --- OC
    UC7 --- OC
```

### Feature Availability by Mode

| Feature | Standalone | OpenClaw | Hybrid |
|---------|:----------:|:--------:|:------:|
| Chat with `@copilot` (local LLM) | ✅ | — | ✅ |
| Chat with `@clawpilot` (OpenClaw) | — | ✅ | ✅ |
| `@mention` agent switching | — | — | ✅ |
| AI executes registered tools | ✅ | ✅ | ✅ |
| Multi-channel access (WhatsApp) | — | ✅ | ✅ |
| Drag-and-drop board management | ✅ | ✅ | ✅ |
| Live tool execution status | ✅ | ✅ | ✅ |

### Provider Stack

```
ModeProvider                         → Exposes current mode to client
  └── MentionContextProvider         → Tracks selected agent
       └── CopilotKit                → AI runtime (runtimeUrl=/api/copilotkit)
            └── AgentAttributionProvider → Maps messages to agents
                 └── App
```

### Project Structure

```
clawops/
├── src/
│   ├── app/                   # Next.js pages and API routes
│   │   ├── api/
│   │   │   ├── copilotkit/    # Unified CopilotKit runtime
│   │   │   └── kanban/        # Demo API endpoint
│   │   └── dashboard/         # Dashboard page
│   ├── core/                  # ClawUI framework (keep this)
│   │   ├── providers/         # Mode, Mention, Attribution, ClawUI
│   │   ├── components/
│   │   │   ├── chat/          # ChatSidebar, MentionChatInput, messages
│   │   │   └── layout/        # SplitLayout, WelcomePage
│   │   ├── hooks/             # useSelectedAgentReadable
│   │   └── lib/               # Agent config, bridge config, types
│   ├── ui/                    # Base UI atoms (Button, Badge, Avatar, etc.)
│   └── demo/                  # Kanban demo (delete for fresh start)
│       ├── components/        # Board UI (atoms → molecules → organisms)
│       ├── hooks/             # useKanban, useKanbanTools, useKanbanReadable
│       ├── lib/               # Server-side data store
│       └── mock-data/         # Seed data
├── clawgui/                   # OpenClaw clawg-ui plugin
│   └── clawg-ui/              # Plugin source code
├── docs/                      # Documentation
│   ├── ai/                    # AI agent configuration reference
│   ├── engineering/           # Architecture, modes, demo removal
│   └── product/               # Product profile and goals
└── package.json
```

---

## 🛠️ Customization

### Getting Started with Your Own App

| Step | Action | How |
|:----:|--------|-----|
| 1 | **Remove the demo** | `rm -rf src/demo/ src/app/api/kanban/` — app falls back to WelcomePage |
| 2 | **Pick a mode** | Set `CLAWPILOT_MODE` in `.env` |
| 3 | **Configure your LLM** | Set `OPENAI_API_KEY` (or swap adapter in `src/app/api/copilotkit/route.ts`) |
| 4 | **Connect OpenClaw** *(optional)* | Set `OPENCLAW_AGENT_URL` + token, then pair — see [pairing guide](./pairing-clawg-ui.md) |
| 5 | **Build your UI** | Create components in `src/`, import in `src/app/page.tsx` |
| 6 | **Register AI tools** | Use `useCopilotAction()` in your components |
| 7 | **Expose app state** | Use `useCopilotReadable()` in your components |

See [`docs/engineering/2_REMOVING_DEMO.md`](./docs/engineering/2_REMOVING_DEMO.md) for a detailed walkthrough.

### Registering Tools & State

```tsx
import { useCopilotAction, useCopilotReadable } from "@copilotkit/react-core";

// Expose state to AI agents
useCopilotReadable({
  description: "Current items in the shopping cart",
  value: cartItems,
});

// Register an AI-callable tool
useCopilotAction({
  name: "addToCart",
  description: "Add a product to the shopping cart",
  parameters: [
    { name: "productId", type: "string", description: "Product ID" },
    { name: "quantity", type: "number", description: "Quantity" },
  ],
  handler: async ({ productId, quantity }) => {
    addItem(productId, quantity);
    return `Added ${quantity}x ${productId} to cart`;
  },
});
```

Tools register on mount and deregister on unmount. Both agents (in hybrid mode) automatically see your tools and state.

### Swapping the LLM Provider

Edit `src/app/api/copilotkit/route.ts`:

```typescript
// OpenAI (default)
import { OpenAIAdapter } from "@copilotkit/runtime";
const serviceAdapter = new OpenAIAdapter({ model: "gpt-4o" });

// Anthropic
import { AnthropicAdapter } from "@copilotkit/runtime";
const serviceAdapter = new AnthropicAdapter({ model: "claude-3-opus-20240229" });

// Groq
import { GroqAdapter } from "@copilotkit/runtime";
const serviceAdapter = new GroqAdapter({ model: "llama3-70b-8192" });
```

---

## 🧰 Tech Stack

| Technology | Purpose |
|-----------|---------|
| [Next.js 16](https://nextjs.org/) | React framework with App Router |
| [React 18](https://react.dev/) | UI library |
| [TypeScript 5](https://www.typescriptlang.org/) | Type safety |
| [CopilotKit](https://copilotkit.ai/) | AI agent framework |
| [AG-UI Client](https://www.npmjs.com/package/@ag-ui/client) | Agent-to-gateway protocol |
| [Tailwind CSS 3](https://tailwindcss.com/) | Utility-first styling |
| [dnd-kit](https://dndkit.com/) | Drag-and-drop for Kanban |
| [Mermaid](https://mermaid.js.org/) | Diagram rendering |
| [OpenAI / OpenRouter](https://openrouter.ai/) | LLM providers |

---

## 📖 Documentation

| Doc | Description |
|-----|-------------|
| [`docs/product/`](./docs/product/) | Product profile and project goals |
| [`docs/engineering/`](./docs/engineering/) | Architecture deep-dive, modes guide, demo removal |
| [`docs/ai/`](./docs/ai/) | Agent configuration reference |
| [`docs/troubleshooting.md`](./docs/troubleshooting.md) | Common issues and quick fixes |
| [`docs/REMOTE_GATEWAY.md`](./docs/REMOTE_GATEWAY.md) | Deploying with a remote OpenClaw gateway |
| [`pairing-clawg-ui.md`](./pairing-clawg-ui.md) | First-time device pairing guide |
| [`clawgui/SETUP.md`](./clawgui/SETUP.md) | clawg-ui plugin installation |

---

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

For quick experiments, delete `src/demo/` to start with the core UI framework.

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for details.

---

<p align="center">
  <sub>Built with ❤️ using Next.js, CopilotKit, and OpenClaw</sub>
</p>
