import { Layout } from './components/Layout'
import { AlbumPage } from './pages/AlbumPage'
import { ArtistPage } from './pages/ArtistPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { SearchPage } from './pages/SearchPage'

export const routes = [
  {
    element: <Layout />,
    children: [
      { index: true, element: <SearchPage /> },
      { path: 'artist/:id', element: <ArtistPage /> },
      { path: 'album/:id', element: <AlbumPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
