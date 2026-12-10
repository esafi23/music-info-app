import { describe, expect, it, vi } from 'vitest'
import { mockItunes } from '../test/render'
import { albumLookup, artistLookup } from '../test/fixtures'
import { ApiError, artistIdFromUrl, artworkAt, cleanTitle, getAlbum, getArtist, releaseType, searchArtists } from './itunes'

describe('release titles', () => {
  it('detects singles and EPs from the store title', () => {
    expect(releaseType('Yellow - Single', 2)).toBe('single')
    expect(releaseType('Parachutes - EP', 12)).toBe('ep')
    expect(releaseType('Parachutes', 10)).toBe('album')
  })

  it('falls back to the track count when the title has no suffix', () => {
    expect(releaseType('WE PRAY (Single Version)', 1)).toBe('single')
    expect(releaseType('Midnight (Remixes)', 4)).toBe('ep')
  })

  it('removes the single and EP suffix', () => {
    expect(cleanTitle('Yellow - Single')).toBe('Yellow')
    expect(cleanTitle('A Rush of Blood to the Head')).toBe('A Rush of Blood to the Head')
  })
})

describe('artworkAt', () => {
  it('asks for a larger version of the cover', () => {
    expect(artworkAt('https://example.com/thumb/100x100bb.jpg', 600)).toBe('https://example.com/thumb/600x600bb.jpg')
  })
})

describe('artistIdFromUrl', () => {
  it('reads the id from an Apple Music artist link', () => {
    expect(artistIdFromUrl('https://music.apple.com/fi/artist/linkin-park/148662?uo=2')).toBe(148662)
    expect(artistIdFromUrl(undefined)).toBeNull()
  })
})

describe('getArtist', () => {
  it('returns own releases only, without duplicates, newest first', async () => {
    mockItunes({ '/lookup': artistLookup })

    const result = await getArtist(471744)

    expect(result?.artist.name).toBe('Coldplay')
    expect(result?.releases.map((release) => release.title)).toEqual(['Ghost Stories', 'Parachutes', 'Yellow'])
  })
})

describe('getAlbum', () => {
  it('returns the songs in track order', async () => {
    mockItunes({ '/lookup': albumLookup })

    const result = await getAlbum(1)

    expect(result?.tracks.map((track) => track.title)).toEqual(["Don't Panic", 'Shiver', 'Spies'])
    expect(result?.tracks[2].previewUrl).toBeNull()
  })
})

describe('errors', () => {
  it('explains rate limiting in plain words', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('', { status: 403 }))

    await expect(searchArtists('adele')).rejects.toThrow(ApiError)
    await expect(searchArtists('adele')).rejects.toThrow(/Too many requests/)
  })
})
