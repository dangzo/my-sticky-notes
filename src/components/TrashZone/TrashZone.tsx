import { memo } from 'react'
import styles from './TrashZone.module.css'

type TrashZoneProps = {
  isActive?: boolean
  className?: string
  zoneRef?: React.RefObject<HTMLDivElement | null>
  onDragEnter?: (event: React.DragEvent<HTMLDivElement>) => void
  onDragLeave?: (event: React.DragEvent<HTMLDivElement>) => void
  onDragOver?: (event: React.DragEvent<HTMLDivElement>) => void
  onDrop?: (event: React.DragEvent<HTMLDivElement>) => void
}

export const TrashZone = memo(function TrashZone({
  isActive = false,
  className,
  zoneRef,
  onDragEnter,
  onDragLeave,
  onDragOver,
  onDrop,
}: TrashZoneProps) {
  const rootClassName = [
    styles.trashZone,
    isActive ? styles.active : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    // Allow drop by default while still forwarding to consumer logic.
    event.preventDefault()
    onDragOver?.(event)
  }

  return (
    <div
      ref={zoneRef}
      className={rootClassName}
      role="region"
      aria-label="Trash zone"
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      onDragOver={handleDragOver}
      onDrop={onDrop}
    >
      <span className={styles.icon} aria-hidden="true">
        [X]
      </span>
      <span className={styles.label}>Drop note here to delete</span>
    </div>
  )
})
