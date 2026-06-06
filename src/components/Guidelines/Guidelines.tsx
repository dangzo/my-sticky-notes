import styles from './Guidelines.module.css'

export function Guidelines() {
	return (
		<div className={styles.guidelines} aria-hidden="true">
			<div className={styles.card}>
				<h2 className={styles.title}>Board Guidelines</h2>
				<ul className={styles.list}>
					<li>Start dragging to create a note</li>
					<li>Drag using note header to move it around</li>
					<li>Use the bottom-right corner to resize notes</li>
					<li>Dragging a note into the trash zone would delete it</li>
					<li>Clicking on a "swatch" would change the color of a note</li>
					<li>Board state persists across sessions</li>
				</ul>
			</div>
		</div>
	)
}
