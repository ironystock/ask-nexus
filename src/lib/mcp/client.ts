import { Client } from '@modelcontextprotocol/sdk/client'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp'
import type { AgentMode } from '@/types'

// MCP configuration per agent mode
const MCP_CONFIG: Record<AgentMode, { url: string; token: string }> = {
  how: {
    url: process.env.NEXUS_MCP_URL_HOW!,
    token: process.env.NEXUS_MCP_TOKEN_HOW!,
  },
  howto: {
    url: process.env.NEXUS_MCP_URL_HOWTO!,
    token: process.env.NEXUS_MCP_TOKEN_HOWTO!,
  },
  to: {
    url: process.env.NEXUS_MCP_URL_TO!,
    token: process.env.NEXUS_MCP_TOKEN_TO!,
  },
}

// Cache for MCP clients
const clientCache = new Map<AgentMode, Client>()

export async function getMCPClient(mode: AgentMode): Promise<Client> {
  // Return cached client if available
  if (clientCache.has(mode)) {
    return clientCache.get(mode)!
  }

  const config = MCP_CONFIG[mode]
  if (!config.url || !config.token) {
    throw new Error(`MCP configuration missing for mode: ${mode}`)
  }

  const client = new Client({
    name: `asknexus-${mode}`,
    version: '1.0.0',
  })

  const transport = new StreamableHTTPClientTransport(new URL(config.url), {
    requestInit: {
      headers: {
        Authorization: `Bearer ${config.token}`,
      },
    },
  })

  await client.connect(transport)
  clientCache.set(mode, client)

  return client
}

export async function getMCPTools(mode: AgentMode) {
  try {
    const client = await getMCPClient(mode)
    const toolsResult = await client.listTools()
    return toolsResult.tools
  } catch (error) {
    console.error(`[MCP] Failed to get tools for ${mode}:`, error)
    return []
  }
}

export async function callMCPTool(
  mode: AgentMode,
  toolName: string,
  args: Record<string, unknown>
) {
  const client = await getMCPClient(mode)
  const result = await client.callTool({
    name: toolName,
    arguments: args,
  })
  return result
}

// Convert MCP tools to AI SDK tool format
export function convertMCPToolsToAISDK(mcpTools: Awaited<ReturnType<typeof getMCPTools>>) {
  const tools: Record<string, {
    description: string
    parameters: {
      type: 'object'
      properties: Record<string, unknown>
      required?: string[]
    }
  }> = {}

  for (const tool of mcpTools) {
    tools[tool.name] = {
      description: tool.description || '',
      parameters: tool.inputSchema as {
        type: 'object'
        properties: Record<string, unknown>
        required?: string[]
      },
    }
  }

  return tools
}
