// ======== Observer Pattern: Subject ========
// Keeps a list of observers and notifies all of them when its state changes.
// Concrete subjects (e.g. the Kurs-Manager) extend this class and call `setState`.

import type { Observer } from './Observer';

export class Subject<TState> {
	private observers: Observer<TState>[] = [];
	protected state?: TState;

	attach(observer: Observer<TState>): void {
		this.observers.push(observer);
	}

	detach(observer: Observer<TState>): void {
		this.observers = this.observers.filter((o) => o !== observer);
	}

	notify(): void {
		if (this.state === undefined) return;
		for (const observer of this.observers) {
			observer.update(this.state);
		}
	}

	/** Changes the state and notifies all observers automatically. */
	protected setState(state: TState): void {
		this.state = state;
		this.notify();
	}
}
