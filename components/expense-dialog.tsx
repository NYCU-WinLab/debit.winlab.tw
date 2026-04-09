'use client'

import { useState, useEffect } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { MemberSelect } from '@/components/member-select'
import { useAuth } from '@/contexts/auth-context'
import { useMembers } from '@/hooks/use-members'
import {
  useCreateExpense,
  useUpdateExpense,
  useDeleteExpense,
} from '@/hooks/use-expenses'
import type { Expense } from '@/lib/types'

interface DebtorRow {
  key: string
  debtorId: string
  amount: string
}

interface ExpenseDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  expense?: Expense | null
}

export function ExpenseDialog({
  open,
  onOpenChange,
  expense,
}: ExpenseDialogProps) {
  const { user } = useAuth()
  const { data: members = [] } = useMembers()
  const createExpense = useCreateExpense()
  const updateExpense = useUpdateExpense()
  const deleteExpense = useDeleteExpense()

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [rows, setRows] = useState<DebtorRow[]>([
    { key: crypto.randomUUID(), debtorId: '', amount: '' },
  ])

  const isEdit = !!expense

  useEffect(() => {
    if (expense) {
      setName(expense.name)
      setDescription(expense.description ?? '')
      setRows(
        expense.items.map((item) => ({
          key: crypto.randomUUID(),
          debtorId: item.debtor_id,
          amount: String(item.amount),
        }))
      )
    } else {
      setName('')
      setDescription('')
      setRows([{ key: crypto.randomUUID(), debtorId: '', amount: '' }])
    }
  }, [expense, open])

  const addRow = () => {
    setRows([...rows, { key: crypto.randomUUID(), debtorId: '', amount: '' }])
  }

  const removeRow = (key: string) => {
    if (rows.length <= 1) return
    setRows(rows.filter((r) => r.key !== key))
  }

  const updateRow = (key: string, field: 'debtorId' | 'amount', value: string) => {
    setRows(rows.map((r) => (r.key === key ? { ...r, [field]: value } : r)))
  }

  const total = rows.reduce((sum, r) => sum + (Number(r.amount) || 0), 0)

  const selectedDebtorIds = rows.map((r) => r.debtorId).filter(Boolean)

  const handleSave = async () => {
    const validRows = rows.filter((r) => r.debtorId && Number(r.amount) > 0)
    if (!name.trim() || validRows.length === 0) {
      toast.error('請填寫名稱和至少一筆分帳')
      return
    }

    const items = validRows.map((r) => ({
      debtor_id: r.debtorId,
      amount: Number(r.amount),
    }))

    try {
      if (isEdit) {
        await updateExpense.mutateAsync({
          id: expense!.id,
          name: name.trim(),
          description: description.trim() || undefined,
          items,
        })
        toast.success('分帳已更新')
      } else {
        await createExpense.mutateAsync({
          name: name.trim(),
          description: description.trim() || undefined,
          items,
        })
        toast.success('分帳已建立')
      }
      onOpenChange(false)
    } catch {
      toast.error('操作失敗，請再試一次')
    }
  }

  const handleDelete = async () => {
    if (!expense) return
    try {
      await deleteExpense.mutateAsync(expense.id)
      toast.success('分帳已刪除')
      onOpenChange(false)
    } catch {
      toast.error('刪除失敗')
    }
  }

  const isPending =
    createExpense.isPending || updateExpense.isPending || deleteExpense.isPending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? '編輯分帳' : '新增分帳'}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="name">名稱</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="例：4/9 午餐"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="description">備註（選填）</Label>
            <Input
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="例：鼎泰豐"
            />
          </div>

          <Separator />

          <div className="grid gap-3">
            <Label>分帳明細</Label>
            {rows.map((row) => (
              <div key={row.key} className="flex items-center gap-2">
                <div className="flex-1">
                  <MemberSelect
                    members={members}
                    value={row.debtorId}
                    onSelect={(id) => updateRow(row.key, 'debtorId', id)}
                    excludeIds={[
                      user?.id ?? '',
                      ...selectedDebtorIds.filter((id) => id !== row.debtorId),
                    ]}
                  />
                </div>
                <Input
                  type="number"
                  min="0"
                  step="1"
                  className="w-24"
                  value={row.amount}
                  onChange={(e) => updateRow(row.key, 'amount', e.target.value)}
                  placeholder="金額"
                />
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => removeRow(row.key)}
                  disabled={rows.length <= 1}
                >
                  <Trash2 />
                </Button>
              </div>
            ))}

            <Button variant="outline" size="sm" onClick={addRow}>
              <Plus />
              新增
            </Button>
          </div>

          <div className="text-right text-sm text-muted-foreground">
            合計：${total}
          </div>
        </div>

        <DialogFooter className="gap-2">
          {isEdit && (
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isPending}
            >
              刪除
            </Button>
          )}
          <Button onClick={handleSave} disabled={isPending}>
            {isPending ? '處理中...' : '儲存'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
