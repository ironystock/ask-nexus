# Ask Nexus

A multi-purpose AI agent platform powered by [Civic Nexus](https://www.civic.com) MCP Hub.

## Features

Ask Nexus provides three distinct agent modes:

- **Ask Nexus How** - Quick answers and explanations for any question
- **Ask Nexus HowTo** - Step-by-step guidance and detailed tutorials
- **Ask Nexus To** - Task execution using connected tools via Civic Nexus MCP

## Tech Stack

- [Next.js 15](https://nextjs.org/) with App Router
- [Vercel AI SDK v6](https://ai-sdk.dev/) for streaming chat
- [Civic Auth](https://docs.civic.com/auth) for authentication
- [Civic Nexus MCP Hub](https://docs.civic.com/nexus) for tool access
- [shadcn/ui](https://ui.shadcn.com/) for UI components
- [Tailwind CSS v4](https://tailwindcss.com/) for styling

## Getting Started

### Prerequisites

- Node.js 18+
- npm or pnpm
- Civic Auth client ID (from [auth.civic.com](https://auth.civic.com))
- Vercel AI Gateway API key (from Vercel dashboard)
- Civic Nexus MCP credentials

### Installation

```bash
# Clone the repository
git clone https://github.com/civicteam/ask-nexus.git
cd ask-nexus

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Edit .env.local with your credentials
```

### Environment Variables

```env
# Civic Auth
CIVIC_CLIENT_ID=your_civic_client_id

# Vercel AI Gateway
AI_GATEWAY_API_KEY=your_vercel_ai_gateway_key

# Nexus MCP (per agent mode)
NEXUS_MCP_URL_HOW=https://nexus.civic.com/hub/mcp?accountId=...&profile=...
NEXUS_MCP_TOKEN_HOW=your_token

NEXUS_MCP_URL_HOWTO=https://nexus.civic.com/hub/mcp?accountId=...&profile=...
NEXUS_MCP_TOKEN_HOWTO=your_token

NEXUS_MCP_URL_TO=https://nexus.civic.com/hub/mcp?accountId=...&profile=...
NEXUS_MCP_TOKEN_TO=your_token
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── auth/[...civicauth]/  # Civic Auth handler
│   │   └── chat/                  # Chat API with MCP tools
│   ├── layout.tsx                 # Root layout with providers
│   ├── page.tsx                   # Home page
│   └── providers.tsx              # Theme provider
├── components/
│   ├── auth/                      # Auth components
│   ├── chat/                      # Chat UI components
│   ├── layout/                    # Layout components
│   └── ui/                        # shadcn/ui components
├── hooks/                         # Custom React hooks
├── lib/
│   ├── agents/                    # Agent configurations
│   └── mcp/                       # MCP client utilities
└── types/                         # TypeScript types
```

## License

[MIT](LICENSE)
