import { queryOptions } from '@tanstack/react-query'
import { getAlbum, getArtist, searchArtists } from './itunes'

export const artistSearchQuery = (term: string) =>
  queryOptions({
    queryKey: ['artists', 'search', term],
    queryFn: ({ signal }) => searchArtists(term, signal),
    enabled: term.length > 0,
    staleTime: 5 * 60_000,
  })

export const artistQuery = (id: number) =>
  queryOptions({
    queryKey: ['artists', id],
    queryFn: ({ signal }) => getArtist(id, signal),
    staleTime: 30 * 60_000,
  })

export const albumQuery = (id: number) =>
  queryOptions({
    queryKey: ['albums', id],
    queryFn: ({ signal }) => getAlbum(id, signal),
    staleTime: 30 * 60_000,
  })
