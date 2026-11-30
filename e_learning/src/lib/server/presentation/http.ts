// Helpers for the Presentation Layer (SvelteKit routes): turn errors of the Business Logic Layer
// into HTTP responses, read form data and build file downloads.

import { error, fail, redirect } from '@sveltejs/kit';
import type { StoredFile } from '../../types';
import { PermissionError, ValidationError } from '../business-logic/errors';
import type { Session } from '../business-logic/user-management/Session';

/** The logged-in user's session. hooks.server.ts already redirects logged-out users. */
export function requireSession(locals: App.Locals): Session {
	if (!locals.session) redirect(303, '/login');
	return locals.session;
}

/** For load functions and endpoints: business errors become a 403 or 400 error page. */
export function orHttpError<T>(fn: () => T): T {
	try {
		return fn();
	} catch (e) {
		if (e instanceof PermissionError) error(403, e.message);
		if (e instanceof ValidationError) error(400, e.message);
		throw e;
	}
}

/** For form actions: business errors are returned with `fail`, so the page can show the message. */
export async function orFail<T>(fn: () => T | Promise<T>) {
	try {
		return await fn();
	} catch (e) {
		if (e instanceof PermissionError) return fail(403, { error: e.message });
		if (e instanceof ValidationError) return fail(400, { error: e.message });
		throw e; // e.g. a redirect() after success
	}
}

/** ID from a route parameter like `/courses/[courseId]`. */
export function routeId(param: string): number {
	const id = Number(param);
	if (!Number.isInteger(id) || id <= 0) error(404, 'Not found');
	return id;
}

export function formText(data: FormData, name: string): string {
	const value = data.get(name);
	return typeof value === 'string' ? value : '';
}

/** ID from a (hidden) form field. */
export function formId(data: FormData, name: string): number {
	const id = Number(formText(data, name));
	if (!Number.isInteger(id) || id <= 0) throw new ValidationError('Invalid ID');
	return id;
}

/** A missing file is treated like an empty file input (size 0). */
export function formFile(data: FormData, name: string): File {
	const value = data.get(name);
	return value instanceof File ? value : new File([], '');
}

/**
 * Sends a stored file as a download. `attachment` and `nosniff` make sure the browser
 * never renders an uploaded file (e.g. an HTML file) as a page of this site.
 */
export function fileResponse({ file, data }: { file: StoredFile; data: Buffer }): Response {
	return new Response(new Uint8Array(data), {
		headers: {
			'Content-Type': file.mimeType,
			'Content-Length': String(data.byteLength),
			'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(file.originalName)}`,
			'X-Content-Type-Options': 'nosniff'
		}
	});
}
