import { useCallback, useSyncExternalStore } from 'react'

const SOLVED_KEY = 'sql-lab:solved'
const DRAFT_PREFIX = 'sql-lab:draft:'
const listeners = new Set<() => void>()

function readSolved(): string[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem(SOLVED_KEY) ?? '[]')
  } catch {
    return []
  }
}

let cache: string[] | null = null
const EMPTY: string[] = []

function getSnapshot() {
  if (cache === null) cache = readSolved()
  return cache
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

export function markSolved(problemId: string) {
  const current = getSnapshot()
  if (current.includes(problemId)) return
  cache = [...current, problemId]
  localStorage.setItem(SOLVED_KEY, JSON.stringify(cache))
  listeners.forEach((l) => l())
}

export function resetProgress() {
  cache = []
  localStorage.removeItem(SOLVED_KEY)
  listeners.forEach((l) => l())
}

/** 解けた問題IDの一覧 (サーバー描画時は空) */
export function useSolved(): string[] {
  return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY)
}

export function loadDraft(problemId: string): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(DRAFT_PREFIX + problemId)
}

export function useSaveDraft(problemId: string) {
  return useCallback(
    (sql: string) => localStorage.setItem(DRAFT_PREFIX + problemId, sql),
    [problemId],
  )
}
