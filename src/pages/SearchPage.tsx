import { useQuery } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router'
import { artistSearchQuery } from '../api/queries'
import { Status } from '../components/Status'
import { TopAlbums } from '../components/TopAlbums'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { pluralize } from '../utils/format'
import styles from './SearchPage.module.css'

const SUGGESTIONS = ['Coldplay', 'Adele', 'Käärijä', 'Alma', 'Kendrick Lamar', 'Billie Eilish']

export function SearchPage() {
  const [params, setParams] = useSearchParams()
  const term = params.get('q') ?? ''
  const debouncedTerm = useDebouncedValue(term.trim(), 300)

  const { data: artists, isPending, isError, error, refetch } = useQuery(artistSearchQuery(debouncedTerm))

  const setTerm = (value: string) => {
    // replace, so every keystroke does not add a history entry
    setParams(value ? { q: value } : {}, { replace: true })
  }

  const isWaiting = term.trim() !== debouncedTerm || (debouncedTerm !== '' && isPending)

  return (
    <>
      <h1 className={styles.intro}>Browse any artist's albums and play 30 second previews.</h1>

      <form className={styles.form} role="search" onSubmit={(event) => event.preventDefault()}>
        <label htmlFor="artist-search" className="visually-hidden">
          Search artists
        </label>
        <input
          id="artist-search"
          className={styles.input}
          type="search"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder="Search an artist"
          autoComplete="off"
          spellCheck={false}
          autoFocus
        />
      </form>

      {term === '' && (
        <p className={styles.suggestions}>
          Try{' '}
          {SUGGESTIONS.map((name, index) => (
            <span key={name}>
              <button type="button" className={styles.suggestion} onClick={() => setTerm(name)}>
                {name}
              </button>
              {index < SUGGESTIONS.length - 1 ? ', ' : ''}
            </span>
          ))}
        </p>
      )}

      <p className="visually-hidden" aria-live="polite">
        {!isWaiting && artists ? `${pluralize(artists.length, 'artist')} found` : ''}
      </p>

      {debouncedTerm !== '' && (
        <section className={styles.results} aria-busy={isWaiting}>
          {isError ? (
            <Status title="Search didn't work" action={{ label: 'Try again', onClick: () => void refetch() }}>
              {error.message}
            </Status>
          ) : isWaiting ? (
            <ArtistListSkeleton />
          ) : artists && artists.length === 0 ? (
            <Status title={`No artists match “${debouncedTerm}”`}>
              Check the spelling, or search for a shorter part of the name.
            </Status>
          ) : (
            <ul className={styles.list}>
              {artists?.map((artist) => (
                <li key={artist.id}>
                  <Link to={`/artist/${artist.id}`} className={styles.row}>
                    <span className={styles.name}>{artist.name}</span>
                    {artist.genre && <span className={styles.genre}>{artist.genre}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {term === '' && <TopAlbums />}
    </>
  )
}

function ArtistListSkeleton() {
  return (
    <ul className={styles.list} aria-hidden="true">
      {[60, 45, 70, 35].map((width) => (
        <li key={width} className={styles.row}>
          <span className={styles.skeleton} style={{ width: `${width}%` }} />
        </li>
      ))}
    </ul>
  )
}
