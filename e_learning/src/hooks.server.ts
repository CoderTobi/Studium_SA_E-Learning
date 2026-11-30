// Runs for every request: finds the session of the logged-in user (via the Identity Provider)
// and sends logged-out users to the login page.

import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { IdentityProvider } from '#lib/server/business-logic/user-management/IdentityProvider.ts';
import { SESSION_COOKIE } from '#lib/server/presentation/sessionCookie.ts';

const identityProvider = new IdentityProvider();
const PUBLIC_PATHS = ['/login'];

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.session = identityProvider.identify(event.cookies.get(SESSION_COOKIE));

	if (!event.locals.session && !PUBLIC_PATHS.includes(event.url.pathname)) {
		redirect(303, '/login');
	}
	return resolve(event);
};
