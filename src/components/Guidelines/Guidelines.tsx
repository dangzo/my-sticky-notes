import styles from './Guidelines.module.css'
import { GUIDELINES } from '@/data/guidelines'

export function Guidelines() {
	return (
		<div className={styles.guidelines} aria-hidden="true">
			<div className={styles.card}>
				<h2 className={styles.title}>Board Guidelines</h2>
				<ul className={styles.list}>
					{GUIDELINES.map((guideline, index) => (
						<li key={index}>{guideline}</li>
					))}
				</ul>
			</div>
		</div>
	)
}
