import { streamText, gateway, tool, type ModelMessage } from 'ai'
import { z } from 'zod'
import { getAgent } from '@/lib/agents/config'
import { getMCPTools, callMCPTool } from '@/lib/mcp/client'
import type { AgentMode } from '@/types'

export const maxDuration = 60

// UI message format from useChat
interface UIMessage {
  id: string
  role: 'user' | 'assistant'
  parts: Array<{ type: string; text?: string }>
}

// Model selection based on agent mode
const MODEL_BY_MODE: Record<AgentMode, string> = {
  how: 'anthropic/claude-haiku-4.5',
  howto: 'anthropic/claude-haiku-4.5',
  to: 'anthropic/claude-sonnet-4.5',
}

// Convert UI messages to model messages
function toModelMessages(messages: UIMessage[]): ModelMessage[] {
  return messages.map((msg) => ({
    role: msg.role,
    content: msg.parts
      .filter((part): part is { type: 'text'; text: string } =>
        part.type === 'text' && typeof part.text === 'string'
      )
      .map((part) => part.text)
      .join(''),
  }))
}

// Convert a single JSON Schema property to Zod
function jsonPropToZod(prop: Record<string, unknown>): z.ZodTypeAny {
  const type = prop.type as string
  const desc = prop.description as string | undefined

  let schema: z.ZodTypeAny
  switch (type) {
    case 'string':
      schema = z.string()
      break
    case 'number':
    case 'integer':
      schema = z.number()
      break
    case 'boolean':
      schema = z.boolean()
      break
    case 'array':
      schema = z.array(z.unknown())
      break
    case 'object':
      schema = z.record(z.unknown())
      break
    default:
      schema = z.unknown()
  }

  return desc ? schema.describe(desc) : schema
}

// Build AI SDK tools from MCP tools
async function buildTools(agentMode: AgentMode) {
  const mcpTools = await getMCPTools(agentMode)
  console.log(`[Chat API] Loaded ${mcpTools.length} MCP tools for ${agentMode}`)

  const tools: Record<string, ReturnType<typeof tool>> = {}

  for (const mcpTool of mcpTools) {
    const inputSchema = mcpTool.inputSchema as Record<string, unknown> | undefined
    console.log(`[Chat API] Tool ${mcpTool.name} schema:`, JSON.stringify(inputSchema))

    // Build Zod object from JSON Schema properties
    const properties = (inputSchema?.properties || {}) as Record<string, Record<string, unknown>>
    const required = (inputSchema?.required || []) as string[]

    const shape: z.ZodRawShape = {}
    for (const [key, propSchema] of Object.entries(properties)) {
      const zodProp = jsonPropToZod(propSchema)
      shape[key] = required.includes(key) ? zodProp : zodProp.optional()
    }

    tools[mcpTool.name] = tool({
      description: mcpTool.description || `Tool: ${mcpTool.name}`,
      parameters: z.object(shape),
      execute: async (args) => {
        console.log(`[Chat API] Calling MCP tool: ${mcpTool.name}`, args)
        try {
          const result = await callMCPTool(agentMode, mcpTool.name, args as Record<string, unknown>)
          console.log(`[Chat API] Tool result:`, JSON.stringify(result).slice(0, 500))
          return result.content
        } catch (error) {
          console.error(`[Chat API] Tool error:`, error)
          throw error
        }
      },
    })
  }

  return tools
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    console.log('[Chat API] Request body:', JSON.stringify(body, null, 2))

    const { messages, agentMode = 'how' } = body as {
      messages: UIMessage[]
      agentMode: AgentMode
    }

    const agent = getAgent(agentMode)
    console.log('[Chat API] Agent mode:', agentMode)
    console.log('[Chat API] Using model:', MODEL_BY_MODE[agentMode])

    // Convert UI messages to model messages
    const modelMessages = toModelMessages(messages)
    console.log('[Chat API] Model messages:', JSON.stringify(modelMessages, null, 2))

    // Load MCP tools for this agent mode
    const tools = await buildTools(agentMode)
    console.log('[Chat API] Available tools:', Object.keys(tools))

    // Select model based on agent mode
    const modelSlug = MODEL_BY_MODE[agentMode]
    const model = gateway(modelSlug)

    const result = streamText({
      model,
      system: agent.systemPrompt,
      messages: modelMessages,
      tools,
      maxSteps: 5,
      onFinish: ({ text, usage }) => {
        console.log('[Chat API] Response finished')
        console.log('[Chat API] Generated text:', text?.slice(0, 200))
        console.log('[Chat API] Token usage:', usage)
      },
    })

    console.log('[Chat API] Streaming response...')
    return result.toUIMessageStreamResponse()
  } catch (error) {
    console.error('[Chat API] Error:', error)
    return new Response(
      JSON.stringify({ error: 'Failed to process chat request' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}
