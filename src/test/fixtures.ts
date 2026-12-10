// Trimmed copies of real iTunes Search API responses

export const artistSearch = {
  resultCount: 2,
  results: [
    { wrapperType: 'artist', artistId: 471744, artistName: 'Coldplay', primaryGenreName: 'Alternative' },
    { wrapperType: 'artist', artistId: 920870729, artistName: 'ColdPlay Wu', primaryGenreName: 'Hip-Hop/Rap' },
  ],
}

const collection = (id: number, name: string, releaseDate: string, artistId = 471744) => ({
  wrapperType: 'collection',
  collectionId: id,
  collectionName: name,
  artistId,
  artistName: artistId === 471744 ? 'Coldplay' : 'Various Artists',
  artworkUrl100: `https://is1-ssl.mzstatic.com/image/thumb/${id}/100x100bb.jpg`,
  releaseDate,
  trackCount: 10,
  primaryGenreName: 'Alternative',
  collectionViewUrl: `https://music.apple.com/fi/album/${id}`,
})

export const artistLookup = {
  resultCount: 6,
  results: [
    { wrapperType: 'artist', artistId: 471744, artistName: 'Coldplay', primaryGenreName: 'Alternative' },
    collection(1, 'Parachutes', '2000-07-10T07:00:00Z'),
    collection(2, 'Ghost Stories', '2014-05-16T07:00:00Z'),
    collection(3, 'Ghost Stories', '2014-05-16T07:00:00Z'),
    collection(4, 'Yellow - Single', '2000-06-26T07:00:00Z'),
    collection(5, 'Now That’s What I Call Music', '2001-01-01T08:00:00Z', 999),
  ],
}

const track = (id: number, trackNumber: number, name: string, previewUrl?: string) => ({
  wrapperType: 'track',
  kind: 'song',
  trackId: id,
  collectionId: 1,
  trackName: name,
  artistName: 'Coldplay',
  trackNumber,
  discNumber: 1,
  trackTimeMillis: 266_000,
  previewUrl,
  artworkUrl100: 'https://is1-ssl.mzstatic.com/image/thumb/1/100x100bb.jpg',
  trackViewUrl: `https://music.apple.com/fi/song/${id}`,
})

export const albumLookup = {
  resultCount: 3,
  results: [
    collection(1, 'Parachutes', '2000-07-10T07:00:00Z'),
    track(12, 2, 'Shiver', 'https://audio-ssl.itunes.apple.com/shiver.m4a'),
    track(11, 1, "Don't Panic", 'https://audio-ssl.itunes.apple.com/dont-panic.m4a'),
    track(13, 3, 'Spies'),
  ],
}

const chartEntry = (id: number, name: string, artist: string, artistUrl?: string) => ({
  'im:name': { label: name },
  'im:image': [{ label: `https://is1-ssl.mzstatic.com/image/thumb/${id}/170x170bb.png` }],
  'im:artist': artistUrl ? { label: artist, attributes: { href: artistUrl } } : { label: artist },
  id: { attributes: { 'im:id': String(id) } },
  category: { attributes: { label: 'Rock' } },
})

export const topAlbumsFeed = {
  feed: {
    updated: { label: '2026-12-10T14:18:27-07:00' },
    entry: [
      chartEntry(1, 'Parachutes', 'Coldplay', 'https://music.apple.com/fi/artist/coldplay/471744?uo=2'),
      chartEntry(2, 'Christmas Songs', 'Various Artists'),
    ],
  },
}
