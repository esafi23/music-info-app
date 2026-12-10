import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router'
import { artworkAt, type ChartEntry } from '../api/itunes'
import { albumQuery, topAlbumsQuery } from '../api/queries'
import { usePlayer } from '../player/context'
import { PlayIcon } from './PlayIcon'
import styles from './TopAlbums.module.css'

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' })

export function TopAlbums() {
  const { data, isPending, isError } = useQuery(topAlbumsQuery(12))

  // the chart is a bonus on the home page, so if it fails the page just goes without it
  if (isError || (data && data.entries.length === 0)) return null

  return (
    <section className={styles.section} aria-labelledby="top-albums-heading">
      <div className={styles.heading}>
        <h2 id="top-albums-heading">Top albums on iTunes in Finland</h2>
        {data && <p>Updated {dateFormat.format(new Date(data.updated))}</p>}
      </div>

      {isPending ? (
        <ol className={styles.grid} aria-hidden="true">
          {Array.from({ length: 12 }, (_, index) => (
            <li key={index} className={styles.item}>
              <div className={styles.cover} />
            </li>
          ))}
        </ol>
      ) : (
        <ol className={styles.grid}>
          {data.entries.map((entry) => (
            <ChartItem key={entry.albumId} entry={entry} />
          ))}
        </ol>
      )}
    </section>
  )
}

function ChartItem({ entry }: { entry: ChartEntry }) {
  const queryClient = useQueryClient()
  const { track, isPlaying, toggle } = usePlayer()
  const [loading, setLoading] = useState(false)

  const isThisAlbum = track?.albumId === entry.albumId
  const playing = isThisAlbum && isPlaying
  const featured = entry.rank === 1

  const playPreview = async () => {
    if (track && isThisAlbum) {
      toggle(track)
      return
    }

    setLoading(true)
    try {
      // fetchQuery reuses the cache, so opening the album page afterwards is instant
      const album = await queryClient.fetchQuery(albumQuery(entry.albumId))
      const first = album?.tracks.find((candidate) => candidate.previewUrl)
      if (first) toggle(first)
    } finally {
      setLoading(false)
    }
  }

  return (
    <li className={styles.item} data-featured={featured ? '' : undefined}>
      <div className={styles.coverWrap}>
        <Link to={`/album/${entry.albumId}`} tabIndex={-1} aria-hidden="true">
          <img
            className={styles.cover}
            src={artworkAt(entry.artworkUrl, featured ? 800 : 400)}
            alt=""
            width="400"
            height="400"
            loading={entry.rank > 6 ? 'lazy' : 'eager'}
          />
        </Link>
        <button
          type="button"
          className={styles.play}
          onClick={() => void playPreview()}
          aria-label={playing ? `Pause ${entry.title}` : `Play a preview from ${entry.title}`}
          aria-pressed={playing}
          aria-busy={loading}
          data-playing={playing ? '' : undefined}
        >
          <PlayIcon playing={playing} />
        </button>
      </div>

      <div className={styles.meta}>
        <span className={styles.rank} aria-label={`Number ${entry.rank}`}>
          {entry.rank}
        </span>
        <div className={styles.text}>
          <Link to={`/album/${entry.albumId}`} className={styles.title}>
            {entry.title}
          </Link>
          {entry.artistId ? (
            <Link to={`/artist/${entry.artistId}`} className={styles.artist}>
              {entry.artistName}
            </Link>
          ) : (
            <span className={styles.artist}>{entry.artistName}</span>
          )}
        </div>
      </div>
    </li>
  )
}
