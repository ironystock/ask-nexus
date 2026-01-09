# Ask Nexus - MVP Implementation Plan

## Project Overview

**Ask Nexus** is a multi-purpose AI agent platform built on Next.js that leverages Civic's ecosystem:
- **Civic Auth** - Secure authentication (email, Google, wallet)
- **Civic Nexus MCP Hub** - Access to dozens of integrated tools (GitHub, Slack, Notion, etc.)
- **Vercel AI SDK** - Agent orchestration with streaming support

### Core Product: Three Agent Modes

| Mode | Purpose | Personality |
|------|---------|-------------|
| **Ask Nexus How** | Quick help queries, explanations, Q&A | Concise, helpful, direct |
| **Ask Nexus HowTo** | Step-by-step plans, tutorials, instructions | Methodical, thorough, structured |
| **Ask Nexus To** | Execute tasks, build prompts, engineer context | Action-oriented, creative, autonomous |

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend (Next.js)                       │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │  Auth UI    │  │  Chat UI    │  │   Agent Mode Selector   │  │
│  │ (Civic Auth)│  │ (Streaming) │  │   How | HowTo | To      │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    API Routes (Next.js App Router)               │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │              Agent Orchestrator (Vercel AI SDK)             ││
│  │  ┌───────────┐  ┌───────────┐  ┌───────────────────────┐   ││
│  │  │ How Agent │  │HowTo Agent│  │      To Agent         │   ││
│  │  │ (Simple)  │  │ (Planner) │  │ (Tool-Calling/MCP)    │   ││
│  │  └───────────┘  └───────────┘  └───────────────────────┘   ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┼───────────────┐
              ▼               ▼               ▼
       ┌──────────┐    ┌──────────┐    ┌──────────────┐
       │   LLM    │    │  Civic   │    │ Civic Nexus  │
       │ Provider │    │   Auth   │    │   MCP Hub    │
       └──────────┘    └──────────┘    └──────────────┘
```

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| Framework | Next.js 15 (App Router) | Full-stack React framework |
| UI | shadcn/ui + Tailwind CSS | Hypermodern styling |
| Auth | @civic/auth | Authentication & identity |
| AI | Vercel AI SDK (ai package) | Agent orchestration |
| MCP | Civic Nexus Hub | Tool access (GitHub, Slack, etc.) |
| State | React hooks + Context | Client state management |
| Database | Optional: Neon Postgres | Chat persistence (future) |

---

## Phase 1: Foundation Setup

### 1.1 Project Initialization
```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir
```

### 1.2 Core Dependencies
```bash
# AI SDK
npm install ai @ai-sdk/openai @ai-sdk/anthropic

# Civic Auth
npm install @civic/auth

# shadcn/ui setup (run after project init)
npx shadcn@latest init
npx shadcn@latest add button card dialog input tabs select avatar dropdown-menu

# Additional utilities
npm install lucide-react zod
```

### 1.3 Environment Variables
```env
# Civic Auth (from auth.civic.com)
CIVIC_CLIENT_ID=your_client_id

# AI Provider (choose one or more)
OPENAI_API_KEY=your_key
ANTHROPIC_API_KEY=your_key

# Civic Nexus MCP
NEXUS_MCP_URL=https://nexus.civic.com/hub/mcp
AI_GATEWAY_API_KEY=your_gateway_key
```

---

## Phase 2: Authentication Layer

### 2.1 Civic Auth Integration

**Middleware** (`src/middleware.ts`):
```typescript
import { authMiddleware } from '@civic/auth/nextjs'

export default authMiddleware()

export const config = {
  matcher: ['/api/:path*', '/chat/:path*', '/dashboard/:path*']
}
```

**Auth Provider** (`src/app/providers.tsx`):
```typescript
import { CivicAuthProvider } from '@civic/auth/nextjs'

export function Providers({ children }) {
  return (
    <CivicAuthProvider clientId={process.env.CIVIC_CLIENT_ID}>
      {children}
    </CivicAuthProvider>
  )
}
```

### 2.2 Auth UI Components
- Login/Logout buttons
- User avatar + dropdown
- Protected route wrapper

---

## Phase 3: Agent System

### 3.1 Agent Definitions

**Base Agent Interface**:
```typescript
interface AgentConfig {
  id: 'how' | 'howto' | 'to'
  name: string
  description: string
  systemPrompt: string
  tools: Tool[]
  maxSteps: number
}
```

**How Agent** (Quick Help):
```typescript
const howAgent: AgentConfig = {
  id: 'how',
  name: 'Ask Nexus How',
  description: 'Quick answers and explanations',
  systemPrompt: `You are a concise, helpful assistant.
    Answer questions directly and clearly.
    Keep responses brief but complete.
    Use examples when helpful.`,
  tools: [], // No tools needed
  maxSteps: 1
}
```

**HowTo Agent** (Planner):
```typescript
const howtoAgent: AgentConfig = {
  id: 'howto',
  name: 'Ask Nexus HowTo',
  description: 'Step-by-step guides and plans',
  systemPrompt: `You are a methodical planning assistant.
    Create clear, numbered step-by-step instructions.
    Break complex tasks into manageable phases.
    Include prerequisites, warnings, and tips.
    Structure output with headers and lists.`,
  tools: [], // Minimal tools
  maxSteps: 3
}
```

**To Agent** (Executor):
```typescript
const toAgent: AgentConfig = {
  id: 'to',
  name: 'Ask Nexus To',
  description: 'Execute tasks and build prompts',
  systemPrompt: `You are an action-oriented AI agent.
    Execute tasks using available tools.
    Build context and engineer prompts.
    Work autonomously toward the goal.
    Report progress and results clearly.`,
  tools: [/* Nexus MCP tools */],
  maxSteps: 20
}
```

### 3.2 Vercel AI SDK Integration

**Agent Route** (`src/app/api/chat/route.ts`):
```typescript
import { streamText } from 'ai'
import { openai } from '@ai-sdk/openai'
import { getTokens } from '@civic/auth/nextjs'

export async function POST(req: Request) {
  const { messages, agentMode } = await req.json()
  const tokens = await getTokens()

  if (!tokens?.accessToken) {
    return new Response('Unauthorized', { status: 401 })
  }

  const agent = getAgentConfig(agentMode)

  const result = streamText({
    model: openai('gpt-4o'),
    system: agent.systemPrompt,
    messages,
    tools: agent.tools,
    maxSteps: agent.maxSteps,
  })

  return result.toDataStreamResponse()
}
```

### 3.3 Nexus MCP Tool Integration

Connect to Civic Nexus for tool access:
```typescript
async function getNexusTools(accessToken: string) {
  const response = await fetch('https://nexus.civic.com/hub/mcp', {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    }
  })
  return response.json()
}
```

---

## Phase 4: UI/UX Design

### 4.1 Design System: Hypermodern AI Aesthetic

**Color Palette**:
```css
:root {
  /* Dark foundation */
  --bg-primary: #0a0a0b;
  --bg-secondary: #111113;
  --bg-tertiary: #1a1a1d;

  /* Accent gradients */
  --accent-primary: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  --accent-secondary: linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%);
  --accent-glow: rgba(99, 102, 241, 0.15);

  /* Text */
  --text-primary: #fafafa;
  --text-secondary: #a1a1aa;
  --text-muted: #52525b;

  /* Borders */
  --border-subtle: rgba(255, 255, 255, 0.06);
  --border-accent: rgba(99, 102, 241, 0.3);
}
```

**Typography**:
- Display: Inter or Geist (clean, modern)
- Mono: JetBrains Mono (code blocks)
- Weights: 400 (body), 500 (labels), 600 (headings)

**Visual Effects**:
- Glassmorphism backgrounds
- Subtle gradient borders
- Ambient glow effects
- Smooth micro-animations
- Particle/mesh backgrounds (optional)

### 4.2 Component Library (shadcn/ui based)

**Base shadcn/ui components to install**:
- `button`, `card`, `dialog`, `input`, `textarea`
- `tabs`, `select`, `avatar`, `dropdown-menu`
- `scroll-area`, `separator`, `skeleton`, `tooltip`

**Custom components (extending shadcn/ui)**:

| Component | Purpose | Style Notes |
|-----------|---------|-------------|
| `<AgentSelector>` | Switch between How/HowTo/To | shadcn Tabs + glow indicator |
| `<ChatInput>` | Message composition | shadcn Textarea + floating glass |
| `<MessageBubble>` | Chat messages | shadcn Card + gradients |
| `<ToolCallCard>` | Show tool execution | shadcn Card + collapsible |
| `<StreamingText>` | Live AI response | Custom + typing animation |
| `<AuthButton>` | Login/logout | shadcn Button + Civic styling |
| `<UserMenu>` | User dropdown | shadcn DropdownMenu + Avatar |

### 4.3 Layout Structure

```
┌────────────────────────────────────────────────────────────┐
│  ┌─ Header ─────────────────────────────────────────────┐  │
│  │  Logo          Agent Selector          User/Auth     │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                            │
│  ┌─ Main Chat Area ─────────────────────────────────────┐  │
│  │                                                      │  │
│  │    [Messages scroll here]                            │  │
│  │                                                      │  │
│  │    ┌─ AI Response ────────────────────────────────┐  │  │
│  │    │  Streaming text with tool calls...           │  │  │
│  │    └──────────────────────────────────────────────┘  │  │
│  │                                                      │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                            │
│  ┌─ Input Area ─────────────────────────────────────────┐  │
│  │  [Floating glassmorphic input with send button]      │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────┘
```

---

## Phase 5: MVP Features

### Core MVP Scope

1. **Authentication**
   - [x] Civic Auth login (email/Google/wallet)
   - [x] Protected routes
   - [x] Session management

2. **Agent Modes**
   - [x] How - Simple Q&A
   - [x] HowTo - Step-by-step planning
   - [x] To - Task execution with tools

3. **Chat Interface**
   - [x] Streaming responses
   - [x] Message history (session)
   - [x] Agent mode switching
   - [x] Tool call visualization

4. **Nexus Integration**
   - [x] MCP connection
   - [x] Tool discovery
   - [x] Authenticated tool calls

### Future Enhancements (Post-MVP)

- Chat persistence (database)
- Multiple conversations
- Sharing/export
- Custom tool configuration
- Usage analytics
- Team workspaces

---

## File Structure

```
src/
├── app/
│   ├── layout.tsx              # Root layout with providers
│   ├── page.tsx                # Landing/home page
│   ├── globals.css             # Global styles + design tokens
│   ├── providers.tsx           # Auth + theme providers
│   ├── (auth)/
│   │   ├── login/page.tsx      # Login page
│   │   └── callback/page.tsx   # OAuth callback
│   ├── (protected)/
│   │   └── chat/
│   │       └── page.tsx        # Main chat interface
│   └── api/
│       └── chat/
│           └── route.ts        # Agent API endpoint
├── components/
│   ├── ui/                     # Base UI components
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── card.tsx
│   │   └── ...
│   ├── chat/
│   │   ├── chat-container.tsx
│   │   ├── message-list.tsx
│   │   ├── message-bubble.tsx
│   │   ├── chat-input.tsx
│   │   └── streaming-text.tsx
│   ├── agents/
│   │   ├── agent-selector.tsx
│   │   └── tool-call-card.tsx
│   └── auth/
│       ├── auth-button.tsx
│       └── user-menu.tsx
├── lib/
│   ├── agents/
│   │   ├── config.ts           # Agent configurations
│   │   ├── how.ts              # How agent specifics
│   │   ├── howto.ts            # HowTo agent specifics
│   │   └── to.ts               # To agent specifics
│   ├── nexus/
│   │   └── client.ts           # Nexus MCP client
│   └── utils.ts                # Helper utilities
├── hooks/
│   ├── use-chat.ts             # Chat state management
│   └── use-agent.ts            # Agent switching
├── types/
│   └── index.ts                # TypeScript definitions
└── middleware.ts               # Civic Auth middleware
```

---

## Implementation Order

### Sprint 1: Foundation
1. Initialize Next.js project
2. Set up Tailwind + design system
3. Create base UI components
4. Implement Civic Auth

### Sprint 2: Agent Core
5. Build chat UI components
6. Create agent configurations
7. Implement API routes with AI SDK
8. Add streaming support

### Sprint 3: Integration
9. Connect to Civic Nexus MCP
10. Implement tool calling for "To" agent
11. Add tool call visualization
12. Polish UX + animations

### Sprint 4: Polish
13. Error handling + loading states
14. Responsive design
15. Testing + bug fixes
16. Documentation

---

## Expert Agents for Development

To accelerate development, we'll leverage specialized expert agents:

### 1. Design/UX Expert Agent
**Purpose**: Hypermodern AI aesthetic implementation with shadcn/ui
**Capabilities**:
- Customize shadcn/ui theme for dark AI aesthetic
- Generate Tailwind configurations + CSS variables
- Create component styling extensions
- Design micro-animations (Framer Motion)
- Ensure visual consistency across modes
- Implement glassmorphism + gradient effects
- Optimize for AI chat interfaces

### 2. Civic Integration Expert Agent
**Purpose**: Auth + Nexus integration
**Capabilities**:
- Configure Civic Auth correctly
- Handle token management
- Connect to Nexus MCP
- Debug authentication flows

### 3. AI SDK Expert Agent
**Purpose**: Vercel AI SDK patterns
**Capabilities**:
- Agent configuration
- Tool definitions
- Streaming implementation
- Multi-agent coordination

---

## Success Criteria

The MVP is complete when:

1. Users can authenticate via Civic Auth
2. Users can switch between How/HowTo/To modes
3. Each mode provides distinct, appropriate responses
4. "To" mode can execute Nexus tools
5. UI follows hypermodern AI aesthetic
6. Responses stream in real-time
7. Tool calls are visible and understandable

---

## Resources

- [Civic Auth Docs](https://docs.civic.com/auth)
- [Civic Nexus Docs](https://docs.civic.com/nexus)
- [Vercel AI SDK](https://ai-sdk.dev/docs)
- [civicteam/ai-chatbot](https://github.com/civicteam/ai-chatbot) - Reference implementation
- [Radix UI](https://www.radix-ui.com/)
- [Tailwind CSS](https://tailwindcss.com/)
