'use client'

import { useState, useCallback } from 'react'
import type { AgentMode } from '@/types'

export function useAgent(initialMode: AgentMode = 'how') {
  const [agentMode, setAgentMode] = useState<AgentMode>(initialMode)

  const switchAgent = useCallback((mode: AgentMode) => {
    setAgentMode(mode)
  }, [])

  return {
    agentMode,
    switchAgent,
  }
}
