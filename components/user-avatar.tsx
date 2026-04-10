'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/contexts/auth-context'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function UserAvatar() {
  const { user, loading } = useAuth()
  const router = useRouter()

  if (loading || !user) return null

  const name = user.user_metadata?.name || user.email || ''
  const avatarUrl = user.user_metadata?.avatar_url
  const initials = name.slice(0, 2).toUpperCase()

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  return (
    <div className="mb-8 flex flex-col items-center gap-2">
      <Avatar className="size-12">
        {avatarUrl && <AvatarImage src={avatarUrl} alt={name} />}
        <AvatarFallback>{initials}</AvatarFallback>
      </Avatar>
      <span className="text-sm font-medium">{name}</span>
      <Button variant="ghost" size="xs" onClick={handleLogout} className="text-muted-foreground">
        <LogOut className="size-3" />
        登出
      </Button>
    </div>
  )
}
