import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import App from './App'

// jsdom has no real scrolling; App scrolls to top on every page change
vi.spyOn(window, 'scrollTo').mockImplementation(() => {})

afterEach(cleanup)

function renderAt(url) {
  render(
    <MemoryRouter initialEntries={[url]}>
      <App />
    </MemoryRouter>,
  )
}

test('clicking a project title opens that project page', () => {
  vi.useFakeTimers()
  renderAt('/')
  // Skip the splash: click it, then let the fade finish
  fireEvent.click(screen.getByRole('heading', { name: 'Bath Water Archive' }))
  act(() => vi.advanceTimersByTime(500))
  vi.useRealTimers()

  fireEvent.click(screen.getByRole('link', { name: 'Film One 2026' }))

  expect(screen.getByRole('heading', { name: 'Film One 2026' })).toBeTruthy()
  expect(screen.queryByRole('heading', { name: 'Photo Two 2026' })).toBeNull()
})

test('Home stays marked as current on a project page', () => {
  renderAt('/projects/film-one')
  const home = screen.getByRole('link', { name: 'home' })
  expect(home.getAttribute('aria-current')).toBe('page')
})

test('clicking the logo goes home', () => {
  renderAt('/projects/film-one')
  fireEvent.click(screen.getByRole('link', { name: 'Bath Water Archive' }))
  expect(screen.getByRole('link', { name: 'Photo Two 2026' })).toBeTruthy()
})

test('an unknown project shows not found', () => {
  renderAt('/projects/typo')
  expect(screen.getByText('Project not found')).toBeTruthy()
})
