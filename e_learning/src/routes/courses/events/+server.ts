// Kurs Ansicht: live updates (Observer pattern).
// Every open Kurs Ansicht connects here. For each connection a CourseViewObserver is
// attached to the Kurs-Manager and detached again when the tab is closed.

import { courseManager } from '#lib/server/business-logic/course-management/CourseManager.ts';
import { CourseViewObserver } from '#lib/server/presentation/CourseViewObserver.ts';
import { requireSession } from '#lib/server/presentation/http.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ locals }) => {
	requireSession(locals);

	let observer: CourseViewObserver;
	const stream = new ReadableStream<string>({
		start(controller) {
			observer = new CourseViewObserver(controller);
			courseManager.attach(observer);
			controller.enqueue(': connected\n\n'); // SSE comment, opens the connection in the browser
		},
		cancel() {
			courseManager.detach(observer);
		}
	});

	return new Response(stream.pipeThrough(new TextEncoderStream()), {
		headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' }
	});
};
