import { artworkAt } from '../api/itunes'
import { usePlayer } from '../player/context'
import { AppleMusicBadge } from './AppleMusicBadge'
import { PlayIcon } from './PlayIcon'
import styles from './NowPlaying.module.css'

export function NowPlaying() {
  const { track, isPlaying, progress, toggle, stop } = usePlayer()

  if (!track) return null

  return (
    <section className={styles.bar} aria-label="Now playing">
      <div className={styles.progress} style={{ transform: `scaleX(${progress})` }} />

      <div className={styles.inner}>
        <img className={styles.cover} src={artworkAt(track.artworkUrl, 120)} alt="" width="48" height="48" />

        <div className={styles.text}>
          <p className={styles.title}>{track.title}</p>
          <p className={styles.artist}>{track.artistName}</p>
        </div>

        <div className={styles.badge}>
          <AppleMusicBadge href={track.appleMusicUrl} label={track.title} size="small" />
        </div>

        <button
          type="button"
          className={styles.play}
          onClick={() => toggle(track)}
          aria-label={isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
        >
          <PlayIcon playing={isPlaying} />
        </button>

        <button type="button" className={styles.close} onClick={stop} aria-label="Close player">
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
            <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </button>
      </div>
    </section>
  )
}
