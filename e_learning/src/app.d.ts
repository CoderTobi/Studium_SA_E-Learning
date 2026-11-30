// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
import type { Session } from '#lib/server/business-logic/user-management/Session.ts';

declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			/** Set in hooks.server.ts if the user is logged in. */
			session?: Session;
		}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
