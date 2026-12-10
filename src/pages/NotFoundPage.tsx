import { Link } from 'react-router'
import { Status } from '../components/Status'

export function NotFoundPage() {
  return (
    <Status title="This page doesn't exist">
      <Link to="/">Search for an artist</Link> to get started.
    </Status>
  )
}
