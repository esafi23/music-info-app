import { useQuery } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import type { Release } from '../api/itunes'
import { artistQuery } from '../api/queries'
import { ReleaseGrid, ReleaseGridSkeleton } from '../components/ReleaseGrid'
import { Status } from '../components/Status'
import { pluralize } from '../utils/format'
import styles from './ArtistPage.module.css'

type Filter = 'albums' | 'singles'

const isAlbum = (release: Release) => release.type === 'album'

export function ArtistPage() {
  const id = Number(useParams().id)
  const [filter, setFilter] = useState<Filter>('albums')
  const { data, isPending, isError, error, refetch } = useQuery(artistQuery(id))

  if (isError) {
    return (
      <Status title="Couldn't load this artist" action={{ label: 'Try again', onClick: () => void refetch() }}>
        {error.message}
      </Status>
    )
  }

  if (isPending) {
    return (
      <>
        <div className={styles.headerSkeleton} />
        <ReleaseGridSkeleton />
      </>
    )
  }

  if (!data) {
    return (
      <Status title="Artist not found">
        The link may be out of date. <Link to="/">Search for the artist</Link> instead.
      </Status>
    )
  }

  const { artist, releases } = data
  const albums = releases.filter(isAlbum)
  const singles = releases.filter((release) => !isAlbum(release))
  // some artists only have singles, so start on whichever list has something in it
  const active = filter === 'albums' && albums.length === 0 ? 'singles' : filter
  const shown = active === 'albums' ? albums : singles

  return (
    <>
      <header className={styles.header}>
        <h1 className={styles.name}>{artist.name}</h1>
        {artist.genre && <p className={styles.genre}>{artist.genre}</p>}
      </header>

      {releases.length === 0 ? (
        <Status title="No releases in the store">This artist has no albums or singles available in Finland.</Status>
      ) : (
        <>
          <div className={styles.filters} role="group" aria-label="Release type">
            <FilterButton active={active === 'albums'} onClick={() => setFilter('albums')}>
              Albums <span>{albums.length}</span>
            </FilterButton>
            <FilterButton active={active === 'singles'} onClick={() => setFilter('singles')}>
              Singles and EPs <span>{singles.length}</span>
            </FilterButton>
          </div>

          <p className="visually-hidden" aria-live="polite">
            Showing {pluralize(shown.length, 'release')}
          </p>

          <ReleaseGrid releases={shown} />
        </>
      )}
    </>
  )
}

function FilterButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className={styles.filter} aria-pressed={active} onClick={onClick}>
      {children}
    </button>
  )
}
