'use client'

import { useState } from 'react'
import { Check, ChevronsUpDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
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
  const [open, setOpen] = useState(false)

  const filtered = members.filter((m) => !excludeIds.includes(m.id))
  const selected = members.find((m) => m.id === value)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
        >
          {selected?.name ?? placeholder}
          <ChevronsUpDown className="opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[200px] p-0">
        <Command>
          <CommandInput placeholder="搜尋成員..." />
          <CommandList>
            <CommandEmpty>找不到成員</CommandEmpty>
            <CommandGroup>
              {filtered.map((member) => (
                <CommandItem
                  key={member.id}
                  value={member.name ?? member.id}
                  onSelect={() => {
                    onSelect(member.id)
                    setOpen(false)
                  }}
                >
                  {member.name ?? '(unnamed)'}
                  <Check
                    className={cn(
                      'ml-auto',
                      value === member.id ? 'opacity-100' : 'opacity-0'
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
