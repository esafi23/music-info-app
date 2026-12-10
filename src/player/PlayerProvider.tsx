import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Track } from '../api/itunes'
import { PlayerContext } from './context'

/**
 * One shared <audio> element for the whole app, so starting a preview
 * always stops the one that was playing before.
 */
export function PlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [track, setTrack] = useState<Track | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const audio = new Audio()
    audioRef.current = audio

    const onPlay = () => setIsPlaying(true)
    const onPause = () => setIsPlaying(false)
    const onTime = () => setProgress(audio.duration ? audio.currentTime / audio.duration : 0)
    const onEnded = () => {
      setIsPlaying(false)
      setProgress(0)
    }

    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)
    audio.addEventListener('timeupdate', onTime)
    audio.addEventListener('ended', onEnded)

    return () => {
      audio.pause()
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      audio.removeEventListener('timeupdate', onTime)
      audio.removeEventListener('ended', onEnded)
      audioRef.current = null
    }
  }, [])

  const toggle = useCallback(
    (next: Track) => {
      const audio = audioRef.current
      if (!audio || !next.previewUrl) return

      if (track?.id === next.id) {
        if (audio.paused) void audio.play()
        else audio.pause()
        return
      }

      audio.src = next.previewUrl
      setTrack(next)
      setProgress(0)
      // play() rejects if the browser blocks autoplay; the pause state stays correct
      audio.play().catch(() => setIsPlaying(false))
    },
    [track],
  )

  const stop = useCallback(() => {
    audioRef.current?.pause()
    setTrack(null)
    setProgress(0)
  }, [])

  const value = useMemo(
    () => ({ track, isPlaying, progress, toggle, stop }),
    [track, isPlaying, progress, toggle, stop],
  )

  return <PlayerContext value={value}>{children}</PlayerContext>
}
