'use client'

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox'
import type { Member } from '@/lib/types'

interface MemberSelectProps {
  members: Member[]
  value: string
  onSelect: (memberId: string) => void
  excludeIds?: string[]
  placeholder?: string
}

export function MemberSelect({
  members,
  value,
  onSelect,
  excludeIds = [],
  placeholder = '選擇成員',
}: MemberSelectProps) {
  const filtered = members.filter((m) => !excludeIds.includes(m.id))
  const selected = filtered.find((m) => m.id === value) ?? null

  return (
    <Combobox
      items={filtered}
      itemToStringValue={(member) => member.id}
      itemToStringLabel={(member) => member.name ?? member.id}
      isItemEqualToValue={(a, b) => a.id === b.id}
      value={selected}
      onValueChange={(member) => {
        if (member) onSelect(member.id)
      }}
    >
      <ComboboxInput placeholder={placeholder} />
      <ComboboxContent>
        <ComboboxEmpty>找不到成員</ComboboxEmpty>
        <ComboboxList>
          {(member) => (
            <ComboboxItem key={member.id} value={member}>
              {member.name ?? '(unnamed)'}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
