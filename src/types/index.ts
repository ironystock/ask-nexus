import type { UIMessage } from 'ai'

export type AgentMode = 'how' | 'howto' | 'to'

export interface AgentConfig {
  id: AgentMode
  name: string
  shortName: string
  description: string
  systemPrompt: string
  maxSteps: number
  color: string
}

export interface ChatState {
  messages: UIMessage[]
  isLoading: boolean
  agentMode: AgentMode
}

export interface User {
  id: string
  email?: string
  name?: string
  picture?: string
}
