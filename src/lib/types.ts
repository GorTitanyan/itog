/** A piece of the transcript, as character positions. */
export type Range = { start: number; end: number };

/** Something the model claims, together with the place in the transcript that proves it. */
export type Proven = { text: string; at: Range };

export type Task = {
	title: string;
	assignee: Proven | null;
	deadline: Proven | null;
	source: Range | null;
};

export type Summary = {
	summary: string;
	tasks: Task[];
};

export const MAX_TRANSCRIPT_LENGTH = 60_000;
