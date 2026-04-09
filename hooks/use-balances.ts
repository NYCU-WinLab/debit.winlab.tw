'use client'

import { createClient } from '@/lib/supabase/client'
import { queryKeys } from '@/hooks/query-keys'
import { useAuth } from '@/contexts/auth-context'
import { useQuery } from '@tanstack/react-query'
import type { Balances, BalanceEntry, BalanceExpense } from '@/lib/types'

export function useBalances() {
  const supabase = createClient()
  const { user } = useAuth()

  return useQuery({
    queryKey: queryKeys.balances.mine(),
    queryFn: async (): Promise<Balances> => {
      const { data: latestSettlement } = await supabase
        .from('debit_settlements')
        .select('period')
        .order('period', { ascending: false })
        .limit(1)
        .maybeSingle()

      let periodStart: string
      if (latestSettlement?.period) {
        const [year, month] = latestSettlement.period.split('-').map(Number)
        const nextMonth = month === 12 ? 1 : month + 1
        const nextYear = month === 12 ? year + 1 : year
        periodStart = `${nextYear}-${String(nextMonth).padStart(2, '0')}-01T00:00:00Z`
      } else {
        periodStart = '1970-01-01T00:00:00Z'
      }

      const { data: items, error } = await supabase
        .from('debit_expense_items')
        .select(
          'id, debtor_id, amount, expense:debit_expenses!inner(id, name, creator_id, created_at)'
        )
        .gte('expense.created_at', periodStart)

      if (error) throw error
      if (!items || items.length === 0) return { iOwe: [], owedToMe: [] }

      const userIds = new Set<string>()
      for (const item of items) {
        const expense = item.expense as unknown as {
          id: string; name: string; creator_id: string; created_at: string
        }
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

      const balanceMap = new Map<
        string,
        { net: number; expenses: Map<string, BalanceExpense> }
      >()

      for (const item of items) {
        const expense = item.expense as unknown as {
          id: string; name: string; creator_id: string; created_at: string
        }
        const amount = Number(item.amount)
        let otherId: string
        let sign: number

        if (expense.creator_id === user!.id) {
          otherId = item.debtor_id
          sign = 1
        } else if (item.debtor_id === user!.id) {
          otherId = expense.creator_id
          sign = -1
        } else {
          continue
        }

        const entry = balanceMap.get(otherId) ?? {
          net: 0,
          expenses: new Map(),
        }
        entry.net += sign * amount

        const existing = entry.expenses.get(expense.id)
        if (existing) {
          existing.amount += amount
        } else {
          entry.expenses.set(expense.id, {
            id: expense.id,
            name: expense.name,
            amount,
            createdAt: expense.created_at,
          })
        }
        balanceMap.set(otherId, entry)
      }

      const iOwe: BalanceEntry[] = []
      const owedToMe: BalanceEntry[] = []

      for (const [userId, { net, expenses }] of balanceMap) {
        if (net === 0) continue
        const entry: BalanceEntry = {
          userId,
          userName: nameMap.get(userId) ?? null,
          netAmount: Math.abs(net),
          expenses: Array.from(expenses.values()),
        }
        if (net > 0) owedToMe.push(entry)
        else iOwe.push(entry)
      }

      iOwe.sort((a, b) => b.netAmount - a.netAmount)
      owedToMe.sort((a, b) => b.netAmount - a.netAmount)

      return { iOwe, owedToMe }
    },
    enabled: !!user,
  })
}
