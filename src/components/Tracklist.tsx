import type { Track } from '../api/itunes'
import { usePlayer } from '../player/context'
import { formatDuration } from '../utils/format'
import { PlayIcon } from './PlayIcon'
import styles from './Tracklist.module.css'

export function Tracklist({ tracks }: { tracks: Track[] }) {
  const { track: current, isPlaying, progress, toggle } = usePlayer()
  const hasSeveralDiscs = tracks.some((track) => track.discNumber > 1)

  return (
    <ol className={styles.list}>
      {tracks.map((track, index) => {
        const isCurrent = current?.id === track.id
        const playing = isCurrent && isPlaying
        const startsDisc = hasSeveralDiscs && (index === 0 || tracks[index - 1].discNumber !== track.discNumber)

        return (
          <li key={track.id} className={styles.row} data-current={isCurrent ? '' : undefined}>
            {startsDisc && <p className={styles.disc}>Disc {track.discNumber}</p>}

            <div className={styles.line}>
              <span className={styles.number}>{track.trackNumber}</span>
              <span className={styles.title}>{track.title}</span>
              <span className={styles.duration}>{formatDuration(track.durationMs)}</span>

              {track.previewUrl ? (
                <button
                  type="button"
                  className={styles.play}
                  onClick={() => toggle(track)}
                  aria-label={playing ? `Pause ${track.title}` : `Play preview of ${track.title}`}
                  aria-pressed={playing}
                >
                  <PlayIcon playing={playing} />
                </button>
              ) : (
                <span className={styles.noPreview}>
                  <span aria-hidden="true">–</span>
                  <span className="visually-hidden">No preview</span>
                </span>
              )}
            </div>

            {isCurrent && (
              <div className={styles.progress} aria-hidden="true">
                <div style={{ transform: `scaleX(${progress})` }} />
              </div>
            )}
          </li>
        )
      })}
    </ol>
  )
}
