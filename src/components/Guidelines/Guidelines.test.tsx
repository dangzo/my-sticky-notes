import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Guidelines } from './Guidelines'
import { GUIDELINES } from '@/data/guidelines'

describe('Guidelines', () => {
  it('renders the board guidance content', () => {
    render(<Guidelines />)

    expect(screen.getByText('Board Guidelines')).toBeInTheDocument()
    GUIDELINES.forEach((guideline) => {
      expect(screen.getByText(guideline)).toBeInTheDocument()
    })
  })

  it('is hidden from assistive technologies', () => {
    const { container } = render(<Guidelines />)

    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
  })
})
