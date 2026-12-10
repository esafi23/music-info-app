import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { albumLookup, artistLookup, artistSearch, topAlbumsFeed } from './test/fixtures'
import { mockItunes, renderApp } from './test/render'

describe('search', () => {
  it('finds an artist and opens their releases', async () => {
    const user = userEvent.setup()
    mockItunes({ '/search': artistSearch, '/lookup': artistLookup })
    renderApp('/')

    await user.type(screen.getByRole('searchbox', { name: 'Search artists' }), 'coldplay')
    await user.click(await screen.findByRole('link', { name: /^Coldplay/ }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Coldplay' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Ghost Stories/ })).toBeInTheDocument()
  })

  it('fills the search from a suggestion', async () => {
    const user = userEvent.setup()
    mockItunes({ '/search': artistSearch })
    renderApp('/')

    await user.click(screen.getByRole('button', { name: 'Adele' }))

    expect(screen.getByRole('searchbox')).toHaveValue('Adele')
  })

  it('shows a clear message when nothing matches', async () => {
    const user = userEvent.setup()
    mockItunes({ '/search': { resultCount: 0, results: [] } })
    renderApp('/')

    await user.type(screen.getByRole('searchbox'), 'zzzz')

    expect(await screen.findByText('No artists match “zzzz”')).toBeInTheDocument()
  })
})

describe('home page chart', () => {
  const CHART = '/fi/rss/topalbums/limit=12/json'

  it('lists the top albums and links to the artist when there is one', async () => {
    mockItunes({ [CHART]: topAlbumsFeed })
    renderApp('/')

    expect(await screen.findByRole('link', { name: 'Parachutes' })).toHaveAttribute('href', '/album/1')
    expect(screen.getByRole('link', { name: 'Coldplay' })).toHaveAttribute('href', '/artist/471744')
    expect(screen.getByText('Various Artists').tagName).toBe('SPAN')
  })

  it('plays a preview straight from the chart', async () => {
    const user = userEvent.setup()
    mockItunes({ [CHART]: topAlbumsFeed, '/lookup': albumLookup })
    renderApp('/')

    await user.click(await screen.findByRole('button', { name: 'Play a preview from Parachutes' }))

    const player = await screen.findByRole('region', { name: 'Now playing' })
    expect(within(player).getByText("Don't Panic")).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Pause Parachutes' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('hides the chart while searching', async () => {
    const user = userEvent.setup()
    mockItunes({ [CHART]: topAlbumsFeed, '/search': artistSearch })
    renderApp('/')

    await screen.findByRole('heading', { name: 'Top albums on iTunes in Finland' })
    await user.type(screen.getByRole('searchbox'), 'cold')

    expect(screen.queryByRole('heading', { name: 'Top albums on iTunes in Finland' })).not.toBeInTheDocument()
  })
})

describe('artist page', () => {
  it('switches between albums and singles', async () => {
    const user = userEvent.setup()
    mockItunes({ '/lookup': artistLookup })
    renderApp('/artist/471744')

    const albums = await screen.findByRole('button', { name: /Albums/ })
    expect(albums).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByRole('link', { name: /Yellow/ })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Singles and EPs/ }))

    expect(screen.getByRole('link', { name: /Yellow/ })).toBeInTheDocument()
  })
})

describe('album page', () => {
  it('plays and pauses a preview', async () => {
    const user = userEvent.setup()
    mockItunes({ '/lookup': albumLookup })
    renderApp('/album/1')

    await user.click(await screen.findByRole('button', { name: "Play preview of Don't Panic" }))

    const player = screen.getByRole('region', { name: 'Now playing' })
    expect(within(player).getByText("Don't Panic")).toBeInTheDocument()

    const pause = screen.getByRole('button', { name: "Pause Don't Panic", pressed: true })
    await user.click(pause)

    expect(screen.getByRole('button', { name: "Play preview of Don't Panic" })).toHaveAttribute('aria-pressed', 'false')
  })

  it('shows the Apple Music badge next to the previews', async () => {
    mockItunes({ '/lookup': albumLookup })
    renderApp('/album/1')

    const badge = await screen.findByRole('link', { name: 'Listen to Parachutes on Apple Music' })
    expect(badge).toHaveAttribute('href', 'https://music.apple.com/fi/album/1')
    expect(screen.getByText(/2 songs\. Previews provided courtesy of iTunes/)).toBeInTheDocument()
  })

  it('marks songs without a preview', async () => {
    mockItunes({ '/lookup': albumLookup })
    renderApp('/album/1')

    expect(await screen.findByText('No preview')).toBeInTheDocument()
    expect(screen.getByText(/Play a 30 second preview of 2 songs\./)).toBeInTheDocument()
  })
})
