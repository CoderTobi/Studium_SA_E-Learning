// ======== Observer Pattern: Observer ========
// Gets notified by a Subject when its state changes. The new state is passed
// to `update` (push model), so the observer needs no reference to the subject.

export interface Observer<TState> {
	/** Must not throw, otherwise the remaining observers are not notified. */
	update(state: TState): void;
}
