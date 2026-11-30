// Browser side of the Observer in the Kurs Ansicht: receives the changes that
// the CourseViewObserver on the server pushes for this tab.

import type { CourseChange } from './types';

/** Calls `onChange` for every change of the Kurs-Manager. Returns a function that closes the connection. */
export function subscribeToCourseChanges(onChange: (change: CourseChange) => void): () => void {
	const source = new EventSource('/courses/events');
	source.onmessage = (event) => onChange(JSON.parse(event.data) as CourseChange);
	return () => source.close();
}
