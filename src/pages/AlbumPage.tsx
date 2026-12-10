import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { artworkAt } from '../api/itunes'
import { albumQuery } from '../api/queries'
import { AppleMusicBadge } from '../components/AppleMusicBadge'
import { Status } from '../components/Status'
import { Tracklist } from '../components/Tracklist'
import { formatLength, pluralize, releaseYear } from '../utils/format'
import styles from './AlbumPage.module.css'

const TYPE_LABEL = { album: 'Album', single: 'Single', ep: 'EP' } as const

export function AlbumPage() {
  const id = Number(useParams().id)
  const { data, isPending, isError, error, refetch } = useQuery(albumQuery(id))

  if (isError) {
    return (
      <Status title="Couldn't load this album" action={{ label: 'Try again', onClick: () => void refetch() }}>
        {error.message}
      </Status>
    )
  }

  if (isPending) {
    return (
      <div className={styles.layout} aria-hidden="true">
        <div className={styles.cover} />
        <div className={styles.titleSkeleton} />
      </div>
    )
  }

  if (!data) {
    return (
      <Status title="Album not found">
        The link may be out of date. <Link to="/">Search for the artist</Link> instead.
      </Status>
    )
  }

  const { album, tracks } = data
  const totalLength = tracks.reduce((sum, track) => sum + track.durationMs, 0)
  const previewCount = tracks.filter((track) => track.previewUrl).length

  return (
    <div className={styles.layout}>
      <img
        className={styles.cover}
        src={artworkAt(album.artworkUrl, 1000)}
        alt={`Cover of ${album.title}`}
        width="1000"
        height="1000"
      />

      <div>
        <header className={styles.header}>
          <p className={styles.type}>{TYPE_LABEL[album.type]}</p>
          <h1 className={styles.title}>{album.title}</h1>
          <Link to={`/artist/${album.artistId}`} className={styles.artist}>
            {album.artistName}
          </Link>

          <dl className={styles.facts}>
            <div>
              <dt>Released</dt>
              <dd>{releaseYear(album.releaseDate)}</dd>
            </div>
            <div>
              <dt>Length</dt>
              <dd>{`${pluralize(tracks.length, 'song')}, ${formatLength(totalLength)}`}</dd>
            </div>
            <div>
              <dt>Genre</dt>
              <dd>{album.genre}</dd>
            </div>
          </dl>
        </header>

        {tracks.length === 0 ? (
          <Status title="No songs listed">The store doesn't list the songs for this release.</Status>
        ) : (
          <>
            <div className={styles.listen}>
              <p className={styles.hint}>
                {previewCount > 0
                  ? `Play a 30 second preview of ${previewCount === tracks.length ? 'any song' : pluralize(previewCount, 'song')}. Previews provided courtesy of iTunes.`
                  : 'No previews are available for this release.'}
              </p>
              <AppleMusicBadge href={album.appleMusicUrl} label={album.title} />
            </div>
            <Tracklist tracks={tracks} />
          </>
        )}
      </div>
    </div>
  )
}
