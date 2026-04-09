'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = async () => {
    const supabase = createClient()
    setIsLoading(true)

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'keycloak',
      options: {
        scopes: 'openid',
        redirectTo: `${window.location.origin}/auth/oauth?next=/`,
      },
    })

    if (error) setIsLoading(false)
  }

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl">debit.winlab.tw</CardTitle>
          <CardDescription>登入以使用分帳功能</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleLogin} className="w-full" disabled={isLoading}>
            {isLoading ? '登入中...' : '使用 WinLab 帳號登入'}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
