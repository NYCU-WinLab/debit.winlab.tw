'use client'

import { ArrowRight, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/contexts/auth-context'
import { useConfirmSettlement } from '@/hooks/use-settlements'
import { toast } from 'sonner'
import type { SettlementWithNames } from '@/hooks/use-settlements'

interface SettlementCardProps {
  settlement: SettlementWithNames
}

export function SettlementCard({ settlement }: SettlementCardProps) {
  const { user } = useAuth()
  const confirm = useConfirmSettlement()

  const isFrom = settlement.from_user_id === user?.id
  const isTo = settlement.to_user_id === user?.id
  const myConfirmed = isFrom
    ? settlement.from_confirmed
    : settlement.to_confirmed

  const handleConfirm = async () => {
    try {
      await confirm.mutateAsync(settlement.id)
      toast.success(isFrom ? '已確認轉帳' : '已確認收款')
    } catch {
      toast.error('確認失敗')
    }
  }

  return (
    <div className="flex items-center justify-between rounded-md border p-3 text-sm">
      <div className="flex items-center gap-2">
        <span>{settlement.from_user_name}</span>
        <ArrowRight className="size-4 text-muted-foreground" />
        <span>{settlement.to_user_name}</span>
        <span className="font-medium">${settlement.amount}</span>
        <Badge variant="secondary">{settlement.period}</Badge>
      </div>

      <div className="flex items-center gap-2">
        {settlement.from_confirmed && (
          <Badge variant="outline" className="text-xs">
            已轉
          </Badge>
        )}
        {settlement.to_confirmed && (
          <Badge variant="outline" className="text-xs">
            已收
          </Badge>
        )}
        {!myConfirmed && (
          <Button
            size="sm"
            onClick={handleConfirm}
            disabled={confirm.isPending}
          >
            <Check />
            {isFrom ? '確認已轉' : '確認已收'}
          </Button>
        )}
      </div>
    </div>
  )
}
