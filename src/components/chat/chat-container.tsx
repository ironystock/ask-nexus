'use client'

import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { useAgent } from '@/hooks/use-agent'
import { AgentSelector } from './agent-selector'
import { MessageBubble } from './message-bubble'
import { ChatInput } from './chat-input'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { agents } from '@/lib/agents/config'
import { useEffect, useRef, useMemo } from 'react'
import { AlertCircle } from 'lucide-react'

export function ChatContainer() {
  const { agentMode, switchAgent } = useAgent('how')
  const messagesContainerRef = useRef<HTMLDivElement>(null)

  // Create transport with body containing agentMode
  const transport = useMemo(() => new DefaultChatTransport({
    api: '/api/chat',
    body: { agentMode },
  }), [agentMode])

  const { messages, sendMessage, status, setMessages, error } = useChat({
    transport,
  })

  const isLoading = status === 'streaming' || status === 'submitted'

  // Auto-scroll to bottom on new messages or while streaming
  useEffect(() => {
    const container = messagesContainerRef.current
    if (container) {
      container.scrollTop = container.scrollHeight
    }
  }, [messages])

  // Clear messages when switching agents
  const handleAgentSwitch = (mode: typeof agentMode) => {
    setMessages([])
    switchAgent(mode)
  }

  const handleSubmit = (content: string) => {
    sendMessage({ text: content })
  }

  const currentAgent = agents[agentMode]

  // Extract text content from message parts
  const getMessageContent = (message: typeof messages[0]): string => {
    if (Array.isArray(message.parts)) {
      return message.parts
        .filter((part): part is { type: 'text'; text: string } => part.type === 'text')
        .map(part => part.text)
        .join('')
    }
    return ''
  }

  return (
    <div className="flex flex-col h-full max-w-3xl mx-auto overflow-hidden">
      {/* Agent Selector */}
      <div className="px-4 py-3">
        <AgentSelector
          value={agentMode}
          onChange={handleAgentSwitch}
          disabled={isLoading}
        />
      </div>

      {/* Agent Description */}
      <div className="px-4 pb-2">
        <p className="text-sm text-muted-foreground text-center">
          {currentAgent.description}
        </p>
      </div>

      {/* Error Display */}
      {error && (
        <div className="px-4 pb-2">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {error.message || 'An error occurred. Please try again.'}
            </AlertDescription>
          </Alert>
        </div>
      )}

      {/* Messages */}
      <div
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto px-4 scrollbar-thin"
      >
        <div className="space-y-4 py-4">
          {messages.length === 0 && !error ? (
            <div className="flex flex-col items-center justify-center h-[50vh] text-center">
              <div className="text-6xl mb-4 opacity-20">
                <span className="gradient-text">N</span>
              </div>
              <h2 className="text-xl font-medium mb-2">
                {currentAgent.name}
              </h2>
              <p className="text-muted-foreground max-w-md">
                {agentMode === 'how' && 'Ask me anything for quick, helpful answers.'}
                {agentMode === 'howto' && 'Ask me how to do something for step-by-step guidance.'}
                {agentMode === 'to' && 'Tell me what to do and I\'ll take action using connected tools.'}
              </p>
            </div>
          ) : (
            messages.map((message) => (
              <MessageBubble
                key={message.id}
                role={message.role as 'user' | 'assistant'}
                content={getMessageContent(message)}
                isStreaming={isLoading && message.role === 'assistant' && message === messages[messages.length - 1]}
              />
            ))
          )}
        </div>
      </div>

      {/* Input */}
      <div className="p-4 border-t border-border/50">
        <ChatInput
          onSubmit={handleSubmit}
          isLoading={isLoading}
          placeholder={`Ask Nexus ${currentAgent.shortName}...`}
        />
      </div>
    </div>
  )
}
