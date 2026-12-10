const BASE_URL = 'https://itunes.apple.com'
const COUNTRY = 'fi'

export type Artist = {
  id: number
  name: string
  genre: string | null
}

export type Release = {
  id: number
  title: string
  artistId: number
  artistName: string
  artworkUrl: string
  releaseDate: string
  trackCount: number
  genre: string
  type: 'album' | 'single' | 'ep'
  appleMusicUrl: string
}

export type Track = {
  id: number
  albumId: number
  title: string
  artistName: string
  trackNumber: number
  discNumber: number
  durationMs: number
  previewUrl: string | null
  artworkUrl: string
  appleMusicUrl: string
}

export type AlbumWithTracks = {
  album: Release
  tracks: Track[]
}

export type ChartEntry = {
  rank: number
  albumId: number
  title: string
  artistName: string
  artistId: number | null
  artworkUrl: string
  genre: string
}

export type Chart = {
  updated: string
  entries: ChartEntry[]
}

export type ArtistWithReleases = {
  artist: Artist
  releases: Release[]
}

// Raw shapes returned by the iTunes Search API (only the fields we use)
type RawArtist = {
  wrapperType: 'artist'
  artistId: number
  artistName: string
  primaryGenreName?: string
}

type RawCollection = {
  wrapperType: 'collection'
  collectionId: number
  collectionName: string
  artistId: number
  artistName: string
  artworkUrl100: string
  releaseDate: string
  trackCount: number
  primaryGenreName: string
  collectionViewUrl: string
}

type RawTrack = {
  wrapperType: 'track'
  kind: string
  trackId: number
  collectionId: number
  trackName: string
  artistName: string
  trackNumber: number
  discNumber: number
  trackTimeMillis?: number
  previewUrl?: string
  artworkUrl100: string
  trackViewUrl: string
}

type RawResult = RawArtist | RawCollection | RawTrack

type SearchResponse = {
  resultCount: number
  results: RawResult[]
}

export class ApiError extends Error {
  status: number

  constructor(status: number) {
    super(
      status === 403 || status === 429
        ? 'Too many requests in a short time. Wait a moment and try again.'
        : `The music service answered with an error (${status}). Try again.`,
    )
    this.name = 'ApiError'
    this.status = status
  }
}

async function getJson(path: string, params: Record<string, string>, signal?: AbortSignal) {
  const query = new URLSearchParams({ ...params, country: COUNTRY })
  const response = await fetch(`${BASE_URL}${path}?${query}`, { signal })

  if (!response.ok) {
    throw new ApiError(response.status)
  }

  return (await response.json()) as SearchResponse
}

/** iTunes serves artwork at any size by changing the size segment of the URL. */
export function artworkAt(url: string, size: number) {
  return url.replace(/\/\d+x\d+bb\./, `/${size}x${size}bb.`)
}

export function releaseType(title: string, trackCount: number): Release['type'] {
  if (/ - Single$/i.test(title)) return 'single'
  if (/ - EP$/i.test(title)) return 'ep'
  // some releases skip the suffix, e.g. "WE PRAY (Single Version)", so fall back to the length
  if (trackCount <= 3) return 'single'
  if (trackCount <= 6) return 'ep'
  return 'album'
}

/** "Parachutes - EP" -> "Parachutes" */
export function cleanTitle(title: string) {
  return title.replace(/ - (Single|EP)$/i, '')
}

function toRelease(raw: RawCollection): Release {
  return {
    id: raw.collectionId,
    title: cleanTitle(raw.collectionName),
    artistId: raw.artistId,
    artistName: raw.artistName,
    artworkUrl: raw.artworkUrl100,
    releaseDate: raw.releaseDate,
    trackCount: raw.trackCount,
    genre: raw.primaryGenreName,
    type: releaseType(raw.collectionName, raw.trackCount),
    appleMusicUrl: raw.collectionViewUrl,
  }
}

function toTrack(raw: RawTrack): Track {
  return {
    id: raw.trackId,
    albumId: raw.collectionId,
    title: raw.trackName,
    artistName: raw.artistName,
    trackNumber: raw.trackNumber,
    discNumber: raw.discNumber,
    durationMs: raw.trackTimeMillis ?? 0,
    previewUrl: raw.previewUrl ?? null,
    artworkUrl: raw.artworkUrl100,
    appleMusicUrl: raw.trackViewUrl,
  }
}

/**
 * The store often lists the same release more than once (clean and explicit
 * versions, deluxe re-uploads with the same name). Keep the first of each title
 * and type, then sort newest first.
 */
export function dedupeReleases(releases: Release[]) {
  const seen = new Set<string>()

  return releases
    .filter((release) => {
      const key = `${release.type}:${release.title.toLowerCase()}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .sort((a, b) => b.releaseDate.localeCompare(a.releaseDate))
}

export async function searchArtists(term: string, signal?: AbortSignal): Promise<Artist[]> {
  const data = await getJson(
    '/search',
    { term, entity: 'musicArtist', attribute: 'artistTerm', limit: '12' },
    signal,
  )

  return data.results
    .filter((result): result is RawArtist => result.wrapperType === 'artist')
    .map((raw) => ({ id: raw.artistId, name: raw.artistName, genre: raw.primaryGenreName ?? null }))
}

export async function getArtist(id: number, signal?: AbortSignal): Promise<ArtistWithReleases | null> {
  const data = await getJson('/lookup', { id: String(id), entity: 'album', limit: '200' }, signal)

  const rawArtist = data.results.find((result): result is RawArtist => result.wrapperType === 'artist')
  if (!rawArtist) return null

  const releases = data.results
    .filter((result): result is RawCollection => result.wrapperType === 'collection')
    // lookups also return compilations where the artist only appears on one song
    .filter((raw) => raw.artistId === id)
    .map(toRelease)

  return {
    artist: { id: rawArtist.artistId, name: rawArtist.artistName, genre: rawArtist.primaryGenreName ?? null },
    releases: dedupeReleases(releases),
  }
}

export async function getAlbum(id: number, signal?: AbortSignal): Promise<AlbumWithTracks | null> {
  const data = await getJson('/lookup', { id: String(id), entity: 'song' }, signal)

  const rawAlbum = data.results.find((result): result is RawCollection => result.wrapperType === 'collection')
  if (!rawAlbum) return null

  const tracks = data.results
    .filter((result): result is RawTrack => result.wrapperType === 'track' && result.kind === 'song')
    .map(toTrack)
    .sort((a, b) => a.discNumber - b.discNumber || a.trackNumber - b.trackNumber)

  return { album: toRelease(rawAlbum), tracks }
}

// The top albums chart comes from the older iTunes RSS feed, which still allows browser requests
type Label = { label: string }

type RawChartEntry = {
  'im:name': Label
  'im:image': Label[]
  'im:artist': Label & { attributes?: { href: string } }
  id: { attributes: { 'im:id': string } }
  category: { attributes: { label: string } }
}

type ChartResponse = {
  feed: { updated: Label; entry?: RawChartEntry[] }
}

/** "https://music.apple.com/fi/artist/linkin-park/148662?uo=2" -> 148662 */
export function artistIdFromUrl(url: string | undefined) {
  const match = url?.match(/\/artist\/[^/]+\/(\d+)/)
  return match ? Number(match[1]) : null
}

export async function getTopAlbums(limit: number, signal?: AbortSignal): Promise<Chart> {
  const response = await fetch(`${BASE_URL}/${COUNTRY}/rss/topalbums/limit=${limit}/json`, { signal })

  if (!response.ok) {
    throw new ApiError(response.status)
  }

  const data = (await response.json()) as ChartResponse
  const entries = (data.feed.entry ?? []).map((raw, index) => ({
    rank: index + 1,
    albumId: Number(raw.id.attributes['im:id']),
    title: raw['im:name'].label,
    artistName: raw['im:artist'].label,
    artistId: artistIdFromUrl(raw['im:artist'].attributes?.href),
    // the last image is the largest; artworkAt() can scale it up from there
    artworkUrl: raw['im:image'][raw['im:image'].length - 1].label,
    genre: raw.category.attributes.label,
  }))

  return { updated: data.feed.updated.label, entries }
}
