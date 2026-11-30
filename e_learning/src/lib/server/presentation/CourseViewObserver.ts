// ======== Observer Pattern: Concrete Observer ========
// Server-side part of the Kurs Ansicht. One instance per open browser tab, attached to
// the Kurs-Manager by /courses/events. Each change is pushed to the browser as a
// Server-Sent Event, and the page then reloads its data.

import type { CourseChange } from '../../types';
import type { Observer } from '../business-logic/observer/Observer';

export class CourseViewObserver implements Observer<CourseChange> {
	private readonly connection: ReadableStreamDefaultController<string>;

	constructor(connection: ReadableStreamDefaultController<string>) {
		this.connection = connection;
	}

	update(state: CourseChange): void {
		try {
			// See courseEvents.ts for the browser side of this.
			this.connection.enqueue(`data: ${JSON.stringify(state)}\n\n`);
		} catch {
			// The tab was closed. /courses/events detaches this observer.
		}
	}
}
