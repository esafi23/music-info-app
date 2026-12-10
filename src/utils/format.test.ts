import { describe, expect, it } from 'vitest'
import { formatDuration, formatLength, pluralize } from './format'

describe('formatDuration', () => {
  it('shows minutes and padded seconds', () => {
    expect(formatDuration(216_633)).toBe('3:37')
    expect(formatDuration(65_000)).toBe('1:05')
  })
})

describe('formatLength', () => {
  it('shows hours only when needed', () => {
    expect(formatLength(2_940_000)).toBe('49 min')
    expect(formatLength(4_020_000)).toBe('1 h 7 min')
  })
})

describe('pluralize', () => {
  it('uses the singular for one', () => {
    expect(pluralize(1, 'song')).toBe('1 song')
    expect(pluralize(12, 'song')).toBe('12 songs')
  })
})
