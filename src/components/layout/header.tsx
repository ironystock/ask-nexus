'use client'

import Link from 'next/link'
import { AuthButton } from '@/components/auth/auth-button'

export function Header() {
  return (
    <header className="sticky top-0 z-50 glass border-b border-border/50">
      <div className="container flex h-14 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-semibold gradient-text">
            Ask Nexus
          </span>
        </Link>

        <AuthButton />
      </div>
    </header>
  )
}
