/**
 * Bus de audio compartido: un único motor French House para toda la app.
 * El Winamp lo controla y el casco de la pantalla principal lee el analizador
 * para pintar los beats en la visera.
 */
import { useSyncExternalStore } from 'react'
import { FrenchHouseEngine } from './frenchHouseEngine'

let engine: FrenchHouseEngine | null = null
let playing = false
const listeners = new Set<() => void>()
const stepListeners = new Set<(step: number, bar: number) => void>()

const emit = () => listeners.forEach((l) => l())

function getEngine() {
  if (!engine) {
    engine = new FrenchHouseEngine()
    engine.onStep = (s, b) => stepListeners.forEach((l) => l(s, b))
  }
  return engine
}

export const audioBus = {
  async play(volume: number) {
    const e = getEngine()
    e.setVolume(volume)
    await e.start()
    playing = true
    emit()
  },
  stop() {
    engine?.stop()
    playing = false
    emit()
  },
  setVolume(v: number) {
    engine?.setVolume(v)
  },
  get analyser() {
    return playing ? (engine?.analyser ?? null) : null
  },
  get playing() {
    return playing
  },
  onStep(fn: (step: number, bar: number) => void) {
    stepListeners.add(fn)
    return () => {
      stepListeners.delete(fn)
    }
  },
  subscribe(fn: () => void) {
    listeners.add(fn)
    return () => {
      listeners.delete(fn)
    }
  },
}

/** true mientras suena la música del Winamp */
export function useMusicPlaying() {
  return useSyncExternalStore(audioBus.subscribe, () => playing, () => false)
}
