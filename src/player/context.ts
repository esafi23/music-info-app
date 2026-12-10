import { createContext, useContext } from 'react'
import type { Track } from '../api/itunes'

export type PlayerState = {
  track: Track | null
  isPlaying: boolean
  /** 0 to 1 through the 30 second preview */
  progress: number
  toggle: (track: Track) => void
  stop: () => void
}

export const PlayerContext = createContext<PlayerState | null>(null)

export function usePlayer() {
  const player = useContext(PlayerContext)
  if (!player) {
    throw new Error('usePlayer must be used inside <PlayerProvider>')
  }
  return player
}
