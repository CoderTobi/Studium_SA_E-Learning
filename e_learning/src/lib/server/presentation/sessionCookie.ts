// The browser keeps only the session ID in a cookie. The session itself lives on the server.

import type { Cookies } from '@sveltejs/kit';
import type { Session } from '../business-logic/user-management/Session';

export const SESSION_COOKIE = 'session';

export function setSessionCookie(cookies: Cookies, session: Session): void {
	cookies.set(SESSION_COOKIE, session.id, {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		expires: new Date(session.expiresAt)
	});
}

export function clearSessionCookie(cookies: Cookies): void {
	cookies.delete(SESSION_COOKIE, { path: '/' });
}
