import { createEvent, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { TrashZone } from './TrashZone'

describe('TrashZone', () => {
  it('renders as an accessible region', () => {
    render(<TrashZone />)

    expect(screen.getByRole('region', { name: 'Trash zone' })).toBeInTheDocument()
    expect(screen.getByText('Drop note here to delete')).toBeInTheDocument()
  })

  it('forwards drag-over events and prevents default drop blocking', () => {
    const onDragOver = vi.fn()
    render(<TrashZone onDragOver={onDragOver} />)

    const zone = screen.getByRole('region', { name: 'Trash zone' })
    const dragOverEvent = createEvent.dragOver(zone)
    fireEvent(zone, dragOverEvent)

    expect(dragOverEvent.defaultPrevented).toBe(true)
    expect(onDragOver).toHaveBeenCalledTimes(1)
  })

  it('includes additional class names', () => {
    render(<TrashZone className="custom-zone" isActive />)

    const zone = screen.getByRole('region', { name: 'Trash zone' })
    expect(zone.className).toContain('custom-zone')
  })
})
