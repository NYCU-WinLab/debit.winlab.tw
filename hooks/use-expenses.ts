'use client'

import { createClient } from '@/lib/supabase/client'
import { queryKeys } from '@/hooks/query-keys'
import { useAuth } from '@/contexts/auth-context'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { Expense } from '@/lib/types'

export function useMyExpenses() {
  const supabase = createClient()
  const { user } = useAuth()

  return useQuery({
    queryKey: queryKeys.expenses.mine(),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('debit_expenses')
        .select('*, items:debit_expense_items(id, debtor_id, amount)')
        .eq('creator_id', user!.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      return (data ?? []) as Expense[]
    },
    enabled: !!user,
  })
}

interface ExpenseInput {
  name: string
  description?: string
  items: { debtor_id: string; amount: number }[]
}

export function useCreateExpense() {
  const supabase = createClient()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: ExpenseInput) => {
      const { data: expense, error: expenseError } = await supabase
        .from('debit_expenses')
        .insert({ name: input.name, description: input.description || null })
        .select()
        .single()

      if (expenseError) throw expenseError

      const { error: itemsError } = await supabase
        .from('debit_expense_items')
        .insert(
          input.items.map((item) => ({
            expense_id: expense.id,
            debtor_id: item.debtor_id,
            amount: item.amount,
          }))
        )

      if (itemsError) throw itemsError
      return expense
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.expenses.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.balances.all })
    },
  })
}

interface UpdateExpenseInput extends ExpenseInput {
  id: string
}

export function useUpdateExpense() {
  const supabase = createClient()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: UpdateExpenseInput) => {
      const { error: expenseError } = await supabase
        .from('debit_expenses')
        .update({ name: input.name, description: input.description || null })
        .eq('id', input.id)

      if (expenseError) throw expenseError

      const { error: deleteError } = await supabase
        .from('debit_expense_items')
        .delete()
        .eq('expense_id', input.id)

      if (deleteError) throw deleteError

      if (input.items.length > 0) {
        const { error: itemsError } = await supabase
          .from('debit_expense_items')
          .insert(
            input.items.map((item) => ({
              expense_id: input.id,
              debtor_id: item.debtor_id,
              amount: item.amount,
            }))
          )

        if (itemsError) throw itemsError
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.expenses.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.balances.all })
    },
  })
}

export function useDeleteExpense() {
  const supabase = createClient()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('debit_expenses')
        .delete()
        .eq('id', id)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.expenses.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.balances.all })
    },
  })
}
