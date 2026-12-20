/** Everything the Hoje screen shows; invalidate it whenever spending or limits change. */
export const SUMMARY_QUERY_KEY = ['summary'] as const;
export const TODAY_SUMMARY_QUERY_KEY = [...SUMMARY_QUERY_KEY, 'today'] as const;
