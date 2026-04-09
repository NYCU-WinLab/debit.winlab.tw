export const queryKeys = {
  members: {
    all: ['members'] as const,
  },
  expenses: {
    all: ['expenses'] as const,
    mine: () => [...queryKeys.expenses.all, 'mine'] as const,
  },
  balances: {
    all: ['balances'] as const,
    mine: () => [...queryKeys.balances.all, 'mine'] as const,
  },
  settlements: {
    all: ['settlements'] as const,
    mine: () => [...queryKeys.settlements.all, 'mine'] as const,
  },
}
