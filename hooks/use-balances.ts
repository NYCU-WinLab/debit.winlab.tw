'use client'

import { createClient } from '@/lib/supabase/client'
import { queryKeys } from '@/hooks/query-keys'
import { useAuth } from '@/contexts/auth-context'
import { useQuery } from '@tanstack/react-query'
import { getUnsettledPeriodStart, computeBalances } from '@/lib/balance'
import type { Balances } from '@/lib/types'

export function useBalances() {
  const supabase = createClient()
  const { user } = useAuth()

  return useQuery({
    queryKey: queryKeys.balances.mine(),
    queryFn: async (): Promise<Balances> => {
      if (!user) return { iOwe: [], owedToMe: [] }

      const { data: latestSettlement } = await supabase
        .from('debit_settlements')
        .select('period')
        .order('period', { ascending: false })
        .limit(1)
        .maybeSingle()

      const periodStart = getUnsettledPeriodStart(latestSettlement?.period ?? null)

      const { data: items, error } = await supabase
        .from('debit_expense_items')
        .select(
          'id, debtor_id, amount, paid_at, expense:debit_expenses!inner(id, name, creator_id, created_at)'
        )
        .gte('expense.created_at', periodStart)

      if (error) throw error
      if (!items || items.length === 0) return { iOwe: [], owedToMe: [] }

      // Collect user IDs for name lookup
      const userIds = new Set<string>()
      for (const item of items) {
        const expense = item.expense as unknown as { creator_id: string }
        userIds.add(item.debtor_id)
        userIds.add(expense.creator_id)
      }

      const { data: profiles } = await supabase
        .from('user_profiles')
        .select('id, name')
        .in('id', Array.from(userIds))

      const nameMap = new Map(
        (profiles ?? []).map((p) => [p.id, p.name])
      )

      return computeBalances(
        items as unknown as Parameters<typeof computeBalances>[0],
        user.id,
        nameMap
      )
    },
    enabled: !!user,
  })
}
