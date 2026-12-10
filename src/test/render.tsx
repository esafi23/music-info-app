import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { vi } from 'vitest'
import { PlayerProvider } from '../player/PlayerProvider'
import { routes } from '../routes'

/** Renders the real app routes at a given URL, with a fresh cache for every test. */
export function renderApp(url = '/') {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const router = createMemoryRouter(routes, { initialEntries: [url] })

  return render(
    <QueryClientProvider client={queryClient}>
      <PlayerProvider>
        <RouterProvider router={router} />
      </PlayerProvider>
    </QueryClientProvider>,
  )
}

/** Replaces fetch with one that answers by URL path ('/search' or '/lookup'). */
export function mockItunes(responses: Record<string, unknown>) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const url = new URL(String(input))
    const body = responses[url.pathname]
    if (!body) return new Response('Not found', { status: 404 })
    return Response.json(body)
  })
}
