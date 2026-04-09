'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { BalanceOverview } from '@/components/balance-overview'
import { ExpenseCard } from '@/components/expense-card'
import { ExpenseDialog } from '@/components/expense-dialog'
import { SettlementCard } from '@/components/settlement-card'
import { useAuth } from '@/contexts/auth-context'
import { useBalances } from '@/hooks/use-balances'
import { useMyExpenses } from '@/hooks/use-expenses'
import { useMySettlements } from '@/hooks/use-settlements'
import { useMembers } from '@/hooks/use-members'
import type { Expense } from '@/lib/types'

export default function HomePage() {
  const { user, loading } = useAuth()
  const { data: balances } = useBalances()
  const { data: expenses } = useMyExpenses()
  const { data: settlements } = useMySettlements()
  const { data: members = [] } = useMembers()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-sm text-muted-foreground">
        載入中...
      </div>
    )
  }

  if (!user) return null

  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense)
    setDialogOpen(true)
  }

  const handleNew = () => {
    setEditingExpense(null)
    setDialogOpen(true)
  }

  return (
    <div className="grid gap-6">
      <section>
        <BalanceOverview
          iOwe={balances?.iOwe ?? []}
          owedToMe={balances?.owedToMe ?? []}
        />
      </section>

      {settlements && settlements.length > 0 && (
        <section>
          <h2 className="mb-3 text-sm font-medium">待結算</h2>
          <div className="grid gap-2">
            {settlements.map((s) => (
              <SettlementCard key={s.id} settlement={s} />
            ))}
          </div>
        </section>
      )}

      <Separator />

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-medium">我的分帳</h2>
          <Button size="sm" onClick={handleNew}>
            <Plus />
            新增
          </Button>
        </div>
        {!expenses || expenses.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            還沒有任何分帳紀錄
          </p>
        ) : (
          <div className="grid gap-1">
            {expenses.map((expense) => (
              <ExpenseCard
                key={expense.id}
                expense={expense}
                members={members}
                onEdit={handleEdit}
              />
            ))}
          </div>
        )}
      </section>

      <ExpenseDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        expense={editingExpense}
      />
    </div>
  )
}
