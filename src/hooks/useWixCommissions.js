import { useQuery } from '@tanstack/react-query'
import { fetchSelectedCommissions } from '../services/wixContentService'
import {
  DEFAULT_SELECTED_COMMISSIONS,
  normalizeSelectedCommissions
} from '../data/selectedCommissions'

/**
 * Fetches and normalizes the Selected Commissions showcase from Wix CMS (`SelectedCommissions`).
 *
 * - When `VITE_WIX_CONTENT_CLIENT_ID` is unconfigured or `enabled` is false, returns
 *   `DEFAULT_SELECTED_COMMISSIONS` immediately without network delay.
 * - While the initial query is pending, returns `commissionsLoading: true` and
 *   `commissions: null` so `HomeLanding` renders dimension-matched placeholders
 *   without flashing mock cards.
 * - On query error or empty/unpublished collection, falls back to `DEFAULT_SELECTED_COMMISSIONS`.
 */
export function useWixCommissions({ enabled = true } = {}) {
  const clientId = import.meta.env.VITE_WIX_CONTENT_CLIENT_ID
  const isConfigured = typeof clientId === 'string' && clientId.trim().length > 0
  const shouldFetch = Boolean(enabled) && isConfigured

  const { data, isPending, error } = useQuery({
    queryKey: ['wix-content', 'fetchSelectedCommissions'],
    queryFn: fetchSelectedCommissions,
    staleTime: 10 * 60 * 1000,
    enabled: shouldFetch
  })

  if (!shouldFetch) {
    return {
      commissions: DEFAULT_SELECTED_COMMISSIONS,
      commissionsLoading: false,
      commissionsError: null
    }
  }

  if (isPending) {
    return {
      commissions: null,
      commissionsLoading: true,
      commissionsError: null
    }
  }

  const normalized = error ? null : normalizeSelectedCommissions(data)

  return {
    commissions: normalized ?? DEFAULT_SELECTED_COMMISSIONS,
    commissionsLoading: false,
    commissionsError: error?.message ?? null
  }
}
