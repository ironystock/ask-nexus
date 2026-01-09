'use client'

import { cn } from '@/lib/utils'
import { Card } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { User, Bot } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeRaw from 'rehype-raw'
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize'
import rehypeKatex from 'rehype-katex'
import 'katex/dist/katex.min.css'

// Extend sanitize schema to allow math elements
const sanitizeSchema = {
  ...defaultSchema,
  tagNames: [
    ...(defaultSchema.tagNames || []),
    'math', 'mi', 'mo', 'mn', 'ms', 'mtext', 'mspace', 'mrow', 'mfrac',
    'msqrt', 'mroot', 'msub', 'msup', 'msubsup', 'munder', 'mover',
    'munderover', 'mtable', 'mtr', 'mtd', 'annotation', 'semantics',
  ],
  attributes: {
    ...defaultSchema.attributes,
    math: ['xmlns', 'display'],
    annotation: ['encoding'],
    '*': [...(defaultSchema.attributes?.['*'] || []), 'className', 'class'],
  },
}

interface MessageBubbleProps {
  role: 'user' | 'assistant'
  content: string
  isStreaming?: boolean
}

export function MessageBubble({ role, content, isStreaming }: MessageBubbleProps) {
  const isUser = role === 'user'

  return (
    <div className={cn(
      'flex gap-3 w-full',
      isUser && 'flex-row-reverse'
    )}>
      <Avatar className={cn(
        'h-8 w-8 shrink-0',
        !isUser && 'glow-sm'
      )}>
        <AvatarFallback className={cn(
          isUser
            ? 'bg-muted text-muted-foreground'
            : 'bg-primary/20 text-primary'
        )}>
          {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
        </AvatarFallback>
      </Avatar>

      <Card className={cn(
        'max-w-[80%] px-4 py-3',
        isUser
          ? 'bg-primary text-primary-foreground'
          : 'glass',
        !isUser && isStreaming && 'border-primary/30'
      )}>
        <div className={cn(
          'text-sm leading-relaxed prose prose-sm dark:prose-invert prose-p:my-1 prose-headings:my-2 prose-ul:my-1 prose-ol:my-1 prose-li:my-0 prose-pre:my-2 prose-code:text-primary max-w-none',
          isStreaming && !content && 'typing-cursor'
        )}>
          {content ? (
            <ReactMarkdown
              remarkPlugins={[remarkGfm, remarkMath]}
              rehypePlugins={[
                rehypeRaw,
                [rehypeSanitize, sanitizeSchema],
                rehypeKatex,
              ]}
            >
              {content}
            </ReactMarkdown>
          ) : (
            isStreaming ? '' : '...'
          )}
        </div>
      </Card>
    </div>
  )
}
