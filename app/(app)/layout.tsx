import { UserAvatar } from '@/components/user-avatar'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-svh">
      <main className="mx-auto max-w-2xl px-4 pt-[20vh] pb-[20vh]">
        <UserAvatar />
        {children}
      </main>
    </div>
  )
}
