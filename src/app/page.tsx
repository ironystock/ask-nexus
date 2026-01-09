'use client'

import { useUser, UserButton } from '@civic/auth/react'
import { ChatContainer } from '@/components/chat/chat-container'
import { Card } from '@/components/ui/card'
import { Sparkles, Zap, Wand2 } from 'lucide-react'

export default function Home() {
  const { user, isLoading } = useUser()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-3.5rem)]">
        <div className="animate-pulse">
          <span className="text-4xl gradient-text font-bold">N</span>
        </div>
      </div>
    )
  }

  if (!user) {
    return <LandingPage />
  }

  return (
    <div className="h-[calc(100vh-3.5rem)]">
      <ChatContainer />
    </div>
  )
}

function LandingPage() {
  return (
    <div className="container mx-auto px-4 py-16">
      {/* Hero */}
      <div className="text-center mb-16">
        <h1 className="text-5xl md:text-7xl font-bold mb-6">
          <span className="gradient-text">Ask Nexus</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
          Your AI assistant connected to the tools you use every day.
          Ask questions, get step-by-step guides, or let AI take action for you.
        </p>
        <UserButton className="glow" theme="dark" />
      </div>

      {/* Features */}
      <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
        <Card className="p-6 glass border-border/50 hover:border-primary/30 transition-colors">
          <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
            <Sparkles className="h-6 w-6 text-primary" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Ask Nexus How</h3>
          <p className="text-muted-foreground text-sm">
            Quick answers and explanations. Get concise, helpful responses to any question.
          </p>
        </Card>

        <Card className="p-6 glass border-border/50 hover:border-primary/30 transition-colors">
          <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
            <Zap className="h-6 w-6 text-primary" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Ask Nexus HowTo</h3>
          <p className="text-muted-foreground text-sm">
            Step-by-step guidance. Get detailed tutorials and actionable plans.
          </p>
        </Card>

        <Card className="p-6 glass border-border/50 hover:border-primary/30 transition-colors">
          <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
            <Wand2 className="h-6 w-6 text-primary" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Ask Nexus To</h3>
          <p className="text-muted-foreground text-sm">
            Take action. Connect to GitHub, Slack, Notion, and more through Civic Nexus.
          </p>
        </Card>
      </div>

      {/* Powered by */}
      <div className="text-center mt-16">
        <p className="text-sm text-muted-foreground">
          Powered by{' '}
          <a
            href="https://www.civic.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            Civic
          </a>
          {' '}Nexus MCP Hub
        </p>
      </div>
    </div>
  )
}
