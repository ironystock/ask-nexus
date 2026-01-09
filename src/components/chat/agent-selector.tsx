'use client'

import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { agents, agentModes } from '@/lib/agents/config'
import type { AgentMode } from '@/types'
import { cn } from '@/lib/utils'

interface AgentSelectorProps {
  value: AgentMode
  onChange: (mode: AgentMode) => void
  disabled?: boolean
}

export function AgentSelector({ value, onChange, disabled }: AgentSelectorProps) {
  return (
    <Tabs
      value={value}
      onValueChange={(v) => onChange(v as AgentMode)}
      className="w-full"
    >
      <TabsList className="grid w-full grid-cols-3 glass h-12 p-1">
        {agentModes.map((mode) => {
          const agent = agents[mode]
          const isActive = value === mode
          return (
            <TabsTrigger
              key={mode}
              value={mode}
              disabled={disabled}
              className={cn(
                'relative h-full transition-all duration-300',
                'data-[state=active]:bg-primary/10',
                'data-[state=active]:text-primary',
                'data-[state=active]:shadow-none',
                isActive && 'glow-sm'
              )}
            >
              <span className={cn(
                'font-medium transition-all',
                isActive && 'gradient-text'
              )}>
                {agent.shortName}
              </span>
            </TabsTrigger>
          )
        })}
      </TabsList>
    </Tabs>
  )
}
