'use client'

import { useUser, UserButton } from '@civic/auth/react'
import { Loader2 } from 'lucide-react'

export function AuthButton() {
  const { isLoading } = useUser()

  if (isLoading) {
    return (
      <div className="h-8 w-8 flex items-center justify-center">
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return <UserButton theme="dark" />
}
