import type { ReactNode } from 'react'
import styles from './Status.module.css'

type Props = {
  title: string
  children?: ReactNode
  action?: { label: string; onClick: () => void }
}

/** Shared block for empty and error states. */
export function Status({ title, children, action }: Props) {
  return (
    <div className={styles.status} role="status">
      <p className={styles.title}>{title}</p>
      {children && <p className={styles.body}>{children}</p>}
      {action && (
        <button type="button" className={styles.action} onClick={action.onClick}>
          {action.label}
        </button>
      )}
    </div>
  )
}
