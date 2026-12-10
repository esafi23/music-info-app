import { Link } from 'react-router'
import { artworkAt, type Release } from '../api/itunes'
import { releaseYear } from '../utils/format'
import styles from './ReleaseGrid.module.css'

export function ReleaseGrid({ releases }: { releases: Release[] }) {
  return (
    <ul className={styles.grid}>
      {releases.map((release) => (
        <li key={release.id}>
          <Link to={`/album/${release.id}`} className={styles.card}>
            <img
              className={styles.cover}
              src={artworkAt(release.artworkUrl, 400)}
              alt=""
              width="400"
              height="400"
              loading="lazy"
            />
            <span className={styles.title}>{release.title}</span>
            <span className={styles.year}>{releaseYear(release.releaseDate)}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function ReleaseGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <ul className={styles.grid} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <li key={index}>
          <div className={styles.cover} />
          <div className={styles.lineLong} />
          <div className={styles.lineShort} />
        </li>
      ))}
    </ul>
  )
}
