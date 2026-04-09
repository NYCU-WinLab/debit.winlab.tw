'use client'

import { createClient } from '@/lib/supabase/client'
import { queryKeys } from '@/hooks/query-keys'
import { useQuery } from '@tanstack/react-query'
import type { Member } from '@/lib/types'

export function useMembers() {
  const supabase = createClient()

  return useQuery({
    queryKey: queryKeys.members.all,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('id, name')
        .order('name')

      if (error) throw error
      return data as Member[]
    },
  })
}
