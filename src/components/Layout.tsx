import { Link, Outlet, ScrollRestoration } from 'react-router'
import { usePlayer } from '../player/context'
import { NowPlaying } from './NowPlaying'
import { ThemeToggle } from './ThemeToggle'
import styles from './Layout.module.css'

export function Layout() {
  const { track } = usePlayer()

  return (
    <div className={styles.shell} data-player-open={track ? '' : undefined}>
      <a className={styles.skip} href="#main">
        Skip to content
      </a>

      <header className={styles.header}>
        <Link to="/" className={styles.wordmark}>
          Levy
        </Link>
        <ThemeToggle />
      </header>

      <main id="main" className={styles.main} tabIndex={-1}>
        <Outlet />
      </main>

      <footer className={styles.footer}>
        <p>
          Music data from the <a href="https://performance-partners.apple.com/search-api">iTunes Search API</a>.
          Previews provided courtesy of iTunes.
        </p>
        <p>
          Built by <a href="https://github.com/esafi23">Eshaq Safi</a>
        </p>
      </footer>

      <NowPlaying />
      <ScrollRestoration />
    </div>
  )
}
