import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  const isLocalEnv = process.env.NODE_ENV === 'development'

  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookieOptions: isLocalEnv
        ? undefined
        : { domain: '.winlab.tw', sameSite: 'lax' as const, secure: true },
    }
  )
}
