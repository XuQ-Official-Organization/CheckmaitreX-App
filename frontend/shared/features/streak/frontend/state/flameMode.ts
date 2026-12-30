import { useSyncExternalStore } from 'react'

export type FlameMode = '2d' | '3d'

const STORAGE_KEY = 'checkmaitrex:streak-flame-mode'
const DEFAULT_MODE: FlameMode = '3d'

function readMode(): FlameMode {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '2d' ? '2d' : '3d'
  } catch {
    return DEFAULT_MODE
  }
}

let mode: FlameMode = typeof window === 'undefined' ? DEFAULT_MODE : readMode()
const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) {
    listener()
  }
}

function handleStorage(event: StorageEvent) {
  if (event.key !== STORAGE_KEY) {
    return
  }

  mode = event.newValue === '2d' ? '2d' : '3d'
  emit()
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', handleStorage)
}

export function subscribeFlameMode(listener: () => void) {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

export function getFlameMode(): FlameMode {
  return mode
}

export function setFlameMode(next: FlameMode) {
  if (mode === next) {
    return
  }

  mode = next

  try {
    window.localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // Private mode / disabled storage: the choice still works for the session.
  }

  emit()
}

export function useFlameMode(): FlameMode {
  return useSyncExternalStore(
    subscribeFlameMode,
    getFlameMode,
    () => DEFAULT_MODE,
  )
}