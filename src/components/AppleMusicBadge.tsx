import styles from './AppleMusicBadge.module.css'

// Apple's own badge service. Their terms ask for an official, unmodified badge
// next to any preview, linking to the music in the store.
const BADGE_URL = 'https://tools.applemediaservices.com/api/badges/listen-on-apple-music/badge/en-us'

export function AppleMusicBadge({ href, label, size = 'normal' }: { href: string; label: string; size?: 'normal' | 'small' }) {
  return (
    <a className={styles.badge} data-size={size} href={href} target="_blank" rel="noreferrer">
      <img src={BADGE_URL} alt={`Listen to ${label} on Apple Music`} width="141" height="41" />
    </a>
  )
}
