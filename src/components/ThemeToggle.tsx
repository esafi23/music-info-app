import { useTheme } from '../theme/useTheme'
import styles from './ThemeToggle.module.css'

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const next = theme === 'dark' ? 'light' : 'dark'

  return (
    <button type="button" className={styles.toggle} onClick={toggleTheme} aria-label={`Switch to ${next} theme`}>
      <span className={styles.icon} data-theme={theme} aria-hidden="true" />
      {theme === 'dark' ? 'Dark' : 'Light'}
    </button>
  )
}
